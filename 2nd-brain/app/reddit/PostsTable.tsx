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
    'live': { bg: 'bg-[#3fb950]/20', text: 'text-[#3fb950]', label: '✓ Live' },
    'removed_mod': { bg: 'bg-[#f85149]/20', text: 'text-[#f85149]', label: '🚫 Mod' },
    'removed_reddit': { bg: 'bg-[#da3633]/20', text: 'text-[#da3633]', label: '⛔ Reddit' },
    'deleted': { bg: 'bg-[#8957e5]/20', text: 'text-[#8957e5]', label: '🗑️ Del' },
  };
  const c = config[status] || { bg: 'bg-[#8b949e]/20', text: 'text-[#8b949e]', label: status || '—' };
  
  return (
    <span className={`inline-block px-2 py-0.5 rounded text-xs ${c.bg} ${c.text}`}>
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
    <div className="bg-[#161b22] border border-[#21262d] rounded-lg overflow-hidden">
      {/* Header with filters - stacks on mobile */}
      <div className="px-3 md:px-4 py-3 border-b border-[#21262d]">
        <div className="flex flex-col gap-3">
          {/* Title and stats */}
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-[#e6edf3]">All Posts</h3>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#3fb950]">{liveCount} live</span>
              <span className="text-[#8b949e]">•</span>
              <span className="text-[#f85149]">{removedCount} removed</span>
              <span className="text-[#8b949e]">•</span>
              <span className="text-[#8b949e]">{totalScore} total karma</span>
            </div>
          </div>
          
          {/* Filters row - wraps on mobile */}
          <div className="flex flex-wrap gap-2">
            {/* Search */}
            <div className="relative flex-1 min-w-[120px]">
              <Search size={14} className="absolute left-2 top-1/2 -translate-y-1/2 text-[#6e7681]" />
              <input
                type="text"
                placeholder="Search..."
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(0); }}
                className="w-full pl-7 pr-3 py-1.5 text-sm bg-[#0d1117] border border-[#30363d] rounded-md text-[#e6edf3] placeholder-[#6e7681] focus:outline-none focus:border-[#58a6ff]"
              />
            </div>
            
            {/* Account filter */}
            <select
              value={accountFilter}
              onChange={e => { setAccountFilter(e.target.value); setPage(0); }}
              className="px-2 py-1.5 text-sm bg-[#0d1117] border border-[#30363d] rounded-md text-[#e6edf3] focus:outline-none focus:border-[#58a6ff]"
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
              className="px-2 py-1.5 text-sm bg-[#0d1117] border border-[#30363d] rounded-md text-[#e6edf3] focus:outline-none focus:border-[#58a6ff]"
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
      <div className="md:hidden divide-y divide-[#21262d] text-xs">
        {paginated.map((post, i) => (
          <a 
            key={`${post.date}-${post.account}-${i}`} 
            href={post.redditUrl || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-2 hover:bg-[#1c2128]"
          >
            {/* Status icon */}
            <span className={`w-5 text-center ${
              post.status === 'live' ? 'text-[#3fb950]' :
              post.status === 'removed_mod' ? 'text-[#f85149]' :
              post.status === 'removed_reddit' ? 'text-[#da3633]' :
              post.status === 'deleted' ? 'text-[#8957e5]' : 'text-[#6e7681]'
            }`}>
              {post.status === 'live' ? '✓' :
               post.status === 'removed_mod' ? '🚫' :
               post.status === 'removed_reddit' ? '⛔' :
               post.status === 'deleted' ? '🗑' : '•'}
            </span>
            
            {/* Score */}
            <span className={`w-8 text-right font-mono ${
              post.score > 10 ? 'text-[#3fb950]' : post.score > 0 ? 'text-[#e6edf3]' : 'text-[#6e7681]'
            }`}>
              {post.score}
            </span>
            
            {/* Date */}
            <span className="w-12 text-[#6e7681]">{formatDate(post.date)}</span>
            
            {/* Account + Subreddit */}
            <span className="flex-1 truncate text-[#8b949e]">
              <span className="text-[#e6edf3]">{post.account}</span>
              <span className="mx-1">→</span>
              <span>{post.subreddit}</span>
            </span>
          </a>
        ))}
      </div>

      {/* Desktop: Table layout */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#21262d] text-[#8b949e]">
              <th 
                className="px-4 py-2 text-left font-medium cursor-pointer hover:text-[#e6edf3]"
                onClick={() => toggleSort('date')}
              >
                <span className="flex items-center gap-1">Date <SortIcon field="date" /></span>
              </th>
              <th 
                className="px-4 py-2 text-left font-medium cursor-pointer hover:text-[#e6edf3]"
                onClick={() => toggleSort('account')}
              >
                <span className="flex items-center gap-1">Account <SortIcon field="account" /></span>
              </th>
              <th 
                className="px-4 py-2 text-left font-medium cursor-pointer hover:text-[#e6edf3]"
                onClick={() => toggleSort('subreddit')}
              >
                <span className="flex items-center gap-1">Subreddit <SortIcon field="subreddit" /></span>
              </th>
              <th 
                className="px-4 py-2 text-right font-medium cursor-pointer hover:text-[#e6edf3]"
                onClick={() => toggleSort('score')}
              >
                <span className="flex items-center justify-end gap-1">Score <SortIcon field="score" /></span>
              </th>
              <th className="px-4 py-2 text-center font-medium">Status</th>
              <th className="px-4 py-2 text-center font-medium">Link</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#21262d]">
            {paginated.map((post, i) => (
              <tr key={`${post.date}-${post.account}-${i}`} className="hover:bg-[#1c2128]">
                <td className="px-4 py-2 text-[#8b949e] whitespace-nowrap">{formatDate(post.date)}</td>
                <td className="px-4 py-2 text-[#e6edf3]">{post.account}</td>
                <td className="px-4 py-2 text-[#e6edf3]">r/{post.subreddit}</td>
                <td className="px-4 py-2 text-right">
                  <span className={`font-mono ${post.score > 10 ? 'text-[#3fb950]' : post.score > 0 ? 'text-[#e6edf3]' : 'text-[#6e7681]'}`}>
                    {post.score > 0 ? '+' : ''}{post.score}
                  </span>
                </td>
                <td className="px-4 py-2 text-center">
                  <StatusBadge status={post.status} />
                </td>
                <td className="px-4 py-2 text-center">
                  {post.redditUrl && (
                    <a 
                      href={post.redditUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-[#58a6ff] hover:text-[#79c0ff]"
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
        <div className="px-3 md:px-4 py-3 border-t border-[#21262d] flex items-center justify-between">
          <div className="text-sm text-[#8b949e]">
            {page * perPage + 1}–{Math.min((page + 1) * perPage, sorted.length)} of {sorted.length}
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              className="p-2 md:px-3 md:py-1 text-sm bg-[#21262d] text-[#c9d1d9] rounded hover:bg-[#30363d] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={18} className="md:hidden" />
              <span className="hidden md:inline">Prev</span>
            </button>
            <button
              onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
              disabled={page >= totalPages - 1}
              className="p-2 md:px-3 md:py-1 text-sm bg-[#21262d] text-[#c9d1d9] rounded hover:bg-[#30363d] disabled:opacity-50 disabled:cursor-not-allowed"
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
