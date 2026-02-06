'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus, FileText, Clock, CheckCircle, AlertCircle, DollarSign } from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

type Project = {
  id: string;
  name: string;
  shortCode: string;
};

type Situation = {
  id: string;
  projectId: string;
  contractorId?: string;
  number: number;
  month: string;
  amount: number;
  status: 'draft' | 'submitted' | 'approved' | 'paid' | 'disputed';
  submittedDate?: string;
  approvedDate?: string;
  paidDate?: string;
};

function money(n?: number) {
  if (!n && n !== 0) return '—';
  return new Intl.NumberFormat('hr-HR', { style: 'currency', currency: 'EUR' }).format(n);
}

function statusBadge(status: string) {
  const config: Record<string, { bg: string; icon: any; label: string }> = {
    draft: { bg: 'bg-gray-500/20 text-gray-400', icon: FileText, label: 'Draft' },
    submitted: { bg: 'bg-blue-500/20 text-blue-400', icon: Clock, label: 'Submitted' },
    approved: { bg: 'bg-green-500/20 text-green-400', icon: CheckCircle, label: 'Approved' },
    paid: { bg: 'bg-emerald-500/20 text-emerald-400', icon: DollarSign, label: 'Paid' },
    disputed: { bg: 'bg-red-500/20 text-red-400', icon: AlertCircle, label: 'Disputed' },
  };
  const c = config[status] || config.draft;
  const Icon = c.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs ${c.bg}`}>
      <Icon size={12} />
      {c.label}
    </span>
  );
}

export default function SituationsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [situations, setSituations] = useState<Situation[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    Promise.all([
      fetch('/api/construction').then(r => r.json()),
      fetch('/api/construction?type=situations').then(r => r.json())
    ]).then(([mainData, sitData]) => {
      setProjects(mainData.projects || []);
      setSituations(sitData.situations || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const getProjectName = (id: string) => projects.find(p => p.id === id)?.shortCode || id;

  const filtered = filter === 'all' 
    ? situations 
    : situations.filter(s => s.status === filter);

  // Calculate totals
  const totals = {
    all: situations.reduce((sum, s) => sum + s.amount, 0),
    pending: situations.filter(s => ['draft', 'submitted'].includes(s.status)).reduce((sum, s) => sum + s.amount, 0),
    approved: situations.filter(s => s.status === 'approved').reduce((sum, s) => sum + s.amount, 0),
    paid: situations.filter(s => s.status === 'paid').reduce((sum, s) => sum + s.amount, 0),
  };

  if (loading) {
    return (
      <DashboardLayout title="Situations (Invoices)" subtitle="Track monthly progress billing">
        <div className="text-[var(--text-secondary)]">Loading...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Situations (Invoices)" subtitle="Track monthly progress billing">
        {/* Header */}
        <div className="mb-6">
          <Link href="/construction/erp" className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-white text-sm mb-4">
            <ArrowLeft size={16} />
            Back to ERP
          </Link>
          
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-xl font-semibold text-white">Situations (Invoices)</h1>
              <p className="text-sm text-[var(--text-secondary)] mt-1">Track monthly progress billing</p>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-lg text-sm font-medium">
              <Plus size={16} />
              New Situation
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <SummaryCard label="Total" value={totals.all} />
          <SummaryCard label="Pending" value={totals.pending} highlight="yellow" />
          <SummaryCard label="Approved" value={totals.approved} highlight="green" />
          <SummaryCard label="Paid" value={totals.paid} highlight="emerald" />
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
          {['all', 'draft', 'submitted', 'approved', 'paid', 'disputed'].map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-sm whitespace-nowrap ${
                filter === status
                  ? 'bg-white/[0.05] text-white'
                  : 'text-[var(--text-secondary)] hover:text-white'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
              {status !== 'all' && (
                <span className="ml-1 text-xs text-[var(--text-muted)]">
                  ({situations.filter(s => s.status === status).length})
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Situations List */}
        {filtered.length === 0 ? (
          <div className="text-center py-12 rounded-lg bg-white/[0.03] border border-[#2a2a4e]/45">
            <FileText size={48} className="mx-auto mb-4 text-[var(--text-muted)]" />
            <p className="text-[var(--text-secondary)]">No situations found</p>
            <p className="text-sm text-[var(--text-muted)] mt-1">Create a new situation to track invoices</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(sit => (
              <div key={sit.id} className="p-4 rounded-lg bg-white/[0.03] border border-[#2a2a4e]/45 hover:border-[#2a2a4e]/60 transition">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div>
                      <span className="text-xs font-mono bg-white/[0.05] px-2 py-0.5 rounded text-[var(--text-secondary)]">
                        {getProjectName(sit.projectId)}
                      </span>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-white">
                        Situation #{sit.number}
                      </div>
                      <div className="text-xs text-[var(--text-muted)] mt-0.5">
                        {sit.month}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-sm font-semibold text-white">{money(sit.amount)}</div>
                      {sit.paidDate && (
                        <div className="text-xs text-[var(--text-muted)]">Paid {sit.paidDate}</div>
                      )}
                    </div>
                    {statusBadge(sit.status)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
    </DashboardLayout>
  );
}

function SummaryCard({ label, value, highlight }: { label: string; value: number; highlight?: string }) {
  const colors: Record<string, string> = {
    yellow: 'text-yellow-400',
    green: 'text-green-400',
    emerald: 'text-emerald-400',
  };
  const textColor = highlight ? colors[highlight] : 'text-white';
  
  return (
    <div className="p-4 rounded-lg bg-white/[0.03] border border-[#2a2a4e]/45">
      <div className="text-xs text-[var(--text-secondary)] uppercase tracking-wider mb-1">{label}</div>
      <div className={`text-lg font-semibold ${textColor}`}>{money(value)}</div>
    </div>
  );
}
