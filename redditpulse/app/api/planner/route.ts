import { NextRequest, NextResponse } from "next/server";
import { ContentPlanner } from "@/lib/content-planner";
import { format } from "date-fns";

/**
 * GET /api/planner
 *
 * Query params:
 *   ?date=2026-02-07        → Generate/get daily plan
 *   ?week=2026-02-07        → Generate weekly plan starting from date
 *   ?history=true           → Get posting history
 *   ?account=Norablinkx     → Filter by account (for history)
 *   ?sub=collegesluts        → Filter by sub (for history)
 */
export async function GET(req: NextRequest) {
  try {
    const planner = new ContentPlanner();
    const params = req.nextUrl.searchParams;

    // ─── History mode ───────────────────────────────────────────
    if (params.get("history") === "true") {
      const account = params.get("account") || undefined;
      const sub = params.get("sub") || undefined;
      const history = planner.getPostingHistory(account, sub);
      return NextResponse.json({ history, count: history.length });
    }

    // ─── Weekly plan ────────────────────────────────────────────
    const weekStart = params.get("week");
    if (weekStart) {
      const weeklyPlan = planner.generateWeeklyPlan(weekStart);
      return NextResponse.json(weeklyPlan);
    }

    // ─── Daily plan ─────────────────────────────────────────────
    const date = params.get("date") || format(new Date(), "yyyy-MM-dd");
    const dailyPlan = planner.generateDailyPlan(date);
    return NextResponse.json(dailyPlan);
  } catch (error) {
    console.error("Planner GET error:", error);
    return NextResponse.json(
      { error: "Failed to generate plan", details: String(error) },
      { status: 500 }
    );
  }
}

/**
 * POST /api/planner
 *
 * Body: { id: "plan-20260207-norablinkx-collegesluts", status: "posted"|"skipped" }
 *
 * Marks a plan item as posted or skipped.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json(
        { error: "Missing required fields: id, status" },
        { status: 400 }
      );
    }

    if (status !== "posted" && status !== "skipped") {
      return NextResponse.json(
        { error: 'Status must be "posted" or "skipped"' },
        { status: 400 }
      );
    }

    const planner = new ContentPlanner();
    const success = planner.markPosted(id, status);

    if (!success) {
      return NextResponse.json(
        { error: "Plan item not found or invalid ID format" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, id, status });
  } catch (error) {
    console.error("Planner POST error:", error);
    return NextResponse.json(
      { error: "Failed to update plan item", details: String(error) },
      { status: 500 }
    );
  }
}
