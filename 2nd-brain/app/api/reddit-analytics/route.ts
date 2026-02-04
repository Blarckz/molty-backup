import { NextResponse } from 'next/server';
import { sheetsClient } from '@/lib/google';

const REDDIT_SPREADSHEET_ID = '19Vq0rZqKYm36gBKR4yJUKIIqb0oE4AJd7wUzHc6gM5g';

function num(v: unknown) {
  const n = Number(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

// Parse European date format: DD.MM.YYYY. or DD.MM.YYYY
function parseEuroDate(dateStr: string): Date {
  const cleaned = dateStr.replace(/\.$/, '').trim();
  const parts = cleaned.split('.');
  if (parts.length >= 3) {
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1; // JS months are 0-indexed
    const year = parseInt(parts[2], 10);
    if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
      return new Date(year, month, day);
    }
  }
  return new Date(0); // fallback to epoch if parse fails
}

export async function GET() {
  const sheets = await sheetsClient();

  // Get accounts from ACCOUNTS sheet
  // Columns: account(0), of_tracking_link(1), infloww_pipeline(2), status(3), 
  //          link_karma(4), comment_karma(5), total_karma(6), reddit_created_utc(7), karma_checked_at(8)
  const accountsRes = await sheets.spreadsheets.values.get({
    spreadsheetId: REDDIT_SPREADSHEET_ID,
    range: `'ACCOUNTS'!A2:Z`,
    valueRenderOption: 'UNFORMATTED_VALUE',
  });

  const accounts = (accountsRes.data.values || []).map((r) => {
    // Calculate account age from reddit_created_utc (Unix timestamp)
    const createdUtc = num(r[7]);
    const ageInDays = createdUtc ? Math.floor((Date.now() / 1000 - createdUtc) / 86400) : undefined;
    
    const account = {
      username: String(r[0] || ''),
      status: String(r[3] || ''),           // Column 3: status
      karma: num(r[6]),                      // Column 6: total_karma
      postKarma: num(r[4]),                  // Column 4: link_karma
      commentKarma: num(r[5]),               // Column 5: comment_karma
      lastChecked: String(r[8] || ''),       // Column 8: karma_checked_at
      notes: String(r[1] || ''),             // Column 1: of_tracking_link (use as notes/reference)
      lastPostDate: undefined as string | undefined,
      age: ageInDays,
      
      // Health metrics will be calculated later
      inactivityDays: 0,
      shadowbanRisk: 'low' as const,
      healthScore: 0,
    };
    
    return account;
  }).filter(a => a.username);

  // Get history from History sheet
  const historyRes = await sheets.spreadsheets.values.get({
    spreadsheetId: REDDIT_SPREADSHEET_ID,
    range: `'History'!A2:Z`, // Extended range to capture more fields
    valueRenderOption: 'UNFORMATTED_VALUE',
  });

  const posts = (historyRes.data.values || []).map((r) => {
    // Basic post data
    const post = {
      date: String(r[0] || ''),
      account: String(r[1] || ''),
      subreddit: String(r[2] || ''),
      mediaUrl: String(r[3] || ''),
      redditUrl: String(r[4] || ''),
      score: num(r[5]),
      title: r[6] ? String(r[6]) : undefined,
      commentCount: r[7] ? num(r[7]) : undefined,
      status: String(r[8] || ''),
      category: r[9] ? String(r[9]) : undefined,
      lastChecked: String(r[10] || ''),
    };
    
    return post;
  }).filter(p => p.account);

  // Get karma history (if it exists)
  let karmaHistory: any[] = [];
  try {
    const karmaHistoryRes = await sheets.spreadsheets.values.get({
      spreadsheetId: REDDIT_SPREADSHEET_ID,
      range: `'KarmaHistory'!A2:D`,
      valueRenderOption: 'UNFORMATTED_VALUE',
    });
    
    karmaHistory = (karmaHistoryRes.data.values || []).map((r) => ({
      date: String(r[0] || ''),
      username: String(r[1] || ''),
      karma: num(r[2]),
    })).filter(h => h.username && h.date);
  } catch (err) {
    // Sheet may not exist, just continue with empty history
    console.log('KarmaHistory sheet not found, continuing without karma history data');
  }
  
  // Calculate account health metrics
  const updatedAccounts = accounts.map(account => {
    // Find latest posts for this account
    const accountPosts = posts.filter(p => p.account === account.username);
    
    // Get last post date if not provided
    if (!account.lastPostDate && accountPosts.length > 0) {
      const sortedPosts = [...accountPosts].sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
      account.lastPostDate = sortedPosts[0].date;
    }
    
    // Calculate days since last activity
    const inactivityDays = (() => {
      if (!account.lastPostDate) return 30; // Default if unknown
      
      const lastPost = new Date(account.lastPostDate);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - lastPost.getTime());
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    })();
    
    // Determine shadowban risk
    const shadowbanRisk = (() => {
      if (account.status.toLowerCase().includes('shadow') || 
          account.status.toLowerCase().includes('banned')) {
        return 'high' as const;
      }
      
      // Check post:karma ratio (low ratio might indicate shadowban)
      if (accountPosts.length > 5) {
        const totalPostScore = accountPosts.reduce((sum, p) => sum + p.score, 0);
        const avgScore = totalPostScore / accountPosts.length;
        
        if (avgScore < 2 && account.karma > 100) {
          return 'medium' as const;
        }
      }
      
      // Check recent post performance
      const recentPosts = accountPosts
        .filter(p => {
          try {
            const postDate = new Date(p.date);
            const now = new Date();
            const diffDays = Math.ceil(Math.abs(now.getTime() - postDate.getTime()) / (1000 * 60 * 60 * 24));
            return diffDays <= 30; // Posts within last 30 days
          } catch (e) {
            return false;
          }
        });
      
      if (recentPosts.length >= 3) {
        const recentScores = recentPosts.map(p => p.score);
        const avgRecentScore = recentScores.reduce((a, b) => a + b, 0) / recentScores.length;
        
        if (avgRecentScore < 1) {
          return 'medium' as const;
        }
      }
      
      return 'low' as const;
    })();
    
    // Calculate health score
    const healthScore = (() => {
      let score = 100;
      
      // Deduct for status issues
      if (account.status.toLowerCase().includes('banned') || 
          account.status.toLowerCase().includes('suspend')) {
        score -= 100;
      } else if (account.status.toLowerCase().includes('warn') || 
                account.status.toLowerCase().includes('restrict')) {
        score -= 50;
      } else if (account.status.toLowerCase() !== 'live' && 
                account.status.toLowerCase() !== 'active') {
        score -= 25;
      }
      
      // Deduct for shadowban risk
      if (shadowbanRisk === 'high') score -= 50;
      if (shadowbanRisk === 'medium') score -= 25;
      
      // Deduct for inactivity
      if (inactivityDays > 30) score -= 15;
      if (inactivityDays > 14) score -= 10;
      if (inactivityDays > 7) score -= 5;
      
      // Deduct for low karma
      if (account.karma < 100) score -= 10;
      
      return Math.max(0, Math.min(100, score));
    })();
    
    return {
      ...account,
      inactivityDays,
      shadowbanRisk,
      healthScore,
    };
  });

  // Calculate post performance metrics
  const enhancedPosts = posts.map(post => {
    // Calculate additional metrics if needed
    return post;
  });
  
  // Top subreddits with success metrics
  const subStats: Record<string, { 
    posts: number; 
    score: number;
    successRate: number;
    commentCount: number;
  }> = {};
  
  for (const p of posts) {
    const sub = p.subreddit || 'unknown';
    if (!subStats[sub]) {
      subStats[sub] = { 
        posts: 0, 
        score: 0,
        successRate: 0,
        commentCount: 0
      };
    }
    
    subStats[sub].posts++;
    subStats[sub].score += p.score;
    
    if (p.score > 0) {
      subStats[sub].successRate++;
    }
    
    if (p.commentCount) {
      subStats[sub].commentCount += p.commentCount;
    }
  }
  
  const topSubs = Object.entries(subStats)
    .map(([name, data]) => ({ 
      name, 
      posts: data.posts, 
      score: data.score, 
      avg: data.posts > 0 ? data.score / data.posts : 0,
      successRate: Math.round((data.successRate / data.posts) * 100),
      avgComments: data.posts > 0 ? Math.round(data.commentCount / data.posts) : 0
    }))
    .sort((a, b) => b.score - a.score);

  // Basic stats
  const totalKarma = accounts.reduce((sum, a) => sum + a.karma, 0);
  const activeAccounts = accounts.filter(a => a.status.toLowerCase() === 'live' || a.status.toLowerCase() === 'active').length;
  const totalPosts = posts.length;
  const totalScore = posts.reduce((sum, p) => sum + p.score, 0);
  const avgScore = totalPosts > 0 ? totalScore / totalPosts : 0;
  
  // Post time analysis (note: we only have date, not time, so this won't be useful)
  // Keeping for compatibility but it will show hour 0 for all posts
  const postsByHour: Record<number, { count: number; score: number }> = {};
  posts.forEach(post => {
    const postDate = parseEuroDate(post.date);
    const hour = postDate.getHours(); // Will be 0 since we only have date
    
    if (!postsByHour[hour]) {
      postsByHour[hour] = { count: 0, score: 0 };
    }
    
    postsByHour[hour].count++;
    postsByHour[hour].score += post.score;
  });
  
  const timeAnalysis = Object.entries(postsByHour).map(([hour, data]) => ({
    hour: parseInt(hour, 10),
    posts: data.count,
    score: data.score,
    avgScore: data.count > 0 ? data.score / data.count : 0
  })).sort((a, b) => b.avgScore - a.avgScore);
  
  // All posts - sorted by date descending (for Posts tab)
  const recentPosts = enhancedPosts
    .sort((a, b) => parseEuroDate(b.date).getTime() - parseEuroDate(a.date).getTime());

  return NextResponse.json({
    ok: true,
    stats: {
      totalAccounts: accounts.length,
      activeAccounts,
      totalKarma,
      totalPosts,
      totalScore,
      avgScore,
      successRate: Math.round((posts.filter(p => p.score > 0).length / Math.max(1, posts.length)) * 100),
      atRiskAccounts: updatedAccounts.filter(a => a.healthScore < 75).length,
      bannedAccounts: accounts.filter(a => 
        a.status.toLowerCase().includes('ban') || 
        a.status.toLowerCase().includes('suspend')
      ).length,
      avgHealth: Math.round(
        updatedAccounts.reduce((sum, a) => sum + a.healthScore, 0) / 
        Math.max(1, updatedAccounts.length)
      )
    },
    accounts: updatedAccounts,
    topSubs,
    recentPosts,
    timeAnalysis,
    karmaHistory
  });
}