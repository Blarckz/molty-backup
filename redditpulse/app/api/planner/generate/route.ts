import { NextRequest, NextResponse } from "next/server";
import { ContentPlanner } from "@/lib/content-planner";
import { format } from "date-fns";

/**
 * POST /api/planner/generate
 *
 * Force regenerate a plan and persist it to history.
 *
 * Body:
 *   { date: "2026-02-07" }          → Regenerate daily plan
 *   { week: "2026-02-07" }          → Regenerate weekly plan
 *   { date: "2026-02-07", persist: true }  → Generate and save to history
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { date, week, persist } = body;

    const planner = new ContentPlanner();

    // ─── Weekly plan ────────────────────────────────────────────
    if (week) {
      const weeklyPlan = planner.generateWeeklyPlan(week);
      if (persist !== false) {
        planner.persistWeeklyPlan(weeklyPlan);
      }
      return NextResponse.json({
        ...weeklyPlan,
        persisted: persist !== false,
      });
    }

    // ─── Daily plan ─────────────────────────────────────────────
    const targetDate = date || format(new Date(), "yyyy-MM-dd");
    const dailyPlan = planner.generateDailyPlan(targetDate);
    if (persist !== false) {
      planner.persistDailyPlan(dailyPlan);
    }

    return NextResponse.json({
      ...dailyPlan,
      persisted: persist !== false,
    });
  } catch (error) {
    console.error("Planner generate error:", error);
    return NextResponse.json(
      { error: "Failed to generate plan", details: String(error) },
      { status: 500 }
    );
  }
}
