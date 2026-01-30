import { NextResponse } from 'next/server';
import { sheetsClient } from '@/lib/google';

const REDDIT_SPREADSHEET_ID = '19Vq0rZqKYm36gBKR4yJUKIIqb0oE4AJd7wUzHc6gM5g';

function num(v: unknown) {
  const n = Number(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

export async function GET() {
  const sheets = await sheetsClient();

  // Get accounts from Accounts sheet
  const accountsRes = await sheets.spreadsheets.values.get({
    spreadsheetId: REDDIT_SPREADSHEET_ID,
    range: `'Accounts'!A2:H`,
    valueRenderOption: 'UNFORMATTED_VALUE',
  });

  const accounts = (accountsRes.data.values || []).map((r) => ({
    username: String(r[0] || ''),
    status: String(r[1] || ''),
    karma: num(r[2]),
    postKarma: num(r[3]),
    commentKarma: num(r[4]),
    lastChecked: String(r[5] || ''),
    notes: String(r[6] || ''),
  })).filter(a => a.username);

  // Get history from History sheet
  const historyRes = await sheets.spreadsheets.values.get({
    spreadsheetId: REDDIT_SPREADSHEET_ID,
    range: `'History'!A2:L`,
    valueRenderOption: 'UNFORMATTED_VALUE',
  });

  const posts = (historyRes.data.values || []).map((r) => ({
    date: String(r[0] || ''),
    account: String(r[1] || ''),
    subreddit: String(r[2] || ''),
    mediaUrl: String(r[3] || ''),
    redditUrl: String(r[4] || ''),
    score: num(r[5]),
    status: String(r[8] || ''),
    lastChecked: String(r[10] || ''),
  })).filter(p => p.account);

  // Calculate stats
  const totalKarma = accounts.reduce((sum, a) => sum + a.karma, 0);
  const activeAccounts = accounts.filter(a => a.status === 'live' || a.status === 'active').length;
  const totalPosts = posts.length;
  const totalScore = posts.reduce((sum, p) => sum + p.score, 0);
  const avgScore = totalPosts > 0 ? totalScore / totalPosts : 0;

  // Top subreddits
  const subCounts: Record<string, { posts: number; score: number }> = {};
  for (const p of posts) {
    const sub = p.subreddit || 'unknown';
    if (!subCounts[sub]) subCounts[sub] = { posts: 0, score: 0 };
    subCounts[sub].posts++;
    subCounts[sub].score += p.score;
  }
  const topSubs = Object.entries(subCounts)
    .map(([name, data]) => ({ name, ...data, avg: data.posts > 0 ? data.score / data.posts : 0 }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  // Recent posts
  const recentPosts = posts.slice(-20).reverse();

  return NextResponse.json({
    ok: true,
    stats: {
      totalAccounts: accounts.length,
      activeAccounts,
      totalKarma,
      totalPosts,
      totalScore,
      avgScore,
    },
    accounts,
    topSubs,
    recentPosts,
  });
}
