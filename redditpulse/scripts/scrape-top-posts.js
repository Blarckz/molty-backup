#!/usr/bin/env node
/**
 * Scrape top 25 posts from each active NSFW subreddit (last month)
 * Extracts title patterns for title recommendation engine
 */

const fs = require('fs');
const path = require('path');

const COOKIES_PATH = path.join(process.env.HOME, '.clawdbot/secrets/reddit-cookies.json');
const DATA_DIR = path.join(__dirname, '..', 'data');
const CHECKPOINT_FILE = path.join(DATA_DIR, 'top-posts-checkpoint.json');
const OUTPUT_FILE = path.join(DATA_DIR, 'top-posts.json');
const RATE_LIMIT_MS = 3500;
const RETRY_WAIT_MS = 60000;

const SUBS = [
  'LickableStarfish', 'PerfectPussy', 'asshole_closeup', 'largeclit', 'sexypineapples',
  'amateurslutsgonewild', 'Gonewild18', 'booty', 'ForeverTeens', 'GymGirlsNSFW',
  'Nude1819', 'LegalTeens', 'Dressed2Naked', 'BeautifulAndNaked', 'BrilliantPussy',
  'happygirls', '18_22', 'Freethenipss', 'Slut', 'UniversityGirls',
  'GirlsGW', 'BornToBeFucked', 'SexPositionsNSFW', 'HotWetPussy', 'hugelabialove',
  'ThickchicksGW', 'Nomakeupxxx', 'EdibleVagina', 'Creaming', 'Booty_Lovers',
  'SideLips', 'Exotic_Women', 'darkasshole', '18_19', 'UniverseBeauties',
  'collegesluts', 'GirlsShowering', 'TeenGirlsLover', 'stockingfetish', 'facesittinglovers',
  'SexyButClothed', 'PussyPerfectionX', 'fishnets', 'TittyDrop', 'ButtholeSpokes',
  'NudeNonNude', 'AssholesHD', 'topless', 'SwipeToStrip', 'youngpussylips',
  'pussyaddicts', 'FeetInYourFace', 'pussy_perfection', 'naked', 'bellissima',
  'dadwouldbeproud', 'tiktoknsfw', 'breedmedaddy', 'nude_selfie', 'fitnakedgirls',
  'barelylegalteens', 'stripgirls', 'Needyassholes', 'weirdboobs', 'RateMyAss_',
  'sluts', 'BoobsNation', 'bigareolas', 'asshole', 'MilkerWorld',
  'largemilkers', 'thong', 'BigTitsButClothed', 'BestChest', 'StretchedUdder',
  'RealAmateursGoneWild', 'BootyGW', 'sexylooking', 'anything_goes_nsfw', 'AmIFuckWorthy',
  'YourNewFavoriteGirl', 'hymenaltagsgw', 'HungryButts', 'trimmedshavedbush', 'fuckdoll',
  'SkinnyStarlets', 'ClitsAndVulvasOnly', 'Beautifulbaldpussy', 'bigbrownassholes', 'Spreadopenpussies',
  'assgirls', 'JizzedToThiss', 'StinkyStarfish', 'DaddysLilGirl', 'genzgirlsnsfw',
  'OnlyShavedGirls', 'ShowingAsshole', 'ButtsAndBareFeet', 'SitOnYourFace', 'abnormaltits',
  'latinaAdmirer'
];

function loadCookies() {
  const raw = JSON.parse(fs.readFileSync(COOKIES_PATH, 'utf8'));
  return raw.map(c => `${c.name}=${c.value}`).join('; ');
}

function loadCheckpoint() {
  if (fs.existsSync(CHECKPOINT_FILE)) {
    return JSON.parse(fs.readFileSync(CHECKPOINT_FILE, 'utf8'));
  }
  return { completed: [], data: {} };
}

function saveCheckpoint(checkpoint) {
  fs.writeFileSync(CHECKPOINT_FILE, JSON.stringify(checkpoint, null, 2));
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

function classifyContent(post) {
  const url = post.url || '';
  if (url.includes('redgifs.com')) return 'redgif';
  if (url.includes('i.redd.it') || url.includes('i.imgur.com')) return 'image';
  if (url.includes('v.redd.it')) return 'video';
  if (post.is_gallery) return 'gallery';
  return 'link';
}

async function fetchSubredditTop(sub, cookieStr) {
  const url = `https://www.reddit.com/r/${sub}/top.json?t=month&limit=25&raw_json=1`;
  const resp = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ClawdbotTitleScraper/1.0',
      'Accept': 'application/json,text/plain,*/*',
      'Cookie': cookieStr
    }
  });

  if (resp.status === 429) {
    console.log(`  ⚠️  Rate limited on r/${sub}, waiting 60s...`);
    await sleep(RETRY_WAIT_MS);
    return fetchSubredditTop(sub, cookieStr); // retry
  }

  if (!resp.ok) {
    console.log(`  ❌ r/${sub}: HTTP ${resp.status}`);
    return [];
  }

  const json = await resp.json();
  if (!json.data || !json.data.children) {
    console.log(`  ❌ r/${sub}: no data`);
    return [];
  }

  return json.data.children.map(c => {
    const p = c.data;
    return {
      title: p.title,
      score: p.score,
      upvote_ratio: p.upvote_ratio,
      author: p.author,
      content_type: classifyContent(p),
      created_utc: p.created_utc,
      num_comments: p.num_comments,
      permalink: p.permalink
    };
  });
}

async function main() {
  console.log('🔍 Title Scraper — Scraping top posts from 101 subreddits\n');

  const cookieStr = loadCookies();
  const checkpoint = loadCheckpoint();
  let totalPosts = 0;

  // Count already scraped
  for (const sub of checkpoint.completed) {
    if (checkpoint.data[sub]) {
      totalPosts += checkpoint.data[sub].length;
    }
  }

  const remaining = SUBS.filter(s => !checkpoint.completed.includes(s));
  console.log(`📊 ${checkpoint.completed.length} already done, ${remaining.length} remaining\n`);

  for (let i = 0; i < remaining.length; i++) {
    const sub = remaining[i];
    const globalIdx = checkpoint.completed.length + 1;
    process.stdout.write(`[${globalIdx}/${SUBS.length}] r/${sub}...`);

    try {
      const posts = await fetchSubredditTop(sub, cookieStr);
      checkpoint.data[sub] = posts;
      checkpoint.completed.push(sub);
      totalPosts += posts.length;
      console.log(` ✅ ${posts.length} posts (total: ${totalPosts})`);

      // Checkpoint every 25 subs
      if (checkpoint.completed.length % 25 === 0) {
        console.log(`\n💾 Checkpoint saved at ${checkpoint.completed.length} subs\n`);
        saveCheckpoint(checkpoint);
      }
    } catch (err) {
      console.log(` ❌ Error: ${err.message}`);
      checkpoint.data[sub] = [];
      checkpoint.completed.push(sub);
    }

    // Rate limit (skip delay on last item)
    if (i < remaining.length - 1) {
      await sleep(RATE_LIMIT_MS);
    }
  }

  // Final save
  saveCheckpoint(checkpoint);
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(checkpoint.data, null, 2));

  console.log(`\n✅ Done! ${totalPosts} total posts scraped from ${SUBS.length} subs`);
  console.log(`📁 Saved to ${OUTPUT_FILE}`);
}

main().catch(err => {
  console.error('Fatal:', err);
  process.exit(1);
});
