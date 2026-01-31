'use client';

import { useState } from 'react';

interface ReferenceOption {
  id: string;
  imageUrl: string;
  selected: boolean;
}

interface VideoJob {
  id: string;
  name: string;
  status: 'pending' | 'generating-refs' | 'awaiting-selection' | 'processing' | 'done' | 'failed';
  sourceVideoUrl?: string;
  sourceVideoName?: string;
  screenshots: string[];
  referenceOptions: ReferenceOption[];
  selectedReference?: string;
  outputVideoUrl?: string;
  createdAt: string;
  updatedAt?: string;
}

// Mock data showing the workflow
const mockJobs: VideoJob[] = [
  {
    id: '1',
    name: 'Fitness Hook - Gym Pose',
    status: 'awaiting-selection',
    sourceVideoName: 'viral_fitness_01.mp4',
    screenshots: [],
    referenceOptions: [
      { id: 'r1', imageUrl: '/placeholder-1.jpg', selected: false },
      { id: 'r2', imageUrl: '/placeholder-2.jpg', selected: false },
      { id: 'r3', imageUrl: '/placeholder-3.jpg', selected: false },
      { id: 'r4', imageUrl: '/placeholder-4.jpg', selected: false },
      { id: 'r5', imageUrl: '/placeholder-5.jpg', selected: false },
      { id: 'r6', imageUrl: '/placeholder-6.jpg', selected: false },
      { id: 'r7', imageUrl: '/placeholder-7.jpg', selected: false },
      { id: 'r8', imageUrl: '/placeholder-8.jpg', selected: false },
    ],
    createdAt: '2026-01-31T10:00:00Z'
  },
  {
    id: '2',
    name: 'Dance Trend - Mirror Shot',
    status: 'generating-refs',
    sourceVideoName: 'tiktok_dance_02.mp4',
    screenshots: [],
    referenceOptions: [],
    createdAt: '2026-01-31T10:30:00Z'
  },
  {
    id: '3',
    name: 'Product Review - Kitchen',
    status: 'processing',
    sourceVideoName: 'product_review_03.mp4',
    screenshots: [],
    referenceOptions: [
      { id: 'r1', imageUrl: '/placeholder-1.jpg', selected: true },
    ],
    selectedReference: 'r1',
    createdAt: '2026-01-31T09:00:00Z'
  },
  {
    id: '4',
    name: 'Lifestyle Vlog - Beach',
    status: 'done',
    sourceVideoName: 'lifestyle_04.mp4',
    screenshots: [],
    referenceOptions: [],
    selectedReference: 'r3',
    outputVideoUrl: '/outputs/lifestyle_04_final.mp4',
    createdAt: '2026-01-31T08:00:00Z'
  }
];

const statusConfig = {
  'pending': { color: 'bg-gray-500/20 text-gray-400', label: 'Pending', icon: '⏳' },
  'generating-refs': { color: 'bg-purple-500/20 text-purple-400', label: 'Generating Refs', icon: '🎨' },
  'awaiting-selection': { color: 'bg-yellow-500/20 text-yellow-400', label: 'Awaiting Selection', icon: '👆' },
  'processing': { color: 'bg-blue-500/20 text-blue-400', label: 'Processing Kling', icon: '🎬' },
  'done': { color: 'bg-green-500/20 text-green-400', label: 'Done', icon: '✅' },
  'failed': { color: 'bg-red-500/20 text-red-400', label: 'Failed', icon: '❌' }
};

export default function VideoPipelinePage() {
  const [jobs, setJobs] = useState<VideoJob[]>(mockJobs);
  const [filter, setFilter] = useState<string>('all');
  const [selectedJob, setSelectedJob] = useState<VideoJob | null>(null);

  const filteredJobs = filter === 'all' 
    ? jobs 
    : jobs.filter(j => j.status === filter);

  const stats = {
    total: jobs.length,
    awaitingSelection: jobs.filter(j => j.status === 'awaiting-selection').length,
    processing: jobs.filter(j => j.status === 'generating-refs' || j.status === 'processing').length,
    done: jobs.filter(j => j.status === 'done').length
  };

  const handleSelectReference = (jobId: string, refId: string) => {
    setJobs(prev => prev.map(job => {
      if (job.id === jobId) {
        return {
          ...job,
          referenceOptions: job.referenceOptions.map(r => ({
            ...r,
            selected: r.id === refId
          })),
          selectedReference: refId
        };
      }
      return job;
    }));
  };

  const handleConfirmSelection = (jobId: string) => {
    setJobs(prev => prev.map(job => {
      if (job.id === jobId && job.selectedReference) {
        return { ...job, status: 'processing' as const };
      }
      return job;
    }));
    setSelectedJob(null);
  };

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Video Pipeline</h1>
          <p className="text-gray-400 text-sm">Higgsfield → Nano Banana Pro → Kling Motion Control</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg font-medium transition-colors text-sm">
            Import Videos
          </button>
          <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium transition-colors text-sm">
            + New Batch
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="bg-gray-800/50 rounded-lg p-4">
          <div className="text-2xl font-bold">{stats.total}</div>
          <div className="text-gray-400 text-sm">Total Jobs</div>
        </div>
        <div className="bg-yellow-500/10 rounded-lg p-4 cursor-pointer hover:bg-yellow-500/20 transition-colors" onClick={() => setFilter('awaiting-selection')}>
          <div className="text-2xl font-bold text-yellow-400">{stats.awaitingSelection}</div>
          <div className="text-gray-400 text-sm">Need Your Pick 👆</div>
        </div>
        <div className="bg-blue-500/10 rounded-lg p-4">
          <div className="text-2xl font-bold text-blue-400">{stats.processing}</div>
          <div className="text-gray-400 text-sm">Processing</div>
        </div>
        <div className="bg-green-500/10 rounded-lg p-4">
          <div className="text-2xl font-bold text-green-400">{stats.done}</div>
          <div className="text-gray-400 text-sm">Completed</div>
        </div>
      </div>

      {/* Workflow Explanation */}
      <div className="bg-gray-800/30 rounded-lg p-4 mb-6">
        <h3 className="font-medium mb-2 text-sm text-gray-300">Workflow</h3>
        <div className="flex flex-wrap items-center gap-2 text-xs text-gray-400">
          <span className="px-2 py-1 bg-gray-700 rounded">1. Upload Video</span>
          <span>→</span>
          <span className="px-2 py-1 bg-purple-900/50 rounded">2. Extract Screenshots</span>
          <span>→</span>
          <span className="px-2 py-1 bg-purple-900/50 rounded">3. Generate 8 Nano Banana Refs</span>
          <span>→</span>
          <span className="px-2 py-1 bg-yellow-900/50 rounded">4. You Pick Best</span>
          <span>→</span>
          <span className="px-2 py-1 bg-blue-900/50 rounded">5. Kling Motion Control</span>
          <span>→</span>
          <span className="px-2 py-1 bg-green-900/50 rounded">6. Done!</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
        {['all', 'awaiting-selection', 'generating-refs', 'processing', 'done'].map(status => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              filter === status 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            {status === 'all' ? 'All' : statusConfig[status as keyof typeof statusConfig]?.label || status}
          </button>
        ))}
      </div>

      {/* Jobs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredJobs.map(job => (
          <div 
            key={job.id} 
            className={`bg-gray-800/50 rounded-lg p-4 hover:bg-gray-800/70 transition-colors cursor-pointer ${
              job.status === 'awaiting-selection' ? 'ring-2 ring-yellow-500/50' : ''
            }`}
            onClick={() => job.status === 'awaiting-selection' && setSelectedJob(job)}
          >
            <div className="flex items-start justify-between gap-2 mb-3">
              <h3 className="font-medium text-sm truncate">{job.name}</h3>
              <span className={`px-2 py-0.5 rounded text-xs font-medium whitespace-nowrap ${statusConfig[job.status].color}`}>
                {statusConfig[job.status].icon} {statusConfig[job.status].label}
              </span>
            </div>
            
            <div className="text-gray-500 text-xs mb-3">
              {job.sourceVideoName}
            </div>

            {job.status === 'awaiting-selection' && (
              <div className="grid grid-cols-4 gap-1 mb-3">
                {job.referenceOptions.slice(0, 8).map((ref, i) => (
                  <div 
                    key={ref.id}
                    className={`aspect-square bg-gray-700 rounded text-xs flex items-center justify-center ${
                      ref.selected ? 'ring-2 ring-blue-500' : ''
                    }`}
                  >
                    {i + 1}
                  </div>
                ))}
              </div>
            )}

            {job.status === 'awaiting-selection' && (
              <button className="w-full py-2 bg-yellow-600 hover:bg-yellow-700 rounded text-sm font-medium transition-colors">
                Select Best Reference →
              </button>
            )}

            {job.status === 'done' && (
              <button className="w-full py-2 bg-green-600 hover:bg-green-700 rounded text-sm font-medium transition-colors">
                Download Output
              </button>
            )}

            <div className="text-gray-600 text-xs mt-2">
              {new Date(job.createdAt).toLocaleString()}
            </div>
          </div>
        ))}
      </div>

      {filteredJobs.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No jobs found
        </div>
      )}

      {/* Selection Modal */}
      {selectedJob && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50" onClick={() => setSelectedJob(null)}>
          <div className="bg-gray-900 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Select Best Reference</h2>
              <button onClick={() => setSelectedJob(null)} className="text-gray-400 hover:text-white text-2xl">&times;</button>
            </div>
            
            <p className="text-gray-400 mb-4">
              <strong>{selectedJob.name}</strong> — Pick the best Nano Banana Pro generation for Kling Motion Control
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
              {selectedJob.referenceOptions.map((ref, i) => (
                <div 
                  key={ref.id}
                  onClick={() => handleSelectReference(selectedJob.id, ref.id)}
                  className={`aspect-square bg-gray-800 rounded-lg flex items-center justify-center cursor-pointer transition-all ${
                    ref.selected 
                      ? 'ring-4 ring-blue-500 scale-105' 
                      : 'hover:ring-2 hover:ring-gray-600'
                  }`}
                >
                  <span className="text-4xl text-gray-600">{i + 1}</span>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setSelectedJob(null)}
                className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => handleConfirmSelection(selectedJob.id)}
                disabled={!selectedJob.selectedReference}
                className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
                  selectedJob.selectedReference 
                    ? 'bg-blue-600 hover:bg-blue-700' 
                    : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                }`}
              >
                Confirm & Start Kling →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Integration Status */}
      <div className="mt-8 bg-gray-800/30 rounded-lg p-4">
        <h3 className="font-medium mb-3">Integration Status</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
            <span className="text-gray-400">Higgsfield</span>
            <span className="text-yellow-400 text-xs">Browser Automation</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
            <span className="text-gray-400">Nano Banana Pro</span>
            <span className="text-yellow-400 text-xs">Via Higgsfield</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
            <span className="text-gray-400">Kling Motion</span>
            <span className="text-yellow-400 text-xs">Via Higgsfield</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            <span className="text-gray-400">Job Queue</span>
            <span className="text-green-400 text-xs">Ready</span>
          </div>
        </div>
      </div>
    </div>
  );
}
