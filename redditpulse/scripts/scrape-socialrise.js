#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://app.social-rise.com/api/subreddits';
const COOKIE = 'SR_auth_token=b720c7f1d7beaa32%3A6e33fa723e30f898ec9dbd8e4bf3365a39e6881a63da0511475a8c57a66156db';
const PER_PAGE = 100;
const DELAY_MS = 500;
const BACKOFF_MS = 2000;
const MAX_RETRIES = 3;
const PROGRESS_INTERVAL = 50;
const OUTPUT_FILE = path.join(__dirname, '..', 'data', 'socialrise-subreddits.json');
const CHECKPOINT_FILE = path.join(__dirname, '..', 'data', 'socialrise-checkpoint.json');

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

function transformSubreddit(sub) {
  const rulesCount = sub.rules ? Object.keys(sub.rules).length : 0;
  const hasPostRequirements = !!(sub.post_requirements && Object.keys(sub.post_requirements).length > 0);
  return {
    id: sub.id,
    name: sub.name,
    subscribers: sub.subscribers,
    title: sub.title,
    description: sub.description || '',
    status: sub.status || null,
    verification: sub.verification ?? null,
    selling: sub.selling ?? null,
    watermark: sub.watermark ?? null,
    rules_count: rulesCount,
    has_post_requirements: hasPostRequirements,
  };
}

async function fetchPage(pageNum, retries = 0) {
  const url = `${BASE_URL}?page=${pageNum}&per_page=${PER_PAGE}`;
  try {
    const res = await fetch(url, {
      headers: { 'Cookie': COOKIE, 'Accept': 'application/json' },
    });
    if (res.status === 429) {
      console.warn(`  ⚠ Rate limited on page ${pageNum}, backing off ${BACKOFF_MS}ms...`);
      await sleep(BACKOFF_MS);
      if (retries < MAX_RETRIES) return fetchPage(pageNum, retries + 1);
      throw new Error('Rate limited after retries');
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return json.data || [];
  } catch (err) {
    if (retries < MAX_RETRIES) {
      console.warn(`  ⚠ Error page ${pageNum} (attempt ${retries + 1}): ${err.message}. Retrying...`);
      await sleep(BACKOFF_MS);
      return fetchPage(pageNum, retries + 1);
    }
    console.error(`  ✗ Failed page ${pageNum} after ${MAX_RETRIES} retries: ${err.message}. Skipping.`);
    return null;
  }
}

function loadCheckpoint() {
  try {
    if (fs.existsSync(CHECKPOINT_FILE)) {
      const cp = JSON.parse(fs.readFileSync(CHECKPOINT_FILE, 'utf8'));
      console.log(`📂 Resuming from checkpoint: page ${cp.lastPage + 1}, ${cp.count} records so far`);
      return cp;
    }
  } catch {}
  return null;
}

function saveCheckpoint(lastPage, count) {
  fs.writeFileSync(CHECKPOINT_FILE, JSON.stringify({ lastPage, count, timestamp: new Date().toISOString() }));
}

async function main() {
  console.log('🚀 Social Rise Subreddit Scraper');
  console.log(`   Output: ${OUTPUT_FILE}`);
  console.log(`   Delay: ${DELAY_MS}ms between requests\n`);

  // Determine total pages from first request
  const firstRes = await fetch(`${BASE_URL}?page=1&per_page=${PER_PAGE}`, {
    headers: { 'Cookie': COOKIE, 'Accept': 'application/json' },
  });
  const firstJson = await firstRes.json();
  const totalRecords = firstJson.total || firstJson.meta?.total || 108318;
  const totalPages = Math.ceil(totalRecords / PER_PAGE);
  console.log(`📊 Total records: ${totalRecords}, Pages: ${totalPages}\n`);

  // Check for checkpoint to resume
  const checkpoint = loadCheckpoint();
  let allSubreddits = [];
  let startPage = 1;
  let failedPages = [];

  if (checkpoint) {
    // Load existing data
    if (fs.existsSync(OUTPUT_FILE)) {
      allSubreddits = JSON.parse(fs.readFileSync(OUTPUT_FILE, 'utf8'));
    }
    startPage = checkpoint.lastPage + 1;
  } else {
    // Process first page we already fetched
    const firstPageData = (firstJson.data || []).map(transformSubreddit);
    allSubreddits.push(...firstPageData);
    console.log(`✓ Page 1/${totalPages} — ${allSubreddits.length} records`);
    startPage = 2;
    saveCheckpoint(1, allSubreddits.length);
  }

  const startTime = Date.now();

  for (let page = startPage; page <= totalPages; page++) {
    await sleep(DELAY_MS);
    const data = await fetchPage(page);
    
    if (data === null) {
      failedPages.push(page);
      continue;
    }

    if (data.length === 0) {
      console.log(`\n📭 Empty page ${page} — reached end of data`);
      break;
    }

    const transformed = data.map(transformSubreddit);
    allSubreddits.push(...transformed);

    if (page % PROGRESS_INTERVAL === 0 || page === totalPages) {
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(0);
      const pct = ((page / totalPages) * 100).toFixed(1);
      const eta = ((totalPages - page) * (DELAY_MS + 200) / 1000 / 60).toFixed(1);
      console.log(`✓ Page ${page}/${totalPages} (${pct}%) — ${allSubreddits.length} records — ${elapsed}s elapsed — ~${eta}min remaining`);
      
      // Save checkpoint + intermediate data every progress interval
      fs.writeFileSync(OUTPUT_FILE, JSON.stringify(allSubreddits));
      saveCheckpoint(page, allSubreddits.length);
    }
  }

  // Final save (pretty printed)
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(allSubreddits));
  
  // Clean up checkpoint
  if (fs.existsSync(CHECKPOINT_FILE)) fs.unlinkSync(CHECKPOINT_FILE);

  const elapsed = ((Date.now() - startTime) / 1000 / 60).toFixed(1);
  console.log(`\n✅ Done! ${allSubreddits.length} subreddits saved to ${OUTPUT_FILE}`);
  console.log(`   Time: ${elapsed} minutes`);
  if (failedPages.length > 0) {
    console.log(`   ⚠ Failed pages (${failedPages.length}): ${failedPages.join(', ')}`);
  }
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
