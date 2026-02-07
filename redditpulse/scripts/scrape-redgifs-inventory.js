#!/usr/bin/env node
/**
 * RedGIFs Inventory Scraper
 * Scrapes all gifs for all RedditPulse accounts from RedGIFs API.
 * 
 * Usage: node scripts/scrape-redgifs-inventory.js
 */

const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://api.redgifs.com/v2';
const USER_AGENT = 'RedditPulse/1.0';
const PER_PAGE = 80;
const RATE_LIMIT_MS = 1100; // 1.1s between requests

// Accounts with potential username variations
const ACCOUNTS = [
  { reddit: 'norablinkx', variations: ['norablinkx'] },
  { reddit: 'purrfectcream', variations: ['purrfectcream'] },
  { reddit: 'pastel_flutter22', variations: ['pastel_flutter22', 'pastelflutter22', 'pastel-flutter22'] },
  { reddit: 'sensuallisa', variations: ['sensuallisa'] },
  { reddit: 'stunning-meena', variations: ['stunning-meena', 'stunningmeena', 'stunning_meena'] },
  { reddit: 'isoldevanta', variations: ['isoldevanta'] },
  { reddit: 'naughtydame', variations: ['naughtydame'] },
];

// Content focus mapping: RedGIFs tags → our categories
const CONTENT_FOCUS_MAP = {
  // Primary categories
  'Ass': 'Ass',
  'Big Ass': 'Ass',
  'Bubble Butt': 'Ass',
  'Booty': 'Ass',
  'Pawg': 'Ass',
  'Twerk': 'Ass',
  'Anal': 'Ass',
  
  'Boobs': 'Boobs',
  'Big Tits': 'Boobs',
  'Tits': 'Boobs',
  'Natural Tits': 'Boobs',
  'Small Tits': 'Boobs',
  'Busty': 'Boobs',
  'Titty Drop': 'Boobs',
  'Topless': 'Boobs',
  'Bouncing Boobs': 'Boobs',
  'Nipples': 'Boobs',
  
  'Pussy': 'Pussy',
  'Spreading': 'Pussy',
  'Wet Pussy': 'Pussy',
  'Close Up Pussy': 'Pussy',
  'Shaved Pussy': 'Pussy',
  'Camel Toe': 'Pussy',
  
  'Feet': 'Feet',
  'Foot Fetish': 'Feet',
  'Soles': 'Feet',
  'Toes': 'Feet',
  
  'Striptease': 'Strip',
  'Strip': 'Strip',
  'Undressing': 'Strip',
  'Taking Off': 'Strip',
  
  'Full Body': 'Full Body',
  'Nude': 'Full Body',
  'Naked': 'Full Body',
  'Body': 'Full Body',
  'Petite': 'Full Body',
  'Curvy': 'Full Body',
  'Fit': 'Full Body',
  'Athletic': 'Full Body',
  
  'Blowjob': 'BJ',
  'Deepthroat': 'BJ',
  'Sucking': 'BJ',
  'Oral': 'BJ',
  
  'Lingerie': 'Lingerie',
  'Stockings': 'Lingerie',
  'Bikini': 'Lingerie',
  'Thong': 'Lingerie',
  
  'Masturbation': 'Solo',
  'Dildo': 'Solo',
  'Vibrator': 'Solo',
  'Fingering': 'Solo',
  'Orgasm': 'Solo',
  
  'POV': 'POV',
  'Doggy Style': 'Doggy',
  'Missionary': 'Missionary',
  'Cowgirl': 'Cowgirl',
  'Riding': 'Cowgirl',
  'Reverse Cowgirl': 'Cowgirl',
  'Creampie': 'Creampie',
  'Cumshot': 'Cumshot',
  'Facial': 'Cumshot',
};

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchJSON(url, token) {
  const headers = {
    'User-Agent': USER_AGENT,
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const res = await fetch(url, { headers });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`HTTP ${res.status}: ${text}`);
  }
  return res.json();
}

async function getToken() {
  console.log('🔑 Getting temporary token...');
  const data = await fetchJSON(`${BASE_URL}/auth/temporary`);
  console.log(`   Token obtained (expires in 24h)`);
  return data.token;
}

function mapContentFocus(tags) {
  if (!tags || tags.length === 0) return 'Other';
  
  for (const tag of tags) {
    const mapped = CONTENT_FOCUS_MAP[tag];
    if (mapped) return mapped;
  }
  return 'Other';
}

function formatDate(unixTimestamp) {
  const d = new Date(unixTimestamp * 1000);
  return d.toISOString().split('T')[0]; // YYYY-MM-DD
}

async function scrapeAccount(token, redditName, variations) {
  let username = null;
  let firstPage = null;
  
  // Try each variation
  for (const variation of variations) {
    try {
      console.log(`   Trying username: ${variation}...`);
      const url = `${BASE_URL}/users/${variation}/search?count=${PER_PAGE}&page=1&order=best`;
      firstPage = await fetchJSON(url, token);
      username = variation;
      console.log(`   ✅ Found! ${firstPage.total} gifs`);
      break;
    } catch (err) {
      if (err.message.includes('404')) {
        console.log(`   ❌ Not found: ${variation}`);
        await sleep(RATE_LIMIT_MS);
        continue;
      }
      throw err;
    }
  }
  
  if (!username || !firstPage) {
    console.log(`   ⚠️  No valid username found for ${redditName}`);
    return { totalGifs: 0, totalViews: 0, gifs: [], redgifsUsername: null };
  }
  
  const totalGifs = firstPage.total;
  const totalPages = firstPage.pages;
  let allGifs = [...firstPage.gifs];
  
  // Fetch remaining pages
  if (totalPages > 1) {
    for (let page = 2; page <= totalPages; page++) {
      await sleep(RATE_LIMIT_MS);
      console.log(`   📄 Page ${page}/${totalPages}...`);
      try {
        const url = `${BASE_URL}/users/${username}/search?count=${PER_PAGE}&page=${page}&order=best`;
        const data = await fetchJSON(url, token);
        allGifs.push(...data.gifs);
      } catch (err) {
        console.error(`   ⚠️  Error on page ${page}: ${err.message}`);
      }
    }
  }
  
  // Transform gifs
  const gifs = allGifs.map(gif => ({
    id: gif.id,
    url: `https://www.redgifs.com/watch/${gif.id}`,
    views: gif.views || 0,
    likes: gif.likes || 0,
    tags: gif.tags || [],
    niches: gif.niches || [],
    duration: gif.duration || 0,
    width: gif.width || 0,
    height: gif.height || 0,
    hasAudio: gif.hasAudio || false,
    createdAt: formatDate(gif.createDate),
    thumbnail: gif.urls?.thumbnail || gif.urls?.poster || '',
    poster: gif.urls?.poster || '',
    hdUrl: gif.urls?.hd || '',
    sdUrl: gif.urls?.sd || '',
    contentFocus: mapContentFocus(gif.tags),
  }));
  
  const totalViews = gifs.reduce((sum, g) => sum + g.views, 0);
  
  return {
    redgifsUsername: username,
    totalGifs: gifs.length,
    totalViews,
    gifs,
  };
}

async function main() {
  console.log('🎬 RedGIFs Inventory Scraper');
  console.log('============================\n');
  
  const token = await getToken();
  
  const inventory = {
    accounts: {},
    metadata: {
      scrapedAt: new Date().toISOString(),
      totalGifs: 0,
      totalViews: 0,
    },
  };
  
  for (const account of ACCOUNTS) {
    console.log(`\n📦 Scraping: ${account.reddit}`);
    await sleep(RATE_LIMIT_MS);
    
    try {
      const result = await scrapeAccount(token, account.reddit, account.variations);
      inventory.accounts[account.reddit] = result;
      inventory.metadata.totalGifs += result.totalGifs;
      inventory.metadata.totalViews += result.totalViews;
      
      console.log(`   📊 ${result.totalGifs} gifs, ${result.totalViews.toLocaleString()} total views`);
    } catch (err) {
      console.error(`   ❌ Error scraping ${account.reddit}: ${err.message}`);
      inventory.accounts[account.reddit] = {
        totalGifs: 0,
        totalViews: 0,
        gifs: [],
        error: err.message,
      };
    }
  }
  
  // Save to file
  const outPath = path.join(__dirname, '..', 'data', 'redgifs-inventory.json');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(inventory, null, 2));
  
  // Print summary
  console.log('\n\n📊 SUMMARY');
  console.log('==========');
  for (const [name, data] of Object.entries(inventory.accounts)) {
    const user = data.redgifsUsername ? ` (@${data.redgifsUsername})` : ' (NOT FOUND)';
    console.log(`  ${name}${user}: ${data.totalGifs} gifs, ${data.totalViews.toLocaleString()} views`);
  }
  console.log(`\n  TOTAL: ${inventory.metadata.totalGifs} gifs, ${inventory.metadata.totalViews.toLocaleString()} views`);
  console.log(`\n💾 Saved to: ${outPath}`);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
