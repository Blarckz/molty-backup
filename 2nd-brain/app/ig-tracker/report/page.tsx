'use client';

import { useEffect, useState, useRef } from 'react';
import { DashboardLayout } from '@/app/components/ui';
import { FileText, Copy, RefreshCw, Crown, Trophy, Users, Eye, TrendingUp, BarChart3 } from 'lucide-react';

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

const formatNumber = (n: number) => {
  if (!n) return '0';
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return n.toString();
};

export default function ReportPage() {
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<'24h' | '7d' | '30d'>('7d');
  const [copied, setCopied] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => { fetchData(); }, [period]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/ig-tracker/report?period=${period}`);
      const json = await res.json();
      setData(json);
    } catch (err) { console.error('Failed to load:', err); }
    finally { setLoading(false); }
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
${data.topVideos.slice(0, 5).map((v: any, i: number) => `${i + 1}. @${v.username}: ${formatNumber(v.views)} views`).join('\n')}

Generated: ${new Date(data.generated).toLocaleString()}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <DashboardLayout title="Performance Report" subtitle="Loading...">
        <div className="flex items-center justify-center h-[60vh]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-gray-500">Generating report…</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!data) {
    return (
      <DashboardLayout title="Performance Report" subtitle="Error">
        <div className="flex items-center justify-center h-[60vh] animate-fade-in">
          <div className="text-center">
            <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-4">
              <FileText size={28} className="text-red-400" />
            </div>
            <p className="text-gray-400 font-medium">Failed to generate report</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Performance Report" subtitle={data.period}>
      {/* Action Bar */}
      <div className="flex items-center justify-between mb-6 animate-fade-in-up">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-500/20 flex items-center justify-center">
            <FileText size={18} className="text-blue-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Performance Report</h2>
            <p className="text-xs text-gray-500">Shareable analytics summary</p>
          </div>
        </div>
        <button
          onClick={copyToClipboard}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 shadow-lg ${
            copied
              ? 'bg-green-600 text-white shadow-green-500/20'
              : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white shadow-purple-500/20'
          }`}
        >
          <Copy size={14} />
          {copied ? 'Copied!' : 'Copy Report'}
        </button>
      </div>

      {/* Period Selector */}
      <div className="flex gap-2 mb-6 animate-fade-in-up" style={{ animationDelay: '80ms' }}>
        {[
          { key: '24h', label: 'Last 24h' },
          { key: '7d', label: 'Last 7 Days' },
          { key: '30d', label: 'Last 30 Days' },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setPeriod(key as '24h' | '7d' | '30d')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              period === key
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                : 'bg-[#12102a]/40 text-gray-500 border border-[#2a2a4e]/20 hover:text-gray-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Report Card */}
      <div ref={reportRef} className="glass-glow p-6 mb-6 animate-fade-in-up" style={{ animationDelay: '160ms' }}>
        {/* Header */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
            IG Performance Report
          </h2>
          <p className="text-gray-500 text-sm mt-1">{data.period}</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-[#12102a]/60 rounded-xl p-5 border border-[#2a2a4e]/30 text-center">
            <div className="flex items-center justify-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-gray-500 font-bold mb-2">
              <Users size={11} /> Total Followers
            </div>
            <p className="text-3xl font-bold text-white">{formatNumber(data.summary.totalFollowers)}</p>
            <p className={`text-sm mt-1 font-medium ${data.summary.followersGrowth >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {data.summary.followersGrowth >= 0 ? '↑' : '↓'} {formatNumber(Math.abs(data.summary.followersGrowth))}
            </p>
          </div>
          <div className="bg-[#12102a]/60 rounded-xl p-5 border border-purple-500/20 text-center">
            <div className="flex items-center justify-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-gray-500 font-bold mb-2">
              <Eye size={11} /> Total Views
            </div>
            <p className="text-3xl font-bold text-purple-400">{formatNumber(data.summary.totalViews)}</p>
            <p className={`text-sm mt-1 font-medium ${data.summary.viewsGrowth >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {data.summary.viewsGrowth >= 0 ? '↑' : '↓'} {formatNumber(Math.abs(data.summary.viewsGrowth))}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-[#12102a]/60 rounded-xl p-5 border border-[#2a2a4e]/30 text-center">
            <div className="flex items-center justify-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-gray-500 font-bold mb-2">
              <BarChart3 size={11} /> Accounts
            </div>
            <p className="text-3xl font-bold text-white">{data.summary.totalAccounts}</p>
          </div>
          <div className="bg-[#12102a]/60 rounded-xl p-5 border border-[#2a2a4e]/30 text-center">
            <div className="flex items-center justify-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-gray-500 font-bold mb-2">
              <TrendingUp size={11} /> Avg Engagement
            </div>
            <p className="text-3xl font-bold text-white">{data.summary.avgEngagement}%</p>
          </div>
        </div>

        {/* Top Performer */}
        <div className="bg-gradient-to-r from-yellow-500/10 to-orange-500/5 rounded-xl p-4 mb-6 border border-yellow-500/20">
          <div className="flex items-center gap-3">
            <Crown size={24} className="text-yellow-400" />
            <div>
              <p className="text-[10px] uppercase tracking-[0.15em] text-yellow-400 font-bold">Top Performer</p>
              <p className="text-xl font-bold text-white">@{data.summary.topPerformer}</p>
            </div>
          </div>
        </div>

        {/* Top Videos */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Trophy size={14} className="text-purple-400" />
            <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-400">Top Videos</span>
          </div>
          <div className="space-y-2">
            {data.topVideos.slice(0, 5).map((video: any, i: number) => (
              <div key={video.id} className="flex items-center gap-3 bg-[#12102a]/60 rounded-xl p-3 border border-[#2a2a4e]/20">
                <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-bold ${
                  i === 0 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600 text-black' :
                  i === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-black' :
                  i === 2 ? 'bg-gradient-to-br from-amber-600 to-amber-800 text-white' :
                  'bg-[#1a1a2e] text-gray-500 border border-[#2a2a4e]/30'
                }`}>
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white">@{video.username}</p>
                  {video.caption && (
                    <p className="text-xs text-gray-600 truncate">{video.caption}</p>
                  )}
                </div>
                <div className="text-right">
                  <p className="font-bold text-purple-400">{formatNumber(video.views)}</p>
                  <p className="text-[10px] uppercase tracking-wider text-gray-600">views</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-[#2a2a4e]/30 text-center">
          <p className="text-xs text-gray-600">
            Generated {new Date(data.generated).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Share Options */}
      <div className="text-center animate-fade-in-up" style={{ animationDelay: '240ms' }}>
        <p className="text-gray-600 text-sm mb-3">Share this report</p>
        <button
          onClick={copyToClipboard}
          className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
            copied
              ? 'bg-green-500/20 text-green-400 border border-green-500/30'
              : 'bg-[#12102a]/60 text-gray-400 border border-[#2a2a4e]/30 hover:text-white hover:border-purple-500/30'
          }`}
        >
          <span className="flex items-center gap-2">
            <Copy size={14} /> {copied ? 'Copied!' : 'Copy as Text'}
          </span>
        </button>
      </div>
    </DashboardLayout>
  );
}
