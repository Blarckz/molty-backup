#!/usr/bin/env node

/**
 * SharingSocials Click Snapshot
 * 
 * Polls the SharingSocials API and stores daily click counts.
 * By comparing consecutive days, we can derive "clicks per day" deltas.
 * 
 * Usage: node click-snapshot.js
 * 
 * Data source: GET /api/v1/links?limit=100  (cumulative clicks + uniqueClicks)
 * No time-series endpoints exist — this script IS the time-series builder.
 * 
 * Output: redditpulse/data/click-snapshots.json
 */

const fs = require('fs');
const path = require('path');

const API_BASE = 'https://sharingsocials.com/api/v1';
const API_KEY = fs.readFileSync(
  path.join(process.env.HOME, '.clawdbot/secrets/sharingsocials-api-key.txt'),
  'utf-8'
).trim();

const SNAPSHOT_FILE = path.join(__dirname, '..', 'data', 'click-snapshots.json');

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

async function fetchLinks() {
  const res = await fetch(`${API_BASE}/links?limit=100`, {
    headers: { 'Authorization': `Bearer ${API_KEY}` },
  });
  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }
  const body = await res.json();
  if (!body.success) {
    throw new Error(`API returned success=false`);
  }
  return body.data;
}

async function fetchLinkDetails(linkId) {
  const res = await fetch(`${API_BASE}/links/${linkId}`, {
    headers: { 'Authorization': `Bearer ${API_KEY}` },
  });
  if (!res.ok) return null;
  const body = await res.json();
  if (!body.success) return null;
  return body.data;
}

function loadSnapshots() {
  try {
    const raw = fs.readFileSync(SNAPSHOT_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return { snapshots: {}, metadata: { created: new Date().toISOString(), lastRun: null } };
  }
}

function saveSnapshots(data) {
  data.metadata.lastRun = new Date().toISOString();
  fs.writeFileSync(SNAPSHOT_FILE, JSON.stringify(data, null, 2));
}

function calculateDeltas(snapshots, today) {
  const dates = Object.keys(snapshots).sort();
  const todayIdx = dates.indexOf(today);
  if (todayIdx < 1) return null; // Need at least 2 days

  const yesterday = dates[todayIdx - 1];
  const todayData = snapshots[today];
  const yesterdayData = snapshots[yesterday];

  const deltas = [];
  for (const link of todayData) {
    const prevLink = yesterdayData.find(l => l.linkId === link.linkId);
    if (prevLink) {
      deltas.push({
        linkId: link.linkId,
        path: link.path,
        clickDelta: link.clicks - prevLink.clicks,
        uniqueClickDelta: link.uniqueClicks - prevLink.uniqueClicks,
        // Also include sub-link deltas
        subLinkDeltas: (link.subLinks || []).map(sl => {
          const prevSl = (prevLink.subLinks || []).find(p => p.id === sl.id);
          return {
            id: sl.id,
            title: sl.title,
            type: sl.type,
            clickDelta: prevSl ? sl.clicks - prevSl.clicks : sl.clicks,
            uniqueClickDelta: prevSl ? sl.uniqueClicks - prevSl.uniqueClicks : sl.uniqueClicks,
          };
        }),
      });
    }
  }
  return { from: yesterday, to: today, deltas };
}

async function main() {
  console.log(`📸 Click Snapshot — ${todayISO()}`);
  console.log(`   Fetching links from SharingSocials API...`);

  const links = await fetchLinks();
  console.log(`   Found ${links.length} links`);

  const today = todayISO();
  const data = loadSnapshots();

  // Build today's snapshot
  const snapshot = [];
  for (const link of links) {
    const entry = {
      linkId: link.id,
      path: link.path,
      clicks: link.clicks,
      uniqueClicks: link.uniqueClicks,
      type: link.type,
      isEnabled: link.isEnabled,
      name: link.landingPage?.name || null,
    };

    // Fetch detailed sub-link data (OF links, social links with their own click counts)
    const details = await fetchLinkDetails(link.id);
    if (details?.relatedLinks) {
      entry.subLinks = details.relatedLinks.map(rl => ({
        id: rl.id,
        url: rl.url,
        title: rl.title,
        type: rl.type,
        clicks: rl.clicks,
        uniqueClicks: rl.uniqueClicks,
      }));
    }

    snapshot.push(entry);
  }

  // Store
  data.snapshots[today] = snapshot;
  saveSnapshots(data);

  // Report
  console.log(`\n   ✅ Snapshot saved to ${SNAPSHOT_FILE}`);
  console.log(`   📊 Snapshot dates: ${Object.keys(data.snapshots).sort().join(', ')}`);
  console.log(`\n   Link Summary:`);

  let totalClicks = 0;
  let totalUnique = 0;
  for (const link of snapshot) {
    totalClicks += link.clicks;
    totalUnique += link.uniqueClicks;
    if (link.clicks > 0) {
      console.log(`   • ${link.path}: ${link.clicks.toLocaleString()} clicks (${link.uniqueClicks.toLocaleString()} unique)`);
      if (link.subLinks) {
        for (const sl of link.subLinks) {
          if (sl.clicks > 0) {
            console.log(`     ↳ ${sl.type}: ${sl.clicks.toLocaleString()} clicks — ${sl.title || sl.url}`);
          }
        }
      }
    }
  }
  console.log(`\n   Total: ${totalClicks.toLocaleString()} clicks (${totalUnique.toLocaleString()} unique)`);

  // Calculate deltas if we have previous data
  const deltaResult = calculateDeltas(data.snapshots, today);
  if (deltaResult) {
    console.log(`\n   📈 Daily Deltas (${deltaResult.from} → ${deltaResult.to}):`);
    for (const d of deltaResult.deltas) {
      if (d.clickDelta !== 0) {
        console.log(`   • ${d.path}: +${d.clickDelta} clicks (+${d.uniqueClickDelta} unique)`);
      }
    }
  } else {
    console.log(`\n   ℹ️  First snapshot — deltas will be available after tomorrow's run.`);
  }
}

main().catch(err => {
  console.error('❌ Snapshot failed:', err.message);
  process.exit(1);
});
