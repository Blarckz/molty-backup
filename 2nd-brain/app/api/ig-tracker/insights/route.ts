import { NextResponse } from 'next/server';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

const DATA_FILE = join(homedir(), '.clawdbot', 'ig-tracker', 'data-v2.json');
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export async function GET() {
  try {
    if (!existsSync(DATA_FILE)) {
      return NextResponse.json(null);
    }

    const raw = readFileSync(DATA_FILE, 'utf-8');
    const data = JSON.parse(raw);

    // Collect all posts with timestamps
    const postsWithTime: any[] = [];

    for (const [username, acc] of Object.entries(data.accounts || {})) {
      const account = acc as any;
      const posts = account.recent_posts || [];

      for (const post of posts) {
        if (post.posted_at && post.views > 0) {
          const date = new Date(post.posted_at);
          postsWithTime.push({
            ...post,
            username,
            hour: date.getHours(),
            day: date.getDay(),
            dayName: DAYS[date.getDay()],
          });
        }
      }
    }

    if (postsWithTime.length < 3) {
      return NextResponse.json(null);
    }

    // Calculate average views by hour
    const viewsByHour: Record<number, number[]> = {};
    const viewsByDay: Record<number, number[]> = {};
    const heatmapData: any[] = [];

    for (let day = 0; day < 7; day++) {
      for (let hour = 0; hour < 24; hour++) {
        const postsInSlot = postsWithTime.filter(p => p.day === day && p.hour === hour);
        if (postsInSlot.length > 0) {
          const avgViews = postsInSlot.reduce((sum, p) => sum + p.views, 0) / postsInSlot.length;
          const avgLikes = postsInSlot.reduce((sum, p) => sum + (p.likes || 0), 0) / postsInSlot.length;
          
          heatmapData.push({
            hour,
            day,
            posts: postsInSlot.length,
            avgViews: Math.round(avgViews),
            avgLikes: Math.round(avgLikes),
            totalViews: postsInSlot.reduce((sum, p) => sum + p.views, 0),
          });
        }
      }
    }

    // Calculate averages by hour
    const avgViewsByHour: Record<number, number> = {};
    for (let hour = 0; hour < 24; hour++) {
      const postsInHour = postsWithTime.filter(p => p.hour === hour);
      if (postsInHour.length > 0) {
        avgViewsByHour[hour] = Math.round(
          postsInHour.reduce((sum, p) => sum + p.views, 0) / postsInHour.length
        );
      } else {
        avgViewsByHour[hour] = 0;
      }
    }

    // Calculate averages by day
    const avgViewsByDay: Record<number, number> = {};
    for (let day = 0; day < 7; day++) {
      const postsOnDay = postsWithTime.filter(p => p.day === day);
      if (postsOnDay.length > 0) {
        avgViewsByDay[day] = Math.round(
          postsOnDay.reduce((sum, p) => sum + p.views, 0) / postsOnDay.length
        );
      } else {
        avgViewsByDay[day] = 0;
      }
    }

    // Find best hours (top 5)
    const bestHours = Object.entries(avgViewsByHour)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([hour]) => parseInt(hour));

    // Find best days (top 3)
    const bestDays = Object.entries(avgViewsByDay)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([day]) => DAYS[parseInt(day)]);

    // Generate recommendations
    const recommendations: string[] = [];
    
    if (bestHours.length > 0) {
      const formatHour = (h: number) => h === 0 ? '12am' : h === 12 ? '12pm' : h > 12 ? `${h-12}pm` : `${h}am`;
      recommendations.push(
        `Best posting times: ${bestHours.slice(0, 3).map(formatHour).join(', ')}`
      );
    }

    if (bestDays.length > 0) {
      recommendations.push(`Focus posting on ${bestDays.slice(0, 2).join(' and ')}`);
    }

    // Check if there's a clear pattern
    const topHourViews = avgViewsByHour[bestHours[0]] || 0;
    const avgHourViews = Object.values(avgViewsByHour).reduce((a, b) => a + b, 0) / 24;
    if (topHourViews > avgHourViews * 1.5) {
      recommendations.push(`${formatHour(bestHours[0])} performs ${Math.round((topHourViews / avgHourViews - 1) * 100)}% better than average`);
    }

    // Find top performing caption style
    const topPost = postsWithTime.sort((a, b) => b.views - a.views)[0];
    if (topPost?.caption) {
      recommendations.push(`Top performing caption style: "${topPost.caption.slice(0, 50)}..."`);
    }

    function formatHour(h: number): string {
      if (h === 0) return '12am';
      if (h === 12) return '12pm';
      return h > 12 ? `${h - 12}pm` : `${h}am`;
    }

    return NextResponse.json({
      bestHours,
      bestDays,
      avgViewsByHour,
      avgViewsByDay,
      heatmapData,
      recommendations,
      totalPosts: postsWithTime.length,
    });
  } catch (error) {
    console.error('Error calculating insights:', error);
    return NextResponse.json({ error: 'Failed to calculate insights' }, { status: 500 });
  }
}
