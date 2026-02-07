#!/usr/bin/env node
/**
 * RedditPulse Database Seeder
 * Seeds all 12+ tables from JSON data files
 */

import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { config } from 'dotenv';

// Load .env
const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: join(__dirname, '..', '.env') });

const DATA_DIR = join(__dirname, '..', 'data');

// Prisma v7 requires a driver adapter
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

function loadJson(filename) {
  const path = join(DATA_DIR, filename);
  return JSON.parse(readFileSync(path, 'utf-8'));
}

function log(msg) {
  console.log(`[seed] ${msg}`);
}

// ─── 1. Seed Subreddits (from subreddits-tagged.json + subreddit-database.json) ───
async function seedSubreddits() {
  log('Loading subreddits-tagged.json...');
  const tagged = loadJson('subreddits-tagged.json');
  
  log('Loading subreddit-database.json...');
  const dbEntries = loadJson('subreddit-database.json');
  
  // Build lookup from subreddit-database for enrichment
  const dbMap = new Map();
  for (const entry of dbEntries) {
    dbMap.set(entry.name.toLowerCase(), entry);
  }
  
  log(`Preparing ${tagged.length} subreddits...`);
  
  // Batch insert in chunks
  const BATCH_SIZE = 1000;
  let inserted = 0;
  
  for (let i = 0; i < tagged.length; i += BATCH_SIZE) {
    const batch = tagged.slice(i, i + BATCH_SIZE);
    
    const values = batch.map(sub => {
      const db = dbMap.get(sub.name.toLowerCase());
      const meta = sub.meta || {};
      
      return {
        name: sub.name,
        displayName: sub.title || null,
        subscribers: sub.subscribers || null,
        isNsfw: sub.nsfw === true,
        description: sub.description || null,
        status: sub.status || null,
        title: sub.title || null,
        tags: sub.tags || [],
        verification: sub.verification ?? null,
        selling: sub.selling ?? null,
        watermark: sub.watermark ?? null,
        rulesCount: sub.rules_count ?? null,
        verificationRequired: meta.verificationRequired === true,
        selfPromoFriendly: meta.selfPromoFriendly === true,
        originalContentOnly: meta.originalContentOnly === true,
        noMen: meta.noMen === true,
        // Enrichment from subreddit-database
        postsPerDay: db?.postsPerDay ?? null,
        avgPostScore: db?.avgUpvotes ? parseFloat(String(db.avgUpvotes)) : null,
        topPostScore: db?.topPostScore ?? null,
        lowestPostScore: db?.lowestPostScore ?? null,
        uniquePosters30d: db?.uniquePosters30d ?? null,
        modStrictness: db?.modStrictness ?? null,
        removalRate: db?.removalRate ?? null,
        saturation: db?.saturation ?? null,
        peakHour1: db?.peak1 ?? null,
        peakHour2: db?.peak2 ?? null,
        modActivityPattern: db?.modActivityPattern ?? null,
        isGatedOrDead: db?.isGatedOrDead === true,
      };
    });

    // Use createMany with skipDuplicates for speed
    await prisma.subreddit.createMany({
      data: values,
      skipDuplicates: true,
    });
    
    inserted += batch.length;
    if (inserted % 10000 === 0 || inserted === tagged.length) {
      log(`  Subreddits: ${inserted}/${tagged.length}`);
    }
  }
  
  const count = await prisma.subreddit.count();
  log(`✓ Subreddits: ${count} rows`);
  return count;
}

// ─── 2. Seed SubredditRules (from sub-rules.json) ───
async function seedSubredditRules() {
  log('Loading sub-rules.json...');
  const rules = loadJson('sub-rules.json');
  const subNames = Object.keys(rules);
  log(`Preparing ${subNames.length} subreddit rules...`);
  
  // Look up subreddit IDs (case-insensitive via lowercase map)
  const allSubs = await prisma.subreddit.findMany({
    select: { id: true, name: true },
  });
  const subIdMap = new Map(allSubs.map(s => [s.name.toLowerCase(), s.id]));
  
  const data = [];
  for (const [name, rule] of Object.entries(rules)) {
    const subredditId = subIdMap.get(name.toLowerCase());
    if (!subredditId) {
      log(`  Rule skip: "${name}" not found in subreddits`);
      continue;
    }
    
    data.push({
      subredditId,
      source: rule.source || null,
      rulesCount: rule.rules_count ?? null,
      hasPostRequirements: rule.has_post_requirements === true,
      descriptionSnippet: rule.description_snippet || null,
      rawScores: rule.raw_scores || null,
      parsed: rule.parsed || null,
      fetchedAt: rule.fetched_at ? new Date(rule.fetched_at) : null,
    });
  }
  
  await prisma.subredditRule.createMany({
    data,
    skipDuplicates: true,
  });
  
  const count = await prisma.subredditRule.count();
  log(`✓ SubredditRules: ${count} rows`);
  return count;
}

// ─── 3. Seed Moderators & SubredditModerator (from mod-network.json) ───
async function seedModNetwork() {
  log('Loading mod-network.json...');
  const network = loadJson('mod-network.json');
  
  const { subreddits: subMods, moderators: modSubs, modClassification } = network;
  const botSet = new Set(modClassification?.bots || []);
  const cqsBotSet = new Set(modClassification?.cqsBots || []);
  
  // Collect all unique moderator usernames
  const allMods = new Set();
  for (const mods of Object.values(subMods)) {
    for (const mod of mods) {
      allMods.add(mod);
    }
  }
  
  log(`Creating ${allMods.size} moderators...`);
  
  // Count subs per mod from modSubs
  const modSubCount = new Map();
  if (modSubs) {
    for (const [mod, subs] of Object.entries(modSubs)) {
      modSubCount.set(mod, Array.isArray(subs) ? subs.length : 0);
    }
  }
  
  // Create moderators
  const modData = [...allMods].map(username => ({
    username,
    isBot: botSet.has(username),
    isCqsBot: cqsBotSet.has(username),
    subredditCount: modSubCount.get(username) || 0,
  }));
  
  await prisma.moderator.createMany({
    data: modData,
    skipDuplicates: true,
  });
  
  // Get moderator IDs
  const mods = await prisma.moderator.findMany({
    select: { id: true, username: true },
  });
  const modIdMap = new Map(mods.map(m => [m.username, m.id]));
  
  // Get all subreddit IDs (case-insensitive)
  const subs = await prisma.subreddit.findMany({
    select: { id: true, name: true },
  });
  const subIdMap = new Map(subs.map(s => [s.name.toLowerCase(), s.id]));
  
  // Create junction records
  const junctionData = [];
  for (const [subName, modList] of Object.entries(subMods)) {
    const subredditId = subIdMap.get(subName.toLowerCase());
    if (!subredditId) continue;
    
    for (const modUsername of modList) {
      const moderatorId = modIdMap.get(modUsername);
      if (!moderatorId) continue;
      
      junctionData.push({ subredditId, moderatorId });
    }
  }
  
  log(`Creating ${junctionData.length} subreddit-moderator links...`);
  await prisma.subredditModerator.createMany({
    data: junctionData,
    skipDuplicates: true,
  });
  
  const modCount = await prisma.moderator.count();
  const linkCount = await prisma.subredditModerator.count();
  log(`✓ Moderators: ${modCount} rows`);
  log(`✓ SubredditModerator links: ${linkCount} rows`);
  return { modCount, linkCount };
}

// ─── 4. Seed ContentItems (from content-inventory.json + redgifs-inventory.json) ───
async function seedContentItems() {
  log('Loading content-inventory.json...');
  const inventory = loadJson('content-inventory.json');
  
  log('Loading redgifs-inventory.json...');
  const redgifs = loadJson('redgifs-inventory.json');
  
  // Build a map from redgifs-inventory for enrichment (has more fields)
  const redgifsMap = new Map();
  for (const [accountName, accountData] of Object.entries(redgifs.accounts)) {
    for (const gif of accountData.gifs) {
      redgifsMap.set(gif.id, gif);
    }
  }
  
  // Start with content-inventory items (385 items)
  const seenIds = new Set();
  const data = [];
  
  for (const item of inventory.inventory) {
    const rg = redgifsMap.get(item.id);
    seenIds.add(item.id);
    
    data.push({
      id: item.id,
      url: item.url,
      account: item.account,
      tags: item.tags || [],
      contentFocus: rg?.contentFocus || null,
      views: item.views ?? 0,
      likes: item.likes ?? 0,
      duration: item.duration ?? null,
      width: rg?.width ?? null,
      height: rg?.height ?? null,
      thumbnail: item.thumbnail || rg?.thumbnail || null,
      poster: rg?.poster || null,
      hdUrl: rg?.hdUrl || null,
      sdUrl: rg?.sdUrl || null,
      hasAudio: item.hasAudio ?? rg?.hasAudio ?? false,
      publishedAt: rg?.createdAt ? new Date(rg.createdAt) : null,
    });
  }
  
  // Add redgifs items not in content-inventory
  for (const [accountName, accountData] of Object.entries(redgifs.accounts)) {
    for (const gif of accountData.gifs) {
      if (seenIds.has(gif.id)) continue;
      seenIds.add(gif.id);
      
      data.push({
        id: gif.id,
        url: gif.url,
        account: accountData.redgifsUsername || accountName,
        tags: gif.tags || [],
        contentFocus: gif.contentFocus || null,
        views: gif.views ?? 0,
        likes: gif.likes ?? 0,
        duration: gif.duration ?? null,
        width: gif.width ?? null,
        height: gif.height ?? null,
        thumbnail: gif.thumbnail || null,
        poster: gif.poster || null,
        hdUrl: gif.hdUrl || null,
        sdUrl: gif.sdUrl || null,
        hasAudio: gif.hasAudio ?? false,
        publishedAt: gif.createdAt ? new Date(gif.createdAt) : null,
      });
    }
  }
  
  log(`Inserting ${data.length} content items...`);
  await prisma.contentItem.createMany({
    data,
    skipDuplicates: true,
  });
  
  const count = await prisma.contentItem.count();
  log(`✓ ContentItems: ${count} rows`);
  return count;
}

// ─── 5. Seed TitleTemplates (from title-templates.json) ───
async function seedTitleTemplates() {
  log('Loading title-templates.json...');
  const templates = loadJson('title-templates.json');
  const subNames = Object.keys(templates);
  
  // Look up subreddit IDs (case-insensitive)
  const subs = await prisma.subreddit.findMany({
    select: { id: true, name: true },
  });
  const subIdMap = new Map(subs.map(s => [s.name.toLowerCase(), s.id]));
  
  const data = [];
  for (const [name, tmpl] of Object.entries(templates)) {
    const subredditId = subIdMap.get(name.toLowerCase());
    if (!subredditId) continue;
    
    data.push({
      subredditId,
      avgTopScore: tmpl.avgTopScore ?? null,
      avgTitleLength: tmpl.avgTitleLength ?? null,
      focus: tmpl.focus || null,
      patterns: tmpl.patterns || [],
      templates: tmpl.templates || [],
      topTitles: tmpl.topTitles || [],
    });
  }
  
  log(`Inserting ${data.length} title templates...`);
  await prisma.titleTemplate.createMany({
    data,
    skipDuplicates: true,
  });
  
  const count = await prisma.titleTemplate.count();
  log(`✓ TitleTemplates: ${count} rows`);
  return count;
}

// ─── 6. Seed ClickSnapshots (from click-snapshots.json) ───
async function seedClickSnapshots() {
  log('Loading click-snapshots.json...');
  const clicks = loadJson('click-snapshots.json');
  
  const data = [];
  for (const [date, snapshots] of Object.entries(clicks.snapshots)) {
    for (const snap of snapshots) {
      data.push({
        snapshotDate: new Date(date),
        linkId: snap.linkId,
        path: snap.path,
        name: snap.name || null,
        clicks: snap.clicks ?? 0,
        uniqueClicks: snap.uniqueClicks ?? 0,
        type: snap.type || null,
        isEnabled: snap.isEnabled ?? true,
        subLinks: snap.subLinks || null,
      });
    }
  }
  
  log(`Inserting ${data.length} click snapshots...`);
  await prisma.clickSnapshot.createMany({
    data,
    skipDuplicates: true,
  });
  
  const count = await prisma.clickSnapshot.count();
  log(`✓ ClickSnapshots: ${count} rows`);
  return count;
}

// ─── 7. Seed AccountSubreddits (from account-subs.json) ───
async function seedAccountSubreddits() {
  log('Loading account-subs.json...');
  const accountSubs = loadJson('account-subs.json');
  
  // Look up subreddit IDs (case-insensitive)
  const subs = await prisma.subreddit.findMany({
    select: { id: true, name: true },
  });
  const subIdMap = new Map(subs.map(s => [s.name.toLowerCase(), s.id]));
  
  const data = [];
  for (const account of accountSubs.accounts) {
    for (const subName of account.subs) {
      const subredditId = subIdMap.get(subName.toLowerCase());
      if (!subredditId) continue;
      
      data.push({
        username: account.username,
        subredditId,
        color: account.color || null,
        status: account.status || null,
      });
    }
  }
  
  log(`Inserting ${data.length} account-subreddit links...`);
  await prisma.accountSubreddit.createMany({
    data,
    skipDuplicates: true,
  });
  
  const count = await prisma.accountSubreddit.count();
  log(`✓ AccountSubreddits: ${count} rows`);
  return count;
}

// ─── Main ───
async function main() {
  console.log('═══════════════════════════════════════');
  console.log('  RedditPulse Database Seeder');
  console.log('═══════════════════════════════════════');
  
  const start = Date.now();
  
  try {
    // Clear existing data (in reverse dependency order)
    log('Clearing existing data...');
    await prisma.accountSubreddit.deleteMany();
    await prisma.clickSnapshot.deleteMany();
    await prisma.titleTemplate.deleteMany();
    await prisma.contentItem.deleteMany();
    await prisma.subredditModerator.deleteMany();
    await prisma.moderator.deleteMany();
    await prisma.subredditRule.deleteMany();
    await prisma.subredditStats.deleteMany();
    await prisma.subreddit.deleteMany();
    log('✓ Cleared all seeded tables');
    
    // Seed in dependency order
    await seedSubreddits();
    await seedSubredditRules();
    await seedModNetwork();
    await seedContentItems();
    await seedTitleTemplates();
    await seedClickSnapshots();
    await seedAccountSubreddits();
    
    // Final counts
    console.log('\n═══════════════════════════════════════');
    console.log('  Final Row Counts');
    console.log('═══════════════════════════════════════');
    
    const counts = {
      User: await prisma.user.count(),
      RedditAccount: await prisma.redditAccount.count(),
      KarmaSnapshot: await prisma.karmaSnapshot.count(),
      Post: await prisma.post.count(),
      PostScore: await prisma.postScore.count(),
      RedgifsSnapshot: await prisma.redgifsSnapshot.count(),
      PostRemoval: await prisma.postRemoval.count(),
      Subreddit: await prisma.subreddit.count(),
      SubredditStats: await prisma.subredditStats.count(),
      SubredditRule: await prisma.subredditRule.count(),
      Moderator: await prisma.moderator.count(),
      SubredditModerator: await prisma.subredditModerator.count(),
      ContentItem: await prisma.contentItem.count(),
      TitleTemplate: await prisma.titleTemplate.count(),
      ClickSnapshot: await prisma.clickSnapshot.count(),
      AccountSubreddit: await prisma.accountSubreddit.count(),
      Alert: await prisma.alert.count(),
      ApiUsage: await prisma.apiUsage.count(),
      AccountScan: await prisma.accountScan.count(),
    };
    
    let totalRows = 0;
    for (const [model, count] of Object.entries(counts)) {
      const status = count > 0 ? '✓' : '○';
      console.log(`  ${status} ${model.padEnd(22)} ${String(count).padStart(8)}`);
      totalRows += count;
    }
    
    console.log('  ─────────────────────────────────');
    console.log(`  Total rows:              ${String(totalRows).padStart(8)}`);
    
    const elapsed = ((Date.now() - start) / 1000).toFixed(1);
    console.log(`\n  Done in ${elapsed}s`);
    
  } catch (error) {
    console.error('[seed] ERROR:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main();
