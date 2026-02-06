'use client';

import { useState, useMemo, useCallback } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, ResponsiveContainer,
} from 'recharts';
import {
  Bell, Settings, TrendingUp, TrendingDown, FileText, Shield,
  AlertTriangle, Activity, Eye, Users, RefreshCw, ChevronDown,
  CheckCheck, Trash2, X,
} from 'lucide-react';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

import {
  mockAccounts, mockPosts, mockRemovals, mockAlerts, karmaSnapshots,
  recentActivity, dashboardSummary,
  type MockAlert, type AlertType, type RemovalType, type MockPost,
} from '@/lib/mock-data';

// ─── helpers ────────────────────────────────────────────────
function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function fmtNum(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return n.toString();
}

function healthColor(score: number) {
  if (score >= 70) return { text: 'text-emerald-400', bg: 'bg-emerald-500/20', glow: 'shadow-[0_0_12px_rgba(16,185,129,0.4)]' };
  if (score >= 40) return { text: 'text-amber-400', bg: 'bg-amber-500/20', glow: 'shadow-[0_0_12px_rgba(245,158,11,0.4)]' };
  return { text: 'text-red-400', bg: 'bg-red-500/20', glow: 'shadow-[0_0_12px_rgba(239,68,68,0.4)]' };
}

const removalStyles: Record<RemovalType, { label: string; cls: string }> = {
  mod: { label: 'Mod', cls: 'bg-orange-500/20 text-orange-300 border-orange-500/30' },
  automod: { label: 'AutoMod', cls: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30' },
  admin: { label: 'Admin', cls: 'bg-red-500/20 text-red-300 border-red-500/30' },
  spam: { label: 'Spam', cls: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
  user_deleted: { label: 'Self', cls: 'bg-gray-500/20 text-gray-300 border-gray-500/30' },
};

const alertIcons: Record<AlertType, { icon: typeof Bell; cls: string }> = {
  removal: { icon: Trash2, cls: 'text-red-400' },
  shadowban: { icon: Eye, cls: 'text-purple-400' },
  karma_drop: { icon: TrendingDown, cls: 'text-amber-400' },
  subreddit_change: { icon: RefreshCw, cls: 'text-cyan-400' },
  account_suspended: { icon: AlertTriangle, cls: 'text-red-500' },
  ban_wave: { icon: Shield, cls: 'text-orange-400' },
  health_warning: { icon: Activity, cls: 'text-amber-500' },
};

const activityIcons: Record<string, { icon: typeof Bell; cls: string }> = {
  post: { icon: FileText, cls: 'text-emerald-400' },
  removal: { icon: Trash2, cls: 'text-red-400' },
  alert: { icon: AlertTriangle, cls: 'text-amber-400' },
  sync: { icon: RefreshCw, cls: 'text-cyan-400' },
};

type PostFilter = 'all' | 'live' | 'removed' | 'redgifs';
type AlertFilter = 'all' | 'removal' | 'shadowban' | 'karma_drop' | 'health_warning';
type SortKey = 'postedAt' | 'score' | 'upvoteRatio' | 'numComments' | 'redgifsViews';
type SortDir = 'asc' | 'desc';

// ─── Stat Card ──────────────────────────────────────────────
function StatCard({ label, value, trend, icon, negative, healthScore }: {
  label: string; value: string; icon: React.ReactNode;
  trend?: number; negative?: boolean; healthScore?: number;
}) {
  const hc = healthScore !== undefined ? healthColor(healthScore) : null;
  return (
    <div className={`bg-white/[0.03] backdrop-blur-md border border-white/10 rounded-xl p-3 ${hc?.glow ?? ''}`}>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-white/50">{label}</span>
        <span className="opacity-50">{icon}</span>
      </div>
      <div className={`text-xl font-bold ${hc?.text ?? (negative ? 'text-red-400' : 'text-white')}`}>
        {value}
      </div>
      {trend !== undefined && (
        <div className={`text-xs mt-0.5 flex items-center gap-0.5 ${trend >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
          {trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {trend >= 0 ? '+' : ''}{trend}%
        </div>
      )}
    </div>
  );
}

// ─── Main ───────────────────────────────────────────────────
export default function DashboardPage() {
  const [selectedAccount, setSelectedAccount] = useState<string>('all');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [alerts, setAlerts] = useState<MockAlert[]>(mockAlerts);
  const [postFilter, setPostFilter] = useState<PostFilter>('all');
  const [alertFilter, setAlertFilter] = useState<AlertFilter>('all');
  const [sortKey, setSortKey] = useState<SortKey>('postedAt');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [telegramNotifs, setTelegramNotifs] = useState(false);

  const filteredAccounts = useMemo(
    () => selectedAccount === 'all' ? mockAccounts : mockAccounts.filter(a => a.username === selectedAccount),
    [selectedAccount],
  );

  const unreadCount = useMemo(() => alerts.filter(a => !a.isRead).length, [alerts]);

  const karmaChartData = useMemo(() => {
    if (selectedAccount !== 'all') return karmaSnapshots[selectedAccount] ?? [];
    const dateMap = new Map<string, number>();
    for (const acc of mockAccounts) {
      const snaps = karmaSnapshots[acc.username];
      if (!snaps) continue;
      for (const s of snaps) dateMap.set(s.date, (dateMap.get(s.date) ?? 0) + s.totalKarma);
    }
    return Array.from(dateMap.entries()).sort(([a], [b]) => a.localeCompare(b))
      .map(([date, totalKarma]) => ({ date, totalKarma }));
  }, [selectedAccount]);

  const summary = useMemo(() => {
    const accs = filteredAccounts;
    return {
      totalKarma: accs.reduce((s, a) => s + a.karma, 0),
      karmaTrend: dashboardSummary.karmaTrend,
      postsTracked: accs.reduce((s, a) => s + a.postCount, 0),
      removals: accs.reduce((s, a) => s + a.removalCount, 0),
      avgHealth: accs.length ? Math.round(accs.reduce((s, a) => s + a.healthScore, 0) / accs.length) : 0,
      totalRedgifs: mockPosts.filter(p => selectedAccount === 'all' || p.accountUsername === selectedAccount)
        .reduce((s, p) => s + (p.redgifsViews ?? 0), 0),
      activeAccounts: accs.length,
    };
  }, [filteredAccounts, selectedAccount]);

  const filteredPosts = useMemo(() => {
    let posts = selectedAccount === 'all' ? mockPosts : mockPosts.filter(p => p.accountUsername === selectedAccount);
    if (postFilter === 'live') posts = posts.filter(p => !p.isRemoved);
    else if (postFilter === 'removed') posts = posts.filter(p => p.isRemoved);
    else if (postFilter === 'redgifs') posts = posts.filter(p => p.redgifsViews !== null);
    return [...posts].sort((a, b) => {
      let aV: number, bV: number;
      switch (sortKey) {
        case 'score': aV = a.score; bV = b.score; break;
        case 'upvoteRatio': aV = a.upvoteRatio; bV = b.upvoteRatio; break;
        case 'numComments': aV = a.numComments; bV = b.numComments; break;
        case 'redgifsViews': aV = a.redgifsViews ?? 0; bV = b.redgifsViews ?? 0; break;
        default: aV = new Date(a.postedAt).getTime(); bV = new Date(b.postedAt).getTime();
      }
      return sortDir === 'desc' ? bV - aV : aV - bV;
    });
  }, [selectedAccount, postFilter, sortKey, sortDir]);

  const filteredAlerts = useMemo(() => {
    let a = selectedAccount === 'all' ? alerts : alerts.filter(al => al.accountUsername === selectedAccount || !al.accountUsername);
    if (alertFilter !== 'all') a = a.filter(al => al.type === alertFilter);
    return a.sort((x, y) => new Date(y.createdAt).getTime() - new Date(x.createdAt).getTime());
  }, [alerts, selectedAccount, alertFilter]);

  const activityFeed = useMemo(() => {
    if (selectedAccount === 'all') return recentActivity;
    return recentActivity.filter(e => e.accountUsername === selectedAccount || !e.accountUsername);
  }, [selectedAccount]);

  const markAllRead = useCallback(() => setAlerts(prev => prev.map(a => ({ ...a, isRead: true }))), []);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'desc' ? 'asc' : 'desc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  const getRemovalType = (post: MockPost): RemovalType | null => {
    if (!post.isRemoved) return null;
    return mockRemovals.find(r => r.postId === post.id)?.removalType ?? 'mod';
  };

  const sortArrow = (key: SortKey) => sortKey === key ? (sortDir === 'desc' ? ' ↓' : ' ↑') : '';

  return (
    <div className="min-h-screen">
      {/* ── Top Bar ── */}
      <header className="sticky top-0 z-50 bg-[#060411]/80 backdrop-blur-xl border-b border-white/[0.08]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#FF4500] to-[#7C3AED] flex items-center justify-center text-xs font-bold">RP</div>
            <span className="text-sm font-semibold hidden sm:block">RedditPulse</span>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/[0.08] transition-colors">
              {selectedAccount === 'all' ? 'All Accounts' : `u/${selectedAccount}`}
              <ChevronDown className="w-3.5 h-3.5 opacity-50" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="center" className="bg-[#0d0a1a] border-white/10">
              <DropdownMenuItem onClick={() => setSelectedAccount('all')}>All Accounts</DropdownMenuItem>
              {mockAccounts.map(a => (
                <DropdownMenuItem key={a.id} onClick={() => setSelectedAccount(a.username)}>
                  <span className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: a.avatarColor }} />
                  u/{a.username}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="flex items-center gap-2">
            <button className="relative p-2 rounded-lg hover:bg-white/5 transition-colors">
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#FF4500] text-[10px] font-bold flex items-center justify-center">{unreadCount}</span>
              )}
            </button>
            <button onClick={() => setSettingsOpen(true)} className="p-2 rounded-lg hover:bg-white/5 transition-colors">
              <Settings className="w-4 h-4" />
            </button>
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#FF4500]/60 to-[#7C3AED]/60 flex items-center justify-center text-xs font-bold">P</div>
          </div>
        </div>
      </header>

      {/* ── Content ── */}
      <Tabs defaultValue="overview" className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-3 pb-8">
        <TabsList className="bg-white/5 border border-white/10 rounded-lg p-1 mb-5 w-full sm:w-auto flex">
          <TabsTrigger value="overview" className="text-sm data-[state=active]:bg-white/10 data-[state=active]:text-white rounded-md px-4">Overview</TabsTrigger>
          <TabsTrigger value="posts" className="text-sm data-[state=active]:bg-white/10 data-[state=active]:text-white rounded-md px-4">Posts</TabsTrigger>
          <TabsTrigger value="alerts" className="text-sm data-[state=active]:bg-white/10 data-[state=active]:text-white rounded-md px-4">
            Alerts{unreadCount > 0 && <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-[#FF4500] text-[10px] font-bold">{unreadCount}</span>}
          </TabsTrigger>
        </TabsList>

        {/* ═══ OVERVIEW ═══ */}
        <TabsContent value="overview" className="space-y-5 mt-0">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <StatCard label="Total Karma" value={fmtNum(summary.totalKarma)} trend={summary.karmaTrend} icon={<TrendingUp className="w-4 h-4" />} />
            <StatCard label="Posts Tracked" value={fmtNum(summary.postsTracked)} icon={<FileText className="w-4 h-4" />} />
            <StatCard label="Removals" value={summary.removals.toString()} icon={<Shield className="w-4 h-4 text-red-400" />} negative />
            <StatCard label="Health Score" value={summary.avgHealth.toString()} icon={<Activity className="w-4 h-4" />} healthScore={summary.avgHealth} />
            <StatCard label="RedGIFs Views" value={fmtNum(summary.totalRedgifs)} icon={<Eye className="w-4 h-4 text-orange-400" />} />
            <StatCard label="Accounts" value={summary.activeAccounts.toString()} icon={<Users className="w-4 h-4 text-purple-400" />} />
          </div>

          {/* Karma Chart */}
          <div className="bg-white/[0.03] backdrop-blur-md border border-white/10 rounded-xl p-4">
            <h3 className="text-sm font-medium text-white/70 mb-3">Karma Trend (30 days)</h3>
            <div className="h-[220px] sm:h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={karmaChartData} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="karmaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#7C3AED" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#7C3AED" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fill: '#8b85a0', fontSize: 11 }} tickFormatter={v => v.slice(5)} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#8b85a0', fontSize: 11 }} tickFormatter={v => fmtNum(Number(v))} axisLine={false} tickLine={false} width={50} />
                  <RechartsTooltip contentStyle={{ background: '#0d0a1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12, color: '#f0eef5' }}
                    formatter={(value) => [fmtNum(Number(value)), 'Karma']} labelFormatter={l => `Date: ${l}`} />
                  <Area type="monotone" dataKey="totalKarma" stroke="#7C3AED" fill="url(#karmaGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Account Cards */}
          <div>
            <h3 className="text-sm font-medium text-white/70 mb-3">Accounts</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
              {mockAccounts.map(a => {
                const hc = healthColor(a.healthScore);
                return (
                  <button key={a.id} onClick={() => setSelectedAccount(a.username)}
                    className={`bg-white/[0.03] border border-white/10 rounded-xl p-3 text-left hover:bg-white/[0.06] transition-all ${selectedAccount === a.username ? 'ring-1 ring-[#7C3AED]/50' : ''} ${hc.glow}`}>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold" style={{ backgroundColor: a.avatarColor + '30', color: a.avatarColor }}>
                        {a.username.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">u/{a.username}</div>
                        <div className="text-xs text-white/40">{a.accountAge}</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-1 text-center">
                      <div><div className="text-xs text-white/40">Karma</div><div className="text-sm font-semibold">{fmtNum(a.karma)}</div></div>
                      <div><div className="text-xs text-white/40">Health</div><div className={`text-sm font-semibold ${hc.text}`}>{a.healthScore}</div></div>
                      <div><div className="text-xs text-white/40">Removed</div><div className="text-sm font-semibold text-red-400">{a.removalCount}</div></div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Activity Feed */}
          <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4">
            <h3 className="text-sm font-medium text-white/70 mb-3">Recent Activity</h3>
            <div className="space-y-2">
              {activityFeed.slice(0, 10).map((e, i) => {
                const ai = activityIcons[e.type] ?? activityIcons.post;
                const Icon = ai.icon;
                return (
                  <div key={i} className="flex items-start gap-3 py-1.5 border-b border-white/5 last:border-0">
                    <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${ai.cls}`} />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm">{e.title}</div>
                      <div className="text-xs text-white/40">{e.accountUsername && `u/${e.accountUsername} · `}{timeAgo(e.timestamp)}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </TabsContent>

        {/* ═══ POSTS ═══ */}
        <TabsContent value="posts" className="space-y-4 mt-0">
          <div className="flex flex-wrap gap-2">
            {(['all', 'live', 'removed', 'redgifs'] as PostFilter[]).map(f => (
              <button key={f} onClick={() => setPostFilter(f)}
                className={`px-3 py-1 text-xs rounded-full border transition-colors ${postFilter === f ? 'bg-white/10 border-white/20 text-white' : 'bg-white/[0.03] border-white/10 text-white/50 hover:text-white/70'}`}>
                {f === 'all' ? 'All' : f === 'live' ? '✅ Live' : f === 'removed' ? '🔴 Removed' : '🎥 RedGIFs'}
              </button>
            ))}
            <span className="text-xs text-white/30 self-center ml-2">{filteredPosts.length} posts</span>
          </div>

          <div className="bg-white/[0.03] border border-white/10 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-white/10 hover:bg-transparent">
                    <TableHead className="text-white/50 text-xs">Account</TableHead>
                    <TableHead className="text-white/50 text-xs">Title</TableHead>
                    <TableHead className="text-white/50 text-xs">Subreddit</TableHead>
                    <TableHead className="text-white/50 text-xs cursor-pointer hover:text-white/70" onClick={() => handleSort('score')}>Score{sortArrow('score')}</TableHead>
                    <TableHead className="text-white/50 text-xs cursor-pointer hover:text-white/70 hidden sm:table-cell" onClick={() => handleSort('upvoteRatio')}>Upvote%{sortArrow('upvoteRatio')}</TableHead>
                    <TableHead className="text-white/50 text-xs cursor-pointer hover:text-white/70 hidden md:table-cell" onClick={() => handleSort('numComments')}>Comments{sortArrow('numComments')}</TableHead>
                    <TableHead className="text-white/50 text-xs cursor-pointer hover:text-white/70 hidden lg:table-cell" onClick={() => handleSort('redgifsViews')}>RedGIFs{sortArrow('redgifsViews')}</TableHead>
                    <TableHead className="text-white/50 text-xs">Status</TableHead>
                    <TableHead className="text-white/50 text-xs cursor-pointer hover:text-white/70" onClick={() => handleSort('postedAt')}>Posted{sortArrow('postedAt')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPosts.slice(0, 50).map(post => {
                    const rt = getRemovalType(post);
                    const rs = rt ? removalStyles[rt] : null;
                    return (
                      <TableRow key={post.id} className="border-white/5 hover:bg-white/[0.03]">
                        <TableCell className="text-xs text-white/60">{post.accountUsername}</TableCell>
                        <TableCell className="text-sm max-w-[200px] truncate">{post.title}</TableCell>
                        <TableCell className="text-xs"><Badge variant="outline" className="text-[10px] border-white/10">r/{post.subreddit}</Badge></TableCell>
                        <TableCell className="text-sm font-medium">{fmtNum(post.score)}</TableCell>
                        <TableCell className="text-xs text-white/60 hidden sm:table-cell">{(post.upvoteRatio * 100).toFixed(0)}%</TableCell>
                        <TableCell className="text-xs text-white/60 hidden md:table-cell">{post.numComments}</TableCell>
                        <TableCell className="text-xs hidden lg:table-cell">{post.redgifsViews !== null ? fmtNum(post.redgifsViews) : <span className="text-white/20">—</span>}</TableCell>
                        <TableCell>
                          {post.isRemoved ? (
                            <Badge className={`text-[10px] border ${rs?.cls ?? 'bg-red-500/20 text-red-300'}`}>{rs?.label ?? 'Removed'}</Badge>
                          ) : (
                            <span className="text-emerald-400 text-xs">✅ Live</span>
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-white/40">{timeAgo(post.postedAt)}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </div>
        </TabsContent>

        {/* ═══ ALERTS ═══ */}
        <TabsContent value="alerts" className="space-y-4 mt-0">
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'removal', 'shadowban', 'karma_drop', 'health_warning'] as AlertFilter[]).map(f => (
              <button key={f} onClick={() => setAlertFilter(f)}
                className={`px-3 py-1 text-xs rounded-full border transition-colors ${alertFilter === f ? 'bg-white/10 border-white/20 text-white' : 'bg-white/[0.03] border-white/10 text-white/50 hover:text-white/70'}`}>
                {f === 'all' ? 'All' : f.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </button>
            ))}
            <button onClick={markAllRead} className="ml-auto text-xs text-white/40 hover:text-white/60 flex items-center gap-1">
              <CheckCheck className="w-3 h-3" /> Mark all read
            </button>
          </div>

          {filteredAlerts.length === 0 ? (
            <div className="bg-white/[0.03] border border-white/10 rounded-xl p-12 text-center">
              <div className="text-3xl mb-2">🎉</div>
              <div className="text-sm text-white/50">All clear — no alerts</div>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredAlerts.map(alert => {
                const ai = alertIcons[alert.type] ?? alertIcons.removal;
                const Icon = ai.icon;
                return (
                  <div key={alert.id} className={`bg-white/[0.03] border border-white/10 rounded-xl p-3 flex items-start gap-3 ${!alert.isRead ? 'border-l-2 border-l-[#FF4500]' : ''}`}>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-white/5`}>
                      <Icon className={`w-4 h-4 ${ai.cls}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{alert.title}</span>
                        {!alert.isRead && <span className="w-1.5 h-1.5 rounded-full bg-[#FF4500]" />}
                      </div>
                      <div className="text-xs text-white/50 mt-0.5">{alert.body}</div>
                      <div className="text-xs text-white/30 mt-1">
                        {alert.accountUsername && `u/${alert.accountUsername} · `}{timeAgo(alert.createdAt)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* ── Settings Modal ── */}
      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="bg-[#0d0a1a] border-white/10 text-white max-w-md">
          <DialogHeader>
            <DialogTitle>Settings</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 pt-2">
            <div>
              <h4 className="text-sm font-medium mb-3">Notifications</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white/70">Email notifications</span>
                  <Switch checked={emailNotifs} onCheckedChange={setEmailNotifs} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-white/70">Telegram alerts</span>
                  <Switch checked={telegramNotifs} onCheckedChange={setTelegramNotifs} />
                </div>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-medium mb-3">Subscription</h4>
              <div className="bg-white/5 border border-white/10 rounded-lg p-3 flex items-center justify-between">
                <div>
                  <Badge className="bg-[#7C3AED]/20 text-[#7C3AED] border-[#7C3AED]/30">Creator Plan</Badge>
                  <div className="text-xs text-white/40 mt-1">$49/month · Crypto</div>
                </div>
                <button className="text-xs text-[#FF4500] hover:underline">Manage</button>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-medium mb-3 text-red-400">Danger Zone</h4>
              <button className="text-xs text-red-400/70 hover:text-red-400 border border-red-500/20 rounded-lg px-3 py-1.5">
                Delete Account
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
