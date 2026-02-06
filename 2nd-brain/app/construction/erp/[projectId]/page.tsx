'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Plus, Edit, Trash2, FileSpreadsheet, Clock, Users, AlertCircle } from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

type Project = {
  id: string;
  name: string;
  shortCode: string;
  client?: string;
  location?: string;
  type: string;
  status: string;
  budget?: number;
  spent?: number;
  notes?: string;
};

type CostCategory = {
  id: string;
  projectId: string;
  code: string;
  name: string;
  plannedTotal?: number;
  actualTotal?: number;
};

type CostItem = {
  id: string;
  projectId: string;
  categoryId?: string;
  code: string;
  description: string;
  unit: string;
  quantityPlanned: number;
  quantityCompleted: number;
  unitPricePlanned: number;
  unitPriceActual?: number;
  status: string;
};

function money(n?: number) {
  if (!n && n !== 0) return '—';
  return new Intl.NumberFormat('hr-HR', { style: 'currency', currency: 'EUR' }).format(n);
}

function statusBadge(status: string) {
  const colors: Record<string, string> = {
    not_started: 'bg-gray-500/20 text-gray-400',
    in_progress: 'bg-blue-500/20 text-blue-400',
    completed: 'bg-green-500/20 text-green-400',
    on_hold: 'bg-yellow-500/20 text-yellow-400'
  };
  return colors[status] || colors.not_started;
}

export default function ProjectDetailPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  
  const [project, setProject] = useState<Project | null>(null);
  const [categories, setCategories] = useState<CostCategory[]>([]);
  const [items, setItems] = useState<CostItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/construction').then(r => r.json()),
      fetch(`/api/construction?type=costCategories&projectId=${projectId}`).then(r => r.json()),
      fetch(`/api/construction?type=costItems&projectId=${projectId}`).then(r => r.json())
    ]).then(([mainData, catData, itemData]) => {
      const proj = mainData.projects?.find((p: Project) => p.id === projectId);
      setProject(proj || null);
      setCategories(catData.costCategories || []);
      setItems(itemData.costItems || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [projectId]);

  if (loading) {
    return (
      <DashboardLayout title="Construction" subtitle="{project.location}">
        <div className="text-[var(--text-secondary)]">Loading...</div>
      </DashboardLayout>
    );
  }

  if (!project) {
    return (
      <DashboardLayout title="Construction" subtitle="{project.location}">
        <div className="text-[var(--text-secondary)]">Project not found</div>
      </DashboardLayout>
    );
  }

  // Group items by category
  const itemsByCategory = items.reduce((acc, item) => {
    const catId = item.categoryId || 'uncategorized';
    if (!acc[catId]) acc[catId] = [];
    acc[catId].push(item);
    return acc;
  }, {} as Record<string, CostItem[]>);

  // Calculate totals
  const totalPlanned = items.reduce((sum, i) => sum + (i.quantityPlanned * i.unitPricePlanned), 0);
  const totalActual = items.reduce((sum, i) => sum + (i.quantityCompleted * (i.unitPriceActual || i.unitPricePlanned)), 0);

  return (
    <DashboardLayout title="Construction" subtitle="{project.location}">
        {/* Header */}
        <div className="mb-6">
          <Link href="/construction/erp" className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-white text-sm mb-4">
            <ArrowLeft size={16} />
            Back to Projects
          </Link>
          
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-mono bg-white/[0.05] px-2 py-1 rounded text-[var(--text-secondary)]">
                  {project.shortCode}
                </span>
                <span className={`text-xs px-2 py-1 rounded ${project.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`}>
                  {project.status}
                </span>
              </div>
              <h1 className="text-xl font-semibold text-white">{project.name}</h1>
              {project.location && <p className="text-sm text-[var(--text-secondary)] mt-1">{project.location}</p>}
            </div>
            
            <div className="flex gap-2">
              <button className="flex items-center gap-2 px-3 py-2 bg-white/[0.05] hover:bg-white/[0.06] text-white rounded-lg text-sm">
                <FileSpreadsheet size={16} />
                Import
              </button>
              <button className="flex items-center gap-2 px-3 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-lg text-sm">
                <Plus size={16} />
                Add Item
              </button>
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="p-4 rounded-lg bg-white/[0.03] border border-[#2a2a4e]/45">
            <div className="text-xs text-[var(--text-secondary)] uppercase tracking-wider mb-1">Planned</div>
            <div className="text-lg font-semibold text-white">{money(totalPlanned)}</div>
          </div>
          <div className="p-4 rounded-lg bg-white/[0.03] border border-[#2a2a4e]/45">
            <div className="text-xs text-[var(--text-secondary)] uppercase tracking-wider mb-1">Actual</div>
            <div className="text-lg font-semibold text-white">{money(totalActual)}</div>
          </div>
          <div className="p-4 rounded-lg bg-white/[0.03] border border-[#2a2a4e]/45">
            <div className="text-xs text-[var(--text-secondary)] uppercase tracking-wider mb-1">Variance</div>
            <div className={`text-lg font-semibold ${totalActual > totalPlanned ? 'text-red-400' : 'text-green-400'}`}>
              {money(totalActual - totalPlanned)}
            </div>
          </div>
          <div className="p-4 rounded-lg bg-white/[0.03] border border-[#2a2a4e]/45">
            <div className="text-xs text-[var(--text-secondary)] uppercase tracking-wider mb-1">Items</div>
            <div className="text-lg font-semibold text-white">{items.length}</div>
          </div>
        </div>

        {/* Notes if any */}
        {project.notes && (
          <div className="mb-6 p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20 flex items-start gap-3">
            <AlertCircle size={18} className="text-yellow-500 mt-0.5" />
            <div>
              <div className="text-sm font-medium text-yellow-400">Note</div>
              <div className="text-sm text-[var(--text-secondary)] mt-1">{project.notes}</div>
            </div>
          </div>
        )}

        {/* Cost Items */}
        {items.length === 0 ? (
          <div className="text-center py-12 rounded-lg bg-white/[0.03] border border-[#2a2a4e]/45">
            <FileSpreadsheet size={48} className="mx-auto mb-4 text-[var(--text-muted)]" />
            <p className="text-[var(--text-secondary)]">No cost items yet</p>
            <p className="text-sm text-[var(--text-muted)] mt-1">Import a troškovnik or add items manually</p>
            <button className="mt-4 px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-lg text-sm">
              Import Troškovnik
            </button>
          </div>
        ) : (
          <div className="rounded-lg bg-white/[0.03] border border-[#2a2a4e]/45 overflow-hidden">
            <table className="w-full">
              <thead className="bg-white/[0.05]">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">Code</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">Description</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">Qty</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">Done</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">Unit Price</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">Total</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#21262d]">
                {items.map(item => (
                  <tr key={item.id} className="hover:bg-white/[0.05]/50">
                    <td className="px-4 py-3 text-sm font-mono text-[var(--text-secondary)]">{item.code}</td>
                    <td className="px-4 py-3 text-sm text-white max-w-md truncate">{item.description}</td>
                    <td className="px-4 py-3 text-sm text-right text-[var(--text-secondary)]">
                      {item.quantityPlanned} {item.unit}
                    </td>
                    <td className="px-4 py-3 text-sm text-right text-white">
                      {item.quantityCompleted} {item.unit}
                    </td>
                    <td className="px-4 py-3 text-sm text-right text-[var(--text-secondary)]">
                      {money(item.unitPricePlanned)}
                    </td>
                    <td className="px-4 py-3 text-sm text-right text-white font-medium">
                      {money(item.quantityPlanned * item.unitPricePlanned)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs px-2 py-1 rounded ${statusBadge(item.status)}`}>
                        {item.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
    </DashboardLayout>
  );
}
