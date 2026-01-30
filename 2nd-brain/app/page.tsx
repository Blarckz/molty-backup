'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Building2, TrendingUp, Users, Calendar, ChevronRight, AlertTriangle } from 'lucide-react';

export default function Home() {
  const [construction, setConstruction] = useState<any>(null);
  const [reddit, setReddit] = useState<any>(null);
  const [calendar, setCalendar] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/construction', { cache: 'no-store' }).then(r => r.json()).catch(() => null),
      fetch('/api/reddit-analytics', { cache: 'no-store' }).then(r => r.json()).catch(() => null),
      fetch('/api/calendar?hours=24', { cache: 'no-store' }).then(r => r.json()).catch(() => ({ events: [] })),
    ]).then(([c, r, cal]) => {
      setConstruction(c);
      setReddit(r);
      setCalendar(cal?.events || []);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#0d1117] p-6">
        <div className="text-[#8b949e]">Loading…</div>
      </main>
    );
  }

  const profitOk = (construction?.daily?.profit || 0) >= 0;
  const margin = construction?.daily?.margin || 0;
  const marginColor = margin >= 15 ? 'text-[#3fb950]' : margin >= 0 ? 'text-[#f0883e]' : 'text-[#f85149]';

  return (
    <main className="min-h-screen bg-[#0d1117]">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[#e6edf3]">Command Center</h1>
          <div className="text-sm text-[#6e7681] mt-1">
            {new Date().toLocaleDateString('hr-HR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <QuickStat 
            label="Today's Profit" 
            value={`€${(construction?.daily?.profit || 0).toLocaleString('hr-HR', { minimumFractionDigits: 0 })}`}
            color={profitOk ? 'text-[#3fb950]' : 'text-[#f85149]'}
          />
          <QuickStat 
            label="Margin" 
            value={`${margin.toFixed(1)}%`}
            color={marginColor}
          />
          <QuickStat 
            label="Reddit Posts" 
            value={reddit?.stats?.totalPosts || 0}
            color="text-[#e6edf3]"
          />
          <QuickStat 
            label="Total Score" 
            value={reddit?.stats?.totalScore || 0}
            color="text-[#3fb950]"
          />
        </div>

        {/* Sections */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Construction */}
          <Link href="/construction" className="block rounded-lg bg-[#161b22] border border-[#21262d] p-5 hover:border-[#30363d] transition-colors group">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#1f6feb]/20 flex items-center justify-center">
                  <Building2 className="text-[#58a6ff]" size={20} />
                </div>
                <div>
                  <div className="font-semibold text-[#e6edf3]">Construction</div>
                  <div className="text-xs text-[#6e7681]">{construction?.daily?.entries || 0} entries today</div>
                </div>
              </div>
              <ChevronRight className="text-[#6e7681] group-hover:text-[#8b949e]" size={20} />
            </div>
            
            {/* Mini project status */}
            <div className="space-y-2">
              {['DUNJKOVEC', 'VRATIŠINEC', 'LJUBEŠČICA', 'SVETI ĐURĐ'].slice(0, 3).map(site => {
                const data = construction?.bySite?.[site];
                if (!data) return null;
                const m = data.naplativo > 0 ? ((data.naplativo - data.mat - data.labor) / data.naplativo * 100) : 0;
                return (
                  <div key={site} className="flex items-center justify-between text-sm">
                    <span className="text-[#8b949e]">{site}</span>
                    <span className={m >= 15 ? 'text-[#3fb950]' : m >= 0 ? 'text-[#f0883e]' : 'text-[#f85149]'}>
                      {m.toFixed(0)}%
                    </span>
                  </div>
                );
              })}
            </div>
          </Link>

          {/* Reddit */}
          <Link href="/reddit" className="block rounded-lg bg-[#161b22] border border-[#21262d] p-5 hover:border-[#30363d] transition-colors group">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#f85149]/20 flex items-center justify-center">
                  <Users className="text-[#f85149]" size={20} />
                </div>
                <div>
                  <div className="font-semibold text-[#e6edf3]">Reddit Ops</div>
                  <div className="text-xs text-[#6e7681]">{reddit?.stats?.activeAccounts || 0} active accounts</div>
                </div>
              </div>
              <ChevronRight className="text-[#6e7681] group-hover:text-[#8b949e]" size={20} />
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#8b949e]">Total Karma</span>
                <span className="text-[#e6edf3]">{(reddit?.stats?.totalKarma || 0).toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#8b949e]">Avg Score</span>
                <span className="text-[#3fb950]">{(reddit?.stats?.avgScore || 0).toFixed(1)}</span>
              </div>
            </div>
          </Link>

          {/* Calendar / Today */}
          <div className="rounded-lg bg-[#161b22] border border-[#21262d] p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-[#3fb950]/20 flex items-center justify-center">
                <Calendar className="text-[#3fb950]" size={20} />
              </div>
              <div>
                <div className="font-semibold text-[#e6edf3]">Today</div>
                <div className="text-xs text-[#6e7681]">{calendar.length} events</div>
              </div>
            </div>
            
            {calendar.length > 0 ? (
              <div className="space-y-2">
                {calendar.slice(0, 3).map((e: any, i: number) => (
                  <div key={i} className="text-sm">
                    <span className="text-[#6e7681]">{e.start?.slice(11, 16) || 'All day'}</span>
                    <span className="text-[#e6edf3] ml-2">{e.summary}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-[#6e7681]">No events scheduled</div>
            )}
          </div>

          {/* Dunjkovec Project */}
          <Link href="/dunjkovec" className="block rounded-lg bg-[#161b22] border border-[#21262d] p-5 hover:border-[#30363d] transition-colors group">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#a371f7]/20 flex items-center justify-center">
                  <Building2 className="text-[#a371f7]" size={20} />
                </div>
                <div>
                  <div className="font-semibold text-[#e6edf3]">Dunjkovec</div>
                  <div className="text-xs text-[#6e7681]">PŠ Dvorana Project Hub</div>
                </div>
              </div>
              <ChevronRight className="text-[#6e7681] group-hover:text-[#8b949e]" size={20} />
            </div>
            
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#8b949e]">Situacije</span>
                <span className="text-[#3fb950]">3/4 approved</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8b949e]">Files</span>
                <span className="text-[#e6edf3]">147 documents</span>
              </div>
            </div>
          </Link>

          {/* Alerts */}
          <div className="rounded-lg bg-[#161b22] border border-[#21262d] p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-[#f0883e]/20 flex items-center justify-center">
                <AlertTriangle className="text-[#f0883e]" size={20} />
              </div>
              <div>
                <div className="font-semibold text-[#e6edf3]">Attention</div>
                <div className="text-xs text-[#6e7681]">Things that need action</div>
              </div>
            </div>
            
            <div className="space-y-2 text-sm">
              <div className="text-[#f0883e]">• Ljubeščica corrections — 2 days behind</div>
              <div className="text-[#f0883e]">• Dunjkovec roof decision — 3 weeks deadline</div>
              <div className="text-[#8b949e]">• Vratišinec extra costs — check blocker</div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function QuickStat({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className="rounded-lg bg-[#161b22] border border-[#21262d] p-4">
      <div className="text-xs text-[#6e7681] uppercase tracking-wider">{label}</div>
      <div className={`text-xl font-semibold mt-1 ${color}`}>{value}</div>
    </div>
  );
}
