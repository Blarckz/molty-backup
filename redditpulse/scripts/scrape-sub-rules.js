#!/usr/bin/env node
/**
 * Subreddit Rule Parser for RedditPulse
 * 
 * Since Reddit blocks unauthenticated API access to NSFW subs (403),
 * this uses SocialRise data as the primary source for structured rule info
 * (verification, selling, watermark scores), combined with web scraping
 * for title format and posting frequency rules.
 * 
 * Usage: node scrape-sub-rules.js [--subs sub1,sub2]
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const DATA_DIR = path.join(__dirname, '..', 'data');
const OUTPUT_FILE = path.join(DATA_DIR, 'sub-rules.json');
const SOCIALRISE_FILE = path.join(DATA_DIR, 'socialrise-subreddits.json');

// ─── SocialRise score interpretation ─────────────────────────────
// SocialRise uses numeric codes for verification, selling, watermark:
//   verification: 
//     1 = "Required", 2 = "Recommended/encouraged", 3 = "Available but optional",
//     4 = "Unknown/no info", 5 = "Not mentioned", 6 = "Exempt", 7 = "Not required"
//   selling:
//     0 = "Not allowed", 1 = "Allowed", 2 = "Only if verified", 
//     3 = "With restrictions", 4 = "Seller-friendly", 5 = "Not mentioned"
//   watermark:
//     -1 = "No info/not mentioned", 0 = "Not allowed", 1 = "Required",
//     2 = "Encouraged", 3 = "Allowed", 4 = "Must not have" (same as 0?)

function interpretVerification(score) {
  switch (score) {
    case 1: return { required: true, note: 'Required' };
    case 2: return { required: false, note: 'Recommended/encouraged' };
    case 3: return { required: false, note: 'Available but optional' };
    case 7: return { required: false, note: 'Not required' };
    default: return { required: false, note: 'Unknown' };
  }
}

function interpretSelling(score) {
  switch (score) {
    case 0: return { allowed: false, note: 'Not allowed' };
    case 1: return { allowed: true, note: 'Allowed' };
    case 2: return { allowed: true, note: 'Only if verified' };
    case 3: return { allowed: true, note: 'With restrictions' };
    case 4: return { allowed: true, note: 'Seller-friendly' };
    case 5: return { allowed: null, note: 'Not mentioned' };
    default: return { allowed: null, note: 'Unknown' };
  }
}

function interpretWatermark(score) {
  switch (score) {
    case -1: return null;
    case 0: return 'Not allowed';
    case 1: return 'Required';
    case 2: return 'Encouraged';
    case 3: return 'Allowed';
    case 4: return 'Not allowed';
    default: return null;
  }
}

// ─── Keyword-based rule parsing from description text ────────────

function parseDescriptionText(text) {
  if (!text) return {};
  const lower = text.toLowerCase();
  const result = {};

  // Title format detection
  const titlePatterns = [
    { regex: /\[f\].*\[m\]|\[m\].*\[f\]|\[f\/m\]|\[m\/f\]/i, desc: 'Gender tag [F/M] required' },
    { regex: /age\s+in\s+title|include.*age|title.*age/i, desc: 'Age in title required' },
    { regex: /title\s+must|title\s+should|title\s+format|title\s+require/i, desc: 'Title format rules' },
    { regex: /\[oc\]\s+tag|\[oc\]\s+in\s+title/i, desc: '[OC] tag required in title' },
  ];
  const titleReqs = [];
  for (const p of titlePatterns) {
    if (p.regex.test(text)) {
      titleReqs.push(p.desc);
    }
  }
  if (titleReqs.length > 0) result.title_format = titleReqs.join('; ');

  // OC required
  if (/oc\s+only|original\s+content\s+only|must\s+be\s+oc|only\s+original/i.test(lower)) {
    result.oc_required = true;
  }

  // Karma minimum
  const karmaMatch = lower.match(/(\d+)\s*(?:karma|comment\s+karma|post\s+karma)/);
  if (karmaMatch) result.karma_minimum = parseInt(karmaMatch[1], 10);

  // Account age
  const ageMatch = lower.match(/account.*?(\d+)\s*(day|week|month)/i) ||
    lower.match(/(\d+)\s*(day|week|month).*?(?:old|account\s+age)/i);
  if (ageMatch) result.account_age_minimum = `${ageMatch[1]} ${ageMatch[2]}s`;

  // Posting frequency
  if (/once\s+per\s+day|1\s+post\s+per\s+day|one\s+post.*?day|per\s+day/i.test(lower)) {
    result.posting_frequency = '1 per day';
  } else if (/once\s+per\s+week|1\s+post\s+per\s+week|weekly/i.test(lower)) {
    result.posting_frequency = '1 per week';
  } else if (/no\s+spam|no\s+flood/i.test(lower)) {
    result.posting_frequency = 'No spam/flooding';
  }

  // Content restrictions
  const restrictions = [];
  if (/no\s+male|female\s+only|women\s+only|girls\s+only/i.test(lower)) restrictions.push('Female only');
  if (/no\s+couple|solo\s+only/i.test(lower)) restrictions.push('Solo only');
  if (/no\s+video|image.*only|photo.*only/i.test(lower)) restrictions.push('Images only');
  if (/no\s+image|video.*only/i.test(lower)) restrictions.push('Videos only');
  if (restrictions.length > 0) result.content_restrictions = restrictions;

  return result;
}

// ─── Main ────────────────────────────────────────────────────────

async function main() {
  const args = process.argv.slice(2);

  // Get subreddit list
  let targetSubs = [];
  const subsArg = args.find(a => a.startsWith('--subs='));
  if (subsArg) {
    targetSubs = subsArg.split('=')[1].split(',');
  } else {
    console.log('📋 Fetching subreddit list from Google Sheets...');
    try {
      const output = execSync(
        'gog sheets get "19Vq0rZqKYm36gBKR4yJUKIIqb0oE4AJd7wUzHc6gM5g" "Subreddits!A2:A102" --account clawdbot12@model-gearing-485812-n5.iam.gserviceaccount.com --json',
        { encoding: 'utf8', cwd: '/home/petar/clawd' }
      );
      const data = JSON.parse(output);
      targetSubs = data.values.map(row => row[0]).filter(Boolean);
    } catch (err) {
      console.error('Failed to fetch from Google Sheets:', err.message);
      process.exit(1);
    }
  }

  console.log(`📊 ${targetSubs.length} target subreddits`);

  // Load SocialRise data
  console.log('📂 Loading SocialRise data...');
  const socialRiseData = JSON.parse(fs.readFileSync(SOCIALRISE_FILE, 'utf8'));
  const srMap = {};
  socialRiseData.forEach(s => { srMap[s.name.toLowerCase()] = s; });
  console.log(`   ${socialRiseData.length} subs in SocialRise database`);

  // Process each target sub
  const results = {};
  let matched = 0, unmatched = 0;

  for (const sub of targetSubs) {
    const sr = srMap[sub.toLowerCase()];

    if (!sr) {
      console.log(`  ❌ ${sub} - not found in SocialRise`);
      results[sub] = {
        source: 'none',
        error: 'Not found in SocialRise database',
        parsed: {
          verification_required: false,
          verification_note: 'Unknown',
          title_format: null,
          links_allowed: null,
          selling_allowed: null,
          selling_note: 'Unknown',
          karma_minimum: null,
          account_age_minimum: null,
          posting_frequency: null,
          oc_required: false,
          watermark_policy: null,
          content_restrictions: null,
        },
        fetched_at: new Date().toISOString(),
      };
      unmatched++;
      continue;
    }

    matched++;

    // Interpret SocialRise scores
    const verif = interpretVerification(sr.verification);
    const selling = interpretSelling(sr.selling);
    const watermark = interpretWatermark(sr.watermark);

    // Parse description text for additional rules
    const descParsed = parseDescriptionText(sr.description || '');

    const parsed = {
      verification_required: verif.required,
      verification_note: verif.note,
      title_format: descParsed.title_format || null,
      links_allowed: selling.allowed !== false, // if selling not allowed, links likely restricted
      selling_allowed: selling.allowed,
      selling_note: selling.note,
      karma_minimum: descParsed.karma_minimum || null,
      account_age_minimum: descParsed.account_age_minimum || null,
      posting_frequency: descParsed.posting_frequency || null,
      oc_required: descParsed.oc_required || false,
      watermark_policy: watermark,
      content_restrictions: descParsed.content_restrictions || null,
    };

    results[sub] = {
      source: 'socialrise',
      subscribers: sr.subscribers,
      rules_count: sr.rules_count,
      has_post_requirements: sr.has_post_requirements,
      description_snippet: (sr.description || '').substring(0, 300),
      raw_scores: {
        verification: sr.verification,
        selling: sr.selling,
        watermark: sr.watermark,
      },
      parsed,
      fetched_at: new Date().toISOString(),
    };

    // Summary
    const flags = [];
    if (parsed.verification_required) flags.push('🔐verif-REQUIRED');
    else if (sr.verification === 2) flags.push('🔑verif-encouraged');
    if (parsed.selling_allowed === false) flags.push('🚫no-selling');
    if (parsed.watermark_policy) flags.push(`💧wm:${parsed.watermark_policy}`);
    if (parsed.oc_required) flags.push('📸OC-only');
    if (parsed.title_format) flags.push(`📝title`);
    if (parsed.posting_frequency) flags.push(`⏱${parsed.posting_frequency}`);
    console.log(`  ✅ r/${sub} (${sr.subscribers?.toLocaleString()} subs, ${sr.rules_count} rules) ${flags.join(' | ') || '—'}`);
  }

  // Save
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(results, null, 2));
  console.log(`\n✅ Saved to ${OUTPUT_FILE}`);

  // ── Summary ──
  printSummary(results, matched, unmatched);
}

function printSummary(results, matched, unmatched) {
  const subs = Object.keys(results);
  const total = subs.length;

  let verifRequired = 0, verifEncouraged = 0, verifOptional = 0;
  let sellingBanned = 0, sellingAllowed = 0, sellingRestricted = 0;
  let watermarkBanned = 0, watermarkRequired = 0;
  let ocRequired = 0;
  let titleFormat = 0;
  let postFreq = 0;
  let hasPostReqs = 0;

  const verifRequiredSubs = [];
  const verifEncouragedSubs = [];
  const noSellingSubs = [];
  const wmBannedSubs = [];
  const wmRequiredSubs = [];
  const ocSubs = [];
  const titleSubs = [];
  const freqSubs = [];

  for (const sub of subs) {
    const r = results[sub];
    const p = r.parsed;
    if (!p) continue;

    if (p.verification_required) { verifRequired++; verifRequiredSubs.push(sub); }
    if (r.raw_scores?.verification === 2) { verifEncouraged++; verifEncouragedSubs.push(sub); }
    if (r.raw_scores?.verification === 3) verifOptional++;

    if (p.selling_allowed === false) { sellingBanned++; noSellingSubs.push(sub); }
    else if (p.selling_allowed === true) sellingAllowed++;

    if (p.watermark_policy === 'Not allowed') { watermarkBanned++; wmBannedSubs.push(sub); }
    if (p.watermark_policy === 'Required') { watermarkRequired++; wmRequiredSubs.push(sub); }

    if (p.oc_required) { ocRequired++; ocSubs.push(sub); }
    if (p.title_format) { titleFormat++; titleSubs.push(sub); }
    if (p.posting_frequency) { postFreq++; freqSubs.push(sub); }
    if (r.has_post_requirements) hasPostReqs++;
  }

  console.log('\n' + '═'.repeat(60));
  console.log('📊 SUBREDDIT RULES SUMMARY');
  console.log('═'.repeat(60));
  console.log(`Total target subs: ${total}`);
  console.log(`Matched in SocialRise: ${matched}`);
  console.log(`Not found: ${unmatched}`);
  console.log(`Has post requirements: ${hasPostReqs}`);
  console.log('');
  console.log('── VERIFICATION ──');
  console.log(`  🔐 Required: ${verifRequired} subs`);
  if (verifRequiredSubs.length) console.log(`     ${verifRequiredSubs.join(', ')}`);
  console.log(`  🔑 Encouraged: ${verifEncouraged} subs`);
  if (verifEncouragedSubs.length) console.log(`     ${verifEncouragedSubs.join(', ')}`);
  console.log(`  📋 Optional: ${verifOptional} subs`);

  console.log('');
  console.log('── SELLING/PROMOTION ──');
  console.log(`  🚫 Selling banned: ${sellingBanned} subs`);
  if (noSellingSubs.length) console.log(`     ${noSellingSubs.join(', ')}`);
  console.log(`  ✅ Selling allowed (any form): ${sellingAllowed} subs`);

  console.log('');
  console.log('── WATERMARK POLICY ──');
  console.log(`  🚫 Watermarks banned: ${watermarkBanned} subs`);
  if (wmBannedSubs.length) console.log(`     ${wmBannedSubs.join(', ')}`);
  console.log(`  ✅ Watermarks required: ${watermarkRequired} subs`);
  if (wmRequiredSubs.length) console.log(`     ${wmRequiredSubs.join(', ')}`);

  console.log('');
  console.log('── OTHER RULES ──');
  console.log(`  📸 OC required: ${ocRequired} subs`);
  if (ocSubs.length) console.log(`     ${ocSubs.join(', ')}`);
  console.log(`  📝 Title format rules: ${titleFormat} subs`);
  if (titleSubs.length) console.log(`     ${titleSubs.join(', ')}`);
  console.log(`  ⏱ Posting frequency: ${postFreq} subs`);
  if (freqSubs.length) console.log(`     ${freqSubs.join(', ')}`);

  console.log('═'.repeat(60));
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
