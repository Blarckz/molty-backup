import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const DATA_FILE = path.join(process.cwd(), "data", "sub-rules.json");

function loadRules(): Record<string, unknown> {
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

/**
 * GET /api/sub-rules
 *   ?sub=gonewild  → returns parsed rules for that sub
 *   (no params)    → returns all subs with their parsed rules
 *   ?summary=true  → returns aggregate statistics
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const sub = searchParams.get("sub");
  const summary = searchParams.get("summary");

  const rules = loadRules();

  if (sub) {
    // Exact match first, then case-insensitive
    let data = rules[sub];
    if (!data) {
      const lower = sub.toLowerCase();
      const key = Object.keys(rules).find((k) => k.toLowerCase() === lower);
      if (key) data = rules[key];
    }

    if (!data) {
      return NextResponse.json(
        { error: `Subreddit '${sub}' not found in rules database` },
        { status: 404 }
      );
    }

    return NextResponse.json({ subreddit: sub, ...data as object });
  }

  if (summary === "true") {
    // Generate aggregate statistics
    const subs = Object.keys(rules);
    const total = subs.length;
    let verifRequired = 0,
      verifEncouraged = 0;
    let sellingBanned = 0;
    let wmBanned = 0,
      wmRequired = 0;
    let ocRequired = 0;

    for (const key of subs) {
      const r = rules[key] as Record<string, unknown>;
      const p = r?.parsed as Record<string, unknown>;
      if (!p) continue;

      if (p.verification_required) verifRequired++;
      if ((r.raw_scores as Record<string, unknown>)?.verification === 2) verifEncouraged++;
      if (p.selling_allowed === false) sellingBanned++;
      if (p.watermark_policy === "Not allowed") wmBanned++;
      if (p.watermark_policy === "Required") wmRequired++;
      if (p.oc_required) ocRequired++;
    }

    return NextResponse.json({
      total_subs: total,
      verification_required: verifRequired,
      verification_encouraged: verifEncouraged,
      selling_banned: sellingBanned,
      watermarks_banned: wmBanned,
      watermarks_required: wmRequired,
      oc_required: ocRequired,
    });
  }

  // Return all rules
  return NextResponse.json(rules);
}
