'use client';

import { useEffect, useState } from 'react';
import { Plus, Play, CheckCircle, Clock, AlertCircle, Trash2, RefreshCw } from 'lucide-react';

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

const statusConfig = {
  'pending': { label: 'Pending', color: '#6e7681', icon: Clock },
  'generating-refs': { label: 'Generating Refs', color: '#d29922', icon: RefreshCw },
  'awaiting-selection': { label: 'Awaiting Selection', color: '#58a6ff', icon: AlertCircle },
  'processing': { label: 'Processing', color: '#d29922', icon: RefreshCw },
  'done': { label: 'Done', color: '#3fb950', icon: CheckCircle },
  'failed': { label: 'Failed', color: '#f85149', icon: AlertCircle },
};

export default function VideoPipelinePage() {
  const [jobs, setJobs] = useState<VideoJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [newJobName, setNewJobName] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const fetchJobs = async () => {
    try {
      const res = await fetch('/api/video-jobs');
      const data = await res.json();
      setJobs(data);
    } catch (err) {
      console.error('Failed to fetch jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const addJob = async () => {
    if (!newJobName.trim()) return;
    
    try {
      const res = await fetch('/api/video-jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newJobName }),
      });
      const newJob = await res.json();
      setJobs([...jobs, newJob]);
      setNewJobName('');
      setShowAddForm(false);
    } catch (err) {
      console.error('Failed to add job:', err);
    }
  };

  const updateJobStatus = async (jobId: string, status: VideoJob['status']) => {
    try {
      const res = await fetch('/api/video-jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: jobId, status }),
      });
      const updated = await res.json();
      setJobs(jobs.map(j => j.id === jobId ? updated : j));
    } catch (err) {
      console.error('Failed to update job:', err);
    }
  };

  const deleteJob = async (jobId: string) => {
    if (!confirm('Delete this job?')) return;
    
    try {
      await fetch(`/api/video-jobs?id=${jobId}`, { method: 'DELETE' });
      setJobs(jobs.filter(j => j.id !== jobId));
    } catch (err) {
      console.error('Failed to delete job:', err);
    }
  };

  const pendingJobs = jobs.filter(j => j.status === 'pending');
  const inProgressJobs = jobs.filter(j => ['generating-refs', 'awaiting-selection', 'processing'].includes(j.status));
  const doneJobs = jobs.filter(j => j.status === 'done');
  const failedJobs = jobs.filter(j => j.status === 'failed');

  return (
    <main className="min-h-[calc(100vh-48px)] bg-[#0d1117] p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[#e6edf3]">Video Pipeline</h1>
            <p className="text-sm text-[#8b949e] mt-1">
              {jobs.length} jobs · {doneJobs.length} done · {inProgressJobs.length} in progress
            </p>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-[#238636] text-white rounded-md hover:bg-[#2ea043] transition-colors"
          >
            <Plus size={16} />
            New Job
          </button>
        </div>

        {/* Add Job Form */}
        {showAddForm && (
          <div className="mb-6 p-4 bg-[#161b22] border border-[#30363d] rounded-lg">
            <div className="flex gap-3">
              <input
                type="text"
                value={newJobName}
                onChange={(e) => setNewJobName(e.target.value)}
                placeholder="Job name (e.g., Gym Hook - Morning Routine)"
                className="flex-1 px-3 py-2 bg-[#0d1117] border border-[#30363d] rounded-md text-[#e6edf3] placeholder-[#6e7681] focus:border-[#58a6ff] outline-none"
                onKeyDown={(e) => e.key === 'Enter' && addJob()}
              />
              <button
                onClick={addJob}
                className="px-4 py-2 bg-[#238636] text-white rounded-md hover:bg-[#2ea043]"
              >
                Add
              </button>
              <button
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 bg-[#21262d] text-[#8b949e] rounded-md hover:bg-[#30363d]"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Pipeline Columns */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Pending */}
          <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-4">
            <h2 className="text-sm font-semibold text-[#8b949e] mb-3 flex items-center gap-2">
              <Clock size={14} />
              Pending ({pendingJobs.length})
            </h2>
            <div className="space-y-2">
              {pendingJobs.map(job => (
                <JobCard key={job.id} job={job} onStatusChange={updateJobStatus} onDelete={deleteJob} />
              ))}
              {pendingJobs.length === 0 && (
                <p className="text-xs text-[#6e7681] py-4 text-center">No pending jobs</p>
              )}
            </div>
          </div>

          {/* In Progress */}
          <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-4">
            <h2 className="text-sm font-semibold text-[#d29922] mb-3 flex items-center gap-2">
              <RefreshCw size={14} />
              In Progress ({inProgressJobs.length})
            </h2>
            <div className="space-y-2">
              {inProgressJobs.map(job => (
                <JobCard key={job.id} job={job} onStatusChange={updateJobStatus} onDelete={deleteJob} />
              ))}
              {inProgressJobs.length === 0 && (
                <p className="text-xs text-[#6e7681] py-4 text-center">Nothing in progress</p>
              )}
            </div>
          </div>

          {/* Done */}
          <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-4">
            <h2 className="text-sm font-semibold text-[#3fb950] mb-3 flex items-center gap-2">
              <CheckCircle size={14} />
              Done ({doneJobs.length})
            </h2>
            <div className="space-y-2">
              {doneJobs.map(job => (
                <JobCard key={job.id} job={job} onStatusChange={updateJobStatus} onDelete={deleteJob} />
              ))}
              {doneJobs.length === 0 && (
                <p className="text-xs text-[#6e7681] py-4 text-center">No completed jobs</p>
              )}
            </div>
          </div>

          {/* Failed */}
          <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-4">
            <h2 className="text-sm font-semibold text-[#f85149] mb-3 flex items-center gap-2">
              <AlertCircle size={14} />
              Failed ({failedJobs.length})
            </h2>
            <div className="space-y-2">
              {failedJobs.map(job => (
                <JobCard key={job.id} job={job} onStatusChange={updateJobStatus} onDelete={deleteJob} />
              ))}
              {failedJobs.length === 0 && (
                <p className="text-xs text-[#6e7681] py-4 text-center">No failures</p>
              )}
            </div>
          </div>
        </div>

        {/* Workflow Guide */}
        <div className="mt-8 p-4 bg-[#161b22] border border-[#30363d] rounded-lg">
          <h3 className="text-sm font-semibold text-[#e6edf3] mb-3">Workflow Steps</h3>
          <div className="grid grid-cols-1 md:grid-cols-6 gap-2 text-xs text-[#8b949e]">
            <div className="p-2 bg-[#21262d] rounded">1. Add source video</div>
            <div className="p-2 bg-[#21262d] rounded">2. Extract frames</div>
            <div className="p-2 bg-[#21262d] rounded">3. Generate refs (Nano Banana)</div>
            <div className="p-2 bg-[#21262d] rounded">4. Select best ref</div>
            <div className="p-2 bg-[#21262d] rounded">5. Kling Motion Control</div>
            <div className="p-2 bg-[#21262d] rounded">6. Sanitize & distribute</div>
          </div>
        </div>

        {/* Quick Commands */}
        <div className="mt-4 p-4 bg-[#161b22] border border-[#30363d] rounded-lg">
          <h3 className="text-sm font-semibold text-[#e6edf3] mb-3">Quick Commands</h3>
          <div className="font-mono text-xs text-[#8b949e] space-y-1">
            <p><span className="text-[#7ee787]">$</span> ./scripts/batch-extract.sh <span className="text-[#6e7681]"># Extract frames from all source videos</span></p>
            <p><span className="text-[#7ee787]">$</span> ./scripts/batch-sanitize.sh 50 <span className="text-[#6e7681]"># Create 50 variations per video</span></p>
            <p><span className="text-[#7ee787]">$</span> ./scripts/workflow-status.sh <span className="text-[#6e7681]"># Check pipeline status</span></p>
          </div>
        </div>
      </div>
    </main>
  );
}

function JobCard({ 
  job, 
  onStatusChange, 
  onDelete 
}: { 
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
    <div className="p-3 bg-[#0d1117] border border-[#30363d] rounded-md">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-[#e6edf3] truncate">{job.name}</p>
          <p className="text-xs text-[#6e7681] mt-1 flex items-center gap-1">
            <StatusIcon size={12} style={{ color: config.color }} />
            {config.label}
          </p>
        </div>
        <div className="flex items-center gap-1">
          {nextStatus[job.status] && (
            <button
              onClick={() => onStatusChange(job.id, nextStatus[job.status])}
              className="p-1 text-[#8b949e] hover:text-[#3fb950] transition-colors"
              title="Advance to next stage"
            >
              <Play size={14} />
            </button>
          )}
          <button
            onClick={() => onDelete(job.id)}
            className="p-1 text-[#8b949e] hover:text-[#f85149] transition-colors"
            title="Delete job"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
      {job.sourceVideoName && (
        <p className="text-xs text-[#6e7681] mt-2 truncate">📁 {job.sourceVideoName}</p>
      )}
    </div>
  );
}
