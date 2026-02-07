'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowLeft, Search, X, Grid3x3, List, Eye, Clock, Tag,
  ChevronDown, Check, Plus, Loader2, Film, Image as ImageIcon,
  ExternalLink, Star, Filter,
} from 'lucide-react';

/* ─── Types ─── */
interface GifItem {
  id: string;
  url: string;
  views: number;
  likes: number;
  tags: string[];
  duration: number;
  thumbnail: string | null;
  hasAudio: boolean;
  contentFocus: string;
}

interface AccountInventory {
  username: string;
  totalGifs: number;
  totalViews: number;
  gifs: GifItem[];
}

interface InventoryData {
  accounts: Record<string, AccountInventory>;
  metadata: { scrapedAt: string; totalGifs: number; totalViews: number };
}

interface ContentItem {
  id: string;
  url: string;
  account: string;
  tags: string[];
  views: number;
  likes: number;
  duration: number;
  thumbnail: string | null;
  hasAudio: boolean;
}

interface ContentInventory {
  inventory: ContentItem[];
  stats: {
    totalItems: number;
    totalViews: number;
    byAccount: Record<string, { count: number; views: number }>;
    byTag: Record<string, number>;
    tagColumns: string[];
  };
}

interface AccountSub {
  username: string;
  color: string;
  status: string;
  subs: string[];
}

interface SubAssignment {
  contentId: string;
  subs: string[];
}

/* Content focus tags available for assignment */
const CONTENT_TAGS = [
  'Ass', 'Asshole', 'Pussy', 'Clit', 'Wet Pussy', 'Opened pussy',
  'Boobs', 'Feet', 'Gym', 'Strip', 'Full body', 'Full body - Non naked',
  'Panties reveal', 'From below', 'Titty drop', 'Shower',
  'Stockings/tall socks', 'Top nude, bottom panties', 'Whatever naked',
  'Masturbating', 'Riding', 'Dildo', 'Selfie',
];

/* ─── Account Colors ─── */
const ACCOUNT_COLORS: Record<string, string> = {
  'Norablinkx': '#7C3AED',
  'norablinkx': '#7C3AED',
  'Purrfectcream': '#EC4899',
  'purrfectcream': '#EC4899',
  'pastel_flutter22': '#3B82F6',
  'Sensuallisa': '#F59E0B',
  'sensuallisa': '#F59E0B',
  'stunning-meena': '#10B981',
  'stunning-meenaa': '#10B981',
  'IsoldeVanta': '#8B5CF6',
  'isoldevanta': '#8B5CF6',
  'NaughtyDame': '#EF4444',
  'naughtydame': '#EF4444',
};

function formatViews(n: number): string {
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  return n.toString();
}

function formatDuration(s: number): string {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

/* ═══════════════════════════════ MAIN ═══════════════════════════════ */

export default function InventoryPage() {
  const [inventory, setInventory] = useState<ContentItem[]>([]);
  const [rgInventory, setRgInventory] = useState<InventoryData | null>(null);
  const [accounts, setAccounts] = useState<AccountSub[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'views' | 'recent' | 'duration'>('views');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [assigningTo, setAssigningTo] = useState<string | null>(null); // sub being assigned to
  const [assignments, setAssignments] = useState<Record<string, string[]>>({}); // contentId → subs[]
  const [tagAssignments, setTagAssignments] = useState<Record<string, string[]>>({}); // contentId → user tags[]
  const [tags, setTags] = useState<string[]>([]);
  const [editingItem, setEditingItem] = useState<ContentItem | null>(null); // modal

  /* ─── Load data ─── */
  useEffect(() => {
    async function load() {
      try {
        // Get account list first
        const [summaryRes, acctRes] = await Promise.all([
          fetch('/api/redgifs').then(r => r.json()).catch(() => ({ accounts: [] })),
          fetch('/api/accounts').then(r => r.json()).catch(() => ({ accounts: [] })),
        ]);

        if (acctRes.accounts) setAccounts(acctRes.accounts);

        // Get account names from summary
        const accountNames: string[] = (summaryRes.accounts || [])
          .filter((a: any) => a.totalGifs > 0)
          .map((a: any) => a.account || a.redgifsUsername);

        // Fetch gifs for each account in parallel
        const allItems: ContentItem[] = [];
        const tagSet = new Set<string>();

        const gifPromises = accountNames.map(async (acct: string) => {
          try {
            const res = await fetch(`/api/redgifs?account=${encodeURIComponent(acct)}&limit=200`);
            const data = await res.json();
            return { account: acct, gifs: data.gifs || [] };
          } catch {
            return { account: acct, gifs: [] };
          }
        });

        const results = await Promise.all(gifPromises);

        for (const { account, gifs } of results) {
          for (const gif of gifs) {
            allItems.push({
              id: gif.id,
              url: gif.url || `https://www.redgifs.com/watch/${gif.id}`,
              account,
              tags: gif.tags || [],
              views: gif.views || 0,
              likes: gif.likes || 0,
              duration: gif.duration || 0,
              thumbnail: gif.thumbnail || null,
              hasAudio: gif.hasAudio || false,
            });
            (gif.tags || []).forEach((t: string) => tagSet.add(t));
          }
        }

        setInventory(allItems.sort((a, b) => b.views - a.views));
        setTags(Array.from(tagSet).sort());
      } catch (err) {
        console.error('Failed to load inventory:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  /* ─── Filtered items ─── */
  const filtered = useMemo(() => {
    let items = [...inventory];

    if (search) {
      const q = search.toLowerCase();
      items = items.filter(i =>
        i.id.toLowerCase().includes(q) ||
        i.account.toLowerCase().includes(q) ||
        i.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    if (selectedAccount) {
      items = items.filter(i => i.account.toLowerCase() === selectedAccount.toLowerCase());
    }

    if (selectedTag) {
      items = items.filter(i => i.tags.some(t => t.toLowerCase() === selectedTag.toLowerCase()));
    }

    if (sortBy === 'views') items.sort((a, b) => b.views - a.views);
    else if (sortBy === 'duration') items.sort((a, b) => b.duration - a.duration);

    return items;
  }, [inventory, search, selectedAccount, selectedTag, sortBy]);

  /* ─── Selection ─── */
  const toggleSelect = (id: string) => {
    setSelectedItems(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const clearSelection = () => setSelectedItems(new Set());

  const assignToSub = (sub: string) => {
    setAssignments(prev => {
      const next = { ...prev };
      for (const id of selectedItems) {
        if (!next[id]) next[id] = [];
        if (!next[id].includes(sub)) next[id].push(sub);
      }
      return next;
    });
    setAssigningTo(null);
  };

  const toggleItemTag = (itemId: string, tag: string) => {
    setTagAssignments(prev => {
      const next = { ...prev };
      if (!next[itemId]) next[itemId] = [];
      if (next[itemId].includes(tag)) {
        next[itemId] = next[itemId].filter(t => t !== tag);
      } else {
        next[itemId] = [...next[itemId], tag];
      }
      return next;
    });
  };

  const toggleItemSub = (itemId: string, sub: string) => {
    setAssignments(prev => {
      const next = { ...prev };
      if (!next[itemId]) next[itemId] = [];
      if (next[itemId].includes(sub)) {
        next[itemId] = next[itemId].filter(s => s !== sub);
      } else {
        next[itemId] = [...next[itemId], sub];
      }
      return next;
    });
  };

  /* ─── Account stats ─── */
  const accountStats = useMemo(() => {
    const stats: Record<string, { count: number; views: number }> = {};
    for (const item of inventory) {
      if (!stats[item.account]) stats[item.account] = { count: 0, views: 0 };
      stats[item.account].count++;
      stats[item.account].views += item.views;
    }
    return stats;
  }, [inventory]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#060411] text-white flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#7C3AED]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#060411] text-white">
      {/* Header */}
      <div className="border-b border-white/5 bg-[#060411]/80 backdrop-blur-xl sticky top-0 z-30">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/dashboard" className="text-white/40 hover:text-white transition-colors">
                <ArrowLeft className="h-5 w-5" />
              </Link>
              <div>
                <h1 className="text-xl font-bold">
                  Content <span className="text-[#7C3AED]">Inventory</span>
                </h1>
                <p className="text-xs text-white/40">
                  {inventory.length} videos • {formatViews(inventory.reduce((s, i) => s + i.views, 0))} total views
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {selectedItems.size > 0 && (
                <div className="flex items-center gap-2 mr-2">
                  <span className="text-sm text-[#7C3AED] font-medium">{selectedItems.size} selected</span>
                  <button onClick={clearSelection} className="text-white/30 hover:text-white"><X className="h-4 w-4" /></button>
                </div>
              )}
              <button
                onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
                className="rounded-lg border border-white/10 p-2 text-white/40 hover:text-white transition-colors"
              >
                {viewMode === 'grid' ? <List className="h-4 w-4" /> : <Grid3x3 className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8 space-y-4">

        {/* Account filter pills */}
        <div className="flex flex-wrap gap-2">
          {Object.entries(accountStats).sort((a, b) => b[1].count - a[1].count).map(([acct, stats]) => (
            <button
              key={acct}
              onClick={() => setSelectedAccount(selectedAccount === acct ? null : acct)}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-all border ${
                selectedAccount === acct
                  ? 'ring-1 ring-current/20'
                  : 'border-white/5 bg-white/[0.03] text-white/40 hover:text-white/60'
              }`}
              style={selectedAccount === acct ? {
                color: ACCOUNT_COLORS[acct] || '#7C3AED',
                backgroundColor: (ACCOUNT_COLORS[acct] || '#7C3AED') + '15',
                borderColor: (ACCOUNT_COLORS[acct] || '#7C3AED') + '30',
              } : undefined}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ACCOUNT_COLORS[acct] || '#666' }} />
              {acct}
              <span className="opacity-50">{stats.count}</span>
            </button>
          ))}
        </div>

        {/* Search + Sort + Tag filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
            <input
              type="text"
              placeholder="Search by ID, account, or tag..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-white/5 py-2.5 pl-10 pr-10 text-sm text-white placeholder-white/30 outline-none focus:border-[#7C3AED]/50"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as 'views' | 'recent' | 'duration')}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none [&>option]:bg-[#0a0a0f]"
          >
            <option value="views">Sort: Most Views</option>
            <option value="duration">Sort: Longest</option>
          </select>

          {selectedTag && (
            <button
              onClick={() => setSelectedTag(null)}
              className="flex items-center gap-1 rounded-lg border border-[#7C3AED]/30 bg-[#7C3AED]/10 px-3 py-2 text-xs text-[#7C3AED]"
            >
              <Tag className="h-3 w-3" />
              {selectedTag}
              <X className="h-3 w-3 ml-1" />
            </button>
          )}
        </div>

        {/* Stats */}
        <div className="text-xs text-white/30">
          Showing {filtered.length} of {inventory.length} videos
        </div>

        {/* Assign to sub bar (shown when items selected) */}
        {selectedItems.size > 0 && (
          <div className="rounded-xl border border-[#7C3AED]/20 bg-[#7C3AED]/5 p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-[#7C3AED]">
                Assign {selectedItems.size} video{selectedItems.size > 1 ? 's' : ''} to subreddits
              </span>
              <button onClick={clearSelection} className="text-xs text-white/30 hover:text-white">Cancel</button>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
              {accounts.flatMap(a => a.subs.map(sub => (
                <button
                  key={`${a.username}-${sub}`}
                  onClick={() => assignToSub(sub)}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium border border-white/10 bg-white/5 text-white/50 hover:border-[#7C3AED]/30 hover:text-[#7C3AED] transition-colors"
                >
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: a.color }} />
                  r/{sub}
                </button>
              )))}
            </div>
          </div>
        )}

        {/* Grid */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
            {filtered.map(item => {
              const isSelected = selectedItems.has(item.id);
              const assignedSubs = assignments[item.id] || [];
              const acctColor = ACCOUNT_COLORS[item.account] || '#666';

              return (
                <div
                  key={item.id}
                  onClick={() => setEditingItem(item)}
                  className={`group relative rounded-xl overflow-hidden border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#7C3AED] ring-2 ring-[#7C3AED]/30 scale-[1.02]'
                      : 'border-white/5 hover:border-white/15'
                  }`}
                >
                  {/* Thumbnail */}
                  <div className="aspect-[9/16] bg-white/5 relative">
                    {item.thumbnail ? (
                      <img
                        src={item.thumbnail}
                        alt=""
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Film className="h-8 w-8 text-white/10" />
                      </div>
                    )}

                    {/* Selection check */}
                    <div className={`absolute top-2 left-2 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                      isSelected ? 'bg-[#7C3AED] border-[#7C3AED]' : 'border-white/30 bg-black/40 opacity-0 group-hover:opacity-100'
                    }`}>
                      {isSelected && <Check className="h-3 w-3 text-white" />}
                    </div>

                    {/* Views badge */}
                    <div className="absolute top-2 right-2 flex items-center gap-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] text-white/80">
                      <Eye className="h-3 w-3" />
                      {formatViews(item.views)}
                    </div>

                    {/* Duration badge */}
                    {item.duration > 0 && (
                      <div className="absolute bottom-2 right-2 rounded bg-black/60 px-1.5 py-0.5 text-[10px] text-white/80">
                        {formatDuration(item.duration)}
                      </div>
                    )}

                    {/* Account indicator */}
                    <div
                      className="absolute bottom-0 left-0 right-0 h-1"
                      style={{ backgroundColor: acctColor }}
                    />
                  </div>

                  {/* Info */}
                  <div className="p-2 bg-white/[0.02] space-y-1">
                    {/* Account pill */}
                    <div className="flex items-center gap-1">
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] font-medium"
                        style={{ backgroundColor: acctColor + '20', color: acctColor }}
                      >
                        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: acctColor }} />
                        {item.account}
                      </span>
                    </div>

                    {/* User-assigned tags (orange pills) */}
                    {(tagAssignments[item.id] || []).length > 0 && (
                      <div className="flex flex-wrap gap-0.5">
                        {(tagAssignments[item.id] || []).map(t => (
                          <span key={t} className="rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[9px] text-amber-400 font-medium">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* RedGIFs auto-tags (dimmed, smaller) */}
                    {item.tags.length > 0 && !(tagAssignments[item.id] || []).length && (
                      <div className="flex flex-wrap gap-0.5">
                        {item.tags.slice(0, 2).map(t => (
                          <span key={t} className="rounded bg-white/5 px-1 py-0.5 text-[8px] text-white/20">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Assigned subs (purple pills) */}
                    {assignedSubs.length > 0 && (
                      <div className="flex flex-wrap gap-0.5">
                        {assignedSubs.slice(0, 3).map(sub => (
                          <span key={sub} className="rounded-full bg-[#7C3AED]/15 px-1.5 py-0.5 text-[9px] text-[#7C3AED] font-medium">
                            r/{sub}
                          </span>
                        ))}
                        {assignedSubs.length > 3 && (
                          <span className="text-[8px] text-white/20">+{assignedSubs.length - 3}</span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* External link */}
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={e => e.stopPropagation()}
                    className="absolute top-2 left-8 opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 rounded p-1"
                  >
                    <ExternalLink className="h-3 w-3 text-white/60" />
                  </a>
                </div>
              );
            })}
          </div>
        ) : (
          /* List view */
          <div className="space-y-1">
            {filtered.map(item => {
              const isSelected = selectedItems.has(item.id);
              const acctColor = ACCOUNT_COLORS[item.account] || '#666';
              const assignedSubs = assignments[item.id] || [];

              return (
                <div
                  key={item.id}
                  onClick={() => toggleSelect(item.id)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 cursor-pointer transition-colors ${
                    isSelected ? 'bg-[#7C3AED]/10 border border-[#7C3AED]/20' : 'hover:bg-white/[0.02] border border-transparent'
                  }`}
                >
                  {/* Check */}
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    isSelected ? 'bg-[#7C3AED] border-[#7C3AED]' : 'border-white/20'
                  }`}>
                    {isSelected && <Check className="h-2.5 w-2.5 text-white" />}
                  </div>

                  {/* Thumbnail */}
                  <div className="w-10 h-14 rounded overflow-hidden bg-white/5 shrink-0">
                    {item.thumbnail ? (
                      <img src={item.thumbnail} alt="" className="w-full h-full object-cover" loading="lazy" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"><Film className="h-4 w-4 text-white/10" /></div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: acctColor }} />
                      <span className="text-xs text-white/50">{item.account}</span>
                      <span className="text-[10px] text-white/20 truncate">{item.id}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] text-white/30 flex items-center gap-0.5"><Eye className="h-3 w-3" />{formatViews(item.views)}</span>
                      {item.duration > 0 && <span className="text-[10px] text-white/30 flex items-center gap-0.5"><Clock className="h-3 w-3" />{formatDuration(item.duration)}</span>}
                      {item.tags.slice(0, 3).map(t => (
                        <span key={t} className="text-[9px] text-white/20">{t}</span>
                      ))}
                    </div>
                  </div>

                  {/* Assigned subs */}
                  {assignedSubs.length > 0 && (
                    <div className="flex gap-1">
                      {assignedSubs.slice(0, 2).map(sub => (
                        <span key={sub} className="rounded bg-[#7C3AED]/10 px-1.5 py-0.5 text-[10px] text-[#7C3AED]">r/{sub}</span>
                      ))}
                      {assignedSubs.length > 2 && <span className="text-[10px] text-white/20">+{assignedSubs.length - 2}</span>}
                    </div>
                  )}

                  {/* Link */}
                  <a href={item.url} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()}>
                    <ExternalLink className="h-3.5 w-3.5 text-white/20 hover:text-white/50" />
                  </a>
                </div>
              );
            })}
          </div>
        )}

        {filtered.length === 0 && (
          <div className="text-center py-20 text-white/20">
            <Film className="h-10 w-10 mx-auto mb-3" />
            <p>No videos match your filters</p>
          </div>
        )}
      </div>

      {/* ═══ Edit Modal ═══ */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" onClick={() => setEditingItem(null)}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
          <div
            className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-white/10 bg-[#0a0a1a] shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            {/* Header with thumbnail */}
            <div className="flex gap-4 p-4 border-b border-white/5">
              <div className="w-20 h-28 rounded-lg overflow-hidden bg-white/5 shrink-0">
                {editingItem.thumbnail ? (
                  <img src={editingItem.thumbnail} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center"><Film className="h-6 w-6 text-white/10" /></div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium"
                    style={{ backgroundColor: (ACCOUNT_COLORS[editingItem.account] || '#666') + '20', color: ACCOUNT_COLORS[editingItem.account] || '#666' }}
                  >
                    {editingItem.account}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-white/40 mt-1">
                  <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{formatViews(editingItem.views)}</span>
                  {editingItem.duration > 0 && <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{formatDuration(editingItem.duration)}</span>}
                </div>
                <a
                  href={editingItem.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 mt-2 text-[11px] text-[#7C3AED] hover:underline"
                >
                  Open on RedGIFs <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <button onClick={() => setEditingItem(null)} className="text-white/30 hover:text-white self-start">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content Tags */}
            <div className="p-4 border-b border-white/5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white/40 mb-3 flex items-center gap-1.5">
                <Tag className="h-3.5 w-3.5 text-amber-400" /> Content Tags
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {CONTENT_TAGS.map(tag => {
                  const isActive = (tagAssignments[editingItem.id] || []).includes(tag);
                  return (
                    <button
                      key={tag}
                      onClick={() => toggleItemTag(editingItem.id, tag)}
                      className={`rounded-full px-2.5 py-1 text-xs font-medium transition-all border ${
                        isActive
                          ? 'bg-amber-500/20 border-amber-500/30 text-amber-400'
                          : 'bg-white/[0.03] border-white/5 text-white/30 hover:text-white/50 hover:border-white/15'
                      }`}
                    >
                      {isActive && <Check className="inline h-3 w-3 mr-1" />}
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Assign to Subreddits */}
            <div className="p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-white/40 mb-3 flex items-center gap-1.5">
                <Grid3x3 className="h-3.5 w-3.5 text-[#7C3AED]" /> Assign to Subreddits
              </h3>
              <div className="space-y-3">
                {accounts.map(acct => (
                  <div key={acct.username}>
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: acct.color }} />
                      <span className="text-[11px] font-medium text-white/50">{acct.username}</span>
                      {acct.status === 'maybe_banned' && <span className="text-[10px] text-yellow-400">⚠️</span>}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {acct.subs.map(sub => {
                        const isAssigned = (assignments[editingItem.id] || []).includes(sub);
                        return (
                          <button
                            key={sub}
                            onClick={() => toggleItemSub(editingItem.id, sub)}
                            className={`rounded-full px-2 py-0.5 text-[10px] font-medium transition-all border ${
                              isAssigned
                                ? 'bg-[#7C3AED]/20 border-[#7C3AED]/30 text-[#7C3AED]'
                                : 'bg-white/[0.02] border-white/5 text-white/20 hover:text-white/40 hover:border-white/10'
                            }`}
                          >
                            {isAssigned && <Check className="inline h-2.5 w-2.5 mr-0.5" />}
                            r/{sub}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Summary bar */}
            <div className="sticky bottom-0 p-3 border-t border-white/5 bg-[#0a0a1a]/95 backdrop-blur flex items-center justify-between">
              <div className="text-[11px] text-white/30">
                {(tagAssignments[editingItem.id] || []).length} tags • {(assignments[editingItem.id] || []).length} subs
              </div>
              <button
                onClick={() => setEditingItem(null)}
                className="rounded-lg bg-[#7C3AED] px-4 py-2 text-xs font-medium text-white hover:bg-[#6D28D9] transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
