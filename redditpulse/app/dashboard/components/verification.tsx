'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  ShieldCheck, AlertTriangle, CheckCircle2, XCircle, Clock,
  ChevronDown, ChevronUp, Users, TrendingUp, Target,
} from 'lucide-react';

/* ─── Types ─── */
interface SubVerification {
  subreddit: string;
  subscribers: string;
  avgScore: number;
  requiresVerification: boolean;
  verificationMethod: string;
  difficulty: 'easy' | 'medium' | 'hard';
  accounts: {
    name: string;
    verified: boolean;
    verifiedDate?: string;
  }[];
  impactScore: number; // 1-100
  requirements: string[];
}

/* ─── Mock data ─── */
const verificationData: SubVerification[] = [
  {
    subreddit: 'GoneWild',
    subscribers: '4.2M',
    avgScore: 1200,
    requiresVerification: true,
    verificationMethod: 'Photo with username + date',
    difficulty: 'easy',
    accounts: [
      { name: 'Norablinkx', verified: true, verifiedDate: '2024-11' },
      { name: 'Purrfectcream', verified: true, verifiedDate: '2024-12' },
      { name: 'pastel_flutter22', verified: false },
      { name: 'Sensuallisa', verified: false },
      { name: 'stunning-meena', verified: true, verifiedDate: '2025-01' },
    ],
    impactScore: 95,
    requirements: ['Photo holding paper with username and date', 'Must show face or identifying feature', 'Post in verification thread'],
  },
  {
    subreddit: 'RealGirls',
    subscribers: '3.8M',
    avgScore: 980,
    requiresVerification: true,
    verificationMethod: 'Mod verification post',
    difficulty: 'medium',
    accounts: [
      { name: 'Norablinkx', verified: false },
      { name: 'Purrfectcream', verified: true, verifiedDate: '2025-01' },
      { name: 'pastel_flutter22', verified: false },
      { name: 'Sensuallisa', verified: true, verifiedDate: '2024-10' },
    ],
    impactScore: 90,
    requirements: ['3 verification photos from different angles', 'Holding sign with subreddit name', 'Account must be 30+ days old', 'Must have karma > 100'],
  },
  {
    subreddit: 'OnOff',
    subscribers: '2.9M',
    avgScore: 1500,
    requiresVerification: true,
    verificationMethod: 'Photo verification',
    difficulty: 'easy',
    accounts: [
      { name: 'Norablinkx', verified: false },
      { name: 'Purrfectcream', verified: false },
      { name: 'stunning-meena', verified: true, verifiedDate: '2025-02' },
    ],
    impactScore: 88,
    requirements: ['Verification photo with username', 'Can use same photo as GoneWild verification'],
  },
  {
    subreddit: 'PetiteGoneWild',
    subscribers: '2.1M',
    avgScore: 850,
    requiresVerification: true,
    verificationMethod: 'Photo + mod approval',
    difficulty: 'medium',
    accounts: [
      { name: 'Norablinkx', verified: true, verifiedDate: '2024-12' },
      { name: 'pastel_flutter22', verified: true, verifiedDate: '2025-01' },
      { name: 'Sensuallisa', verified: false },
    ],
    impactScore: 82,
    requirements: ['Full body verification photo', 'Must visually qualify as petite', 'Mod discretion on approval'],
  },
  {
    subreddit: 'adorableporn',
    subscribers: '1.8M',
    avgScore: 720,
    requiresVerification: false,
    verificationMethod: 'N/A — no verification needed',
    difficulty: 'easy',
    accounts: [
      { name: 'Norablinkx', verified: false },
      { name: 'Purrfectcream', verified: false },
    ],
    impactScore: 75,
    requirements: ['No verification required', 'Follow posting rules'],
  },
  {
    subreddit: 'BustyPetite',
    subscribers: '2.4M',
    avgScore: 1100,
    requiresVerification: true,
    verificationMethod: 'Flair request via modmail',
    difficulty: 'hard',
    accounts: [
      { name: 'Norablinkx', verified: false },
      { name: 'Purrfectcream', verified: false },
      { name: 'stunning-meena', verified: false },
    ],
    impactScore: 85,
    requirements: ['Must have posted 5+ times in the sub', 'Send modmail with 3 verification photos', 'Include social media links', 'Response time: 2-4 weeks'],
  },
  {
    subreddit: 'collegesluts',
    subscribers: '1.5M',
    avgScore: 650,
    requiresVerification: true,
    verificationMethod: 'Age verification + photo',
    difficulty: 'medium',
    accounts: [
      { name: 'Norablinkx', verified: false },
      { name: 'pastel_flutter22', verified: true, verifiedDate: '2025-02' },
    ],
    impactScore: 70,
    requirements: ['ID verification (age only, name redacted)', 'Verification photo with username', 'Must be 18-25 age range'],
  },
];

const DIFFICULTY_STYLES = {
  easy: { bg: 'bg-emerald-500/20', text: 'text-emerald-400', label: 'Easy' },
  medium: { bg: 'bg-amber-500/20', text: 'text-amber-400', label: 'Medium' },
  hard: { bg: 'bg-red-500/20', text: 'text-red-400', label: 'Hard' },
};

export default function VerificationTracker() {
  const [expandedSub, setExpandedSub] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  // Sort by impact score (highest first) then by unverified count
  const sorted = [...verificationData]
    .filter((s) => s.requiresVerification)
    .sort((a, b) => {
      const aUnverified = a.accounts.filter((acc) => !acc.verified).length;
      const bUnverified = b.accounts.filter((acc) => !acc.verified).length;
      return b.impactScore * bUnverified - a.impactScore * aUnverified;
    });

  const displayed = showAll ? sorted : sorted.slice(0, 5);

  // Stats
  const totalVerifiable = verificationData.filter((s) => s.requiresVerification).length;
  const totalSlots = verificationData.reduce((s, sub) => s + sub.accounts.length, 0);
  const verifiedSlots = verificationData.reduce(
    (s, sub) => s + sub.accounts.filter((a) => a.verified).length,
    0
  );
  const verificationPct = Math.round((verifiedSlots / Math.max(totalSlots, 1)) * 100);

  return (
    <Card className="border-white/10 bg-white/[0.03] backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-white">
          <div className="rounded-lg bg-cyan-500/10 p-2">
            <ShieldCheck className="h-5 w-5 text-cyan-400" />
          </div>
          Verification Tracker
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Overall progress */}
        <div className="rounded-xl border border-white/5 bg-white/[0.02] p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-white/50">Overall Verification Progress</span>
            <span className="text-sm font-bold text-white">
              {verifiedSlots}/{totalSlots} slots verified
            </span>
          </div>
          <Progress value={verificationPct} className="h-2 bg-white/10" />
          <div className="flex items-center justify-between mt-3 text-xs text-white/40">
            <span>{totalVerifiable} subs require verification</span>
            <span className="text-cyan-400 font-medium">{verificationPct}% complete</span>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4 text-center">
            <div className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              {verifiedSlots}
            </div>
            <div className="text-xs text-white/40 mt-1">Verified</div>
          </div>
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4 text-center">
            <div className="text-2xl font-bold bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">
              {totalSlots - verifiedSlots}
            </div>
            <div className="text-xs text-white/40 mt-1">Pending</div>
          </div>
          <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4 text-center">
            <div className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              {verificationData.filter((s) => !s.requiresVerification).length}
            </div>
            <div className="text-xs text-white/40 mt-1">No Verification</div>
          </div>
        </div>

        {/* Priority list */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-white/60 uppercase tracking-wider flex items-center gap-2">
            <Target className="h-4 w-4" /> Priority: Verify These for Maximum Impact
          </h3>
          <div className="space-y-2">
            {displayed.map((sub) => {
              const d = DIFFICULTY_STYLES[sub.difficulty];
              const verifiedCount = sub.accounts.filter((a) => a.verified).length;
              const isExpanded = expandedSub === sub.subreddit;

              return (
                <div
                  key={sub.subreddit}
                  className="rounded-xl border border-white/5 bg-white/[0.02] overflow-hidden"
                >
                  <button
                    className="w-full text-left p-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors"
                    onClick={() => setExpandedSub(isExpanded ? null : sub.subreddit)}
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="flex-shrink-0">
                        <div
                          className="flex h-10 w-10 items-center justify-center rounded-lg text-sm font-bold"
                          style={{
                            background: `linear-gradient(135deg, rgba(6,182,212,${sub.impactScore / 100 * 0.3}), rgba(124,58,237,${sub.impactScore / 100 * 0.3}))`,
                            border: '1px solid rgba(6,182,212,0.3)',
                          }}
                        >
                          {sub.impactScore}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-white text-sm">r/{sub.subreddit}</span>
                          <Badge className={`${d.bg} ${d.text} text-[10px]`}>{d.label}</Badge>
                          <span className="text-xs text-white/30 flex items-center gap-1">
                            <Users className="h-3 w-3" /> {sub.subscribers}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          {sub.accounts.map((acc) => (
                            <span
                              key={acc.name}
                              className="flex items-center gap-1 text-[10px]"
                              title={`${acc.name}: ${acc.verified ? 'Verified' : 'Not verified'}`}
                            >
                              {acc.verified ? (
                                <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                              ) : (
                                <XCircle className="h-3 w-3 text-white/20" />
                              )}
                              <span className={acc.verified ? 'text-emerald-400/70' : 'text-white/20'}>
                                {acc.name.slice(0, 8)}
                              </span>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <div className="text-right hidden sm:block">
                        <div className="text-xs text-white/40">
                          {verifiedCount}/{sub.accounts.length} verified
                        </div>
                        <div className="text-xs text-white/30 flex items-center gap-1 justify-end">
                          <TrendingUp className="h-3 w-3" /> avg {sub.avgScore}
                        </div>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 text-white/30" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-white/30" />
                      )}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-white/5 p-4 space-y-3">
                      <div className="flex items-start gap-2">
                        <ShieldCheck className="h-4 w-4 text-cyan-400 mt-0.5 flex-shrink-0" />
                        <div>
                          <div className="text-sm font-medium text-white/80">{sub.verificationMethod}</div>
                          <ul className="mt-2 space-y-1">
                            {sub.requirements.map((req, i) => (
                              <li key={i} className="text-xs text-white/50 flex items-start gap-2">
                                <span className="mt-1 h-1 w-1 rounded-full bg-white/30 flex-shrink-0" />
                                {req}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Unverified accounts */}
                      {sub.accounts.filter((a) => !a.verified).length > 0 && (
                        <div className="rounded-lg bg-amber-500/5 border border-amber-500/20 p-3">
                          <div className="flex items-center gap-2 mb-2">
                            <AlertTriangle className="h-4 w-4 text-amber-400" />
                            <span className="text-xs font-medium text-amber-400">Needs Verification</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {sub.accounts
                              .filter((a) => !a.verified)
                              .map((acc) => (
                                <Badge
                                  key={acc.name}
                                  variant="outline"
                                  className="border-amber-500/30 text-amber-400/70 text-xs"
                                >
                                  {acc.name}
                                </Badge>
                              ))}
                          </div>
                        </div>
                      )}

                      {/* Already verified */}
                      {sub.accounts.filter((a) => a.verified).length > 0 && (
                        <div className="rounded-lg bg-emerald-500/5 border border-emerald-500/20 p-3">
                          <div className="flex items-center gap-2 mb-2">
                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                            <span className="text-xs font-medium text-emerald-400">Verified</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {sub.accounts
                              .filter((a) => a.verified)
                              .map((acc) => (
                                <Badge
                                  key={acc.name}
                                  className="bg-emerald-500/10 text-emerald-400/70 text-xs"
                                >
                                  {acc.name}
                                  {acc.verifiedDate && (
                                    <span className="ml-1 text-emerald-400/40 flex items-center gap-0.5">
                                      <Clock className="h-2.5 w-2.5" />
                                      {acc.verifiedDate}
                                    </span>
                                  )}
                                </Badge>
                              ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {sorted.length > 5 && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="mt-3 text-sm text-[#7C3AED] hover:text-[#9061f9] transition-colors"
            >
              {showAll ? 'Show less' : `Show all ${sorted.length} subreddits`}
            </button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
