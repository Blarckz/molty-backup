'use client';

import { useState, useEffect } from 'react';

interface HiggsfieldJob {
  id: string;
  instagramUrl: string;
  instagramShortcode: string;
  createdAt: string;
  updatedAt: string;
  status: string;
  frames?: {
    frame05s: string;
    frame15s: string;
  };
  generatedPhotos?: string[] | {
    fromFrame05s: string[];
    fromFrame15s: string[];
  };
  selectedPhoto?: string;
  error?: string;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; process: string }> = {
  // Step 1: Download video & extract frames
  pending: { label: 'Waiting to download video', color: 'text-gray-300', bg: 'bg-gray-700', process: 'download' },
  queued: { label: 'Waiting to download video', color: 'text-gray-300', bg: 'bg-gray-700', process: 'download' },
  extracting: { label: 'Downloading video now...', color: 'text-blue-300', bg: 'bg-blue-900', process: 'download' },
  
  // Step 2: Nano Banana generates AI photos
  frames_ready: { label: 'Waiting for Nano Banana to generate photos', color: 'text-orange-300', bg: 'bg-orange-900', process: 'nano' },
  generating: { label: 'Nano Banana generating photos now...', color: 'text-yellow-300', bg: 'bg-yellow-900', process: 'nano' },
  nano_queued: { label: 'Waiting for Nano Banana to generate photos', color: 'text-orange-300', bg: 'bg-orange-900', process: 'nano' },
  
  // Step 3: User picks a photo
  photos_ready: { label: 'Photos ready - pick one', color: 'text-green-300', bg: 'bg-green-900', process: 'select' },
  
  // Step 4: Motion control sends to Higgsfield
  selected: { label: 'Photo picked - waiting for Motion Control', color: 'text-blue-300', bg: 'bg-blue-900', process: 'motion' },
  motion_control: { label: 'Motion Control sending to Higgsfield...', color: 'text-pink-300', bg: 'bg-pink-900', process: 'motion' },
  motion_queued: { label: 'Sent to Higgsfield - done ✓', color: 'text-emerald-300', bg: 'bg-emerald-900', process: 'done' },
  
  // Done / Failed
  complete: { label: 'Done', color: 'text-emerald-300', bg: 'bg-emerald-900', process: 'done' },
  failed: { label: 'Failed', color: 'text-red-300', bg: 'bg-red-900', process: 'error' },
  nano_failed: { label: 'Nano Banana failed', color: 'text-red-300', bg: 'bg-red-900', process: 'error' },
  motion_failed: { label: 'Motion Control failed', color: 'text-red-300', bg: 'bg-red-900', process: 'error' },
};

const ALL_STATUSES = [
  'pending', 'photos_ready', 'selected', 'complete', 'failed'
];

export default function HiggsfieldDashboard() {
  const [jobs, setJobs] = useState<HiggsfieldJob[]>([]);
  const [expandedJob, setExpandedJob] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [newUrl, setNewUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [processorStatus, setProcessorStatus] = useState<{
    processorRunning: boolean;
    activeProcessor?: 'nano' | 'motion' | 'downloader' | 'queue' | null;
    runningProcesses?: string[];
    downloaderRunning?: boolean;
    nanoRunning?: boolean;
    motionRunning?: boolean;
    lastLog: string[];
    logAge: number | null;
    higgsfieldQueue?: {
      inQueue: number;
      inProgress: number;
      total: number;
      maxQueue: number;
      lastUpdated: string | null;
      source: string | null;
    } | null;
  } | null>(null);
  const [runningProcessor, setRunningProcessor] = useState<'nano' | 'motion' | 'queue' | 'stop' | null>(null);
  const [jobFilter, setJobFilter] = useState<'active' | 'done' | 'failed' | 'all'>('active');
  
  // Derive active processor from status
  const activeProcessor = processorStatus?.activeProcessor || null;
  const hfQueue = processorStatus?.higgsfieldQueue;

  useEffect(() => {
    loadJobs();
    loadProcessorStatus();
    // Auto-refresh every 30s
    const interval = setInterval(() => {
      loadJobs();
      loadProcessorStatus();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadProcessorStatus = async () => {
    try {
      const res = await fetch('/api/higgsfield/status');
      if (res.ok) {
        setProcessorStatus(await res.json());
      }
    } catch (err) {
      console.error('Failed to load processor status:', err);
    }
  };

  const loadJobs = async () => {
    try {
      const res = await fetch('/api/higgsfield/jobs');
      if (res.ok) {
        const data = await res.json();
        setJobs(data.jobs || []);
      }
    } catch (err) {
      console.error('Failed to load jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  const submitJob = async () => {
    if (!newUrl.trim()) return;
    
    setSubmitting(true);
    try {
      const res = await fetch('/api/higgsfield/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ instagramUrl: newUrl.trim() })
      });
      
      const data = await res.json();
      if (res.ok) {
        setNewUrl('');
        loadJobs();
      } else {
        alert(data.error || 'Failed to submit job');
      }
    } catch (err) {
      console.error('Failed to submit job:', err);
      alert('Failed to submit job');
    } finally {
      setSubmitting(false);
    }
  };

  const selectPhoto = async (jobId: string, photoPath: string) => {
    try {
      const res = await fetch(`/api/higgsfield/jobs/${jobId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'select', selectedPhoto: photoPath })
      });
      
      if (res.ok) {
        loadJobs();
      }
    } catch (err) {
      console.error('Failed to select photo:', err);
    }
  };

  const deleteJob = async (jobId: string) => {
    if (!confirm('Delete this job?')) return;
    
    try {
      await fetch(`/api/higgsfield/jobs/${jobId}`, { method: 'DELETE' });
      loadJobs();
    } catch (err) {
      console.error('Failed to delete job:', err);
    }
  };

  const changeStatus = async (jobId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/higgsfield/jobs/${jobId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'status', status: newStatus })
      });
      
      if (res.ok) {
        loadJobs();
      } else {
        alert('Failed to change status');
      }
    } catch (err) {
      console.error('Failed to change status:', err);
    }
  };

  const retryJob = async (jobId: string, stage: 'nano' | 'motion') => {
    const newStatus = stage === 'nano' ? 'frames_ready' : 'selected';
    await changeStatus(jobId, newStatus);
  };

  const runProcessor = async (type: 'nano' | 'motion' | 'queue') => {
    setRunningProcessor(type);
    try {
      const endpoint = `/api/higgsfield/run-processor?type=${type}`;
      
      const res = await fetch(endpoint, { method: 'POST' });
      const data = await res.json();
      
      const typeNames: Record<string, string> = {
        nano: 'Nano Banana',
        motion: 'Motion Control',
        queue: 'Queue Processor'
      };
      
      if (res.ok) {
        alert(`${typeNames[type]} processor started! PID: ${data.pid}`);
        loadProcessorStatus();
      } else {
        alert(data.error || 'Failed to start processor');
      }
    } catch (err) {
      console.error('Failed to start processor:', err);
      alert('Failed to start processor');
    } finally {
      setRunningProcessor(null);
    }
  };

  const stopProcessor = async () => {
    setRunningProcessor('stop' as any);
    try {
      const res = await fetch('/api/higgsfield/run-processor?action=stop', { method: 'POST' });
      const data = await res.json();
      
      if (res.ok) {
        alert('Processor stopped');
        loadProcessorStatus();
      } else {
        alert(data.error || 'Failed to stop processor');
      }
    } catch (err) {
      console.error('Failed to stop processor:', err);
      alert('Failed to stop processor');
    } finally {
      setRunningProcessor(null);
    }
  };

  // Stats - simple counts
  const stats = {
    total: jobs.length,
    nanoQueued: jobs.filter(j => ['pending', 'queued', 'extracting', 'frames_ready', 'generating', 'nano_queued'].includes(j.status)).length,
    selectPhoto: jobs.filter(j => j.status === 'photos_ready').length,
    motionQueued: jobs.filter(j => ['selected', 'motion_queued', 'motion_control'].includes(j.status)).length,
    complete: jobs.filter(j => j.status === 'complete').length,
    failed: jobs.filter(j => ['failed', 'nano_failed', 'motion_failed'].includes(j.status)).length,
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-GB', { 
      day: '2-digit', 
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getPhotoUrl = (filePath: string) => {
    // Convert local path to API URL
    // Outputs: /home/petar/higgsfield-pipeline/outputs/job_xxx/photo_1.jpg
    // Frames:  /home/petar/higgsfield-pipeline/frames/job_xxx/frame_0.5s.jpg
    const parts = filePath.split('/');
    const filename = parts.pop() || '';
    const jobFolder = parts.pop() || '';
    
    if (filePath.includes('/frames/')) {
      return `/api/higgsfield/frames/${jobFolder}/${filename}`;
    }
    return `/api/higgsfield/outputs/${jobFolder}/${filename}`;
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 md:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold">🎨 Higgsfield Nano Banana</h1>
          <p className="text-gray-400 mt-1">AI Model Image Generation Pipeline</p>
        </div>

        {/* Queue Displays */}
        <div className="mb-4 grid grid-cols-4 gap-2 text-center">
          <div className="bg-orange-900/50 rounded-lg p-3">
            <div className="text-2xl font-bold text-orange-400">{stats.nanoQueued}</div>
            <div className="text-orange-300 text-xs">Waiting for photos</div>
          </div>
          <div className="bg-green-900/50 rounded-lg p-3">
            <div className="text-2xl font-bold text-green-400">{stats.selectPhoto}</div>
            <div className="text-green-300 text-xs">Pick a photo</div>
          </div>
          <div className="bg-blue-900/50 rounded-lg p-3">
            <div className="text-2xl font-bold text-blue-400">{stats.motionQueued}</div>
            <div className="text-blue-300 text-xs">Waiting to send</div>
          </div>
          <div className="bg-cyan-900/50 rounded-lg p-3">
            <div className="text-2xl font-bold text-cyan-400">
              {hfQueue ? `${hfQueue.total}/8` : '—'}
            </div>
            <div className="text-cyan-300 text-xs">On Higgsfield</div>
          </div>
        </div>

        {/* Run Buttons */}
        <div className="mb-6 flex gap-3">
          <button
            onClick={() => runProcessor('queue')}
            disabled={runningProcessor !== null || activeProcessor === 'queue'}
            className={`flex-1 py-3 px-4 rounded-lg font-semibold text-sm transition-all ${
              activeProcessor === 'queue'
                ? 'bg-blue-600 text-white'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            } disabled:opacity-50`}
          >
            {activeProcessor === 'queue' ? '📥 Downloading...' : '▶ Process Queue'}
          </button>
          <button
            onClick={() => runProcessor('nano')}
            disabled={runningProcessor !== null || activeProcessor === 'nano'}
            className={`flex-1 py-3 px-4 rounded-lg font-semibold text-sm transition-all ${
              activeProcessor === 'nano'
                ? 'bg-orange-600 text-white'
                : 'bg-orange-600 hover:bg-orange-700 text-white'
            } disabled:opacity-50`}
          >
            {activeProcessor === 'nano' ? '🍌 Nano Running...' : '▶ Run Nano Banana'}
          </button>
          <button
            onClick={() => runProcessor('motion')}
            disabled={runningProcessor !== null || activeProcessor === 'motion'}
            className={`flex-1 py-3 px-4 rounded-lg font-semibold text-sm transition-all ${
              activeProcessor === 'motion'
                ? 'bg-pink-600 text-white'
                : 'bg-pink-600 hover:bg-pink-700 text-white'
            } disabled:opacity-50`}
          >
            {activeProcessor === 'motion' ? '🎥 Motion Running...' : '▶ Run Motion Control'}
          </button>
          <button
            onClick={stopProcessor}
            disabled={!activeProcessor || runningProcessor === 'stop'}
            className="px-6 py-3 rounded-lg font-semibold text-sm bg-red-600 hover:bg-red-700 text-white disabled:opacity-50 disabled:bg-gray-700"
          >
            {runningProcessor === 'stop' ? '⏳ Stopping...' : '⏹ Stop'}
          </button>
        </div>

        {/* Processor Status */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              🤖 Status
            </h2>
            {processorStatus?.logAge != null && processorStatus.logAge < 300 && (
              <span className="text-xs text-gray-500">
                {processorStatus?.logAge}s ago
              </span>
            )}
          </div>
          
          {/* Running processes */}
          <div className="flex flex-wrap gap-2 mb-3">
            {processorStatus?.downloaderRunning && (
              <span className="flex items-center gap-1 px-2 py-1 bg-blue-900 text-blue-300 rounded text-xs">
                <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></span>
                📥 Downloading videos
              </span>
            )}
            {processorStatus?.nanoRunning && (
              <span className="flex items-center gap-1 px-2 py-1 bg-orange-900 text-orange-300 rounded text-xs">
                <span className="w-2 h-2 bg-orange-400 rounded-full animate-pulse"></span>
                🍌 Generating photos
              </span>
            )}
            {processorStatus?.motionRunning && (
              <span className="flex items-center gap-1 px-2 py-1 bg-pink-900 text-pink-300 rounded text-xs">
                <span className="w-2 h-2 bg-pink-400 rounded-full animate-pulse"></span>
                🎥 Motion control
              </span>
            )}
            {!processorStatus?.processorRunning && (
              <span className="flex items-center gap-1 px-2 py-1 bg-gray-700 text-gray-400 rounded text-xs">
                <span className="w-2 h-2 bg-gray-500 rounded-full"></span>
                Idle
              </span>
            )}
          </div>
          
          {processorStatus?.lastLog && processorStatus.lastLog.length > 0 && (
            <div className="bg-gray-900 rounded p-2 font-mono text-xs text-gray-400 max-h-24 overflow-y-auto">
              {processorStatus.lastLog.map((line, i) => (
                <div key={i} className="truncate">{line}</div>
              ))}
            </div>
          )}
        </div>

        {/* Submit New Job */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6">
          <h2 className="text-lg font-semibold mb-3">➕ Add Instagram Reel</h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="Paste Instagram reel URL..."
              className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
              onKeyDown={(e) => e.key === 'Enter' && submitJob()}
            />
            <button
              onClick={submitJob}
              disabled={submitting || !newUrl.trim()}
              className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 px-6 py-2 rounded-lg font-semibold whitespace-nowrap"
            >
              {submitting ? '...' : 'Add Job'}
            </button>
          </div>
        </div>

        {/* Jobs List */}
        <div className="bg-gray-800 rounded-lg p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">📋 Jobs</h2>
            <button 
              onClick={loadJobs}
              className="text-gray-400 hover:text-white text-sm"
            >
              🔄 Refresh
            </button>
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-2 mb-4">
            {[
              { key: 'active', label: 'Active', count: jobs.filter(j => !['motion_queued', 'complete', 'failed', 'nano_failed', 'motion_failed'].includes(j.status)).length },
              { key: 'done', label: 'Done', count: jobs.filter(j => ['motion_queued', 'complete'].includes(j.status)).length },
              { key: 'failed', label: 'Failed', count: jobs.filter(j => ['failed', 'nano_failed', 'motion_failed'].includes(j.status)).length },
              { key: 'all', label: 'All', count: jobs.length },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setJobFilter(tab.key as typeof jobFilter)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  jobFilter === tab.key
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>

          {loading ? (
            <div className="text-center py-8 text-gray-400">Loading...</div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              No jobs yet. Paste an Instagram reel URL above to start!
            </div>
          ) : (
            <div className="space-y-2">
              {jobs
                .filter(job => {
                  const doneStatuses = ['motion_queued', 'complete'];
                  const failedStatuses = ['failed', 'nano_failed', 'motion_failed'];
                  if (jobFilter === 'active') return !doneStatuses.includes(job.status) && !failedStatuses.includes(job.status);
                  if (jobFilter === 'done') return doneStatuses.includes(job.status);
                  if (jobFilter === 'failed') return failedStatuses.includes(job.status);
                  return true; // 'all'
                })
                .map((job) => {
                const statusConfig = STATUS_CONFIG[job.status] || STATUS_CONFIG.queued;
                const isExpanded = expandedJob === job.id;
                
                // Handle both array format (v7+) and object format (v6)
                const allPhotos: string[] = job.generatedPhotos 
                  ? Array.isArray(job.generatedPhotos)
                    ? job.generatedPhotos
                    : [...(job.generatedPhotos.fromFrame05s || []), ...(job.generatedPhotos.fromFrame15s || [])]
                  : [];
                const hasPhotos = allPhotos.length > 0;
                
                return (
                  <div 
                    key={job.id}
                    className="border border-gray-700 rounded-lg overflow-hidden"
                  >
                    {/* Row Header */}
                    <div 
                      className={`flex items-center justify-between p-3 cursor-pointer hover:bg-gray-700/50 ${
                        isExpanded ? 'bg-gray-700/50' : ''
                      }`}
                      onClick={() => setExpandedJob(isExpanded ? null : job.id)}
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        {/* Expand indicator */}
                        <span className="text-gray-500 w-4">
                          {hasPhotos ? (isExpanded ? '▼' : '▶') : '○'}
                        </span>
                        
                        {/* Status badge with dropdown */}
                        <div className="relative group">
                          <span className={`px-2 py-1 rounded text-xs font-medium whitespace-nowrap cursor-pointer ${statusConfig.bg} ${statusConfig.color}`}>
                            {statusConfig.label}
                          </span>
                          {/* Dropdown on hover */}
                          <div className="absolute left-0 top-full mt-1 bg-gray-800 border border-gray-600 rounded shadow-lg z-10 hidden group-hover:block min-w-[140px]">
                            <div className="text-xs text-gray-500 px-2 py-1 border-b border-gray-700">Change status:</div>
                            {ALL_STATUSES.map(s => (
                              <button
                                key={s}
                                onClick={(e) => { e.stopPropagation(); changeStatus(job.id, s); }}
                                className={`block w-full text-left px-2 py-1 text-xs hover:bg-gray-700 ${
                                  s === job.status ? 'bg-gray-700 text-white' : 'text-gray-300'
                                }`}
                              >
                                {STATUS_CONFIG[s]?.label || s}
                              </button>
                            ))}
                          </div>
                        </div>
                        
                        {/* Shortcode / URL */}
                        <a 
                          href={job.instagramUrl} 
                          target="_blank" 
                          rel="noopener"
                          className="text-blue-400 hover:underline truncate text-sm"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {job.instagramShortcode}
                        </a>
                        
                        {/* Error reason for failed jobs */}
                        {job.error && job.status === 'failed' && (
                          <span className="text-red-400 text-xs truncate max-w-[200px]" title={job.error}>
                            — {job.error}
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-3">
                        {/* Photo count if ready */}
                        {hasPhotos && (
                          <span className="text-gray-500 text-xs">
                            {allPhotos.length} photos
                          </span>
                        )}
                        
                        {/* Selected indicator */}
                        {job.selectedPhoto && (
                          <span className="text-green-400 text-xs">✓ Selected</span>
                        )}
                        
                        {/* Date */}
                        <span className="text-gray-500 text-xs whitespace-nowrap">
                          {formatDate(job.createdAt)}
                        </span>
                        
                        {/* Delete */}
                        <button
                          onClick={(e) => { e.stopPropagation(); deleteJob(job.id); }}
                          className="text-gray-600 hover:text-red-400 text-sm"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                    
                    {/* Expanded Content */}
                    {isExpanded && hasPhotos && (
                      <div className="border-t border-gray-700 p-4 bg-gray-800/50">
                        {/* Reference Frames + Video */}
                        {job.frames && (
                          <div className="mb-4">
                            <div className="flex items-center justify-between mb-2">
                              <div className="text-xs text-gray-500">📷 Reference Frames (from video)</div>
                              <div className="flex gap-2">
                                <a
                                  href={`/api/higgsfield/frames/${job.id}/video.mp4`}
                                  download={`${job.instagramShortcode}.mp4`}
                                  className="bg-purple-600 hover:bg-purple-700 px-3 py-1 rounded text-xs font-medium"
                                >
                                  📥 Download Video
                                </a>
                                <a
                                  href={`https://fastdl.app/p/${job.instagramShortcode}`}
                                  target="_blank"
                                  rel="noopener"
                                  className="bg-gray-600 hover:bg-gray-500 px-3 py-1 rounded text-xs font-medium"
                                >
                                  🔗 FastDL
                                </a>
                              </div>
                            </div>
                            <div className="flex gap-3">
                              {job.frames.frame05s && (
                                <div className="flex-shrink-0">
                                  <div className="text-xs text-gray-600 mb-1">0.5s</div>
                                  <img 
                                    src={getPhotoUrl(job.frames.frame05s)}
                                    alt="Frame 0.5s"
                                    className="h-32 w-auto rounded border border-gray-600"
                                  />
                                </div>
                              )}
                              {job.frames.frame15s && (
                                <div className="flex-shrink-0">
                                  <div className="text-xs text-gray-600 mb-1">1.5s</div>
                                  <img 
                                    src={getPhotoUrl(job.frames.frame15s)}
                                    alt="Frame 1.5s"
                                    className="h-32 w-auto rounded border border-gray-600"
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                        
                        {/* Generated Photos - Horizontal Scroll */}
                        <div className="flex items-center justify-between mb-2">
                          <div className="text-xs text-gray-500">🎨 Generated Photos (click to select)</div>
                          {allPhotos.length > 0 && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                allPhotos.forEach((photo, idx) => {
                                  const link = document.createElement('a');
                                  link.href = getPhotoUrl(photo);
                                  link.download = `${job.instagramShortcode}_${idx + 1}.jpg`;
                                  link.click();
                                });
                              }}
                              className="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-xs font-medium"
                            >
                              📥 Download All ({allPhotos.length})
                            </button>
                          )}
                        </div>
                        <div className="flex gap-3 overflow-x-auto pb-3 scrollbar-thin scrollbar-thumb-gray-600">
                          {allPhotos.map((photo, idx) => (
                            <div 
                              key={idx}
                              className={`relative flex-shrink-0 rounded-lg overflow-hidden border-2 transition ${
                                job.selectedPhoto === photo 
                                  ? 'border-green-500 ring-2 ring-green-500/50' 
                                  : 'border-gray-600 hover:border-blue-500'
                              }`}
                            >
                              <img 
                                src={getPhotoUrl(photo)}
                                alt={`Output ${idx + 1}`}
                                className="h-48 w-auto object-cover cursor-pointer"
                                onClick={() => selectPhoto(job.id, photo)}
                              />
                              <div className="absolute bottom-1 left-1 bg-black/70 text-white text-xs px-1.5 py-0.5 rounded">
                                #{idx + 1}
                              </div>
                              {job.selectedPhoto === photo && (
                                <div className="absolute top-1 right-1 bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">
                                  ✓
                                </div>
                              )}
                              {/* Individual download button */}
                              <a
                                href={getPhotoUrl(photo)}
                                download={`${job.instagramShortcode}_${idx + 1}.jpg`}
                                onClick={(e) => e.stopPropagation()}
                                className="absolute top-1 left-1 bg-black/70 hover:bg-black text-white rounded p-1 text-xs"
                                title="Download this photo"
                              >
                                ⬇
                              </a>
                            </div>
                          ))}
                        </div>
                        
                        {/* Actions */}
                        {job.selectedPhoto && (
                          <div className="flex gap-2 mt-4 pt-4 border-t border-gray-700">
                            <a 
                              href={getPhotoUrl(job.selectedPhoto)}
                              download
                              className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg text-sm"
                            >
                              📥 Download Selected
                            </a>
                          </div>
                        )}
                        
                        {/* Error display with retry buttons */}
                        {job.error && (
                          <div className="mt-2 p-2 bg-red-900/50 border border-red-700 rounded text-red-300 text-sm">
                            <div className="flex items-start justify-between gap-2">
                              <span>{job.error}</span>
                              <div className="flex gap-1 flex-shrink-0">
                                {(job.status === 'nano_failed' || job.status === 'failed') && (
                                  <button
                                    onClick={(e) => { e.stopPropagation(); retryJob(job.id, 'nano'); }}
                                    className="bg-orange-600 hover:bg-orange-700 px-2 py-1 rounded text-xs text-white"
                                  >
                                    🔄 Retry Nano
                                  </button>
                                )}
                                {job.status === 'motion_failed' && (
                                  <button
                                    onClick={(e) => { e.stopPropagation(); retryJob(job.id, 'motion'); }}
                                    className="bg-pink-600 hover:bg-pink-700 px-2 py-1 rounded text-xs text-white"
                                  >
                                    🔄 Retry Motion
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                        
                        {/* Quick retry buttons for non-error states that might be stuck */}
                        {['selected', 'motion_queued', 'motion_control'].includes(job.status) && (
                          <div className="mt-2 flex gap-2">
                            <button
                              onClick={(e) => { e.stopPropagation(); retryJob(job.id, 'motion'); }}
                              className="bg-pink-600 hover:bg-pink-700 px-3 py-1 rounded text-xs text-white"
                            >
                              🔄 Re-queue Motion Control
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                    
                    {/* Expanded but no photos yet */}
                    {isExpanded && !hasPhotos && (
                      <div className="border-t border-gray-700 p-4 bg-gray-800/50">
                        {job.status === 'generating' ? (
                          <div className="text-center text-gray-500">
                            ⏳ Generating photos... This can take 5-10 minutes.
                          </div>
                        ) : job.status === 'failed' || job.status === 'queued' ? (
                          <div>
                            {job.error && (
                              <div className="mb-3 p-2 bg-red-900/50 border border-red-700 rounded text-red-300 text-sm">
                                {job.error}
                              </div>
                            )}
                            <div className="text-sm text-gray-400 mb-2">
                              📤 Upload reel video manually (if auto-download fails):
                            </div>
                            <input
                              type="file"
                              accept="video/*"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                
                                const formData = new FormData();
                                formData.append('video', file);
                                
                                try {
                                  const res = await fetch(`/api/higgsfield/jobs/${job.id}/upload`, {
                                    method: 'POST',
                                    body: formData
                                  });
                                  
                                  if (res.ok) {
                                    alert('Video uploaded! Processing will continue.');
                                    loadJobs();
                                  } else {
                                    const data = await res.json();
                                    alert(data.error || 'Upload failed');
                                  }
                                } catch (err) {
                                  alert('Upload failed');
                                }
                              }}
                              className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700"
                            />
                            <div className="mt-2 text-xs text-gray-500">
                              Tip: Save the reel from Instagram app, then upload here
                            </div>
                          </div>
                        ) : (
                          <div className="text-center text-gray-500">
                            Waiting for photos to be generated...
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Links */}
        <div className="mt-6 flex gap-3 flex-wrap">
          <a 
            href="https://higgsfield.ai/image/nano_banana_2" 
            target="_blank"
            className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg text-sm"
          >
            🔗 Open Higgsfield
          </a>
          <a 
            href="https://www.instagram.com"
            target="_blank"
            className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg text-sm"
          >
            📷 Instagram
          </a>
        </div>

        {/* Help */}
        <div className="mt-6 bg-gray-800 rounded-lg p-4 text-sm text-gray-400">
          <h3 className="font-semibold text-white mb-2">💡 How it works</h3>
          <ol className="list-decimal list-inside space-y-1">
            <li>Paste Instagram reel URL → Job created</li>
            <li>System extracts frames at 0.5s and 0.7s</li>
            <li>Each frame generates 4 AI photos = 8 total</li>
            <li>Click to select your favorite photo</li>
            <li>Continue to Motion Control</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
