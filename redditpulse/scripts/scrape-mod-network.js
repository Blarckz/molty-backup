#!/usr/bin/env node

/**
 * Reddit Mod Network Scraper (Cookie-Auth)
 * 
 * Uses cookie-based authentication (matching the existing RedditCookieClient pattern)
 * to scrape moderator lists for NSFW subreddits and build a network graph.
 * 
 * Reddit blocks unauthenticated access to moderator lists, so we use
 * cookies from ~/.clawdbot/secrets/reddit-cookies.json
 * 
 * Usage:
 *   node scrape-mod-network.js                  # Scrape the 101 active subs
 *   node scrape-mod-network.js --all            # Scrape all public subs from socialrise
 *   node scrape-mod-network.js --subs sub1,sub2 # Scrape specific subs
 *   node scrape-mod-network.js --resume         # Resume from last checkpoint
 */

const fs = require('fs');
const path = require('path');
const os = require('os');

const DATA_DIR = path.join(__dirname, '..', 'data');
const OUTPUT_FILE = path.join(DATA_DIR, 'mod-network.json');
const CHECKPOINT_FILE = path.join(DATA_DIR, 'mod-network-checkpoint.json');
const COOKIE_PATH = path.join(os.homedir(), '.clawdbot', 'secrets', 'reddit-cookies.json');

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ClawdbotModScraper/1.0';
const BASE_URL = 'https://www.reddit.com';
const RATE_LIMIT_MS = 3500; // 3.5s between requests to avoid 429s
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 10000;

// The 101 active subs from Google Sheets
const ACTIVE_SUBS = [
  "LickableStarfish", "PerfectPussy", "asshole_closeup", "largeclit", "sexypineapples",
  "amateurslutsgonewild", "Gonewild18", "booty", "ForeverTeens", "GymGirlsNSFW",
  "Nude1819", "LegalTeens", "Dressed2Naked", "BeautifulAndNaked", "BrilliantPussy",
  "happygirls", "18_22", "Freethenipss", "Slut", "UniversityGirls",
  "GirlsGW", "BornToBeFucked", "SexPositionsNSFW", "HotWetPussy", "hugelabialove",
  "ThickchicksGW", "Nomakeupxxx", "EdibleVagina", "Creaming", "Booty_Lovers",
  "SideLips", "Exotic_Women", "darkasshole", "18_19", "UniverseBeauties",
  "collegesluts", "GirlsShowering", "TeenGirlsLover", "stockingfetish", "facesittinglovers",
  "SexyButClothed", "PussyPerfectionX", "fishnets", "TittyDrop", "ButtholeSpokes",
  "NudeNonNude", "AssholesHD", "topless", "SwipeToStrip", "youngpussylips",
  "pussyaddicts", "FeetInYourFace", "pussy_perfection", "naked", "bellissima",
  "dadwouldbeproud", "tiktoknsfw", "breedmedaddy", "nude_selfie", "fitnakedgirls",
  "barelylegalteens", "stripgirls", "Needyassholes", "weirdboobs", "RateMyAss_",
  "sluts", "BoobsNation", "bigareolas", "asshole", "MilkerWorld",
  "largemilkers", "thong", "BigTitsButClothed", "BestChest", "StretchedUdder",
  "RealAmateursGoneWild", "BootyGW", "sexylooking", "anything_goes_nsfw", "AmIFuckWorthy",
  "YourNewFavoriteGirl", "hymenaltagsgw", "HungryButts", "trimmedshavedbush", "fuckdoll",
  "SkinnyStarlets", "ClitsAndVulvasOnly", "Beautifulbaldpussy", "bigbrownassholes", "Spreadopenpussies",
  "assgirls", "JizzedToThiss", "StinkyStarfish", "DaddysLilGirl", "genzgirlsnsfw",
  "OnlyShavedGirls", "ShowingAsshole", "ButtsAndBareFeet", "SitOnYourFace", "abnormaltits",
  "latinaAdmirer"
];

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function loadCookies() {
  if (!fs.existsSync(COOKIE_PATH)) {
    console.error('❌ Cookie file not found at', COOKIE_PATH);
    console.error('   Please export Reddit cookies first.');
    process.exit(1);
  }
  
  const entries = JSON.parse(fs.readFileSync(COOKIE_PATH, 'utf8'));
  const cookieStr = entries
    .filter(c => c.domain.includes('reddit.com'))
    .map(c => `${c.name}=${c.value}`)
    .join('; ');
  
  if (!cookieStr) {
    console.error('❌ No Reddit cookies found in cookie file');
    process.exit(1);
  }
  
  console.log(`🍪 Loaded ${entries.filter(c => c.domain.includes('reddit.com')).length} Reddit cookies`);
  return cookieStr;
}

async function fetchJSON(url, cookies) {
  const response = await fetch(url, {
    headers: {
      'User-Agent': USER_AGENT,
      'Accept': 'application/json,text/plain,*/*',
      'Cookie': cookies,
    },
    redirect: 'follow',
  });
  
  if (response.status === 403 || response.status === 451) {
    return { error: 'forbidden', status: response.status };
  }
  if (response.status === 404) {
    return { error: 'not_found', status: 404 };
  }
  if (response.status === 429) {
    return { error: 'rate_limited', status: 429 };
  }
  if (!response.ok) {
    return { error: `http_${response.status}`, status: response.status };
  }
  
  try {
    return await response.json();
  } catch (e) {
    return { error: 'parse_error' };
  }
}

async function fetchMods(subreddit, cookies) {
  const url = `${BASE_URL}/r/${subreddit}/about/moderators.json?raw_json=1`;
  
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const result = await fetchJSON(url, cookies);
      
      if (result.error === 'rate_limited') {
        console.log(`  ⚠️  Rate limited, waiting 30s before retry...`);
        await sleep(30000);
        continue;
      }
      
      if (result.error) {
        return { error: result.error, mods: [] };
      }
      
      // Reddit returns { kind: "UserList", data: { children: [...] } }
      if (result.data && result.data.children) {
        const mods = result.data.children.map(child => child.name);
        return { mods, error: null };
      }
      
      if (result.kind === 'UserList' && result.data) {
        const mods = result.data.children.map(child => child.name);
        return { mods, error: null };
      }
      
      return { error: 'unexpected_format', mods: [] };
    } catch (err) {
      if (attempt < MAX_RETRIES - 1) {
        console.log(`  ⚠️  Error: ${err.message}, retrying in ${RETRY_DELAY_MS/1000}s...`);
        await sleep(RETRY_DELAY_MS);
      } else {
        return { error: err.message, mods: [] };
      }
    }
  }
  return { error: 'max_retries', mods: [] };
}

function loadCheckpoint() {
  try {
    if (fs.existsSync(CHECKPOINT_FILE)) {
      return JSON.parse(fs.readFileSync(CHECKPOINT_FILE, 'utf8'));
    }
  } catch (e) {}
  return null;
}

function saveCheckpoint(data, completedSubs) {
  const checkpoint = {
    ...data,
    _checkpoint: {
      completedSubs: Array.from(completedSubs),
      timestamp: new Date().toISOString(),
    }
  };
  fs.writeFileSync(CHECKPOINT_FILE, JSON.stringify(checkpoint, null, 2));
}

function buildModeratorIndex(subreddits) {
  const moderators = {};
  for (const [sub, mods] of Object.entries(subreddits)) {
    for (const mod of mods) {
      if (!moderators[mod]) moderators[mod] = [];
      moderators[mod].push(sub);
    }
  }
  return moderators;
}

function generateStats(data) {
  const { subreddits, moderators } = data;
  
  const totalSubs = Object.keys(subreddits).length;
  const totalMods = Object.keys(moderators).length;
  
  // Top mods by number of subs they moderate
  const topMods = Object.entries(moderators)
    .filter(([mod, _]) => mod !== 'AutoModerator' && mod !== 'BotDefense')
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 20)
    .map(([mod, subs]) => ({ mod, subCount: subs.length, subs }));
  
  // Subs with most mods
  const topSubs = Object.entries(subreddits)
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 20)
    .map(([sub, mods]) => ({ sub, modCount: mods.length }));
  
  // Find mod networks (groups of subs connected through shared mods)
  const networks = findNetworks(subreddits, moderators);
  
  return {
    totalSubs,
    totalMods,
    topMods,
    topSubs,
    networks: networks.slice(0, 10),
  };
}

function findNetworks(subreddits, moderators) {
  // Union-Find to group subs that share mods
  const parent = {};
  const rank = {};
  
  function find(x) {
    if (!parent[x]) { parent[x] = x; rank[x] = 0; }
    if (parent[x] !== x) parent[x] = find(parent[x]);
    return parent[x];
  }
  
  function union(x, y) {
    const px = find(x), py = find(y);
    if (px === py) return;
    if (rank[px] < rank[py]) parent[px] = py;
    else if (rank[px] > rank[py]) parent[py] = px;
    else { parent[py] = px; rank[px]++; }
  }
  
  // For each mod who moderates multiple subs, union those subs
  for (const [mod, subs] of Object.entries(moderators)) {
    if (mod === 'AutoModerator' || mod === 'BotDefense') continue;
    for (let i = 1; i < subs.length; i++) {
      union(subs[0], subs[i]);
    }
  }
  
  // Collect networks
  const networkMap = {};
  for (const sub of Object.keys(subreddits)) {
    const root = find(sub);
    if (!networkMap[root]) networkMap[root] = [];
    networkMap[root].push(sub);
  }
  
  // Sort by size, filter out singletons
  return Object.values(networkMap)
    .filter(subs => subs.length > 1)
    .sort((a, b) => b.length - a.length)
    .map(subs => ({
      size: subs.length,
      subreddits: subs,
      sharedMods: findSharedMods(subs, moderators),
    }));
}

function findSharedMods(subs, moderators) {
  const subSet = new Set(subs);
  const shared = [];
  for (const [mod, modSubs] of Object.entries(moderators)) {
    if (mod === 'AutoModerator' || mod === 'BotDefense') continue;
    const overlap = modSubs.filter(s => subSet.has(s));
    if (overlap.length >= 2) {
      shared.push({ mod, subs: overlap });
    }
  }
  return shared.sort((a, b) => b.subs.length - a.subs.length);
}

async function main() {
  const args = process.argv.slice(2);
  const useAll = args.includes('--all');
  const resume = args.includes('--resume');
  const subsArg = args.find(a => a.startsWith('--subs='));
  
  // Load cookies
  const cookies = loadCookies();
  
  let subsToScrape;
  
  if (subsArg) {
    subsToScrape = subsArg.split('=')[1].split(',');
    console.log(`📋 Scraping ${subsToScrape.length} specified subs`);
  } else if (useAll) {
    const socialriseFile = path.join(DATA_DIR, 'socialrise-subreddits.json');
    if (!fs.existsSync(socialriseFile)) {
      console.error('❌ socialrise-subreddits.json not found');
      process.exit(1);
    }
    const socialrise = JSON.parse(fs.readFileSync(socialriseFile, 'utf8'));
    subsToScrape = socialrise
      .filter(s => s.status === 'public' || !s.status)
      .map(s => s.name || s.subreddit || s);
    console.log(`📋 Scraping ${subsToScrape.length} public subs from socialrise data`);
  } else {
    subsToScrape = ACTIVE_SUBS;
    console.log(`📋 Scraping ${subsToScrape.length} active subs from Google Sheet`);
  }
  
  // Initialize or resume
  let data = {
    subreddits: {},
    moderators: {},
    errors: {},
    metadata: {
      scrapedAt: new Date().toISOString(),
      totalRequested: subsToScrape.length,
    }
  };
  
  let completedSubs = new Set();
  
  if (resume) {
    const checkpoint = loadCheckpoint();
    if (checkpoint) {
      data.subreddits = checkpoint.subreddits || {};
      data.errors = checkpoint.errors || {};
      completedSubs = new Set(checkpoint._checkpoint?.completedSubs || []);
      console.log(`📂 Resuming from checkpoint (${completedSubs.size} already done)`);
    }
  }
  
  const remaining = subsToScrape.filter(s => !completedSubs.has(s));
  console.log(`🚀 Starting scrape of ${remaining.length} subreddits...\n`);
  
  let scraped = 0;
  let errors = 0;
  const startTime = Date.now();
  
  for (const sub of remaining) {
    scraped++;
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(0);
    const eta = remaining.length > 0 
      ? ((Date.now() - startTime) / scraped * (remaining.length - scraped) / 1000 / 60).toFixed(1) 
      : 0;
    
    process.stdout.write(`[${scraped}/${remaining.length}] r/${sub} (${elapsed}s elapsed, ~${eta}min remaining)... `);
    
    const result = await fetchMods(sub, cookies);
    
    if (result.error) {
      console.log(`❌ ${result.error}`);
      data.errors[sub] = result.error;
      errors++;
    } else {
      console.log(`✅ ${result.mods.length} mods`);
      data.subreddits[sub] = result.mods;
    }
    
    completedSubs.add(sub);
    
    // Checkpoint every 25 subs
    if (scraped % 25 === 0) {
      data.moderators = buildModeratorIndex(data.subreddits);
      saveCheckpoint(data, completedSubs);
      console.log(`  💾 Checkpoint saved (${Object.keys(data.subreddits).length} subs)`);
    }
    
    // Rate limit
    await sleep(RATE_LIMIT_MS);
  }
  
  // Build final moderator index
  data.moderators = buildModeratorIndex(data.subreddits);
  data.metadata.completedAt = new Date().toISOString();
  data.metadata.totalScraped = Object.keys(data.subreddits).length;
  data.metadata.totalErrors = Object.keys(data.errors).length;
  data.metadata.totalMods = Object.keys(data.moderators).length;
  
  // Generate stats
  const stats = generateStats(data);
  data.stats = stats;
  
  // Save final output
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(data, null, 2));
  console.log(`\n✅ Saved to ${OUTPUT_FILE}`);
  
  // Clean up checkpoint
  if (fs.existsSync(CHECKPOINT_FILE)) {
    fs.unlinkSync(CHECKPOINT_FILE);
  }
  
  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 SCRAPE SUMMARY');
  console.log('='.repeat(60));
  console.log(`Total subs scraped: ${stats.totalSubs}`);
  console.log(`Total unique mods: ${stats.totalMods}`);
  console.log(`Errors: ${Object.keys(data.errors).length}`);
  
  if (stats.topMods.length > 0) {
    console.log(`\n🏆 Top 10 Mods (most subs moderated):`);
    stats.topMods.slice(0, 10).forEach((m, i) => {
      console.log(`  ${i+1}. u/${m.mod} → ${m.subCount} subs: ${m.subs.join(', ')}`);
    });
  }
  
  if (stats.networks.length > 0) {
    console.log(`\n🕸️  Mod Networks (groups of subs connected by shared mods):`);
    stats.networks.slice(0, 5).forEach((n, i) => {
      console.log(`  Network ${i+1}: ${n.size} subs — ${n.subreddits.join(', ')}`);
      n.sharedMods.slice(0, 3).forEach(sm => {
        console.log(`    └ u/${sm.mod} mods: ${sm.subs.join(', ')}`);
      });
    });
  }
  
  if (Object.keys(data.errors).length > 0) {
    console.log(`\n⚠️  Failed subs:`);
    for (const [sub, err] of Object.entries(data.errors)) {
      console.log(`  r/${sub}: ${err}`);
    }
  }
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
