#!/usr/bin/env node
/**
 * Scrape SocialRise API — all NSFW subreddits
 * Their API is open, no auth needed
 */
const fs = require('fs');
const path = require('path');

const OUTPUT = path.join(__dirname, '../data/socialrise-nsfw-full.json');
const PER_PAGE = 100;
const DELAY_MS = 1000; // polite

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function main() {
  let page = 1;
  let allSubs = [];
  let totalPages = null;
  
  console.log('Scraping SocialRise API...');
  
  while (true) {
    const url = `https://app.social-rise.com/api/subreddits?page=${page}&per_page=${PER_PAGE}`;
    try {
      const resp = await fetch(url, { headers: { 'Accept': 'application/json' } });
      if (!resp.ok) {
        console.log(`Page ${page}: HTTP ${resp.status}`);
        break;
      }
      const json = await resp.json();
      const subs = json.data || [];
      
      if (!totalPages && json.meta) {
        totalPages = json.meta.last_page || json.last_page;
        console.log(`Total pages: ${totalPages}, total subs: ${json.meta?.total || '?'}`);
      }
      if (!totalPages && json.last_page) {
        totalPages = json.last_page;
        console.log(`Total pages: ${totalPages}, total: ${json.total || '?'}`);
      }
      
      if (subs.length === 0) break;
      
      allSubs.push(...subs);
      console.log(`Page ${page}/${totalPages || '?'}: +${subs.length} subs (total: ${allSubs.length})`);
      
      if (totalPages && page >= totalPages) break;
      
      page++;
      await sleep(DELAY_MS);
    } catch (e) {
      console.log(`Page ${page} error: ${e.message}`);
      break;
    }
  }
  
  fs.writeFileSync(OUTPUT, JSON.stringify(allSubs, null, 0));
  console.log(`\n✅ Done! ${allSubs.length} subs saved to ${OUTPUT}`);
  console.log(`File size: ${(fs.statSync(OUTPUT).size / 1024 / 1024).toFixed(1)}MB`);
}

main().catch(e => { console.error(e); process.exit(1); });
