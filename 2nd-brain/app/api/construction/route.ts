import { NextRequest, NextResponse } from 'next/server';
import { readFile, writeFile } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'content', 'construction-data.json');

type ConstructionData = {
  projects: any[];
  costCategories: any[];
  costItems: any[];
  contractors: any[];
  contractorAssignments: any[];
  weeklyReports: any[];
  situations: any[];
  documents: any[];
  teams: any[];
};

async function loadData(): Promise<ConstructionData> {
  if (!existsSync(DATA_FILE)) {
    return {
      projects: [],
      costCategories: [],
      costItems: [],
      contractors: [],
      contractorAssignments: [],
      weeklyReports: [],
      situations: [],
      documents: [],
      teams: []
    };
  }
  const content = await readFile(DATA_FILE, 'utf-8');
  return JSON.parse(content);
}

async function saveData(data: ConstructionData): Promise<void> {
  await writeFile(DATA_FILE, JSON.stringify(data, null, 2));
}

export async function GET(request: NextRequest) {
  try {
    const data = await loadData();
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const projectId = searchParams.get('projectId');
    
    // Return specific type if requested
    if (type && type in data) {
      let items = (data as any)[type];
      
      // Filter by projectId if provided
      if (projectId && Array.isArray(items)) {
        items = items.filter((item: any) => item.projectId === projectId);
      }
      
      return NextResponse.json({ ok: true, [type]: items });
    }
    
    // Return summary/dashboard data
    const summary = {
      ok: true,
      stats: {
        totalProjects: data.projects.length,
        activeProjects: data.projects.filter(p => p.status === 'active').length,
        totalContractors: data.contractors.length,
        totalCostItems: data.costItems.length
      },
      projects: data.projects,
      recentReports: data.weeklyReports.slice(-5),
      pendingSituations: data.situations.filter(s => s.status !== 'paid')
    };
    
    return NextResponse.json(summary);
  } catch (error) {
    console.error('Error loading construction data:', error);
    return NextResponse.json({ ok: false, error: 'Failed to load data' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, type, item } = body;
    
    const data = await loadData();
    
    if (action === 'add' && type && item) {
      if (!(type in data)) {
        return NextResponse.json({ ok: false, error: 'Invalid type' }, { status: 400 });
      }
      
      // Generate ID if not provided
      if (!item.id) {
        item.id = `${type.slice(0, 3)}_${Date.now()}`;
      }
      item.createdAt = new Date().toISOString();
      item.updatedAt = new Date().toISOString();
      
      (data as any)[type].push(item);
      await saveData(data);
      
      return NextResponse.json({ ok: true, item });
    }
    
    if (action === 'update' && type && item && item.id) {
      if (!(type in data)) {
        return NextResponse.json({ ok: false, error: 'Invalid type' }, { status: 400 });
      }
      
      const arr = (data as any)[type];
      const idx = arr.findIndex((i: any) => i.id === item.id);
      
      if (idx === -1) {
        return NextResponse.json({ ok: false, error: 'Item not found' }, { status: 404 });
      }
      
      item.updatedAt = new Date().toISOString();
      arr[idx] = { ...arr[idx], ...item };
      await saveData(data);
      
      return NextResponse.json({ ok: true, item: arr[idx] });
    }
    
    if (action === 'delete' && type && body.id) {
      if (!(type in data)) {
        return NextResponse.json({ ok: false, error: 'Invalid type' }, { status: 400 });
      }
      
      const arr = (data as any)[type];
      const idx = arr.findIndex((i: any) => i.id === body.id);
      
      if (idx === -1) {
        return NextResponse.json({ ok: false, error: 'Item not found' }, { status: 404 });
      }
      
      arr.splice(idx, 1);
      await saveData(data);
      
      return NextResponse.json({ ok: true });
    }
    
    return NextResponse.json({ ok: false, error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Error processing construction request:', error);
    return NextResponse.json({ ok: false, error: 'Failed to process request' }, { status: 500 });
  }
}
