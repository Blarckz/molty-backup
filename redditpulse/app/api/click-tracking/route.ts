import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const SNAPSHOT_FILE = path.join(process.cwd(), 'data', 'click-snapshots.json');

interface SubLink {
  id: string;
  url: string;
  title: string | null;
  type: string;
  clicks: number;
  uniqueClicks: number;
}

interface LinkSnapshot {
  linkId: string;
  path: string;
  clicks: number;
  uniqueClicks: number;
  type: string;
  isEnabled: boolean;
  name: string | null;
  subLinks?: SubLink[];
}

interface SnapshotData {
  snapshots: Record<string, LinkSnapshot[]>;
  metadata: { created: string; lastRun: string | null };
}

function loadSnapshots(): SnapshotData {
  try {
    const raw = fs.readFileSync(SNAPSHOT_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return { snapshots: {}, metadata: { created: '', lastRun: null } };
  }
}

function computeDeltas(
  snapshots: Record<string, LinkSnapshot[]>,
  dates: string[],
  linkFilter?: string
) {
  const deltas: Record<string, {
    path: string;
    name: string | null;
    daily: { date: string; clicks: number; uniqueClicks: number; clickDelta: number; uniqueClickDelta: number; subLinkDeltas?: any[] }[];
    totalClicks: number;
    totalUniqueClicks: number;
    totalClickDelta: number;
    totalUniqueClickDelta: number;
  }> = {};

  for (let i = 0; i < dates.length; i++) {
    const date = dates[i];
    const dayData = snapshots[date];
    const prevData = i > 0 ? snapshots[dates[i - 1]] : null;

    for (const link of dayData) {
      if (linkFilter && link.path !== linkFilter) continue;

      if (!deltas[link.linkId]) {
        deltas[link.linkId] = {
          path: link.path,
          name: link.name,
          daily: [],
          totalClicks: 0,
          totalUniqueClicks: 0,
          totalClickDelta: 0,
          totalUniqueClickDelta: 0,
        };
      }

      const prevLink = prevData?.find((l) => l.linkId === link.linkId);
      const clickDelta = prevLink ? link.clicks - prevLink.clicks : 0;
      const uniqueClickDelta = prevLink ? link.uniqueClicks - prevLink.uniqueClicks : 0;

      // Sub-link deltas
      let subLinkDeltas: any[] | undefined;
      if (link.subLinks && prevLink?.subLinks) {
        subLinkDeltas = link.subLinks.map((sl) => {
          const prevSl = prevLink.subLinks?.find((p) => p.id === sl.id);
          return {
            id: sl.id,
            title: sl.title,
            type: sl.type,
            url: sl.url,
            clicks: sl.clicks,
            uniqueClicks: sl.uniqueClicks,
            clickDelta: prevSl ? sl.clicks - prevSl.clicks : 0,
            uniqueClickDelta: prevSl ? sl.uniqueClicks - prevSl.uniqueClicks : 0,
          };
        });
      }

      deltas[link.linkId].daily.push({
        date,
        clicks: link.clicks,
        uniqueClicks: link.uniqueClicks,
        clickDelta,
        uniqueClickDelta,
        subLinkDeltas,
      });

      deltas[link.linkId].totalClicks = link.clicks;
      deltas[link.linkId].totalUniqueClicks = link.uniqueClicks;
      deltas[link.linkId].totalClickDelta += clickDelta;
      deltas[link.linkId].totalUniqueClickDelta += uniqueClickDelta;
    }
  }

  return deltas;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const days = parseInt(searchParams.get('days') || '7', 10);
  const linkFilter = searchParams.get('link') || undefined;

  const data = loadSnapshots();
  const allDates = Object.keys(data.snapshots).sort();

  if (allDates.length === 0) {
    return NextResponse.json({
      error: 'No snapshot data yet. Run: node scripts/click-snapshot.js',
      metadata: data.metadata,
    }, { status: 404 });
  }

  // Slice to requested day range
  const dates = allDates.slice(-days);
  const deltas = computeDeltas(data.snapshots, dates, linkFilter);

  // Summary
  const summary = {
    daysAvailable: allDates.length,
    dateRange: { from: dates[0], to: dates[dates.length - 1] },
    daysRequested: days,
    linksTracked: Object.keys(deltas).length,
    totalClicksAllLinks: Object.values(deltas).reduce((sum, d) => sum + d.totalClicks, 0),
    totalUniqueClicksAllLinks: Object.values(deltas).reduce((sum, d) => sum + d.totalUniqueClicks, 0),
    totalDeltaAllLinks: Object.values(deltas).reduce((sum, d) => sum + d.totalClickDelta, 0),
  };

  return NextResponse.json({
    summary,
    links: deltas,
    metadata: data.metadata,
  });
}
