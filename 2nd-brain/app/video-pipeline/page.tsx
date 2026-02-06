'use client';

import { useEffect, useState } from 'react';
import { Plus, Play, CheckCircle, Clock, AlertCircle, Trash2, RefreshCw } from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

interface VideoJob {
  id: string;
  name: string;
  status: 'pending' | 'generating-refs' | 'awaiting-selection' | 'processing' | 'done' | 'failed';
  sourceVideoName?: string;
  screenshots: string[];
  referenceOptions: { id: string; imageUrl: string; selected: boolean }[];
  selectedReference?: string;
  outputVideoUrl?: string;
  createdAt: string;
  updatedAt?: string;
}

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
  'pending': { label: 'Pending', color: '#6e7681', icon: Clock },
  'generating-refs': { label: 'Generating Refs', color: '#f59e0b', icon: RefreshCw },
  'awaiting-selection': { label: 'Awaiting Selection', color: '#3b82f6', icon: AlertCircle },
  'processing': { label: 'Processing', color: '#f59e0b', icon: RefreshCw },
  'done': { label: 'Done', color: '#22c55e', icon: CheckCircle },
  'failed': { label: 'Failed', color: '#ef4444', icon: AlertCircle },
};

export default function VideoPipelinePage() {
  const [jobs, setJobs] = useState<VideoJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [newJobName, setNewJobName] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const fetchJobs = async () => {
    try { const res = await fetch('/api/video-jobs'); setJobs(await res.json()); }
    catch (err) { console.error('Failed to fetch jobs:', err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchJobs(); }, []);

  const addJob = async () => {
    if (!newJobName.trim()) return;
    try {
      const res = await fetch('/api/video-jobs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: newJobName }) });
      const newJob = await res.json();
      setJobs([...jobs, newJob]); setNewJobName(''); setShowAddForm(false);
    } catch (err) { console.error('Failed to add job:', err); }
  };

  const updateJobStatus = async (jobId: string, status: VideoJob['status']) => {
    try {
      const res = await fetch('/api/video-jobs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: jobId, status }) });
      const updated = await res.json();
      setJobs(jobs.map(j => j.id === jobId ? updated : j));
    } catch (err) { console.error('Failed to update job:', err); }
  };

  const deleteJob = async (jobId: string) => {
    if (!confirm('Delete this job?')) return;
    try { await fetch(`/api/video-jobs?id=${jobId}`, { method: 'DELETE' }); setJobs(jobs.filter(j => j.id !== jobId)); }
    catch (err) { console.error('Failed to delete job:', err); }
  };

  const pendingJobs = jobs.filter(j => j.status === 'pending');
  const inProgressJobs = jobs.filter(j => ['generating-refs', 'awaiting-selection', 'processing'].includes(j.status));
  const doneJobs = jobs.filter(j => j.status === 'done');
  const failedJobs = jobs.filter(j => j.status === 'failed');

  return (
    <DashboardLayout title="Video Pipeline" subtitle={`${jobs.length} jobs · ${doneJobs.length} done · ${inProgressJobs.length} in progress`}>
      {/* Header Actions */}
      <div className="flex justify-end mb-5">
        <button onClick={() => setShowAddForm(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-500 hover:to-emerald-500 transition-all shadow-lg shadow-green-500/20">
          <Plus size={16} /> New Job
        </button>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <div className="glass-static p-4 mb-5 animate-fade-in-up">
          <div className="flex gap-3">
            <input type="text" value={newJobName} onChange={(e) => setNewJobName(e.target.value)}
              placeholder="Job name (e.g., Gym Hook - Morning Routine)"
              className="flex-1 px-4 py-2.5 bg-[var(--bg-base)] border border-[var(--border)] rounded-xl text-sm text-white placeholder-gray-600 focus:border-purple-500/50 outline-none transition-colors"
              onKeyDown={(e) => e.key === 'Enter' && addJob()} />
            <button onClick={addJob}
              className="px-5 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl text-sm font-medium hover:from-green-500 hover:to-emerald-500 transition-all">Add</button>
            <button onClick={() => setShowAddForm(false)}
              className="px-5 py-2.5 bg-white/[.04] border border-[var(--border-muted)] text-gray-400 rounded-xl text-sm hover:text-white transition-all">Cancel</button>
          </div>
        </div>
      )}

      {/* Pipeline Columns */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 stagger">
        {[
          { title: 'Pending', icon: Clock, color: '#6e7681', jobs: pendingJobs },
          { title: 'In Progress', icon: RefreshCw, color: '#f59e0b', jobs: inProgressJobs },
          { title: 'Done', icon: CheckCircle, color: '#22c55e', jobs: doneJobs },
          { title: 'Failed', icon: AlertCircle, color: '#ef4444', jobs: failedJobs },
        ].map((col) => {
          const Icon = col.icon;
          return (
            <div key={col.title} className="glass-static p-4 animate-fade-in-up">
              <h2 className="text-xs font-semibold mb-3 flex items-center gap-2" style={{ color: col.color }}>
                <Icon size={14} /> {col.title} ({col.jobs.length})
              </h2>
              <div className="space-y-2">
                {col.jobs.map(job => (
                  <JobCard key={job.id} job={job} onStatusChange={updateJobStatus} onDelete={deleteJob} />
                ))}
                {col.jobs.length === 0 && (
                  <p className="text-[10px] text-gray-600 py-4 text-center">Empty</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Workflow Guide */}
      <div className="glass-static p-5 mt-6 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
        <h3 className="text-sm font-semibold text-white mb-3">Workflow Steps</h3>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
          {['Add source video', 'Extract frames', 'Generate refs (Nano)', 'Select best ref', 'Kling Motion Control', 'Sanitize & distribute'].map((step, i) => (
            <div key={i} className="p-2.5 bg-[var(--bg-base)] border border-[var(--border-muted)] rounded-xl text-[10px] text-gray-400 text-center">
              <span className="text-purple-400 font-bold">{i + 1}.</span> {step}
            </div>
          ))}
        </div>
      </div>

      {/* Quick Commands */}
      <div className="glass-static p-5 mt-4 animate-fade-in-up" style={{ animationDelay: '260ms' }}>
        <h3 className="text-sm font-semibold text-white mb-3">Quick Commands</h3>
        <div className="font-mono text-[10px] text-gray-500 space-y-1.5">
          <p><span className="text-green-400">$</span> ./scripts/batch-extract.sh <span className="text-gray-700"># Extract frames from all source videos</span></p>
          <p><span className="text-green-400">$</span> ./scripts/batch-sanitize.sh 50 <span className="text-gray-700"># Create 50 variations per video</span></p>
          <p><span className="text-green-400">$</span> ./scripts/workflow-status.sh <span className="text-gray-700"># Check pipeline status</span></p>
        </div>
      </div>
    </DashboardLayout>
  );
}

function JobCard({ job, onStatusChange, onDelete }: {
  job: VideoJob;
  onStatusChange: (id: string, status: VideoJob['status']) => void;
  onDelete: (id: string) => void;
}) {
  const config = statusConfig[job.status];
  const StatusIcon = config.icon;

  const nextStatus: Record<string, VideoJob['status']> = {
    'pending': 'generating-refs',
    'generating-refs': 'awaiting-selection',
    'awaiting-selection': 'processing',
    'processing': 'done',
  };

  return (
    <div className="p-3 bg-[var(--bg-base)] border border-[var(--border-muted)] rounded-xl hover:border-[var(--border)] transition-all group">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-white truncate group-hover:text-purple-200 transition-colors">{job.name}</p>
          <p className="text-[10px] text-gray-600 mt-1 flex items-center gap-1">
            <StatusIcon size={10} style={{ color: config.color }} />
            <span style={{ color: config.color }}>{config.label}</span>
          </p>
        </div>
        <div className="flex items-center gap-1">
          {nextStatus[job.status] && (
            <button onClick={() => onStatusChange(job.id, nextStatus[job.status])}
              className="p-1 text-gray-600 hover:text-green-400 transition-colors" title="Advance">
              <Play size={12} />
            </button>
          )}
          <button onClick={() => onDelete(job.id)}
            className="p-1 text-gray-600 hover:text-red-400 transition-colors" title="Delete">
            <Trash2 size={12} />
          </button>
        </div>
      </div>
      {job.sourceVideoName && (
        <p className="text-[10px] text-gray-600 mt-2 truncate">📁 {job.sourceVideoName}</p>
      )}
    </div>
  );
}
