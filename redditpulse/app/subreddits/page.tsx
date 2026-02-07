'use client';

import React, { useState, useEffect, useCallback, useRef, Fragment } from 'react';
import Link from 'next/link';
import {
  Search, Users, Shield, ShieldCheck, ChevronLeft, ChevronRight,
  Plus, ExternalLink, ArrowLeft, Loader2, X, Eye, Hash, Tag, ChevronDown,
  AlertTriangle, Ban, Camera, Star, Network, UserCheck,
  ToggleLeft, ToggleRight, Info, User,
} from 'lucide-react';

/* ─────────────────────────── Types ─────────────────────────── */

interface SubredditMeta {
  verificationRequired: boolean;
  selfPromoFriendly: boolean;
  originalContentOnly: boolean;
  noMen: boolean;
}

interface Subreddit {
  name: string;
  subscribers: number;
  title: string;
  description: string;
  nsfw: boolean;
  status: string;
  tags: string[];
  meta: SubredditMeta;
  verification: number | null;
  selling: number | null;
  rules_count: number;
}

interface ApiResponse {
  results: Subreddit[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

interface TagInfo {
  name: string;
  count: number;
}

interface SubRules {
  subreddit: string;
  source: string;
  subscribers: number;
  rules_count: number;
  has_post_requirements: boolean;
  description_snippet: string;
  raw_scores: {
    verification: number;
    selling: number;
    watermark: number;
  };
  parsed: {
    verification_required: boolean;
    verification_note: string | null;
    title_format: string | null;
    links_allowed: boolean;
    selling_allowed: boolean | null;
    selling_note: string | null;
    karma_minimum: number | null;
    account_age_minimum: string | null;
    posting_frequency: string | null;
    oc_required: boolean;
    watermark_policy: string | null;
    content_restrictions: string | null;
  };
}

interface ModDetail {
  username: string;
  type: 'human' | 'bot' | 'cqs_bot';
  alsoModerates: string[];
}

interface ModNetwork {
  subreddit: string;
  moderators: ModDetail[];
  connectedSubreddits: string[];
  riskNote: string;
}

/* ──────────────────────── Account types ──────────────────────── */
interface AccountInfo {
  username: string;
  color: string;
  status: string;
  subCount: number;
  subs: string[];
}

interface AccountsResponse {
  accounts: AccountInfo[];
  subToAccount: Record<string, { account: string; color: string; status: string }>;
  updatedAt: string;
}

/* ──────────────────────── Cached expand data ──────────────────────── */
interface ExpandedData {
  rules: SubRules | null;
  modNetwork: ModNetwork | null;
  loading: boolean;
  error: string | null;
}

/* ──────────────────────── Constants ──────────────────────── */

const MIN_SUBS_OPTIONS = [
  { label: 'Any', value: 0 },
  { label: '1K+', value: 1000 },
  { label: '10K+', value: 10000 },
  { label: '50K+', value: 50000 },
  { label: '100K+', value: 100000 },
  { label: '500K+', value: 500000 },
  { label: '1M+', value: 1000000 },
];

// Tag chip color palette — cycle through these
const TAG_COLORS = [
  { bg: 'bg-purple-500/15', text: 'text-purple-400', border: 'border-purple-500/20' },
  { bg: 'bg-pink-500/15', text: 'text-pink-400', border: 'border-pink-500/20' },
  { bg: 'bg-blue-500/15', text: 'text-blue-400', border: 'border-blue-500/20' },
  { bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/20' },
  { bg: 'bg-amber-500/15', text: 'text-amber-400', border: 'border-amber-500/20' },
  { bg: 'bg-cyan-500/15', text: 'text-cyan-400', border: 'border-cyan-500/20' },
  { bg: 'bg-rose-500/15', text: 'text-rose-400', border: 'border-rose-500/20' },
  { bg: 'bg-indigo-500/15', text: 'text-indigo-400', border: 'border-indigo-500/20' },
  { bg: 'bg-lime-500/15', text: 'text-lime-400', border: 'border-lime-500/20' },
  { bg: 'bg-orange-500/15', text: 'text-orange-400', border: 'border-orange-500/20' },
];

/* ──────────────────────── Helpers ──────────────────────── */

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1).replace(/\.0$/, '') + 'K';
  return n.toString();
}

function tagColor(tag: string) {
  let hash = 0;
  for (let i = 0; i < tag.length; i++) hash = tag.charCodeAt(i) + ((hash << 5) - hash);
  return TAG_COLORS[Math.abs(hash) % TAG_COLORS.length];
}

function getModRisk(connectedCount: number): { color: string; label: string; icon: string; bg: string } {
  if (connectedCount === 0) return { color: 'text-green-400', label: 'Safe', icon: '🟢', bg: 'bg-green-500/10' };
  if (connectedCount <= 5) return { color: 'text-yellow-400', label: 'Caution', icon: '🟡', bg: 'bg-yellow-500/10' };
  return { color: 'text-red-400', label: 'High Risk', icon: '🔴', bg: 'bg-red-500/10' };
}

function generatePageNumbers(current: number, total: number): (number | string)[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | string)[] = [1];
  if (current > 3) pages.push('...');
  for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) pages.push(i);
  if (current < total - 2) pages.push('...');
  pages.push(total);
  return pages;
}

/* ══════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ══════════════════════════════════════════════════════════════ */

export default function SubredditsPage() {
  /* ─── Core state ─── */
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [nsfwFilter, setNsfwFilter] = useState<'all' | 'sfw' | 'nsfw'>('all');
  const [minSubs, setMinSubs] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(50);
  const [tracked, setTracked] = useState<Set<string>>(new Set());

  /* ─── Tags state ─── */
  const [allTags, setAllTags] = useState<TagInfo[]>([]);
  const [selectedTags, setSelectedTags] = useState<Set<string>>(new Set());
  const [tagMode, setTagMode] = useState<'any' | 'all'>('any');
  const [showAllTags, setShowAllTags] = useState(false);

  /* ─── Expand state ─── */
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [expandCache, setExpandCache] = useState<Record<string, ExpandedData>>({});

  /* ─── Active subs (subs with rules data = our 101 active subs) ─── */
  const [activeSubs, setActiveSubs] = useState<Set<string>>(new Set());
  const [showActiveOnly, setShowActiveOnly] = useState(false);

  /* ─── Account state ─── */
  const [accounts, setAccounts] = useState<AccountInfo[]>([]);
  const [subToAccount, setSubToAccount] = useState<Record<string, { account: string; color: string; status: string }>>({});
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ──────────────── Load tags + active subs on mount ──────────────── */
  useEffect(() => {
    // Load tags
    fetch('/api/subreddits?listTags=true')
      .then(r => r.json())
      .then(d => setAllTags(d.tags || []))
      .catch(() => {});

    // Load active subs list (the ones with rules)
    fetch('/api/sub-rules')
      .then(r => r.json())
      .then(d => {
        if (d && typeof d === 'object' && !d.error) {
          setActiveSubs(new Set(Object.keys(d)));
        }
      })
      .catch(() => {});

    // Load accounts + sub-to-account mapping
    fetch('/api/accounts')
      .then(r => r.json())
      .then((d: AccountsResponse) => {
        if (d.accounts) {
          setAccounts(d.accounts);
          setSubToAccount(d.subToAccount || {});
        }
      })
      .catch(() => {});
  }, []);

  /* ──────────────── Debounce search ──────────────── */
  useEffect(() => {
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [search]);

  /* ──────────────── Reset page on filter changes ──────────────── */
  useEffect(() => { setPage(1); }, [nsfwFilter, minSubs, selectedTags, tagMode, showActiveOnly, selectedAccount]);

  /* ──────────────── Fetch data ──────────────── */
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (debouncedSearch) params.set('search', debouncedSearch);
      if (nsfwFilter === 'nsfw') params.set('nsfw', 'true');
      if (nsfwFilter === 'sfw') params.set('nsfw', 'false');
      if (minSubs > 0) params.set('minSubs', minSubs.toString());
      if (selectedTags.size > 0) {
        params.set('tags', Array.from(selectedTags).join(','));
        params.set('tagMode', tagMode);
      }
      params.set('page', page.toString());
      params.set('limit', limit.toString());

      const res = await fetch(`/api/subreddits?${params.toString()}`);
      const json: ApiResponse = await res.json();

      // Client-side filter for active-only if toggled
      if (showActiveOnly && activeSubs.size > 0) {
        json.results = json.results.filter(s => activeSubs.has(s.name));
        json.pagination.total = json.results.length;
      }

      // Client-side filter for selected account
      if (selectedAccount) {
        const acct = accounts.find(a => a.username === selectedAccount);
        if (acct) {
          const acctSubs = new Set(acct.subs.map(s => s.toLowerCase()));
          json.results = json.results.filter(s => acctSubs.has(s.name.toLowerCase()));
          json.pagination.total = json.results.length;
        }
      }

      setData(json);
    } catch (err) {
      console.error('Failed to fetch subreddits:', err);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, nsfwFilter, minSubs, page, limit, selectedTags, tagMode, showActiveOnly, activeSubs, selectedAccount, accounts]);

  useEffect(() => { fetchData(); }, [fetchData]);

  /* ──────────────── Expand row: lazy-load rules + mod data ──────────────── */
  const toggleExpand = useCallback(async (subName: string) => {
    if (expandedRow === subName) {
      setExpandedRow(null);
      return;
    }
    setExpandedRow(subName);

    // Already cached?
    if (expandCache[subName] && !expandCache[subName].loading) return;

    // Set loading
    setExpandCache(prev => ({
      ...prev,
      [subName]: { rules: null, modNetwork: null, loading: true, error: null },
    }));

    try {
      const [rulesRes, modRes] = await Promise.allSettled([
        fetch(`/api/sub-rules?sub=${subName}`).then(r => r.ok ? r.json() : null),
        fetch(`/api/mod-network?sub=${subName}`).then(r => r.ok ? r.json() : null),
      ]);

      setExpandCache(prev => ({
        ...prev,
        [subName]: {
          rules: rulesRes.status === 'fulfilled' ? rulesRes.value : null,
          modNetwork: modRes.status === 'fulfilled' ? modRes.value : null,
          loading: false,
          error: null,
        },
      }));
    } catch {
      setExpandCache(prev => ({
        ...prev,
        [subName]: { rules: null, modNetwork: null, loading: false, error: 'Failed to load details' },
      }));
    }
  }, [expandedRow, expandCache]);

  /* ──────────────── Tag toggle ──────────────── */
  const toggleTag = (tag: string) => {
    setSelectedTags(prev => {
      const next = new Set(prev);
      if (next.has(tag)) next.delete(tag); else next.add(tag);
      return next;
    });
  };

  const clearTags = () => setSelectedTags(new Set());

  /* ──────────────── Track toggle ──────────────── */
  const toggleTrack = (name: string) => {
    setTracked(prev => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name); else next.add(name);
      return next;
    });
  };

  const pagination = data?.pagination;
  const visibleTags = showAllTags ? allTags : allTags.slice(0, 20);

  /* ══════════════════════════════════════════════════════════════
     RENDER
     ══════════════════════════════════════════════════════════════ */
  return (
    <div className="min-h-screen bg-[#060411] text-white">
      {/* ─── Header ─── */}
      <div className="border-b border-white/5 bg-[#060411]/80 backdrop-blur-xl sticky top-0 z-30">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-white/40 hover:text-white transition-colors">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div className="flex-1">
              <h1 className="text-2xl font-bold">
                Subreddit <span className="text-[#7C3AED]">Picker</span>
              </h1>
              <p className="text-sm text-white/40 mt-0.5">
                {pagination ? formatNumber(pagination.total) : '...'} subreddits
                {activeSubs.size > 0 && (
                  <span className="ml-2 text-amber-400/70">
                    • {activeSubs.size} active with rules & mod data
                  </span>
                )}
              </p>
            </div>
            {tracked.size > 0 && (
              <div className="hidden sm:flex items-center gap-2 rounded-lg bg-[#7C3AED]/10 border border-[#7C3AED]/20 px-3 py-1.5">
                <Eye className="h-3.5 w-3.5 text-[#7C3AED]" />
                <span className="text-sm text-[#7C3AED] font-medium">{tracked.size} tracked</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-5">

        {/* ─── Active Subs Toggle ─── */}
        {activeSubs.size > 0 && (
          <button
            onClick={() => setShowActiveOnly(prev => !prev)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all border ${
              showActiveOnly
                ? 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                : 'bg-white/[0.02] border-white/5 text-white/50 hover:border-amber-500/20 hover:text-amber-400'
            }`}
          >
            <Star className={`h-4 w-4 ${showActiveOnly ? 'fill-amber-400' : ''}`} />
            {showActiveOnly ? 'Showing Active Subs Only' : 'Show Active Subs Only'}
            <span className="text-xs opacity-60">({activeSubs.size})</span>
            {showActiveOnly ? <ToggleRight className="h-4 w-4 ml-1" /> : <ToggleLeft className="h-4 w-4 ml-1" />}
          </button>
        )}

        {/* ─── Account Selector ─── */}
        {accounts.length > 0 && (
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-[#7C3AED]" />
                <span className="text-sm font-medium text-white/70">Filter by Account</span>
                {selectedAccount && (
                  <span className="text-xs text-[#7C3AED] bg-[#7C3AED]/10 rounded-full px-2 py-0.5">
                    {selectedAccount}
                  </span>
                )}
              </div>
              {selectedAccount && (
                <button
                  onClick={() => setSelectedAccount(null)}
                  className="text-xs text-white/30 hover:text-white/60 transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {accounts.map(acct => (
                <button
                  key={acct.username}
                  onClick={() => setSelectedAccount(selectedAccount === acct.username ? null : acct.username)}
                  className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-all border ${
                    selectedAccount === acct.username
                      ? 'border-current/30 ring-1 ring-current/20'
                      : 'border-white/5 bg-white/[0.03] text-white/40 hover:text-white/60 hover:border-white/10'
                  }`}
                  style={selectedAccount === acct.username ? {
                    color: acct.color,
                    backgroundColor: acct.color + '15',
                    borderColor: acct.color + '30',
                  } : undefined}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: acct.color }}
                  />
                  <span>{acct.username}</span>
                  <span className={`text-[10px] ${selectedAccount === acct.username ? 'opacity-70' : 'opacity-40'}`}>
                    {acct.subCount}
                  </span>
                  {acct.status === 'maybe_banned' && (
                    <span className="text-[10px] text-yellow-400" title="Possibly banned">⚠️</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ─── Tag Filter Bar ─── */}
        {allTags.length > 0 && (
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Tag className="h-4 w-4 text-[#7C3AED]" />
                <span className="text-sm font-medium text-white/70">Content Tags</span>
                {selectedTags.size > 0 && (
                  <span className="text-xs text-[#7C3AED] bg-[#7C3AED]/10 rounded-full px-2 py-0.5">
                    {selectedTags.size} selected
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {/* Tag mode toggle */}
                {selectedTags.size > 1 && (
                  <button
                    onClick={() => setTagMode(prev => prev === 'any' ? 'all' : 'any')}
                    className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-white/60 hover:text-white transition-colors"
                  >
                    {tagMode === 'any' ? (
                      <>Match <span className="text-[#7C3AED]">Any</span></>
                    ) : (
                      <>Match <span className="text-emerald-400">All</span></>
                    )}
                  </button>
                )}
                {selectedTags.size > 0 && (
                  <button
                    onClick={clearTags}
                    className="text-xs text-white/30 hover:text-white/60 transition-colors"
                  >
                    Clear all
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {visibleTags.map(t => {
                const active = selectedTags.has(t.name);
                const tc = tagColor(t.name);
                return (
                  <button
                    key={t.name}
                    onClick={() => toggleTag(t.name)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-all border ${
                      active
                        ? `${tc.bg} ${tc.text} ${tc.border} ring-1 ring-current/20`
                        : 'bg-white/[0.03] border-white/5 text-white/40 hover:text-white/60 hover:border-white/10'
                    }`}
                  >
                    {t.name}
                    <span className={`text-[10px] ${active ? 'opacity-70' : 'opacity-40'}`}>
                      {t.count}
                    </span>
                  </button>
                );
              })}
              {allTags.length > 20 && (
                <button
                  onClick={() => setShowAllTags(prev => !prev)}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs text-white/30 hover:text-white/50 transition-colors"
                >
                  {showAllTags ? 'Show less' : `+${allTags.length - 20} more`}
                  <ChevronDown className={`h-3 w-3 transition-transform ${showAllTags ? 'rotate-180' : ''}`} />
                </button>
              )}
            </div>
          </div>
        )}

        {/* ─── Search + Filters ─── */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
            <input
              type="text"
              placeholder="Search subreddits..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-white/5 py-2.5 pl-10 pr-10 text-sm text-white placeholder-white/30 outline-none transition-colors focus:border-[#7C3AED]/50 focus:ring-1 focus:ring-[#7C3AED]/25"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* NSFW Filter */}
          <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 p-1">
            {(['all', 'sfw', 'nsfw'] as const).map(opt => (
              <button
                key={opt}
                onClick={() => setNsfwFilter(opt)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                  nsfwFilter === opt
                    ? opt === 'nsfw' ? 'bg-red-500/20 text-red-400' : 'bg-[#7C3AED]/20 text-[#7C3AED]'
                    : 'text-white/40 hover:text-white/60'
                }`}
              >
                {opt === 'all' ? 'All' : opt === 'sfw' ? 'SFW' : 'NSFW'}
              </button>
            ))}
          </div>

          {/* Min Subscribers */}
          <select
            value={minSubs}
            onChange={e => setMinSubs(Number(e.target.value))}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-[#7C3AED]/50 [&>option]:bg-[#0a0a0f]"
          >
            {MIN_SUBS_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label} subs</option>
            ))}
          </select>
        </div>

        {/* ─── Stats Bar ─── */}
        {pagination && (
          <div className="flex items-center gap-4 text-xs text-white/40">
            <span className="flex items-center gap-1"><Hash className="h-3 w-3" />{pagination.total.toLocaleString()} results</span>
            <span>Page {pagination.page} of {pagination.totalPages}</span>
          </div>
        )}

        {/* ─── Table ─── */}
        <div className="overflow-hidden rounded-xl border border-white/5 bg-white/[0.02]">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-6 w-6 animate-spin text-[#7C3AED]" />
              <span className="ml-2 text-white/40">Loading subreddits...</span>
            </div>
          ) : !data?.results.length ? (
            <div className="flex flex-col items-center justify-center py-20 text-white/30">
              <Search className="h-8 w-8 mb-2" />
              <p>No subreddits found matching your filters</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5 text-left text-[11px] text-white/30 uppercase tracking-wider">
                    <th className="px-4 py-3 font-medium w-6"></th>
                    <th className="px-4 py-3 font-medium">Subreddit</th>
                    <th className="px-4 py-3 font-medium">Subscribers</th>
                    <th className="px-4 py-3 font-medium hidden md:table-cell">Tags</th>
                    <th className="px-4 py-3 font-medium hidden lg:table-cell text-center">Rules</th>
                    <th className="px-4 py-3 font-medium hidden lg:table-cell text-center">Mod Risk</th>
                    <th className="px-4 py-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.03]">
                  {data.results.map(sub => {
                    const isActive = activeSubs.has(sub.name);
                    const isExpanded = expandedRow === sub.name;
                    const cached = expandCache[sub.name];

                    return (
                      <Fragment key={sub.name}>
                        {/* ── Main row ── */}
                        <tr
                          onClick={() => toggleExpand(sub.name)}
                          className={`transition-colors cursor-pointer group ${
                            isExpanded ? 'bg-white/[0.04]' : 'hover:bg-white/[0.02]'
                          } ${isActive ? 'border-l-2 border-l-amber-500/50' : ''}`}
                        >
                          {/* Expand chevron */}
                          <td className="pl-3 pr-1 py-3">
                            <ChevronDown className={`h-3.5 w-3.5 text-white/20 transition-transform duration-200 ${isExpanded ? 'rotate-180 text-[#7C3AED]' : ''}`} />
                          </td>

                          {/* Name */}
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-2">
                              {isActive && <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400 shrink-0" />}
                              <a
                                href={`https://reddit.com/r/${sub.name}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={e => e.stopPropagation()}
                                className="font-medium text-white hover:text-[#7C3AED] transition-colors flex items-center gap-1"
                              >
                                r/{sub.name}
                                <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-40" />
                              </a>
                              {sub.nsfw && (
                                <span className="rounded bg-red-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-red-400 uppercase shrink-0">
                                  NSFW
                                </span>
                              )}
                            </div>
                            {/* Account badge */}
                            {subToAccount[sub.name.toLowerCase()] && (
                              <span
                                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[9px] font-medium ml-1"
                                style={{
                                  backgroundColor: subToAccount[sub.name.toLowerCase()].color + '15',
                                  color: subToAccount[sub.name.toLowerCase()].color,
                                }}
                              >
                                {subToAccount[sub.name.toLowerCase()].account}
                              </span>
                            )}
                            <p className="text-[11px] text-white/25 mt-0.5 truncate max-w-[250px]">{sub.title}</p>
                          </td>

                          {/* Subscribers */}
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-1.5">
                              <Users className="h-3.5 w-3.5 text-white/15" />
                              <span className="font-mono text-white/70 text-xs">{formatNumber(sub.subscribers)}</span>
                            </div>
                          </td>

                          {/* Tags */}
                          <td className="px-3 py-3 hidden md:table-cell">
                            <div className="flex flex-wrap gap-1">
                              {sub.tags.slice(0, 3).map(t => {
                                const tc = tagColor(t);
                                return (
                                  <span key={t} className={`inline-block rounded-full px-1.5 py-0.5 text-[10px] font-medium ${tc.bg} ${tc.text}`}>
                                    {t}
                                  </span>
                                );
                              })}
                              {sub.tags.length > 3 && (
                                <span className="text-[10px] text-white/20">+{sub.tags.length - 3}</span>
                              )}
                            </div>
                          </td>

                          {/* Rules summary icons */}
                          <td className="px-3 py-3 hidden lg:table-cell">
                            <div className="flex items-center justify-center gap-1">
                              <RulesIcons sub={sub} />
                            </div>
                          </td>

                          {/* Mod risk */}
                          <td className="px-3 py-3 hidden lg:table-cell">
                            <div className="flex justify-center">
                              <ModRiskBadge subName={sub.name} cache={expandCache} activeSubs={activeSubs} />
                            </div>
                          </td>

                          {/* Action */}
                          <td className="px-3 py-3 text-right">
                            <button
                              onClick={e => { e.stopPropagation(); toggleTrack(sub.name); }}
                              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all ${
                                tracked.has(sub.name)
                                  ? 'bg-[#7C3AED] text-white'
                                  : 'border border-white/10 text-white/40 hover:border-[#7C3AED]/50 hover:text-[#7C3AED]'
                              }`}
                            >
                              {tracked.has(sub.name) ? (
                                <><Eye className="h-3 w-3" /> Tracking</>
                              ) : (
                                <><Plus className="h-3 w-3" /> Track</>
                              )}
                            </button>
                          </td>
                        </tr>

                        {/* ── Expanded detail row ── */}
                        {isExpanded && (
                          <tr>
                            <td colSpan={7} className="px-0 py-0">
                              <ExpandedDetail data={cached} subName={sub.name} />
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ─── Pagination ─── */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={!pagination.hasPrev}
              className="flex items-center gap-1 rounded-lg border border-white/10 px-4 py-2 text-sm text-white/60 transition-colors hover:border-white/20 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </button>
            <div className="flex items-center gap-1">
              {generatePageNumbers(pagination.page, pagination.totalPages).map((p, i) =>
                p === '...' ? (
                  <span key={`dots-${i}`} className="px-2 text-white/20">...</span>
                ) : (
                  <button
                    key={p}
                    onClick={() => setPage(Number(p))}
                    className={`h-8 w-8 rounded-lg text-xs font-medium transition-colors ${
                      Number(p) === pagination.page
                        ? 'bg-[#7C3AED] text-white'
                        : 'text-white/40 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {p}
                  </button>
                )
              )}
            </div>
            <button
              onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
              disabled={!pagination.hasNext}
              className="flex items-center gap-1 rounded-lg border border-white/10 px-4 py-2 text-sm text-white/60 transition-colors hover:border-white/20 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   SUB-COMPONENTS
   ══════════════════════════════════════════════════════════════ */

/* ─── Rules summary icons for table row ─── */
function RulesIcons({ sub }: { sub: Subreddit }) {
  const icons: React.ReactElement[] = [];

  // Watermark warning — from verification/selling scores as proxy
  // We show icons based on meta fields that are on the subreddit object
  if (sub.meta?.verificationRequired) {
    icons.push(
      <span key="verif" title="Verification required" className="cursor-help">
        <UserCheck className="h-3.5 w-3.5 text-blue-400" />
      </span>
    );
  }

  if (sub.meta?.originalContentOnly) {
    icons.push(
      <span key="oc" title="OC required" className="cursor-help">
        <Camera className="h-3.5 w-3.5 text-emerald-400" />
      </span>
    );
  }

  if (sub.selling !== null && sub.selling < 0) {
    icons.push(
      <span key="sell" title="Selling banned" className="cursor-help">
        <Ban className="h-3.5 w-3.5 text-red-400" />
      </span>
    );
  }

  if (sub.verification !== null && sub.verification > 0) {
    icons.push(
      <span key="verifEnc" title="Verification encouraged" className="cursor-help">
        <ShieldCheck className="h-3.5 w-3.5 text-green-400" />
      </span>
    );
  }

  if (icons.length === 0) {
    return <span className="text-white/10 text-[10px]">—</span>;
  }

  return <>{icons}</>;
}

/* ─── Mod Risk Badge ─── */
function ModRiskBadge({
  subName,
  cache,
  activeSubs,
}: {
  subName: string;
  cache: Record<string, ExpandedData>;
  activeSubs: Set<string>;
}) {
  const cached = cache[subName];
  const isActive = activeSubs.has(subName);

  if (!isActive) {
    return <span className="text-white/10 text-[10px]">—</span>;
  }

  if (!cached || cached.loading || !cached.modNetwork) {
    return <span className="text-white/15 text-[10px]">•</span>;
  }

  const risk = getModRisk(cached.modNetwork.connectedSubreddits.length);
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${risk.bg} ${risk.color}`}>
      {risk.icon} {risk.label}
    </span>
  );
}

/* ─── Expanded Detail Panel ─── */
function ExpandedDetail({ data, subName }: { data?: ExpandedData; subName: string }) {
  if (!data || data.loading) {
    return (
      <div className="px-8 py-6 bg-white/[0.01] border-t border-white/[0.03]">
        <div className="flex items-center gap-2 text-white/30 text-sm">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading details for r/{subName}...
        </div>
      </div>
    );
  }

  if (data.error) {
    return (
      <div className="px-8 py-6 bg-white/[0.01] border-t border-white/[0.03]">
        <div className="flex items-center gap-2 text-red-400/60 text-sm">
          <AlertTriangle className="h-4 w-4" />
          {data.error}
        </div>
      </div>
    );
  }

  const hasRules = !!data.rules;
  const hasMods = !!data.modNetwork;
  const noData = !hasRules && !hasMods;

  return (
    <div className="px-6 py-5 bg-gradient-to-b from-white/[0.02] to-transparent border-t border-white/[0.03]">
      {noData && (
        <div className="text-white/25 text-sm flex items-center gap-2">
          <Info className="h-4 w-4" />
          No detailed rules or mod data available for this sub. This sub is not in the active tracking list.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* ── Rules Panel ── */}
        {hasRules && data.rules && (
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white/40 flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-[#7C3AED]" /> Rules Breakdown
            </h4>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <RuleRow
                label="Watermark"
                value={data.rules.parsed.watermark_policy || 'Unknown'}
                icon={data.rules.parsed.watermark_policy === 'Not allowed' ? '⛔' : data.rules.parsed.watermark_policy === 'Required' ? '✅' : '❓'}
                danger={data.rules.parsed.watermark_policy === 'Not allowed'}
              />
              <RuleRow
                label="Verification"
                value={data.rules.parsed.verification_note || (data.rules.parsed.verification_required ? 'Required' : 'Not required')}
                icon={data.rules.parsed.verification_required ? '✅' : '—'}
              />
              <RuleRow
                label="Selling"
                value={data.rules.parsed.selling_note || (data.rules.parsed.selling_allowed === false ? 'Banned' : data.rules.parsed.selling_allowed ? 'Allowed' : 'Unknown')}
                icon={data.rules.parsed.selling_allowed === false ? '🚫' : '—'}
                danger={data.rules.parsed.selling_allowed === false}
              />
              <RuleRow
                label="OC Required"
                value={data.rules.parsed.oc_required ? 'Yes' : 'No'}
                icon={data.rules.parsed.oc_required ? '📸' : '—'}
              />
              <RuleRow
                label="Post Frequency"
                value={data.rules.parsed.posting_frequency || 'No limit'}
                icon="⏱️"
              />
              <RuleRow
                label="Links"
                value={data.rules.parsed.links_allowed ? 'Allowed' : 'Not allowed'}
                icon={data.rules.parsed.links_allowed ? '🔗' : '🚫'}
              />
              {data.rules.parsed.karma_minimum && (
                <RuleRow label="Min Karma" value={String(data.rules.parsed.karma_minimum)} icon="⭐" />
              )}
              {data.rules.parsed.account_age_minimum && (
                <RuleRow label="Min Account Age" value={data.rules.parsed.account_age_minimum} icon="📅" />
              )}
            </div>

            {data.rules.parsed.title_format && (
              <div className="text-[11px] text-white/30 mt-2">
                <span className="text-white/50 font-medium">Title format:</span> {data.rules.parsed.title_format}
              </div>
            )}

            {data.rules.parsed.content_restrictions && (
              <div className="text-[11px] text-white/30 mt-1">
                <span className="text-white/50 font-medium">Restrictions:</span> {data.rules.parsed.content_restrictions}
              </div>
            )}
          </div>
        )}

        {/* ── Mod Network Panel ── */}
        {hasMods && data.modNetwork && (
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white/40 flex items-center gap-1.5">
              <Network className="h-3.5 w-3.5 text-[#7C3AED]" /> Mod Network
            </h4>

            {/* Risk assessment */}
            {(() => {
              const risk = getModRisk(data.modNetwork!.connectedSubreddits.length);
              return (
                <div className={`rounded-lg px-3 py-2 text-xs ${risk.bg} ${risk.color} border border-current/10`}>
                  {data.modNetwork!.riskNote}
                </div>
              );
            })()}

            {/* Moderator list — humans first, then bots */}
            <div className="space-y-1 max-h-48 overflow-y-auto">
              {/* Human mods */}
              {data.modNetwork.moderators.filter(m => m.type === 'human').length > 0 && (
                <div className="text-[9px] uppercase tracking-wider text-white/25 pt-1">👤 Human Mods</div>
              )}
              {data.modNetwork.moderators.filter(m => m.type === 'human').map(mod => (
                <div key={mod.username} className="flex items-center justify-between text-xs pl-2">
                  <a
                    href={`https://reddit.com/u/${mod.username}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white/60 hover:text-white transition-colors font-mono"
                  >
                    u/{mod.username}
                  </a>
                  <span className={`text-[10px] ${mod.alsoModerates.length > 3 ? 'text-red-400' : mod.alsoModerates.length > 0 ? 'text-yellow-400' : 'text-green-400/50'}`}>
                    {mod.alsoModerates.length > 0
                      ? `+${mod.alsoModerates.length} subs`
                      : 'only here'}
                  </span>
                </div>
              ))}
              {/* CQS Bots */}
              {data.modNetwork.moderators.filter(m => m.type === 'cqs_bot').length > 0 && (
                <div className="text-[9px] uppercase tracking-wider text-yellow-400/40 pt-2">🛡️ CQS Bots (content quality/spam)</div>
              )}
              {data.modNetwork.moderators.filter(m => m.type === 'cqs_bot').map(mod => (
                <div key={mod.username} className="flex items-center justify-between text-xs pl-2 opacity-50">
                  <span className="font-mono text-white/30">u/{mod.username}</span>
                  <span className="text-[10px] text-yellow-400/50">CQS</span>
                </div>
              ))}
              {/* Other Bots */}
              {data.modNetwork.moderators.filter(m => m.type === 'bot').length > 0 && (
                <div className="text-[9px] uppercase tracking-wider text-white/15 pt-2">🤖 Other Bots</div>
              )}
              {data.modNetwork.moderators.filter(m => m.type === 'bot').map(mod => (
                <div key={mod.username} className="flex items-center justify-between text-xs pl-2 opacity-30">
                  <span className="font-mono text-white/20">u/{mod.username}</span>
                  <span className="text-[10px] text-white/20">bot</span>
                </div>
              ))}
            </div>

            {/* Connected subs */}
            {data.modNetwork.connectedSubreddits.length > 0 && (
              <div>
                <div className="text-[10px] uppercase tracking-wider text-white/25 mb-1.5">Connected subs (shared mods)</div>
                <div className="flex flex-wrap gap-1">
                  {data.modNetwork.connectedSubreddits.slice(0, 12).map(s => (
                    <a
                      key={s}
                      href={`https://reddit.com/r/${s}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-white/40 hover:text-white/60 transition-colors"
                    >
                      r/{s}
                    </a>
                  ))}
                  {data.modNetwork.connectedSubreddits.length > 12 && (
                    <span className="text-[10px] text-white/20">+{data.modNetwork.connectedSubreddits.length - 12} more</span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Rule Row Helper ─── */
function RuleRow({ label, value, icon, danger }: { label: string; value: string; icon: string; danger?: boolean }) {
  return (
    <div className={`rounded-lg px-2.5 py-1.5 ${danger ? 'bg-red-500/5 border border-red-500/10' : 'bg-white/[0.02]'}`}>
      <div className="text-[10px] text-white/30 uppercase tracking-wider">{label}</div>
      <div className={`text-xs font-medium mt-0.5 ${danger ? 'text-red-400' : 'text-white/70'}`}>
        {icon} {value}
      </div>
    </div>
  );
}
