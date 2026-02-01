'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';

interface ReportData {
  generated: string;
  period: string;
  summary: {
    totalAccounts: number;
    totalFollowers: number;
    followersGrowth: number;
    totalViews: number;
    viewsGrowth: number;
    avgEngagement: number;
    topPerformer: string;
    topVideo: any;
  };
  accounts: any[];
  topVideos: any[];
}

export default function ReportPage() {
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<'24h' | '7d' | '30d'>('7d');
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchData();
  }, [period]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/ig-tracker/report?period=${period}`);
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error('Failed to load:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (n: number) => {
    if (!n) return '0';
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return n.toString();
  };

  const copyToClipboard = () => {
    if (!data) return;
    
    const text = `📊 IG Performance Report (${data.period})
━━━━━━━━━━━━━━━━━━━━
📈 Followers: ${formatNumber(data.summary.totalFollowers)} (${data.summary.followersGrowth >= 0 ? '+' : ''}${formatNumber(data.summary.followersGrowth)})
👁 Views: ${formatNumber(data.summary.totalViews)} (${data.summary.viewsGrowth >= 0 ? '+' : ''}${formatNumber(data.summary.viewsGrowth)})
💫 Avg Engagement: ${data.summary.avgEngagement}%
🏆 Top Account: @${data.summary.topPerformer}

Top Videos:
${data.topVideos.slice(0, 5).map((v, i) => `${i + 1}. @${v.username}: ${formatNumber(v.views)} views`).join('\n')}

Generated: ${new Date(data.generated).toLocaleString()}`;

    navigator.clipboard.writeText(text);
    alert('Report copied to clipboard!');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white p-6">
        <div className="max-w-3xl mx-auto animate-pulse space-y-4">
          <div className="h-8 bg-gray-800 rounded w-48"></div>
          <div className="h-96 bg-gray-800 rounded-xl"></div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center">
        <p className="text-gray-400">Failed to generate report</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Nav */}
      <nav className="sticky top-0 z-50 bg-[#0a0a0a]/95 backdrop-blur border-b border-gray-800/50">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/ig-tracker" className="text-gray-400 hover:text-white">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <h1 className="text-lg font-semibold">📄 Performance Report</h1>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={copyToClipboard}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium"
            >
              📋 Copy
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-4 py-6">
        {/* Period Selector */}
        <div className="flex gap-2 mb-6">
          {[
            { key: '24h', label: 'Last 24h' },
            { key: '7d', label: 'Last 7 Days' },
            { key: '30d', label: 'Last 30 Days' },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setPeriod(key as any)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                period === key
                  ? 'bg-white text-black'
                  : 'bg-gray-800/50 text-gray-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Report Card */}
        <div ref={reportRef} className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-6 border border-gray-700/50 shadow-2xl">
          {/* Header */}
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              IG Performance Report
            </h2>
            <p className="text-gray-500 text-sm mt-1">{data.period}</p>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-black/30 rounded-2xl p-4 text-center">
              <p className="text-3xl font-bold">{formatNumber(data.summary.totalFollowers)}</p>
              <p className="text-gray-400 text-sm">Total Followers</p>
              <p className={`text-sm mt-1 ${data.summary.followersGrowth >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {data.summary.followersGrowth >= 0 ? '↑' : '↓'} {formatNumber(Math.abs(data.summary.followersGrowth))}
              </p>
            </div>
            <div className="bg-black/30 rounded-2xl p-4 text-center">
              <p className="text-3xl font-bold">{formatNumber(data.summary.totalViews)}</p>
              <p className="text-gray-400 text-sm">Total Views</p>
              <p className={`text-sm mt-1 ${data.summary.viewsGrowth >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {data.summary.viewsGrowth >= 0 ? '↑' : '↓'} {formatNumber(Math.abs(data.summary.viewsGrowth))}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-black/30 rounded-2xl p-4 text-center">
              <p className="text-3xl font-bold">{data.summary.totalAccounts}</p>
              <p className="text-gray-400 text-sm">Accounts</p>
            </div>
            <div className="bg-black/30 rounded-2xl p-4 text-center">
              <p className="text-3xl font-bold">{data.summary.avgEngagement}%</p>
              <p className="text-gray-400 text-sm">Avg Engagement</p>
            </div>
          </div>

          {/* Top Performer */}
          <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-2xl p-4 mb-6 border border-yellow-500/30">
            <div className="flex items-center gap-3">
              <span className="text-3xl">👑</span>
              <div>
                <p className="text-yellow-400 text-sm font-medium">Top Performer</p>
                <p className="text-xl font-bold">@{data.summary.topPerformer}</p>
              </div>
            </div>
          </div>

          {/* Top Videos */}
          <div>
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">
              🏆 Top Videos
            </h3>
            <div className="space-y-2">
              {data.topVideos.slice(0, 5).map((video, i) => (
                <div key={video.id} className="flex items-center gap-3 bg-black/20 rounded-xl p-3">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    i === 0 ? 'bg-yellow-500 text-black' :
                    i === 1 ? 'bg-gray-400 text-black' :
                    i === 2 ? 'bg-amber-700 text-white' :
                    'bg-gray-700 text-white'
                  }`}>
                    {i + 1}
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-medium">@{video.username}</p>
                    {video.caption && (
                      <p className="text-xs text-gray-500 truncate">{video.caption}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{formatNumber(video.views)}</p>
                    <p className="text-xs text-gray-500">views</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="mt-6 pt-4 border-t border-gray-700/50 text-center">
            <p className="text-xs text-gray-500">
              Generated {new Date(data.generated).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Share Options */}
        <div className="mt-6 text-center">
          <p className="text-gray-500 text-sm mb-3">Share this report</p>
          <div className="flex justify-center gap-3">
            <button
              onClick={copyToClipboard}
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm"
            >
              📋 Copy as Text
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
