'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import {
  Search, Filter, Users, Shield, ShieldAlert, ChevronLeft, ChevronRight,
  Plus, ExternalLink, ArrowLeft, Loader2, X, Eye, Hash,
} from 'lucide-react';

interface Subreddit {
  name: string;
  subscribers: number;
  title: string;
  description: string;
  nsfw: boolean;
  status: string;
  tags: string[];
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

const MIN_SUBS_OPTIONS = [
  { label: 'Any', value: 0 },
  { label: '1K+', value: 1000 },
  { label: '10K+', value: 10000 },
  { label: '50K+', value: 50000 },
  { label: '100K+', value: 100000 },
  { label: '500K+', value: 500000 },
  { label: '1M+', value: 1000000 },
];

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1).replace(/\.0$/, '') + 'K';
  return n.toString();
}

export default function SubredditsPage() {
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [nsfwFilter, setNsfwFilter] = useState<'all' | 'sfw' | 'nsfw'>('all');
  const [minSubs, setMinSubs] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(50);
  const [tracked, setTracked] = useState<Set<string>>(new Set());

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounce search
  useEffect(() => {
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [search]);

  // Reset page on filter changes
  useEffect(() => {
    setPage(1);
  }, [nsfwFilter, minSubs]);

  // Fetch data
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (debouncedSearch) params.set('search', debouncedSearch);
      if (nsfwFilter === 'nsfw') params.set('nsfw', 'true');
      if (nsfwFilter === 'sfw') params.set('nsfw', 'false');
      if (minSubs > 0) params.set('minSubs', minSubs.toString());
      params.set('page', page.toString());
      params.set('limit', limit.toString());

      const res = await fetch(`/api/subreddits?${params.toString()}`);
      const json: ApiResponse = await res.json();
      setData(json);
    } catch (err) {
      console.error('Failed to fetch subreddits:', err);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, nsfwFilter, minSubs, page, limit]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const toggleTrack = (name: string) => {
    setTracked(prev => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const pagination = data?.pagination;

  return (
    <div className="min-h-screen bg-[#060411] text-white">
      {/* Header */}
      <div className="border-b border-white/5 bg-[#060411]/80 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 mb-2">
            <Link href="/dashboard" className="text-white/40 hover:text-white transition-colors">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold">
                Subreddit <span className="text-[#7C3AED]">Picker</span>
              </h1>
              <p className="text-sm text-white/40 mt-1">
                Browse {pagination ? formatNumber(pagination.total) : '...'} subreddits • Find the perfect communities to post in
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Filters */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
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
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white"
              >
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
                    ? opt === 'nsfw'
                      ? 'bg-red-500/20 text-red-400'
                      : 'bg-[#7C3AED]/20 text-[#7C3AED]'
                    : 'text-white/40 hover:text-white/60'
                }`}
              >
                {opt === 'all' ? 'All' : opt === 'sfw' ? 'SFW Only' : 'NSFW Only'}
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
              <option key={opt.value} value={opt.value}>
                {opt.label} subscribers
              </option>
            ))}
          </select>
        </div>

        {/* Stats Bar */}
        {pagination && (
          <div className="mb-4 flex items-center gap-4 text-xs text-white/40">
            <span className="flex items-center gap-1">
              <Hash className="h-3 w-3" />
              {pagination.total.toLocaleString()} results
            </span>
            <span>
              Page {pagination.page} of {pagination.totalPages}
            </span>
            {tracked.size > 0 && (
              <span className="flex items-center gap-1 text-[#7C3AED]">
                <Eye className="h-3 w-3" />
                {tracked.size} tracked
              </span>
            )}
          </div>
        )}

        {/* Table */}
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
                  <tr className="border-b border-white/5 text-left text-xs text-white/30 uppercase tracking-wider">
                    <th className="px-4 py-3 font-medium">Subreddit</th>
                    <th className="px-4 py-3 font-medium">Subscribers</th>
                    <th className="px-4 py-3 font-medium hidden md:table-cell">Description</th>
                    <th className="px-4 py-3 font-medium hidden lg:table-cell">Tags</th>
                    <th className="px-4 py-3 font-medium text-center">Status</th>
                    <th className="px-4 py-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data.results.map(sub => (
                    <tr
                      key={sub.name}
                      className="transition-colors hover:bg-white/[0.03]"
                    >
                      {/* Name */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <a
                            href={`https://reddit.com/r/${sub.name}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-white hover:text-[#7C3AED] transition-colors flex items-center gap-1"
                          >
                            r/{sub.name}
                            <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100" />
                          </a>
                          {sub.nsfw && (
                            <span className="rounded bg-red-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-red-400 uppercase">
                              NSFW
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-white/30 mt-0.5 truncate max-w-[200px]">
                          {sub.title}
                        </p>
                      </td>

                      {/* Subscribers */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 text-white/20" />
                          <span className="font-mono text-white/80">{formatNumber(sub.subscribers)}</span>
                        </div>
                      </td>

                      {/* Description */}
                      <td className="px-4 py-3 hidden md:table-cell">
                        <p className="text-white/40 text-xs line-clamp-2 max-w-[300px]">
                          {sub.description || sub.title || '—'}
                        </p>
                      </td>

                      {/* Tags */}
                      <td className="px-4 py-3 hidden lg:table-cell">
                        <div className="flex flex-wrap gap-1">
                          {sub.tags.slice(0, 2).map(tag => (
                            <span
                              key={tag}
                              className="rounded bg-[#7C3AED]/10 px-1.5 py-0.5 text-[10px] text-[#7C3AED]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          sub.status === 'public'
                            ? 'bg-green-500/10 text-green-400'
                            : 'bg-yellow-500/10 text-yellow-400'
                        }`}>
                          {sub.status === 'public' ? (
                            <Shield className="h-3 w-3" />
                          ) : (
                            <ShieldAlert className="h-3 w-3" />
                          )}
                          {sub.status}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => toggleTrack(sub.name)}
                          className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                            tracked.has(sub.name)
                              ? 'bg-[#7C3AED] text-white'
                              : 'border border-white/10 text-white/50 hover:border-[#7C3AED]/50 hover:text-[#7C3AED]'
                          }`}
                        >
                          {tracked.has(sub.name) ? (
                            <>
                              <Eye className="h-3 w-3" />
                              Tracking
                            </>
                          ) : (
                            <>
                              <Plus className="h-3 w-3" />
                              Track
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={!pagination.hasPrev}
              className="flex items-center gap-1 rounded-lg border border-white/10 px-4 py-2 text-sm text-white/60 transition-colors hover:border-white/20 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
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
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function generatePageNumbers(current: number, total: number): (number | string)[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | string)[] = [1];
  if (current > 3) pages.push('...');
  for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) {
    pages.push(i);
  }
  if (current < total - 2) pages.push('...');
  pages.push(total);
  return pages;
}
