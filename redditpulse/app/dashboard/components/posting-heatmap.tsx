'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Flame, Star } from 'lucide-react';

interface Post {
  title: string;
  subreddit: string;
  score: number;
  upvote_ratio: number;
  num_comments: number;
  url: string;
  created_utc: number;
  removed_by_category: string | null;
  over_18: boolean;
  is_crosspostable: boolean;
}

interface AccountData {
  posts: Post[];
  [key: string]: unknown;
}

interface RealData {
  accounts: Record<string, AccountData>;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

function getColor(score: number, maxScore: number): string {
  if (score === 0) return 'rgba(255,255,255,0.02)';
  const intensity = Math.min(score / Math.max(maxScore, 1), 1);

  // Gradient from dark purple → orange → bright orange
  if (intensity < 0.25) return `rgba(124, 58, 237, ${0.15 + intensity * 1.4})`;
  if (intensity < 0.5) return `rgba(168, 85, 247, ${0.3 + intensity * 0.8})`;
  if (intensity < 0.75) return `rgba(255, 120, 50, ${0.5 + intensity * 0.4})`;
  return `rgba(255, 69, 0, ${0.7 + intensity * 0.3})`;
}

export default function PostingHeatmap({ data }: { data?: RealData }) {
  const [selectedSub, setSelectedSub] = useState<string>('all');

  const allPosts = useMemo(() => {
    const posts: Post[] = [];
    if (data?.accounts) {
      Object.values(data.accounts).forEach((acc) => {
        acc.posts?.forEach((p) => {
          if (p.created_utc && p.created_utc > 0) posts.push(p);
        });
      });
    }
    return posts;
  }, [data]);

  const subreddits = useMemo(() => {
    const subs = new Set<string>();
    allPosts.forEach((p) => {
      if (!p.subreddit.startsWith('u_')) subs.add(p.subreddit);
    });
    return Array.from(subs).sort();
  }, [allPosts]);

  const filteredPosts = useMemo(
    () => (selectedSub === 'all' ? allPosts : allPosts.filter((p) => p.subreddit === selectedSub)),
    [allPosts, selectedSub]
  );

  // Build heatmap grid: [day][hour] = { totalScore, count }
  const { grid, maxAvg, bestSlots } = useMemo(() => {
    const g: { totalScore: number; count: number }[][] = Array.from({ length: 7 }, () =>
      Array.from({ length: 24 }, () => ({ totalScore: 0, count: 0 }))
    );

    filteredPosts.forEach((p) => {
      const date = new Date(p.created_utc * 1000);
      const day = date.getUTCDay();
      const hour = date.getUTCHours();
      g[day][hour].totalScore += p.score;
      g[day][hour].count += 1;
    });

    let max = 0;
    const slots: { day: number; hour: number; avg: number; count: number }[] = [];

    g.forEach((row, day) => {
      row.forEach((cell, hour) => {
        const avg = cell.count > 0 ? cell.totalScore / cell.count : 0;
        if (avg > max) max = avg;
        if (cell.count > 0) {
          slots.push({ day, hour, avg: Math.round(avg), count: cell.count });
        }
      });
    });

    slots.sort((a, b) => b.avg - a.avg);

    return { grid: g, maxAvg: max, bestSlots: slots.slice(0, 5) };
  }, [filteredPosts]);

  const totalPosts = filteredPosts.length;

  return (
    <Card className="border-white/10 bg-white/[0.03] backdrop-blur-sm">
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <CardTitle className="flex items-center gap-2 text-white">
            <div className="rounded-lg bg-[#7C3AED]/10 p-2">
              <Clock className="h-5 w-5 text-[#7C3AED]" />
            </div>
            Posting Time Heatmap
            <span className="text-sm font-normal text-white/40 ml-2">
              ({totalPosts} posts analyzed)
            </span>
          </CardTitle>
          <select
            value={selectedSub}
            onChange={(e) => setSelectedSub(e.target.value)}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-white focus:border-[#7C3AED]/50 focus:outline-none"
          >
            <option value="all" className="bg-[#1a1030]">All Subreddits</option>
            {subreddits.map((sub) => (
              <option key={sub} value={sub} className="bg-[#1a1030]">
                r/{sub}
              </option>
            ))}
          </select>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {totalPosts === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-white/30">
            <Clock className="h-12 w-12 mb-3 opacity-50" />
            <p>No posting data available</p>
            <p className="text-sm mt-1">Import your Reddit data to see the heatmap</p>
          </div>
        ) : (
          <>
            {/* Heatmap grid */}
            <div className="overflow-x-auto">
              <div className="min-w-[700px]">
                {/* Hour labels */}
                <div className="flex mb-1">
                  <div className="w-12 flex-shrink-0" />
                  {HOURS.map((h) => (
                    <div key={h} className="flex-1 text-center text-[10px] text-white/30">
                      {h % 3 === 0 ? `${h}:00` : ''}
                    </div>
                  ))}
                </div>

                {/* Grid rows */}
                {DAYS.map((day, dayIdx) => (
                  <div key={day} className="flex items-center mb-1">
                    <div className="w-12 flex-shrink-0 text-xs text-white/50 font-medium">
                      {day}
                    </div>
                    <div className="flex flex-1 gap-[2px]">
                      {HOURS.map((hour) => {
                        const cell = grid[dayIdx][hour];
                        const avg = cell.count > 0 ? cell.totalScore / cell.count : 0;
                        const isBest = bestSlots.length > 0 && bestSlots[0].day === dayIdx && bestSlots[0].hour === hour;

                        return (
                          <div
                            key={hour}
                            className="group relative flex-1 aspect-square rounded-[3px] transition-transform hover:scale-150 hover:z-10 cursor-pointer"
                            style={{ backgroundColor: getColor(avg, maxAvg) }}
                          >
                            {isBest && (
                              <div className="absolute inset-0 rounded-[3px] border border-amber-400/60 animate-pulse" />
                            )}
                            {/* Tooltip */}
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-20">
                              <div className="rounded-lg bg-[#1a1030] border border-white/10 px-3 py-2 text-xs whitespace-nowrap shadow-xl">
                                <div className="font-medium text-white">
                                  {day} {hour}:00 UTC
                                </div>
                                <div className="text-white/60 mt-0.5">
                                  {cell.count} posts · avg {Math.round(avg)} score
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {/* Legend */}
                <div className="flex items-center justify-end gap-2 mt-3">
                  <span className="text-[10px] text-white/30">Low</span>
                  <div className="flex gap-[2px]">
                    {[0.05, 0.2, 0.4, 0.6, 0.8, 1.0].map((v) => (
                      <div
                        key={v}
                        className="h-3 w-3 rounded-[2px]"
                        style={{ backgroundColor: getColor(v * maxAvg, maxAvg) }}
                      />
                    ))}
                  </div>
                  <span className="text-[10px] text-white/30">High</span>
                </div>
              </div>
            </div>

            {/* Best posting windows */}
            {bestSlots.length > 0 && (
              <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                <h4 className="mb-3 font-semibold text-amber-400 flex items-center gap-2">
                  <Flame className="h-4 w-4" /> Best Posting Windows
                </h4>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
                  {bestSlots.map((slot, i) => (
                    <div
                      key={`${slot.day}-${slot.hour}`}
                      className="rounded-lg bg-white/[0.03] border border-white/5 p-3 text-center"
                    >
                      <div className="flex items-center justify-center gap-1 mb-1">
                        {i === 0 && <Star className="h-3 w-3 text-amber-400" />}
                        <span className="text-xs font-medium text-white/50">#{i + 1}</span>
                      </div>
                      <div className="text-sm font-bold text-white">
                        {DAYS[slot.day]} {slot.hour}:00
                      </div>
                      <div className="text-xs text-white/40 mt-0.5">
                        avg {slot.avg} · {slot.count} posts
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
