#!/usr/bin/env node
/**
 * Deep scrape: rules, mods, description for all subs >5K subscribers
 * Rate limited to 1 req/sec to protect the cookie account
 * Saves progress every 100 subs so we can resume on crash
 */

const fs = require('fs');
const path = require('path');

const COOKIES_PATH = '/home/petar/.clawdbot/secrets/reddit-cookies.json';
const TAGGED_PATH = path.join(__dirname, '../data/subreddits-tagged.json');
const OUTPUT_PATH = path.join(__dirname, '../data/deep-scrape-results.json');
const PROGRESS_PATH = path.join(__dirname, '../data/deep-scrape-progress.json');
const MIN_SUBSCRIBERS = 5000;
const DELAY_MS = 7000; // 7 sec between requests — Reddit allows 100 req/10min, this gives ~85/window
const SAVE_EVERY = 100;
const BREAK_EVERY = 500; // Take 5 min break every 500 subs
const BREAK_MS = 300000; // 5 minutes

// Load cookies
const cookies = JSON.parse(fs.readFileSync(COOKIES_PATH, 'utf8'));
const cookieStr = cookies.map(c => `${c.name}=${c.value}`).join('; ');

const headers = {
  'Cookie': cookieStr,
  'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept': 'application/json',
};

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function fetchJSON(url, retries = 0) {
  try {
    const resp = await fetch(url, { headers, redirect: 'manual' });
    if (resp.status === 429) {
      if (retries >= 3) {
        console.log('  🚨 Rate limited 3x in a row! Giving up on this URL.');
        return { error: 'rate_limited', status: 429 };
      }
      // Read Reddit's rate limit reset header for exact wait time
      const resetSecs = parseInt(resp.headers.get('x-ratelimit-reset') || '300');
      const waitMs = (resetSecs + 10) * 1000; // add 10s buffer
      console.log(`  ⚠️  Rate limited! x-ratelimit-reset=${resetSecs}s. Waiting ${waitMs/1000}s (retry ${retries+1}/3)...`);
      await sleep(waitMs);
      return fetchJSON(url, retries + 1); // retry
    }
    if (resp.status === 403) return { error: 'forbidden', status: 403 };
    if (resp.status === 404) return { error: 'not_found', status: 404 };
    if (resp.status >= 300) return { error: `http_${resp.status}`, status: resp.status };
    // Check remaining rate limit — if low, slow down
    const remaining = parseFloat(resp.headers.get('x-ratelimit-remaining') || '100');
    if (remaining < 10) {
      const resetSecs = parseInt(resp.headers.get('x-ratelimit-reset') || '60');
      console.log(`  ⏳ Rate limit low (${remaining} left, resets in ${resetSecs}s). Slowing down...`);
      await sleep(Math.max(resetSecs * 1000 / Math.max(remaining, 1), DELAY_MS));
    }
    const text = await resp.text();
    if (text.startsWith('<')) return { error: 'html_response', status: resp.status };
    return JSON.parse(text);
  } catch (e) {
    return { error: e.message };
  }
}

function parseRules(rulesData) {
  if (!rulesData || rulesData.error) return { rules: [], parsed: {} };
  
  const rules = (rulesData.rules || []).map(r => ({
    name: r.short_name || '',
    description: r.description || '',
    kind: r.kind || 'all',
    violation_reason: r.violation_reason || '',
  }));

  const allText = rules.map(r => `${r.name} ${r.description}`).join(' ').toLowerCase();
  
  const parsed = {
    verification_required: /verif(y|ied|ication)\s*(required|must|need|mandatory)/i.test(allText),
    selling_banned: /(no|don't|do not|ban|prohibit|forbidden).{0,20}(sell|promot|advert|spam|onlyfans|of link)/i.test(allText),
    selling_allowed: /(sell|promot|advert|onlyfans).{0,20}(allow|ok|welcome|permitted)/i.test(allText),
    watermark_banned: /(no|don't|ban|remove|prohibit).{0,20}(watermark|stamp)/i.test(allText),
    watermark_required: /(must|require|need).{0,20}(watermark|stamp)/i.test(allText),
    oc_required: /(oc only|original content only|must be you|self.?post)/i.test(allText),
    no_reposts: /(no|don't|ban).{0,20}(repost|re-post|cross.?post)/i.test(allText),
    karma_minimum: (() => {
      const m = allText.match(/(\d+)\s*karma/);
      return m ? parseInt(m[1]) : null;
    })(),
    account_age_days: (() => {
      const m = allText.match(/(\d+)\s*day/);
      return m ? parseInt(m[1]) : null;
    })(),
    title_format: (() => {
      const m = allText.match(/title.{0,30}(must|should|format|include|contain|tag|flair)/i);
      return m ? m[0].substring(0, 100) : null;
    })(),
    posting_limit: (() => {
      const m = allText.match(/(\d+)\s*(post|submission)s?\s*per\s*(day|week|hour)/i);
      return m ? `${m[1]} per ${m[3]}` : null;
    })(),
    gender_tags: /([\[\(]\s*[fFmM]\s*[\]\)]|tag.{0,20}gender)/i.test(allText),
    age_tags: /[\[\(]\s*\d{2}\s*[\]\)]/i.test(allText),
    no_face: /(no|hide|cover).{0,15}face/i.test(allText),
    nsfw_tag_required: /(must|require).{0,15}nsfw/i.test(allText),
  };

  return { rules, parsed };
}

function parseMods(modsData) {
  if (!modsData || modsData.error || !modsData.data) return [];
  
  const knownBots = [
    'automoderator', 'botdefense', 'ban_checker', 'sneakpeekbot',
    'repostsleuthbot', 'savevideo', 'downloadvideo', 'remindmebot',
    'nsfwninjabot', 'bang_bang_mod', '6gag_bot', 'purge-user',
    'ban-extended', 'banhammerapp', 'sub_doesnt_exist_bot',
    'flair_helper', 'qualityvote', 'nsfwbot', 'cqs_bot',
  ];

  return (modsData.data?.children || []).map(m => {
    const name = m.name || '';
    const nameLower = name.toLowerCase();
    const isBot = knownBots.some(b => nameLower.includes(b)) ||
                  nameLower.endsWith('bot') ||
                  nameLower.endsWith('_bot') ||
                  nameLower.startsWith('bot_');
    return {
      name,
      type: isBot ? 'bot' : 'human',
      permissions: m.mod_permissions || [],
    };
  });
}

async function scrapeSub(subName) {
  const result = { name: subName, scraped_at: new Date().toISOString() };
  
  // 1. About (description, subscribers, etc)
  const about = await fetchJSON(`https://www.reddit.com/r/${subName}/about.json?raw_json=1`);
  await sleep(DELAY_MS);
  
  if (about.error) {
    result.error = about.error;
    return result;
  }
  
  const d = about.data || {};
  result.description = d.public_description || d.description || '';
  result.title = d.title || '';
  result.subscribers = d.subscribers || 0;
  result.active_users = d.accounts_active || 0;
  result.created_utc = d.created_utc;
  result.over18 = d.over18;
  result.submission_type = d.submission_type;
  result.allow_images = d.allow_images;
  result.allow_videos = d.allow_videos;

  // NSFW filter — skip non-NSFW subs
  if (!d.over18) {
    result.skipped = 'not_nsfw';
    return result;
  }

  // 2. Rules
  const rulesData = await fetchJSON(`https://www.reddit.com/r/${subName}/about/rules.json?raw_json=1`);
  await sleep(DELAY_MS);
  
  const { rules, parsed } = parseRules(rulesData);
  result.rules = rules;
  result.rules_parsed = parsed;
  result.rules_count = rules.length;

  // 3. Moderators
  const modsData = await fetchJSON(`https://www.reddit.com/r/${subName}/about/moderators.json?raw_json=1`);
  await sleep(DELAY_MS);
  
  result.moderators = parseMods(modsData);
  result.mod_count = result.moderators.length;
  result.human_mod_count = result.moderators.filter(m => m.type === 'human').length;

  return result;
}

async function main() {
  console.log('Loading subreddit data...');
  const allSubs = JSON.parse(fs.readFileSync(TAGGED_PATH, 'utf8'));
  // Target ALL subs >5K — let Reddit's over_18 flag decide what's NSFW
  // Skips are fast (1 API call), full scrape is 3 calls per NSFW sub
  const targetSubs = allSubs
    .filter(s => s.subscribers >= MIN_SUBSCRIBERS)
    .sort((a, b) => b.subscribers - a.subscribers);
  console.log(`Scanning ALL ${targetSubs.length} subs >${MIN_SUBSCRIBERS} subscribers. Reddit over_18 flag decides NSFW.`);
  
  console.log(`Target: ${targetSubs.length} subs with >${MIN_SUBSCRIBERS} subscribers`);

  // Load progress if exists
  let results = {};
  let startIndex = 0;
  if (fs.existsSync(PROGRESS_PATH)) {
    const progress = JSON.parse(fs.readFileSync(PROGRESS_PATH, 'utf8'));
    results = progress.results || {};
    startIndex = progress.lastIndex || 0;
    console.log(`Resuming from index ${startIndex} (${Object.keys(results).length} already done)`);
  }

  const total = targetSubs.length;
  let errors = 0;
  let forbidden = 0;
  let nsfwCount = 0;
  let sfwSkipped = 0;

  for (let i = startIndex; i < total; i++) {
    const sub = targetSubs[i];
    const subName = sub.name || sub.subreddit;
    
    if (results[subName]) continue; // Already scraped

    const elapsed = i - startIndex;
    const rate = elapsed > 0 ? (elapsed / ((Date.now() - startTime) / 3600000)).toFixed(0) : '?';
    const eta = elapsed > 0 ? ((total - i) / (elapsed / ((Date.now() - startTime) / 60000))).toFixed(0) : '?';
    
    process.stdout.write(`[${i+1}/${total}] r/${subName} (${sub.subscribers?.toLocaleString()} subs) ~${rate}/hr ETA:${eta}min... `);
    
    const result = await scrapeSub(subName);
    results[subName] = result;

    if (result.skipped) {
      sfwSkipped++;
      if (sfwSkipped % 100 === 0) console.log(`  📊 Progress: ${sfwSkipped} SFW skipped, ${nsfwCount} NSFW found so far`);
      // Don't save non-NSFW subs to results — don't even log (too noisy)
      continue;
    } else if (result.error) {
      errors++;
      if (result.error === 'forbidden') forbidden++;
      console.log(`❌ ${result.error}`);
      
      // If too many forbidden, cookies might be dead
      if (forbidden > 20) {
        console.log('\n🚨 Too many 403s! Cookies may be expired. Stopping.');
        break;
      }
    } else {
      nsfwCount++;
      console.log(`✅ NSFW #${nsfwCount} — ${result.rules_count} rules, ${result.mod_count} mods`);
    }

    // Save progress every N subs
    if ((i + 1) % SAVE_EVERY === 0) {
      fs.writeFileSync(PROGRESS_PATH, JSON.stringify({ lastIndex: i + 1, results }, null, 0));
      fs.writeFileSync(OUTPUT_PATH, JSON.stringify(results, null, 0));
      console.log(`  💾 Saved progress: ${Object.keys(results).length} subs`);
    }
    
    // Take a break every BREAK_EVERY subs to avoid bans
    if ((i + 1) % BREAK_EVERY === 0 && i + 1 < total) {
      console.log(`\n☕ Taking 5 minute break after ${i + 1} subs to stay safe...\n`);
      await sleep(BREAK_MS);
    }
  }

  // Final save
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(results, null, 2));
  fs.writeFileSync(PROGRESS_PATH, JSON.stringify({ lastIndex: total, results: {} })); // Clear progress

  const successful = Object.values(results).filter(r => !r.error).length;
  console.log(`\n✅ Done! ${successful} NSFW subs scraped, ${sfwSkipped} SFW skipped, ${errors} errors, ${forbidden} forbidden`);
  console.log(`Output: ${OUTPUT_PATH}`);
}

const startTime = Date.now();
main().catch(e => {
  console.error('Fatal error:', e);
  process.exit(1);
});
