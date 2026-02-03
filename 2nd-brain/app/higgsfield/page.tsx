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

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  queued: { label: 'In Queue', color: 'text-gray-300', bg: 'bg-gray-700' },
  extracting: { label: 'Extracting Frames', color: 'text-blue-300', bg: 'bg-blue-900' },
  frames_ready: { label: 'Frames Ready', color: 'text-blue-300', bg: 'bg-blue-900' },
  generating: { label: 'Generating Photos', color: 'text-yellow-300', bg: 'bg-yellow-900' },
  photos_ready: { label: '8 Photos Ready', color: 'text-green-300', bg: 'bg-green-900' },
  selected: { label: 'Photo Selected', color: 'text-purple-300', bg: 'bg-purple-900' },
  motion_control: { label: 'Motion Control', color: 'text-pink-300', bg: 'bg-pink-900' },
  complete: { label: 'Complete', color: 'text-emerald-300', bg: 'bg-emerald-900' },
  failed: { label: 'Failed', color: 'text-red-300', bg: 'bg-red-900' },
};

export default function HiggsfieldDashboard() {
  const [jobs, setJobs] = useState<HiggsfieldJob[]>([]);
  const [expandedJob, setExpandedJob] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [newUrl, setNewUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [processorStatus, setProcessorStatus] = useState<{
    processorRunning: boolean;
    lastLog: string[];
    logAge: number | null;
  } | null>(null);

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

  // Stats
  const stats = {
    total: jobs.length,
    queued: jobs.filter(j => ['queued', 'extracting', 'frames_ready'].includes(j.status)).length,
    generating: jobs.filter(j => j.status === 'generating').length,
    photosReady: jobs.filter(j => j.status === 'photos_ready').length,
    selected: jobs.filter(j => ['selected', 'motion_control', 'complete'].includes(j.status)).length,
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

        {/* Stats Row */}
        <div className="grid grid-cols-5 gap-2 md:gap-4 mb-6">
          <div className="bg-gray-800 rounded-lg p-3 text-center">
            <div className="text-xl md:text-2xl font-bold">{stats.total}</div>
            <div className="text-gray-400 text-xs">Total Jobs</div>
          </div>
          <div className="bg-gray-800 rounded-lg p-3 text-center">
            <div className="text-xl md:text-2xl font-bold text-gray-400">{stats.queued}</div>
            <div className="text-gray-400 text-xs">Queued</div>
          </div>
          <div className="bg-gray-800 rounded-lg p-3 text-center">
            <div className="text-xl md:text-2xl font-bold text-yellow-400">{stats.generating}</div>
            <div className="text-gray-400 text-xs">Generating</div>
          </div>
          <div className="bg-gray-800 rounded-lg p-3 text-center">
            <div className="text-xl md:text-2xl font-bold text-green-400">{stats.photosReady}</div>
            <div className="text-gray-400 text-xs">Ready</div>
          </div>
          <div className="bg-gray-800 rounded-lg p-3 text-center">
            <div className="text-xl md:text-2xl font-bold text-purple-400">{stats.selected}</div>
            <div className="text-gray-400 text-xs">Selected</div>
          </div>
        </div>

        {/* Processor Status */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              🤖 Processor Status
              {processorStatus?.processorRunning ? (
                <span className="flex items-center gap-1 text-sm font-normal text-green-400">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                  Running
                </span>
              ) : (
                <span className="flex items-center gap-1 text-sm font-normal text-red-400">
                  <span className="w-2 h-2 bg-red-400 rounded-full"></span>
                  Stopped
                </span>
              )}
            </h2>
            {processorStatus?.logAge != null && (
              <span className="text-xs text-gray-500">
                Log updated {processorStatus?.logAge}s ago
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
          
          {!processorStatus?.processorRunning && (
            <div className="mt-2 text-sm text-yellow-400">
              ⚠️ Processor not running. Jobs won't be processed automatically.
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

          {loading ? (
            <div className="text-center py-8 text-gray-400">Loading...</div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              No jobs yet. Paste an Instagram reel URL above to start!
            </div>
          ) : (
            <div className="space-y-2">
              {jobs.map((job) => {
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
                        
                        {/* Status badge */}
                        <span className={`px-2 py-1 rounded text-xs font-medium whitespace-nowrap ${statusConfig.bg} ${statusConfig.color}`}>
                          {statusConfig.label}
                        </span>
                        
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
                            <button className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg text-sm font-medium">
                              → Motion Control
                            </button>
                            <a 
                              href={getPhotoUrl(job.selectedPhoto)}
                              download
                              className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg text-sm"
                            >
                              📥 Download Selected
                            </a>
                          </div>
                        )}
                        
                        {/* Error display */}
                        {job.error && (
                          <div className="mt-2 p-2 bg-red-900/50 border border-red-700 rounded text-red-300 text-sm">
                            {job.error}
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
