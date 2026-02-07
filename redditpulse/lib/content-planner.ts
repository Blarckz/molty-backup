/**
 * Content Planner — rotation engine for daily/weekly posting plans
 *
 * Rotation rules:
 *   • Same content → same sub: min 14 days gap
 *   • Same content → different sub (same account): min 3 days gap
 *   • Same content → different sub (different account): min 1 day gap
 *   • Higher-viewed videos get higher priority (more frequent reuse)
 *   • Each sub gets 1 post per day max (unless rules say otherwise)
 *   • Content tags must match sub focus
 */

import { readFileSync, writeFileSync, existsSync } from "fs";
import { join } from "path";
import { format, differenceInDays, parseISO, addDays } from "date-fns";

// ─── Data dir ───────────────────────────────────────────────────────
const DATA_DIR = join(process.cwd(), "data");

// ─── Types ──────────────────────────────────────────────────────────

export interface ContentItem {
  id: string;
  url: string;
  account: string;
  tags: string[];
  views: number;
  likes: number;
  duration: number;
  thumbnail: string;
  hasAudio: boolean;
}

export interface AccountSub {
  username: string;
  color: string;
  status: string;
  subs: string[];
}

export interface SubRules {
  source: string;
  subscribers: number;
  rules_count: number;
  has_post_requirements: boolean;
  description_snippet: string;
  raw_scores: { verification: number; selling: number; watermark: number };
  parsed: {
    verification_required: boolean;
    verification_note: string;
    title_format: string | null;
    links_allowed: boolean;
    selling_allowed: boolean | null;
    selling_note: string;
    karma_minimum: number | null;
    account_age_minimum: string | null;
    posting_frequency: string | null;
    oc_required: boolean;
    watermark_policy: string | null;
    content_restrictions: string | null;
  };
  fetched_at: string;
}

export interface TitleTemplate {
  avgTopScore: number;
  avgTitleLength: number;
  focus: string;
  patterns: string[];
  templates: string[];
  topTitles: string[];
}

export interface HistoryEntry {
  date: string;
  account: string;
  sub: string;
  contentId: string;
  title: string;
  status: "pending" | "posted" | "skipped";
}

export interface PlanItem {
  id: string;
  account: string;
  accountColor: string;
  sub: string;
  contentId: string;
  contentUrl: string;
  thumbnail: string;
  views: number;
  contentFocus: string;
  suggestedTitle: string;
  status: "pending" | "posted" | "skipped" | "noMatch";
  matchScore: number;
  lastPostedToSub: string | null;
  lastPostedAnywhere: string | null;
  warning?: string;
}

export interface DailyPlan {
  date: string;
  plan: PlanItem[];
  stats: {
    totalItems: number;
    accountBreakdown: Record<string, number>;
    contentReused: number;
    uniqueContent: number;
    noMatchSubs: number;
  };
}

export interface WeeklyPlan {
  startDate: string;
  endDate: string;
  days: DailyPlan[];
  stats: {
    totalItems: number;
    accountBreakdown: Record<string, number>;
    uniqueContent: number;
  };
}

// ─── Tag mapping: content tags → sub focus labels ───────────────────
// Content tags are user-assigned (Ass, Boobs, Pussy, etc.)
// Sub focus comes from title-templates.json (asshole, pussy, boobs, etc.)
// We need to bridge between them.

const TAG_TO_FOCUS: Record<string, string[]> = {
  // Content tag → matching sub focus values
  Ass: ["ass", "asshole", "booty", "butt", "general"],
  Asshole: ["asshole", "ass", "general"],
  Pussy: ["pussy", "general"],
  "Wet Pussy": ["pussy", "creamy", "wet", "general"],
  Clit: ["clit", "pussy", "general"],
  Boobs: ["boobs", "tits", "titty", "chest", "nipples", "general"],
  "Full body": ["general", "body", "nude", "naked"],
  "Full body - Non naked": ["general", "clothed", "dressed", "gym"],
  Strip: ["strip", "general", "nude"],
  Gym: ["gym", "fitness", "general"],
  Feet: ["feet", "general"],
  "From below": ["general", "ass", "pussy"],
  "Panties reveal": ["general", "strip", "panties"],
  Fishnets: ["fishnets", "stockings", "general"],
  Stockings: ["stockings", "fishnets", "general"],
  Shower: ["shower", "wet", "general"],
  Facesitting: ["facesitting", "ass", "general"],
  Thong: ["thong", "ass", "booty", "general"],
  "poza ona": ["general"],
};

// Body-part vocabulary for title template filling
const FOCUS_BODY_PARTS: Record<string, string[]> = {
  asshole: ["asshole", "tight hole", "little hole", "starfish"],
  ass: ["ass", "booty", "butt", "peach 🍑"],
  pussy: ["pussy", "little pussy", "wet pussy", "tight pussy"],
  clit: ["clit", "big clit", "pretty clit"],
  boobs: ["boobs", "tits", "titties", "chest"],
  tits: ["tits", "boobs", "big tits", "perky tits"],
  titty: ["tits", "titties"],
  chest: ["boobs", "chest", "tits"],
  nipples: ["nipples", "perky nipples"],
  feet: ["feet", "toes", "soles"],
  general: ["body", "curves", "figure"],
  strip: ["body", "curves"],
  gym: ["body", "fit body", "gym body"],
  nude: ["body", "naked body"],
  naked: ["body", "naked body"],
  shower: ["wet body", "body"],
  facesitting: ["ass", "booty"],
  thong: ["ass", "booty"],
  stockings: ["legs", "body"],
  fishnets: ["legs", "body"],
  clothed: ["body", "figure"],
  dressed: ["outfit", "body"],
  creamy: ["pussy", "wet pussy"],
  wet: ["wet body", "wet pussy"],
  body: ["body", "curves"],
  booty: ["booty", "ass", "butt"],
  butt: ["butt", "booty", "ass"],
  panties: ["panties", "body"],
};

const ACTIONS = [
  "lick",
  "eat",
  "taste",
  "fuck",
  "pound",
  "worship",
  "spank",
  "grab",
  "tongue",
  "devour",
  "play with",
  "kiss",
];

const DESCRIPTORS = [
  "little slut",
  "good girl",
  "naughty girl",
  "college girl",
  "gym babe",
  "shower buddy",
];

// ─── Helpers ────────────────────────────────────────────────────────

function loadJSON<T>(filename: string): T {
  const filePath = join(DATA_DIR, filename);
  return JSON.parse(readFileSync(filePath, "utf-8")) as T;
}

function saveJSON(filename: string, data: unknown): void {
  const filePath = join(DATA_DIR, filename);
  writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Seeded-ish deterministic pick based on string hash (for reproducibility within a day) */
function deterministicPick<T>(arr: T[], seed: string): T {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return arr[Math.abs(hash) % arr.length];
}

/** Check if content tags match a sub's focus */
function tagsMatchFocus(contentTags: string[], subFocus: string): boolean {
  const normalizedFocus = subFocus.toLowerCase().trim();
  // "general" focus matches anything
  if (normalizedFocus === "general") return true;

  for (const tag of contentTags) {
    const focuses = TAG_TO_FOCUS[tag] || TAG_TO_FOCUS[tag.trim()];
    if (focuses && focuses.includes(normalizedFocus)) return true;
    // Direct match: if tag lowercased contains focus or vice versa
    if (tag.toLowerCase().includes(normalizedFocus)) return true;
    if (normalizedFocus.includes(tag.toLowerCase())) return true;
  }
  return false;
}

/** Generate title from templates */
function generateTitle(
  templates: TitleTemplate | undefined,
  subFocus: string,
  contentTags: string[],
  seed: string
): string {
  if (!templates || !templates.templates.length) {
    // Fallback
    return `Do you like what you see? 😘`;
  }

  const template = deterministicPick(templates.templates, seed);
  const focus = subFocus.toLowerCase();
  const bodyParts =
    FOCUS_BODY_PARTS[focus] || FOCUS_BODY_PARTS["general"] || ["body"];
  const bodyPart = deterministicPick(bodyParts, seed + "bp");
  const action = deterministicPick(ACTIONS, seed + "act");
  const descriptor = deterministicPick(DESCRIPTORS, seed + "desc");

  return template
    .replace(/\{body_part\}/g, bodyPart)
    .replace(/\{action\}/g, action)
    .replace(/\{descriptor\}/g, descriptor);
}

// ─── Content Planner Class ──────────────────────────────────────────

export class ContentPlanner {
  private inventory: ContentItem[];
  private accounts: AccountSub[];
  private titleTemplates: Record<string, TitleTemplate>;
  private subRules: Record<string, SubRules>;
  private history: HistoryEntry[];

  constructor() {
    // Load all data
    const inventoryData = loadJSON<{ inventory: ContentItem[] }>(
      "content-inventory.json"
    );
    this.inventory = inventoryData.inventory;

    const accountData = loadJSON<{ accounts: AccountSub[] }>(
      "account-subs.json"
    );
    this.accounts = accountData.accounts;

    this.titleTemplates = loadJSON<Record<string, TitleTemplate>>(
      "title-templates.json"
    );

    this.subRules = loadJSON<Record<string, SubRules>>("sub-rules.json");

    // Load or init posting history
    const historyPath = join(DATA_DIR, "posting-history.json");
    if (existsSync(historyPath)) {
      const historyData = loadJSON<{ history: HistoryEntry[] }>(
        "posting-history.json"
      );
      this.history = historyData.history;
    } else {
      this.history = [];
      saveJSON("posting-history.json", { history: [] });
    }
  }

  /** Reload history from disk (in case it changed) */
  reloadHistory(): void {
    const historyPath = join(DATA_DIR, "posting-history.json");
    if (existsSync(historyPath)) {
      const historyData = loadJSON<{ history: HistoryEntry[] }>(
        "posting-history.json"
      );
      this.history = historyData.history;
    }
  }

  /** Get the focus tag for a sub — from title templates, sub rules, or inferred */
  private getSubFocus(subName: string): string {
    // Primary: title templates have explicit focus
    if (this.titleTemplates[subName]?.focus) {
      return this.titleTemplates[subName].focus;
    }

    // Fallback: try to infer from sub name
    const lower = subName.toLowerCase();
    if (lower.includes("ass") || lower.includes("booty") || lower.includes("butt"))
      return "ass";
    if (lower.includes("pussy") || lower.includes("vagina") || lower.includes("vulva"))
      return "pussy";
    if (
      lower.includes("tit") ||
      lower.includes("boob") ||
      lower.includes("chest") ||
      lower.includes("nipple") ||
      lower.includes("milker") ||
      lower.includes("udder")
    )
      return "boobs";
    if (lower.includes("asshole") || lower.includes("starfish")) return "asshole";
    if (lower.includes("feet") || lower.includes("toes") || lower.includes("sole"))
      return "feet";
    if (lower.includes("clit")) return "clit";
    if (lower.includes("strip") || lower.includes("dressed") || lower.includes("nude"))
      return "strip";
    if (lower.includes("gym") || lower.includes("fit")) return "gym";
    if (lower.includes("shower")) return "shower";
    if (lower.includes("fishnets") || lower.includes("stocking")) return "stockings";
    if (lower.includes("thong")) return "thong";
    if (lower.includes("facesit")) return "facesitting";

    return "general";
  }

  /** Find last time this content was posted to a specific sub */
  private lastPostedToSub(
    contentId: string,
    sub: string,
    beforeDate: string
  ): string | null {
    const entries = this.history
      .filter(
        (h) =>
          h.contentId === contentId &&
          h.sub === sub &&
          h.status !== "skipped" &&
          h.date < beforeDate
      )
      .sort((a, b) => b.date.localeCompare(a.date));
    return entries.length > 0 ? entries[0].date : null;
  }

  /** Find last time this content was posted by a specific account */
  private lastPostedByAccount(
    contentId: string,
    account: string,
    beforeDate: string
  ): string | null {
    const entries = this.history
      .filter(
        (h) =>
          h.contentId === contentId &&
          h.account === account &&
          h.status !== "skipped" &&
          h.date < beforeDate
      )
      .sort((a, b) => b.date.localeCompare(a.date));
    return entries.length > 0 ? entries[0].date : null;
  }

  /** Find last time this content was posted anywhere */
  private lastPostedAnywhere(
    contentId: string,
    beforeDate: string
  ): string | null {
    const entries = this.history
      .filter(
        (h) =>
          h.contentId === contentId &&
          h.status !== "skipped" &&
          h.date < beforeDate
      )
      .sort((a, b) => b.date.localeCompare(a.date));
    return entries.length > 0 ? entries[0].date : null;
  }

  /** Check if a sub already has a post scheduled for a given date */
  private subHasPostOnDate(sub: string, date: string): boolean {
    return this.history.some(
      (h) => h.sub === sub && h.date === date && h.status !== "skipped"
    );
  }

  /**
   * Score a content item for a given sub + account on a given date.
   * Higher = better match.
   */
  private scoreContent(
    content: ContentItem,
    sub: string,
    account: string,
    date: string,
    subFocus: string,
    usedContentIds: Set<string>
  ): { score: number; lastToSub: string | null; lastAnywhere: string | null } | null {
    const dateObj = parseISO(date);

    // Rule: same content → same sub must have 14 day gap
    const lastToSub = this.lastPostedToSub(content.id, sub, date);
    if (lastToSub) {
      const daysSince = differenceInDays(dateObj, parseISO(lastToSub));
      if (daysSince < 14) return null;
    }

    // Rule: same content → same account (different sub) must have 3 day gap
    const lastByAccount = this.lastPostedByAccount(content.id, account, date);
    if (lastByAccount) {
      const daysSince = differenceInDays(dateObj, parseISO(lastByAccount));
      if (daysSince < 3) return null;
    }

    // Rule: same content → different account must have 1 day gap
    const lastAnywhere = this.lastPostedAnywhere(content.id, date);
    if (lastAnywhere) {
      const daysSince = differenceInDays(dateObj, parseISO(lastAnywhere));
      if (daysSince < 1) return null;
    }

    // Penalize if we already picked this content for another sub today
    // (still within the same daily plan generation)
    if (usedContentIds.has(content.id)) {
      // Allow but with penalty — account-level 3-day gap still applies via
      // the usedContentIds check being within the same day
      // Actually for same day + same account we should not reuse
      // But different account same day is fine (1 day gap = same day is 0, so excluded above)
      // This set tracks same-account same-day usage
      return null;
    }

    // Tags must match sub focus
    if (!tagsMatchFocus(content.tags, subFocus)) return null;

    // ─── Scoring ────────────────────────────────────────────────
    let score = 0;

    // View-based score (0-0.5): normalize views to max in inventory
    const maxViews = 10000; // approximate ceiling
    score += Math.min(content.views / maxViews, 1) * 0.5;

    // Recency penalty: more recently posted anywhere = lower score
    if (lastAnywhere) {
      const daysSince = differenceInDays(dateObj, parseISO(lastAnywhere));
      // Max bonus at 30+ days: 0.3
      score += Math.min(daysSince / 30, 1) * 0.3;
    } else {
      // Never posted = highest freshness bonus
      score += 0.35;
    }

    // Sub-specific recency: longer since posted to this sub = better
    if (lastToSub) {
      const daysSince = differenceInDays(dateObj, parseISO(lastToSub));
      score += Math.min(daysSince / 60, 1) * 0.15;
    } else {
      // Never posted to this sub = bonus
      score += 0.15;
    }

    // Small random jitter for variety (0-0.05)
    const jitterSeed = `${date}-${sub}-${content.id}`;
    let jitterHash = 0;
    for (let i = 0; i < jitterSeed.length; i++) {
      jitterHash = (jitterHash << 5) - jitterHash + jitterSeed.charCodeAt(i);
      jitterHash |= 0;
    }
    score += (Math.abs(jitterHash) % 50) / 1000;

    return {
      score: Math.round(score * 1000) / 1000,
      lastToSub,
      lastAnywhere,
    };
  }

  /**
   * Generate a daily posting plan.
   * For each account → for each sub → find best matching content.
   */
  generateDailyPlan(date: string): DailyPlan {
    this.reloadHistory();

    const plan: PlanItem[] = [];
    const contentUsageCount = new Map<string, number>();

    for (const account of this.accounts) {
      // Track content used by THIS account today to avoid same-day reuse
      const accountUsedToday = new Set<string>();

      for (const sub of account.subs) {
        // Check if sub already has a post from history (not from this generation)
        // The posting frequency check: default 1/day
        const rules = this.subRules[sub];
        const freqLimit = rules?.parsed?.posting_frequency;
        // For now, enforce 1 post per day per sub across all accounts
        if (this.subHasPostOnDate(sub, date)) {
          continue;
        }
        // Also check if another account in THIS plan already took this sub
        if (plan.some((p) => p.sub === sub && p.status !== "noMatch")) {
          continue;
        }

        const subFocus = this.getSubFocus(sub);

        // Get content that could be assigned to this account
        // Content can come from ANY account's inventory (they share the pool)
        const candidates: {
          content: ContentItem;
          score: number;
          lastToSub: string | null;
          lastAnywhere: string | null;
        }[] = [];

        for (const content of this.inventory) {
          const result = this.scoreContent(
            content,
            sub,
            account.username,
            date,
            subFocus,
            accountUsedToday
          );
          if (result) {
            candidates.push({
              content,
              score: result.score,
              lastToSub: result.lastToSub,
              lastAnywhere: result.lastAnywhere,
            });
          }
        }

        // Sort by score descending
        candidates.sort((a, b) => b.score - a.score);

        if (candidates.length === 0) {
          // No match for this sub
          plan.push({
            id: `plan-${date.replace(/-/g, "")}-${account.username.toLowerCase()}-${sub.toLowerCase()}`,
            account: account.username,
            accountColor: account.color,
            sub,
            contentId: "",
            contentUrl: "",
            thumbnail: "",
            views: 0,
            contentFocus: subFocus,
            suggestedTitle: "",
            status: "noMatch",
            matchScore: 0,
            lastPostedToSub: null,
            lastPostedAnywhere: null,
            ...(account.status === "maybe_banned"
              ? { warning: `Account ${account.username} is marked as maybe_banned` }
              : {}),
          });
          continue;
        }

        const best = candidates[0];
        const titleSeed = `${date}-${account.username}-${sub}-${best.content.id}`;
        const suggestedTitle = generateTitle(
          this.titleTemplates[sub],
          subFocus,
          best.content.tags,
          titleSeed
        );

        // Determine primary content focus from the content's tags
        const primaryFocus =
          best.content.tags[0] || subFocus;

        const planItem: PlanItem = {
          id: `plan-${date.replace(/-/g, "")}-${account.username.toLowerCase()}-${sub.toLowerCase()}`,
          account: account.username,
          accountColor: account.color,
          sub,
          contentId: best.content.id,
          contentUrl: best.content.url,
          thumbnail: best.content.thumbnail,
          views: best.content.views,
          contentFocus: primaryFocus,
          suggestedTitle,
          status: "pending",
          matchScore: best.score,
          lastPostedToSub: best.lastToSub,
          lastPostedAnywhere: best.lastAnywhere,
        };

        if (account.status === "maybe_banned") {
          planItem.warning = `Account ${account.username} is marked as maybe_banned`;
        }

        plan.push(planItem);
        accountUsedToday.add(best.content.id);
        contentUsageCount.set(
          best.content.id,
          (contentUsageCount.get(best.content.id) || 0) + 1
        );
      }
    }

    // Calculate stats
    const accountBreakdown: Record<string, number> = {};
    const contentIds = new Set<string>();
    let noMatchCount = 0;

    for (const item of plan) {
      if (item.status === "noMatch") {
        noMatchCount++;
        continue;
      }
      accountBreakdown[item.account] =
        (accountBreakdown[item.account] || 0) + 1;
      contentIds.add(item.contentId);
    }

    const totalItems = plan.filter((p) => p.status !== "noMatch").length;
    const uniqueContent = contentIds.size;
    const contentReused = totalItems - uniqueContent;

    return {
      date,
      plan,
      stats: {
        totalItems,
        accountBreakdown,
        contentReused,
        uniqueContent,
        noMatchSubs: noMatchCount,
      },
    };
  }

  /**
   * Generate a weekly plan (7 consecutive days).
   * Each day's plan respects all prior days' history + this week's planned items.
   */
  generateWeeklyPlan(startDate: string): WeeklyPlan {
    this.reloadHistory();

    // Save original history, we'll temporarily add each day's plan to history
    // so subsequent days respect the rotation rules
    const originalHistory = [...this.history];

    const days: DailyPlan[] = [];
    const weekAccountBreakdown: Record<string, number> = {};
    const weekContentIds = new Set<string>();
    let weekTotal = 0;

    for (let i = 0; i < 7; i++) {
      const dayDate = format(addDays(parseISO(startDate), i), "yyyy-MM-dd");
      const dayPlan = this.generateDailyPlan(dayDate);
      days.push(dayPlan);

      // Add this day's plan items as temporary history entries
      // so the next day's generation respects rotation gaps
      for (const item of dayPlan.plan) {
        if (item.status !== "noMatch") {
          this.history.push({
            date: dayDate,
            account: item.account,
            sub: item.sub,
            contentId: item.contentId,
            title: item.suggestedTitle,
            status: "pending",
          });

          weekAccountBreakdown[item.account] =
            (weekAccountBreakdown[item.account] || 0) + 1;
          weekContentIds.add(item.contentId);
          weekTotal++;
        }
      }
    }

    // Restore original history (don't persist the temporary entries)
    this.history = originalHistory;

    const endDate = format(addDays(parseISO(startDate), 6), "yyyy-MM-dd");

    return {
      startDate,
      endDate,
      days,
      stats: {
        totalItems: weekTotal,
        accountBreakdown: weekAccountBreakdown,
        uniqueContent: weekContentIds.size,
      },
    };
  }

  /**
   * Mark a plan item as posted or skipped.
   * Finds the item in history by ID and updates its status.
   * If it doesn't exist in history yet, adds it.
   */
  markPosted(
    planItemId: string,
    status: "posted" | "skipped",
    planItem?: PlanItem
  ): boolean {
    this.reloadHistory();

    // Try to find existing entry by constructing date/account/sub from ID
    // ID format: plan-YYYYMMDD-account-sub
    const match = planItemId.match(/^plan-(\d{8})-(.+?)-(.+)$/);
    if (!match) return false;

    const dateStr = `${match[1].slice(0, 4)}-${match[1].slice(4, 6)}-${match[1].slice(6, 8)}`;
    const accountLower = match[2];
    const subLower = match[3];

    // Find account by case-insensitive match
    const account = this.accounts.find(
      (a) => a.username.toLowerCase() === accountLower
    );
    if (!account) return false;

    // Find sub by case-insensitive match
    const sub = account.subs.find((s) => s.toLowerCase() === subLower);
    if (!sub) return false;

    // Check if entry already exists in history
    const existingIdx = this.history.findIndex(
      (h) =>
        h.date === dateStr &&
        h.account === account.username &&
        h.sub === sub
    );

    if (existingIdx >= 0) {
      this.history[existingIdx].status = status;
    } else if (planItem) {
      // Add new entry from plan item
      this.history.push({
        date: dateStr,
        account: account.username,
        sub,
        contentId: planItem.contentId,
        title: planItem.suggestedTitle,
        status,
      });
    } else {
      return false;
    }

    saveJSON("posting-history.json", { history: this.history });
    return true;
  }

  /**
   * Get posting history, optionally filtered by account and/or sub.
   */
  getPostingHistory(account?: string, sub?: string): HistoryEntry[] {
    this.reloadHistory();

    let result = this.history;

    if (account) {
      result = result.filter(
        (h) => h.account.toLowerCase() === account.toLowerCase()
      );
    }
    if (sub) {
      result = result.filter(
        (h) => h.sub.toLowerCase() === sub.toLowerCase()
      );
    }

    // Sort by date descending
    return result.sort((a, b) => b.date.localeCompare(a.date));
  }

  /**
   * Persist a daily plan to history (all items as "pending").
   */
  persistDailyPlan(dailyPlan: DailyPlan): void {
    this.reloadHistory();

    for (const item of dailyPlan.plan) {
      if (item.status === "noMatch") continue;

      // Check if already in history
      const exists = this.history.some(
        (h) =>
          h.date === dailyPlan.date &&
          h.account === item.account &&
          h.sub === item.sub
      );

      if (!exists) {
        this.history.push({
          date: dailyPlan.date,
          account: item.account,
          sub: item.sub,
          contentId: item.contentId,
          title: item.suggestedTitle,
          status: "pending",
        });
      }
    }

    saveJSON("posting-history.json", { history: this.history });
  }

  /**
   * Persist a weekly plan to history.
   */
  persistWeeklyPlan(weeklyPlan: WeeklyPlan): void {
    for (const day of weeklyPlan.days) {
      this.persistDailyPlan(day);
    }
  }
}
