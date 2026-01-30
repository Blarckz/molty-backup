import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const dataPath = path.join(process.cwd(), 'content', 'construction.json');

type CostBreakdown = {
  materials: number;
  labor: number;
  equipment: number;
  subcontractors: number;
  other: number;
};

type Site = {
  id: string;
  name: string;
  client: string;
  status: 'active' | 'completed' | 'paused';
  startDate: string;
  expectedEnd: string;
  contractValue: number;
  costs: CostBreakdown;
  invoiced: number;
  paid: number;
  notes?: string;
};

type ConstructionData = {
  lastUpdated: string;
  currency: string;
  summary: {
    totalRevenue: number;
    totalCosts: number;
    totalProfit: number;
    sitesActive: number;
    sitesCompleted: number;
  };
  sites: Site[];
};

function load(): ConstructionData {
  if (!fs.existsSync(dataPath)) {
    return {
      lastUpdated: new Date().toISOString(),
      currency: 'EUR',
      summary: { totalRevenue: 0, totalCosts: 0, totalProfit: 0, sitesActive: 0, sitesCompleted: 0 },
      sites: [],
    };
  }
  try {
    return JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  } catch {
    return {
      lastUpdated: new Date().toISOString(),
      currency: 'EUR',
      summary: { totalRevenue: 0, totalCosts: 0, totalProfit: 0, sitesActive: 0, sitesCompleted: 0 },
      sites: [],
    };
  }
}

function save(data: ConstructionData) {
  fs.mkdirSync(path.dirname(dataPath), { recursive: true });
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), 'utf8');
}

function recalcSummary(data: ConstructionData): ConstructionData {
  let totalRevenue = 0;
  let totalCosts = 0;
  let sitesActive = 0;
  let sitesCompleted = 0;

  for (const site of data.sites) {
    totalRevenue += site.invoiced;
    const siteCosts = Object.values(site.costs).reduce((a, b) => a + b, 0);
    totalCosts += siteCosts;
    if (site.status === 'active') sitesActive++;
    if (site.status === 'completed') sitesCompleted++;
  }

  data.summary = {
    totalRevenue,
    totalCosts,
    totalProfit: totalRevenue - totalCosts,
    sitesActive,
    sitesCompleted,
  };
  data.lastUpdated = new Date().toISOString();
  return data;
}

function log(kind: string, msg: string) {
  const p = path.join(process.cwd(), 'content', 'activity.jsonl');
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.appendFileSync(p, JSON.stringify({ ts: Date.now(), kind, msg }) + '\n', 'utf8');
}

export async function GET() {
  const data = load();
  return NextResponse.json(recalcSummary(data));
}

export async function PUT(req: Request) {
  const body = (await req.json()) as ConstructionData;
  const updated = recalcSummary(body);
  save(updated);
  log('construction.save', 'Saved Construction Data');
  return NextResponse.json({ ok: true });
}

export async function POST(req: Request) {
  const site = (await req.json()) as Site;
  const data = load();
  const idx = data.sites.findIndex((s) => s.id === site.id);
  if (idx >= 0) {
    data.sites[idx] = site;
  } else {
    data.sites.push(site);
  }
  const updated = recalcSummary(data);
  save(updated);
  log('construction.site', `Updated site: ${site.name}`);
  return NextResponse.json({ ok: true });
}
