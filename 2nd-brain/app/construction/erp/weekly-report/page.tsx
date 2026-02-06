'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Save, Calendar, Cloud, Users, Camera, AlertCircle } from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

type Project = {
  id: string;
  name: string;
  shortCode: string;
};

export default function WeeklyReportPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    projectId: '',
    weekNumber: getWeekNumber(new Date()),
    year: new Date().getFullYear(),
    workCompleted: '',
    issues: '',
    nextWeekPlan: '',
    weather: '',
    workersOnSite: '',
  });

  useEffect(() => {
    fetch('/api/construction')
      .then(r => r.json())
      .then(data => {
        setProjects(data.projects || []);
        if (data.projects?.length > 0) {
          setFormData(f => ({ ...f, projectId: data.projects[0].id }));
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const res = await fetch('/api/construction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add',
          type: 'weeklyReports',
          item: {
            ...formData,
            workersOnSite: parseInt(formData.workersOnSite) || 0,
            startDate: getWeekStart(formData.year, formData.weekNumber),
            endDate: getWeekEnd(formData.year, formData.weekNumber),
          }
        })
      });
      
      if (res.ok) {
        alert('Report saved!');
        // Reset form
        setFormData(f => ({
          ...f,
          workCompleted: '',
          issues: '',
          nextWeekPlan: '',
          weather: '',
          workersOnSite: '',
        }));
      } else {
        alert('Failed to save report');
      }
    } catch (err) {
      alert('Error saving report');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Weekly Progress Report" subtitle="Document this week's progress">
        <div className="text-[var(--text-secondary)]">Loading...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Weekly Progress Report" subtitle="Document this week's progress">
        {/* Header */}
        <div className="mb-6">
          <Link href="/construction/erp" className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-white text-sm mb-4">
            <ArrowLeft size={16} />
            Back to ERP
          </Link>
          <h1 className="text-xl font-semibold text-white">Weekly Progress Report</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">Document this week's progress</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Project & Week */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Project</label>
              <select
                value={formData.projectId}
                onChange={e => setFormData(f => ({ ...f, projectId: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-white/[0.03] border border-[#2a2a4e]/60 text-white focus:border-[var(--accent)]/50 focus:outline-none"
                required
              >
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.shortCode} - {p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Week</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={formData.weekNumber}
                  onChange={e => setFormData(f => ({ ...f, weekNumber: parseInt(e.target.value) }))}
                  className="flex-1 px-3 py-2 rounded-lg bg-white/[0.03] border border-[#2a2a4e]/60 text-white focus:border-[var(--accent)]/50 focus:outline-none"
                  min={1}
                  max={53}
                  required
                />
                <input
                  type="number"
                  value={formData.year}
                  onChange={e => setFormData(f => ({ ...f, year: parseInt(e.target.value) }))}
                  className="w-24 px-3 py-2 rounded-lg bg-white/[0.03] border border-[#2a2a4e]/60 text-white focus:border-[var(--accent)]/50 focus:outline-none"
                  required
                />
              </div>
            </div>
          </div>

          {/* Work Completed */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
              Work Completed This Week
            </label>
            <textarea
              value={formData.workCompleted}
              onChange={e => setFormData(f => ({ ...f, workCompleted: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-white/[0.03] border border-[#2a2a4e]/60 text-white focus:border-[var(--accent)]/50 focus:outline-none resize-none"
              rows={4}
              placeholder="Describe work completed..."
              required
            />
          </div>

          {/* Issues */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] mb-2">
              <AlertCircle size={14} className="text-yellow-500" />
              Issues / Blockers
            </label>
            <textarea
              value={formData.issues}
              onChange={e => setFormData(f => ({ ...f, issues: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-white/[0.03] border border-[#2a2a4e]/60 text-white focus:border-[var(--accent)]/50 focus:outline-none resize-none"
              rows={3}
              placeholder="Any problems or delays..."
            />
          </div>

          {/* Next Week Plan */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
              Next Week Plan
            </label>
            <textarea
              value={formData.nextWeekPlan}
              onChange={e => setFormData(f => ({ ...f, nextWeekPlan: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-white/[0.03] border border-[#2a2a4e]/60 text-white focus:border-[var(--accent)]/50 focus:outline-none resize-none"
              rows={3}
              placeholder="Planned work for next week..."
            />
          </div>

          {/* Weather & Workers */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] mb-2">
                <Cloud size={14} />
                Weather Conditions
              </label>
              <input
                type="text"
                value={formData.weather}
                onChange={e => setFormData(f => ({ ...f, weather: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-white/[0.03] border border-[#2a2a4e]/60 text-white focus:border-[var(--accent)]/50 focus:outline-none"
                placeholder="e.g., Sunny, Rain 2 days"
              />
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] mb-2">
                <Users size={14} />
                Workers on Site
              </label>
              <input
                type="number"
                value={formData.workersOnSite}
                onChange={e => setFormData(f => ({ ...f, workersOnSite: e.target.value }))}
                className="w-full px-3 py-2 rounded-lg bg-white/[0.03] border border-[#2a2a4e]/60 text-white focus:border-[var(--accent)]/50 focus:outline-none"
                placeholder="Average daily"
                min={0}
              />
            </div>
          </div>

          {/* Submit */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 disabled:bg-green-600/20 border border-green-500/30/50 text-white rounded-lg font-medium"
            >
              <Save size={18} />
              {saving ? 'Saving...' : 'Save Report'}
            </button>
          </div>
        </form>
    </DashboardLayout>
  );
}

// Helper functions
function getWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
}

function getWeekStart(year: number, week: number): string {
  const simple = new Date(year, 0, 1 + (week - 1) * 7);
  const dow = simple.getDay();
  const start = simple;
  if (dow <= 4) start.setDate(simple.getDate() - simple.getDay() + 1);
  else start.setDate(simple.getDate() + 8 - simple.getDay());
  return start.toISOString().split('T')[0];
}

function getWeekEnd(year: number, week: number): string {
  const start = new Date(getWeekStart(year, week));
  start.setDate(start.getDate() + 6);
  return start.toISOString().split('T')[0];
}
