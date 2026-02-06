'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Recycle, Clock, Target, ChevronRight, CheckCircle2, AlertTriangle, Zap } from 'lucide-react';

/* ─── Types ─── */
interface RecyclablePost {
  id: string;
  title: string;
  originalSub: string;
  originalScore: number;
  postedAt: string; // human-readable
  daysSince: number;
  url: string;
  contentType: string;
  suggestedSubs: {
    name: string;
    estimatedScore: number;
    cooldownOk: boolean;
    cooldownDays: number;
  }[];
  priority: 'high' | 'medium' | 'low';
}

/* ─── Mock data ─── */
const mockRecyclable: RecyclablePost[] = [
  {
    id: '1',
    title: 'Can you handle all of this?',
    originalSub: 'GoneWild',
    originalScore: 1240,
    postedAt: '3 weeks ago',
    daysSince: 21,
    url: 'https://redgifs.com/watch/example1',
    contentType: 'GIF',
    suggestedSubs: [
      { name: 'RealGirls', estimatedScore: 890, cooldownOk: true, cooldownDays: 0 },
      { name: 'PetiteGoneWild', estimatedScore: 720, cooldownOk: true, cooldownDays: 0 },
      { name: 'adorableporn', estimatedScore: 550, cooldownOk: false, cooldownDays: 3 },
    ],
    priority: 'high',
  },
  {
    id: '2',
    title: 'POV: your morning surprise',
    originalSub: 'OnOff',
    originalScore: 2100,
    postedAt: '5 weeks ago',
    daysSince: 35,
    url: 'https://i.redd.it/example2.jpg',
    contentType: 'Image',
    suggestedSubs: [
      { name: 'GoneWild', estimatedScore: 1500, cooldownOk: true, cooldownDays: 0 },
      { name: 'RealGirls', estimatedScore: 980, cooldownOk: true, cooldownDays: 0 },
      { name: 'BustyPetite', estimatedScore: 1200, cooldownOk: true, cooldownDays: 0 },
      { name: 'collegesluts', estimatedScore: 650, cooldownOk: true, cooldownDays: 0 },
    ],
    priority: 'high',
  },
  {
    id: '3',
    title: 'First time trying this angle…',
    originalSub: 'PetiteGoneWild',
    originalScore: 680,
    postedAt: '2 weeks ago',
    daysSince: 14,
    url: 'https://redgifs.com/watch/example3',
    contentType: 'GIF',
    suggestedSubs: [
      { name: 'GoneWild', estimatedScore: 520, cooldownOk: true, cooldownDays: 0 },
      { name: 'adorableporn', estimatedScore: 380, cooldownOk: false, cooldownDays: 7 },
    ],
    priority: 'medium',
  },
  {
    id: '4',
    title: 'Rate my new outfit 1-10',
    originalSub: 'RealGirls',
    originalScore: 450,
    postedAt: '4 weeks ago',
    daysSince: 28,
    url: 'https://reddit.com/gallery/example4',
    contentType: 'Gallery',
    suggestedSubs: [
      { name: 'OnOff', estimatedScore: 800, cooldownOk: true, cooldownDays: 0 },
      { name: 'GoneWild', estimatedScore: 350, cooldownOk: true, cooldownDays: 0 },
    ],
    priority: 'medium',
  },
  {
    id: '5',
    title: 'Waiting for you after class',
    originalSub: 'collegesluts',
    originalScore: 320,
    postedAt: '6 weeks ago',
    daysSince: 42,
    url: 'https://v.redd.it/example5',
    contentType: 'Video',
    suggestedSubs: [
      { name: 'GoneWild', estimatedScore: 280, cooldownOk: true, cooldownDays: 0 },
      { name: 'PetiteGoneWild', estimatedScore: 220, cooldownOk: true, cooldownDays: 0 },
      { name: 'RealGirls', estimatedScore: 190, cooldownOk: false, cooldownDays: 5 },
    ],
    priority: 'low',
  },
];

const PRIORITY_STYLES = {
  high: {
    border: 'border-emerald-500/30',
    bg: 'bg-emerald-500/5',
    badge: 'bg-emerald-500/20 text-emerald-400',
    label: '🔥 High Priority',
  },
  medium: {
    border: 'border-amber-500/30',
    bg: 'bg-amber-500/5',
    badge: 'bg-amber-500/20 text-amber-400',
    label: '⚡ Medium',
  },
  low: {
    border: 'border-white/10',
    bg: 'bg-white/[0.02]',
    badge: 'bg-white/10 text-white/50',
    label: 'Low',
  },
};

const CONTENT_TYPE_COLORS: Record<string, string> = {
  GIF: 'text-purple-400',
  Image: 'text-orange-400',
  Video: 'text-emerald-400',
  Gallery: 'text-cyan-400',
};

export default function ContentRecycling() {
  const [filter, setFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [scheduled, setScheduled] = useState<Set<string>>(new Set());

  const filtered = filter === 'all' ? mockRecyclable : mockRecyclable.filter((p) => p.priority === filter);

  const toggleSchedule = (id: string) => {
    setScheduled((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const totalEstimatedKarma = mockRecyclable.reduce(
    (sum, post) =>
      sum + post.suggestedSubs.filter((s) => s.cooldownOk).reduce((s, sub) => s + sub.estimatedScore, 0),
    0
  );

  return (
    <Card className="border-white/10 bg-white/[0.03] backdrop-blur-sm">
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <CardTitle className="flex items-center gap-2 text-white">
            <div className="rounded-lg bg-emerald-500/10 p-2">
              <Recycle className="h-5 w-5 text-emerald-500" />
            </div>
            Content Recycling Optimizer
          </CardTitle>
          <div className="flex rounded-lg bg-white/5 p-0.5">
            {(['all', 'high', 'medium', 'low'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                  filter === f
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'text-white/40 hover:text-white/60'
                }`}
              >
                {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4 text-center">
            <div className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              {mockRecyclable.length}
            </div>
            <div className="text-xs text-white/40 mt-1">Recyclable Posts</div>
          </div>
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4 text-center">
            <div className="text-2xl font-bold bg-gradient-to-r from-[#FF4500] to-amber-400 bg-clip-text text-transparent">
              {mockRecyclable.reduce((s, p) => s + p.suggestedSubs.filter((sub) => sub.cooldownOk).length, 0)}
            </div>
            <div className="text-xs text-white/40 mt-1">Ready to Post</div>
          </div>
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4 text-center">
            <div className="text-2xl font-bold bg-gradient-to-r from-[#7C3AED] to-pink-400 bg-clip-text text-transparent">
              ~{totalEstimatedKarma.toLocaleString()}
            </div>
            <div className="text-xs text-white/40 mt-1">Est. Karma Potential</div>
          </div>
        </div>

        {/* Recyclable posts list */}
        <div className="space-y-3">
          {filtered.map((post) => {
            const style = PRIORITY_STYLES[post.priority];
            const isScheduled = scheduled.has(post.id);

            return (
              <div
                key={post.id}
                className={`rounded-xl border ${style.border} ${style.bg} p-4 transition-all ${
                  isScheduled ? 'opacity-60' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-medium text-white text-sm">&quot;{post.title}&quot;</h4>
                      <Badge className={`${style.badge} text-[10px]`}>{style.label}</Badge>
                      <Badge variant="outline" className={`border-white/10 text-[10px] ${CONTENT_TYPE_COLORS[post.contentType] || 'text-white/50'}`}>
                        {post.contentType}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-white/40">
                      <span>r/{post.originalSub}</span>
                      <span>·</span>
                      <span>Score: {post.originalScore}</span>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {post.postedAt}
                      </span>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant={isScheduled ? 'ghost' : 'default'}
                    onClick={() => toggleSchedule(post.id)}
                    className={
                      isScheduled
                        ? 'text-emerald-400 hover:bg-emerald-500/10'
                        : 'bg-[#FF4500] hover:bg-[#FF5722] text-white text-xs'
                    }
                  >
                    {isScheduled ? (
                      <>
                        <CheckCircle2 className="mr-1 h-3 w-3" /> Scheduled
                      </>
                    ) : (
                      <>
                        <Zap className="mr-1 h-3 w-3" /> Repost
                      </>
                    )}
                  </Button>
                </div>

                {/* Suggested subs */}
                <div className="flex flex-wrap gap-2">
                  {post.suggestedSubs.map((sub) => (
                    <div
                      key={sub.name}
                      className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs ${
                        sub.cooldownOk
                          ? 'bg-white/5 border border-white/5'
                          : 'bg-red-500/5 border border-red-500/20'
                      }`}
                    >
                      <Target className={`h-3 w-3 ${sub.cooldownOk ? 'text-emerald-400' : 'text-red-400'}`} />
                      <span className="text-white/70">r/{sub.name}</span>
                      <ChevronRight className="h-3 w-3 text-white/20" />
                      <span className="text-white/50">~{sub.estimatedScore}</span>
                      {!sub.cooldownOk && (
                        <span className="flex items-center gap-1 text-red-400">
                          <AlertTriangle className="h-3 w-3" />
                          {sub.cooldownDays}d cooldown
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
