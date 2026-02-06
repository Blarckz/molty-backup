'use client';

import { useState } from 'react';
import { ExternalLink, ChevronUp, ChevronDown, Search, Filter, ChevronLeft, ChevronRight } from 'lucide-react';

type Post = {
  date: string;
  account: string;
  subreddit: string;
  redditUrl: string;
  score: number;
  status: string;
  title?: string;
  commentCount?: number;
  category?: string;
};

type SortField = 'date' | 'account' | 'subreddit' | 'score';
type SortDir = 'asc' | 'desc';

function parseEuroDate(dateStr: string): Date {
  const cleaned = dateStr.replace(/\.$/, '').trim();
  const parts = cleaned.split('.');
  if (parts.length >= 3) {
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const year = parseInt(parts[2], 10);
    if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
      return new Date(year, month, day);
    }
  }
  return new Date(0);
}

function formatDate(dateStr: string): string {
  const cleaned = dateStr.replace(/\.$/, '').trim();
  const parts = cleaned.split('.');
  if (parts.length >= 2) {
    return `${parts[0]}.${parts[1]}`;
  }
  return dateStr;
}

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { bg: string; text: string; label: string }> = {
    'live': { bg: 'bg-green-500/15', text: 'text-green-400', label: '✓ Live' },
    'removed_mod': { bg: 'bg-red-500/15', text: 'text-red-400', label: '🚫 Mod' },
    'removed_reddit': { bg: 'bg-red-600/15', text: 'text-red-500', label: '⛔ Reddit' },
    'deleted': { bg: 'bg-purple-500/15', text: 'text-purple-400', label: '🗑️ Del' },
  };
  const c = config[status] || { bg: 'bg-gray-500/15', text: 'text-gray-400', label: status || '—' };
  
  return (
    <span className={`inline-block px-2 py-0.5 rounded-md text-[11px] ${c.bg} ${c.text}`}>
      {c.label}
    </span>
  );
}

export default function PostsTable({ posts }: { posts: Post[] }) {
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [search, setSearch] = useState('');
  const [accountFilter, setAccountFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [page, setPage] = useState(0);
  const perPage = 25;

  const accounts = [...new Set(posts.map(p => p.account))].sort();

  const filtered = posts.filter(p => {
    if (accountFilter !== 'all' && p.account !== accountFilter) return false;
    if (statusFilter !== 'all' && (p.status || 'unknown') !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        p.account.toLowerCase().includes(q) ||
        p.subreddit.toLowerCase().includes(q) ||
        (p.title || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    let cmp = 0;
    switch (sortField) {
      case 'date':
        cmp = parseEuroDate(a.date).getTime() - parseEuroDate(b.date).getTime();
        break;
      case 'account':
        cmp = a.account.localeCompare(b.account);
        break;
      case 'subreddit':
        cmp = a.subreddit.localeCompare(b.subreddit);
        break;
      case 'score':
        cmp = a.score - b.score;
        break;
    }
    return sortDir === 'desc' ? -cmp : cmp;
  });

  const totalPages = Math.ceil(sorted.length / perPage);
  const paginated = sorted.slice(page * perPage, (page + 1) * perPage);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortDir === 'desc' ? <ChevronDown size={14} /> : <ChevronUp size={14} />;
  };

  // Stats summary
  const liveCount = filtered.filter(p => p.status === 'live').length;
  const removedCount = filtered.filter(p => p.status?.startsWith('removed')).length;
  const totalScore = filtered.reduce((sum, p) => sum + p.score, 0);

  return (
    <div className="glass-card overflow-hidden">
      {/* Header with filters - stacks on mobile */}
      <div className="px-4 md:px-5 py-4 border-b border-[#2a2a4e]/30">
        <div className="flex flex-col gap-3">
          {/* Title and stats */}
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-white">All Posts</h3>
            <div className="flex items-center gap-2 text-[11px]">
              <span className="text-green-400">{liveCount} live</span>
              <span className="text-gray-600">•</span>
              <span className="text-red-400">{removedCount} removed</span>
              <span className="text-gray-600">•</span>
              <span className="text-gray-500">{totalScore} total karma</span>
            </div>
          </div>
          
          {/* Filters row - wraps on mobile */}
          <div className="flex flex-wrap gap-2">
            {/* Search */}
            <div className="relative flex-1 min-w-[120px]">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" />
              <input
                type="text"
                placeholder="Search..."
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(0); }}
                className="w-full pl-8 pr-3 py-2 text-[13px] bg-white/[0.03] border border-[#2a2a4e]/60 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 transition-colors"
              />
            </div>
            
            {/* Account filter */}
            <select
              value={accountFilter}
              onChange={e => { setAccountFilter(e.target.value); setPage(0); }}
              className="px-3 py-2 text-[13px] bg-white/[0.03] border border-[#2a2a4e]/60 rounded-xl text-gray-300 focus:outline-none focus:border-purple-500/50 transition-colors"
            >
              <option value="all">All accounts</option>
              {accounts.map(a => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
            
            {/* Status filter */}
            <select
              value={statusFilter}
              onChange={e => { setStatusFilter(e.target.value); setPage(0); }}
              className="px-3 py-2 text-[13px] bg-white/[0.03] border border-[#2a2a4e]/60 rounded-xl text-gray-300 focus:outline-none focus:border-purple-500/50 transition-colors"
            >
              <option value="all">All status</option>
              <option value="live">✓ Live</option>
              <option value="removed_mod">🚫 Mod removed</option>
              <option value="removed_reddit">⛔ Reddit removed</option>
              <option value="deleted">🗑️ Deleted</option>
            </select>
          </div>
        </div>
      </div>

      {/* Mobile: Compact list */}
      <div className="md:hidden divide-y divide-[#2a2a4e]/20 text-[12px]">
        {paginated.map((post, i) => (
          <a 
            key={`${post.date}-${post.account}-${i}`} 
            href={post.redditUrl || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2.5 hover:bg-white/[0.02] transition-colors"
          >
            {/* Status icon */}
            <span className={`w-5 text-center ${
              post.status === 'live' ? 'text-green-400' :
              post.status === 'removed_mod' ? 'text-red-400' :
              post.status === 'removed_reddit' ? 'text-red-500' :
              post.status === 'deleted' ? 'text-purple-400' : 'text-gray-600'
            }`}>
              {post.status === 'live' ? '✓' :
               post.status === 'removed_mod' ? '🚫' :
               post.status === 'removed_reddit' ? '⛔' :
               post.status === 'deleted' ? '🗑' : '•'}
            </span>
            
            {/* Score */}
            <span className={`w-8 text-right font-mono ${
              post.score > 10 ? 'text-green-400' : post.score > 0 ? 'text-white' : 'text-gray-600'
            }`}>
              {post.score}
            </span>
            
            {/* Date */}
            <span className="w-12 text-gray-600">{formatDate(post.date)}</span>
            
            {/* Account + Subreddit */}
            <span className="flex-1 truncate text-gray-500">
              <span className="text-white">{post.account}</span>
              <span className="mx-1">→</span>
              <span>{post.subreddit}</span>
            </span>
          </a>
        ))}
      </div>

      {/* Desktop: Table layout */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="border-b border-[#2a2a4e]/30 text-gray-500">
              <th 
                className="px-5 py-3 text-left text-[11px] font-bold uppercase tracking-[0.12em] cursor-pointer hover:text-gray-300 transition-colors"
                onClick={() => toggleSort('date')}
              >
                <span className="flex items-center gap-1">Date <SortIcon field="date" /></span>
              </th>
              <th 
                className="px-5 py-3 text-left text-[11px] font-bold uppercase tracking-[0.12em] cursor-pointer hover:text-gray-300 transition-colors"
                onClick={() => toggleSort('account')}
              >
                <span className="flex items-center gap-1">Account <SortIcon field="account" /></span>
              </th>
              <th 
                className="px-5 py-3 text-left text-[11px] font-bold uppercase tracking-[0.12em] cursor-pointer hover:text-gray-300 transition-colors"
                onClick={() => toggleSort('subreddit')}
              >
                <span className="flex items-center gap-1">Subreddit <SortIcon field="subreddit" /></span>
              </th>
              <th 
                className="px-5 py-3 text-right text-[11px] font-bold uppercase tracking-[0.12em] cursor-pointer hover:text-gray-300 transition-colors"
                onClick={() => toggleSort('score')}
              >
                <span className="flex items-center justify-end gap-1">Score <SortIcon field="score" /></span>
              </th>
              <th className="px-5 py-3 text-center text-[11px] font-bold uppercase tracking-[0.12em]">Status</th>
              <th className="px-5 py-3 text-center text-[11px] font-bold uppercase tracking-[0.12em]">Link</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2a2a4e]/20">
            {paginated.map((post, i) => (
              <tr key={`${post.date}-${post.account}-${i}`} className="hover:bg-white/[0.02] transition-colors">
                <td className="px-5 py-2.5 text-gray-500 whitespace-nowrap">{formatDate(post.date)}</td>
                <td className="px-5 py-2.5 text-white">{post.account}</td>
                <td className="px-5 py-2.5 text-white">r/{post.subreddit}</td>
                <td className="px-5 py-2.5 text-right">
                  <span className={`font-mono ${post.score > 10 ? 'text-green-400' : post.score > 0 ? 'text-white' : 'text-gray-600'}`}>
                    {post.score > 0 ? '+' : ''}{post.score}
                  </span>
                </td>
                <td className="px-5 py-2.5 text-center">
                  <StatusBadge status={post.status} />
                </td>
                <td className="px-5 py-2.5 text-center">
                  {post.redditUrl && (
                    <a 
                      href={post.redditUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-purple-400 hover:text-purple-300 transition-colors"
                    >
                      <ExternalLink size={14} />
                    </a>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination - touch-friendly on mobile */}
      {totalPages > 1 && (
        <div className="px-4 md:px-5 py-3 border-t border-[#2a2a4e]/30 flex items-center justify-between">
          <div className="text-[12px] text-gray-500">
            {page * perPage + 1}–{Math.min((page + 1) * perPage, sorted.length)} of {sorted.length}
          </div>
          <div className="flex gap-1.5">
            <button
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              className="p-2 md:px-3 md:py-1.5 text-[12px] bg-white/[0.05] text-gray-300 rounded-lg hover:bg-white/[0.08] border border-[#2a2a4e]/40 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={18} className="md:hidden" />
              <span className="hidden md:inline">Prev</span>
            </button>
            <button
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="p-2 md:px-3 md:py-1.5 text-[12px] bg-white/[0.05] text-gray-300 rounded-lg hover:bg-white/[0.08] border border-[#2a2a4e]/40 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight size={18} className="md:hidden" />
              <span className="hidden md:inline">Next</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
