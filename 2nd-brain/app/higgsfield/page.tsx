'use client';

import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/app/components/ui';

interface HiggsfieldJob {
  id: string;
  instagramUrl: string;
  instagramShortcode: string;
  createdAt: string;
  updatedAt: string;
  status: string;
  frames?: { frame05s: string; frame15s: string };
  generatedPhotos?: string[] | { fromFrame05s: string[]; fromFrame15s: string[] };
  selectedPhoto?: string;
  error?: string;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; process: string }> = {
  pending: { label: 'Waiting to download', color: 'text-gray-300', bg: 'bg-gray-500/15', process: 'download' },
  queued: { label: 'Waiting to download', color: 'text-gray-300', bg: 'bg-gray-500/15', process: 'download' },
  extracting: { label: 'Downloading...', color: 'text-blue-300', bg: 'bg-blue-500/15', process: 'download' },
  frames_ready: { label: 'Waiting for Nano Banana', color: 'text-orange-300', bg: 'bg-orange-500/15', process: 'nano' },
  generating: { label: 'Generating photos...', color: 'text-yellow-300', bg: 'bg-yellow-500/15', process: 'nano' },
  nano_queued: { label: 'Waiting for Nano Banana', color: 'text-orange-300', bg: 'bg-orange-500/15', process: 'nano' },
  photos_ready: { label: 'Photos ready — pick one', color: 'text-green-300', bg: 'bg-green-500/15', process: 'select' },
  selected: { label: 'Photo picked', color: 'text-blue-300', bg: 'bg-blue-500/15', process: 'motion' },
  motion_control: { label: 'Motion Control...', color: 'text-pink-300', bg: 'bg-pink-500/15', process: 'motion' },
  motion_queued: { label: 'Sent to Higgsfield ✓', color: 'text-emerald-300', bg: 'bg-emerald-500/15', process: 'done' },
  complete: { label: 'Done', color: 'text-emerald-300', bg: 'bg-emerald-500/15', process: 'done' },
  failed: { label: 'Failed', color: 'text-red-300', bg: 'bg-red-500/15', process: 'error' },
  nano_failed: { label: 'Nano Banana failed', color: 'text-red-300', bg: 'bg-red-500/15', process: 'error' },
  motion_failed: { label: 'Motion Control failed', color: 'text-red-300', bg: 'bg-red-500/15', process: 'error' },
};

const ALL_STATUSES = ['pending', 'photos_ready', 'selected', 'complete', 'failed'];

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
    higgsfieldQueue?: { inQueue: number; inProgress: number; total: number; maxQueue: number; lastUpdated: string | null; source: string | null } | null;
  } | null>(null);
  const [runningProcessor, setRunningProcessor] = useState<'nano' | 'motion' | 'queue' | 'stop' | null>(null);
  const [jobFilter, setJobFilter] = useState<'active' | 'done' | 'failed' | 'all'>('active');

  const activeProcessor = processorStatus?.activeProcessor || null;
  const hfQueue = processorStatus?.higgsfieldQueue;

  useEffect(() => {
    loadJobs(); loadProcessorStatus();
    const interval = setInterval(() => { loadJobs(); loadProcessorStatus(); }, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadProcessorStatus = async () => {
    try { const res = await fetch('/api/higgsfield/status'); if (res.ok) setProcessorStatus(await res.json()); }
    catch (err) { console.error('Failed to load processor status:', err); }
  };

  const loadJobs = async () => {
    try { const res = await fetch('/api/higgsfield/jobs'); if (res.ok) { const data = await res.json(); setJobs(data.jobs || []); } }
    catch (err) { console.error('Failed to load jobs:', err); }
    finally { setLoading(false); }
  };

  const submitJob = async () => {
    if (!newUrl.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/higgsfield/jobs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ instagramUrl: newUrl.trim() }) });
      const data = await res.json();
      if (res.ok) { setNewUrl(''); loadJobs(); } else alert(data.error || 'Failed to submit job');
    } catch { alert('Failed to submit job'); }
    finally { setSubmitting(false); }
  };

  const selectPhoto = async (jobId: string, photoPath: string) => {
    try { const res = await fetch(`/api/higgsfield/jobs/${jobId}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'select', selectedPhoto: photoPath }) }); if (res.ok) loadJobs(); }
    catch (err) { console.error('Failed to select photo:', err); }
  };

  const deleteJob = async (jobId: string) => {
    if (!confirm('Delete this job?')) return;
    try { await fetch(`/api/higgsfield/jobs/${jobId}`, { method: 'DELETE' }); loadJobs(); } catch {}
  };

  const changeStatus = async (jobId: string, newStatus: string) => {
    try { const res = await fetch(`/api/higgsfield/jobs/${jobId}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'status', status: newStatus }) }); if (res.ok) loadJobs(); else alert('Failed to change status'); }
    catch { alert('Failed to change status'); }
  };

  const retryJob = async (jobId: string, stage: 'nano' | 'motion') => {
    await changeStatus(jobId, stage === 'nano' ? 'frames_ready' : 'selected');
  };

  const runProcessor = async (type: 'nano' | 'motion' | 'queue') => {
    setRunningProcessor(type);
    try {
      const res = await fetch(`/api/higgsfield/run-processor?type=${type}`, { method: 'POST' });
      const data = await res.json();
      const names: Record<string, string> = { nano: 'Nano Banana', motion: 'Motion Control', queue: 'Queue Processor' };
      if (res.ok) { alert(`${names[type]} started! PID: ${data.pid}`); loadProcessorStatus(); }
      else alert(data.error || 'Failed to start processor');
    } catch { alert('Failed to start processor'); }
    finally { setRunningProcessor(null); }
  };

  const stopProcessor = async () => {
    setRunningProcessor('stop');
    try {
      const res = await fetch('/api/higgsfield/run-processor?action=stop', { method: 'POST' });
      if (res.ok) { alert('Processor stopped'); loadProcessorStatus(); }
      else { const data = await res.json(); alert(data.error || 'Failed to stop'); }
    } catch { alert('Failed to stop processor'); }
    finally { setRunningProcessor(null); }
  };

  const stats = {
    total: jobs.length,
    nanoQueued: jobs.filter(j => ['pending', 'queued', 'extracting', 'frames_ready', 'generating', 'nano_queued'].includes(j.status)).length,
    selectPhoto: jobs.filter(j => j.status === 'photos_ready').length,
    motionQueued: jobs.filter(j => ['selected', 'motion_queued', 'motion_control'].includes(j.status)).length,
    complete: jobs.filter(j => j.status === 'complete').length,
    failed: jobs.filter(j => ['failed', 'nano_failed', 'motion_failed'].includes(j.status)).length,
  };

  const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

  const getPhotoUrl = (filePath: string) => {
    const parts = filePath.split('/');
    const filename = parts.pop() || '';
    const jobFolder = parts.pop() || '';
    if (filePath.includes('/frames/')) return `/api/higgsfield/frames/${jobFolder}/${filename}`;
    return `/api/higgsfield/outputs/${jobFolder}/${filename}`;
  };

  return (
    <DashboardLayout title="Higgsfield Pipeline" subtitle="AI Model Image Generation">
      {/* Queue stats */}
      <div className="grid grid-cols-4 gap-3 mb-5 stagger">
        {[
          { label: 'Waiting for photos', value: stats.nanoQueued, color: 'orange' },
          { label: 'Pick a photo', value: stats.selectPhoto, color: 'green' },
          { label: 'Waiting to send', value: stats.motionQueued, color: 'blue' },
          { label: 'On Higgsfield', value: hfQueue ? `${hfQueue.total}/8` : '—', color: 'cyan' },
        ].map((s, i) => {
          const colorMap: Record<string, string> = {
            orange: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
            green: 'text-green-400 bg-green-500/10 border-green-500/20',
            blue: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
            cyan: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
          };
          return (
            <div key={i} className={`glass p-3 text-center animate-fade-in-up border ${colorMap[s.color]}`}>
              <div className={`text-2xl font-bold ${colorMap[s.color].split(' ')[0]}`}>{s.value}</div>
              <div className={`text-[10px] ${colorMap[s.color].split(' ')[0]} opacity-70`}>{s.label}</div>
            </div>
          );
        })}
      </div>

      {/* Run Buttons */}
      <div className="flex gap-3 mb-5 animate-fade-in-up">
        {[
          { type: 'queue' as const, label: '▶ Process Queue', active: '📥 Downloading...', color: 'from-blue-600 to-blue-700' },
          { type: 'nano' as const, label: '▶ Run Nano Banana', active: '🍌 Nano Running...', color: 'from-orange-600 to-orange-700' },
          { type: 'motion' as const, label: '▶ Run Motion Control', active: '🎥 Motion Running...', color: 'from-pink-600 to-pink-700' },
        ].map(btn => (
          <button
            key={btn.type}
            onClick={() => runProcessor(btn.type)}
            disabled={runningProcessor !== null || activeProcessor === btn.type}
            className={`flex-1 py-2.5 px-4 rounded-xl font-semibold text-sm text-white bg-gradient-to-r ${btn.color} hover:opacity-90 disabled:opacity-50 transition-all`}
          >{activeProcessor === btn.type ? btn.active : btn.label}</button>
        ))}
        <button
          onClick={stopProcessor}
          disabled={!activeProcessor || runningProcessor === 'stop'}
          className="px-5 py-2.5 rounded-xl font-semibold text-sm bg-red-600/80 hover:bg-red-600 text-white disabled:opacity-30 transition-all"
        >{runningProcessor === 'stop' ? '⏳ ...' : '⏹ Stop'}</button>
      </div>

      {/* Processor Status */}
      <div className="glass-static p-4 mb-5 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">🤖 Status</h2>
          {processorStatus?.logAge != null && processorStatus.logAge < 300 && (
            <span className="text-[10px] text-gray-600 font-mono">{processorStatus?.logAge}s ago</span>
          )}
        </div>
        <div className="flex flex-wrap gap-2 mb-2">
          {processorStatus?.downloaderRunning && (
            <span className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-500/10 text-blue-300 rounded-lg text-[10px] border border-blue-500/20">
              <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" /> 📥 Downloading
            </span>
          )}
          {processorStatus?.nanoRunning && (
            <span className="flex items-center gap-1.5 px-2.5 py-1 bg-orange-500/10 text-orange-300 rounded-lg text-[10px] border border-orange-500/20">
              <span className="w-1.5 h-1.5 bg-orange-400 rounded-full animate-pulse" /> 🍌 Generating
            </span>
          )}
          {processorStatus?.motionRunning && (
            <span className="flex items-center gap-1.5 px-2.5 py-1 bg-pink-500/10 text-pink-300 rounded-lg text-[10px] border border-pink-500/20">
              <span className="w-1.5 h-1.5 bg-pink-400 rounded-full animate-pulse" /> 🎥 Motion
            </span>
          )}
          {!processorStatus?.processorRunning && (
            <span className="flex items-center gap-1.5 px-2.5 py-1 bg-white/[.03] text-gray-500 rounded-lg text-[10px]">
              <span className="w-1.5 h-1.5 bg-gray-600 rounded-full" /> Idle
            </span>
          )}
        </div>
        {processorStatus?.lastLog && processorStatus.lastLog.length > 0 && (
          <div className="bg-[var(--bg-base)] rounded-lg p-2 font-mono text-[10px] text-gray-500 max-h-20 overflow-y-auto border border-[var(--border-muted)]">
            {processorStatus.lastLog.map((line, i) => <div key={i} className="truncate">{line}</div>)}
          </div>
        )}
      </div>

      {/* Submit New Job */}
      <div className="glass-static p-4 mb-5 animate-fade-in-up" style={{ animationDelay: '150ms' }}>
        <h2 className="text-sm font-semibold text-white mb-3">➕ Add Instagram Reel</h2>
        <div className="flex gap-2">
          <input
            type="text" value={newUrl} onChange={(e) => setNewUrl(e.target.value)}
            placeholder="Paste Instagram reel URL..."
            className="flex-1 bg-[var(--bg-base)] border border-[var(--border)] rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/50 transition-colors"
            onKeyDown={(e) => e.key === 'Enter' && submitJob()}
          />
          <button onClick={submitJob} disabled={submitting || !newUrl.trim()}
            className="bg-green-600 hover:bg-green-500 disabled:opacity-40 px-5 py-2.5 rounded-xl font-semibold text-sm text-white transition-all">
            {submitting ? '...' : 'Add'}
          </button>
        </div>
      </div>

      {/* Jobs */}
      <div className="glass-static p-4 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-sm font-semibold text-white">📋 Jobs</h2>
          <button onClick={loadJobs} className="text-gray-500 hover:text-purple-400 text-xs transition-colors">🔄 Refresh</button>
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
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                jobFilter === tab.key
                  ? 'bg-purple-500/15 text-purple-400 border-purple-500/30'
                  : 'bg-white/[.02] text-gray-500 border-transparent hover:text-gray-300'
              }`}
            >{tab.label} ({tab.count})</button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-8"><div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto" /></div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-8 text-gray-500 text-sm">No jobs yet. Paste a URL above to start!</div>
        ) : (
          <div className="space-y-2">
            {jobs
              .filter(job => {
                const done = ['motion_queued', 'complete'];
                const fail = ['failed', 'nano_failed', 'motion_failed'];
                if (jobFilter === 'active') return !done.includes(job.status) && !fail.includes(job.status);
                if (jobFilter === 'done') return done.includes(job.status);
                if (jobFilter === 'failed') return fail.includes(job.status);
                return true;
              })
              .map((job) => {
                const statusConfig = STATUS_CONFIG[job.status] || STATUS_CONFIG.queued;
                const isExpanded = expandedJob === job.id;
                const allPhotos: string[] = job.generatedPhotos
                  ? Array.isArray(job.generatedPhotos) ? job.generatedPhotos
                    : [...(job.generatedPhotos.fromFrame05s || []), ...(job.generatedPhotos.fromFrame15s || [])]
                  : [];
                const hasPhotos = allPhotos.length > 0;

                return (
                  <div key={job.id} className="border border-[var(--border-muted)] rounded-xl overflow-hidden">
                    {/* Row */}
                    <div
                      className={`flex items-center justify-between p-3 cursor-pointer hover:bg-white/[.02] transition-colors ${isExpanded ? 'bg-white/[.02]' : ''}`}
                      onClick={() => setExpandedJob(isExpanded ? null : job.id)}
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <span className="text-gray-600 w-4 text-xs">{hasPhotos ? (isExpanded ? '▼' : '▶') : '○'}</span>
                        <div className="relative group">
                          <span className={`px-2 py-1 rounded-lg text-[10px] font-medium whitespace-nowrap ${statusConfig.bg} ${statusConfig.color}`}>
                            {statusConfig.label}
                          </span>
                          <div className="absolute left-0 top-full mt-1 bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl shadow-xl z-10 hidden group-hover:block min-w-[140px] overflow-hidden">
                            <div className="text-[10px] text-gray-600 px-2 py-1 border-b border-[var(--border-muted)]">Change status:</div>
                            {ALL_STATUSES.map(s => (
                              <button
                                key={s} onClick={(e) => { e.stopPropagation(); changeStatus(job.id, s); }}
                                className={`block w-full text-left px-2 py-1.5 text-[10px] hover:bg-white/[.04] ${s === job.status ? 'bg-white/[.03] text-white' : 'text-gray-400'}`}
                              >{STATUS_CONFIG[s]?.label || s}</button>
                            ))}
                          </div>
                        </div>
                        <a href={job.instagramUrl} target="_blank" rel="noopener"
                          className="text-blue-400 hover:text-blue-300 truncate text-xs transition-colors"
                          onClick={(e) => e.stopPropagation()}
                        >{job.instagramShortcode}</a>
                        {job.error && job.status === 'failed' && (
                          <span className="text-red-400/70 text-[10px] truncate max-w-[200px]" title={job.error}>— {job.error}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        {hasPhotos && <span className="text-gray-600 text-[10px]">{allPhotos.length} photos</span>}
                        {job.selectedPhoto && <span className="text-green-400 text-[10px]">✓ Selected</span>}
                        <span className="text-gray-600 text-[10px] whitespace-nowrap font-mono">{formatDate(job.createdAt)}</span>
                        <button onClick={(e) => { e.stopPropagation(); deleteJob(job.id); }} className="text-gray-700 hover:text-red-400 text-sm transition-colors">×</button>
                      </div>
                    </div>

                    {/* Expanded */}
                    {isExpanded && hasPhotos && (
                      <div className="border-t border-[var(--border-muted)] p-4 bg-white/[.01]">
                        {job.frames && (
                          <div className="mb-4">
                            <div className="flex items-center justify-between mb-2">
                              <div className="text-[10px] text-gray-600">📷 Reference Frames</div>
                              <div className="flex gap-2">
                                <a href={`/api/higgsfield/frames/${job.id}/video.mp4`} download={`${job.instagramShortcode}.mp4`}
                                  className="bg-purple-600/80 hover:bg-purple-600 px-3 py-1 rounded-lg text-[10px] font-medium text-white transition-all">📥 Video</a>
                                <a href={`https://fastdl.app/p/${job.instagramShortcode}`} target="_blank" rel="noopener"
                                  className="bg-white/[.05] hover:bg-white/[.08] px-3 py-1 rounded-lg text-[10px] font-medium text-gray-400 transition-all">🔗 FastDL</a>
                              </div>
                            </div>
                            <div className="flex gap-3">
                              {job.frames.frame05s && (
                                <div className="flex-shrink-0">
                                  <div className="text-[10px] text-gray-600 mb-1">0.5s</div>
                                  <img src={getPhotoUrl(job.frames.frame05s)} alt="Frame 0.5s" className="h-32 w-auto rounded-lg border border-[var(--border-muted)]" />
                                </div>
                              )}
                              {job.frames.frame15s && (
                                <div className="flex-shrink-0">
                                  <div className="text-[10px] text-gray-600 mb-1">1.5s</div>
                                  <img src={getPhotoUrl(job.frames.frame15s)} alt="Frame 1.5s" className="h-32 w-auto rounded-lg border border-[var(--border-muted)]" />
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        <div className="flex items-center justify-between mb-2">
                          <div className="text-[10px] text-gray-600">🎨 Generated Photos (click to select)</div>
                          {allPhotos.length > 0 && (
                            <button onClick={(e) => {
                              e.stopPropagation();
                              allPhotos.forEach((photo, idx) => {
                                const link = document.createElement('a');
                                link.href = getPhotoUrl(photo);
                                link.download = `${job.instagramShortcode}_${idx + 1}.jpg`;
                                link.click();
                              });
                            }} className="bg-blue-600/80 hover:bg-blue-600 px-3 py-1 rounded-lg text-[10px] font-medium text-white transition-all">
                              📥 Download All ({allPhotos.length})
                            </button>
                          )}
                        </div>
                        <div className="flex gap-3 overflow-x-auto pb-3">
                          {allPhotos.map((photo, idx) => (
                            <div key={idx} className={`relative flex-shrink-0 rounded-xl overflow-hidden border-2 transition-all ${
                              job.selectedPhoto === photo
                                ? 'border-green-500 shadow-lg shadow-green-500/20'
                                : 'border-[var(--border-muted)] hover:border-purple-500/50'
                            }`}>
                              <img src={getPhotoUrl(photo)} alt={`Output ${idx + 1}`}
                                className="h-48 w-auto object-cover cursor-pointer" onClick={() => selectPhoto(job.id, photo)} />
                              <div className="absolute bottom-1 left-1 bg-black/70 text-white text-[10px] px-1.5 py-0.5 rounded-md">#{idx + 1}</div>
                              {job.selectedPhoto === photo && (
                                <div className="absolute top-1 right-1 bg-green-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-bold">✓</div>
                              )}
                              <a href={getPhotoUrl(photo)} download={`${job.instagramShortcode}_${idx + 1}.jpg`}
                                onClick={(e) => e.stopPropagation()}
                                className="absolute top-1 left-1 bg-black/60 hover:bg-black text-white rounded-lg p-1 text-[10px]" title="Download">⬇</a>
                            </div>
                          ))}
                        </div>

                        {job.selectedPhoto && (
                          <div className="flex gap-2 mt-3 pt-3 border-t border-[var(--border-muted)]">
                            <a href={getPhotoUrl(job.selectedPhoto)} download
                              className="bg-white/[.05] hover:bg-white/[.08] px-4 py-2 rounded-xl text-xs text-gray-300 transition-all">📥 Download Selected</a>
                          </div>
                        )}

                        {job.error && (
                          <div className="mt-2 p-2.5 bg-red-500/10 border border-red-500/20 rounded-xl text-red-300 text-xs">
                            <div className="flex items-start justify-between gap-2">
                              <span>{job.error}</span>
                              <div className="flex gap-1 flex-shrink-0">
                                {(job.status === 'nano_failed' || job.status === 'failed') && (
                                  <button onClick={(e) => { e.stopPropagation(); retryJob(job.id, 'nano'); }}
                                    className="bg-orange-600/80 hover:bg-orange-600 px-2 py-1 rounded-lg text-[10px] text-white transition-all">🔄 Retry Nano</button>
                                )}
                                {job.status === 'motion_failed' && (
                                  <button onClick={(e) => { e.stopPropagation(); retryJob(job.id, 'motion'); }}
                                    className="bg-pink-600/80 hover:bg-pink-600 px-2 py-1 rounded-lg text-[10px] text-white transition-all">🔄 Retry Motion</button>
                                )}
                              </div>
                            </div>
                          </div>
                        )}

                        {['selected', 'motion_queued', 'motion_control'].includes(job.status) && (
                          <div className="mt-2 flex gap-2">
                            <button onClick={(e) => { e.stopPropagation(); retryJob(job.id, 'motion'); }}
                              className="bg-pink-600/80 hover:bg-pink-600 px-3 py-1 rounded-lg text-[10px] text-white transition-all">🔄 Re-queue Motion</button>
                          </div>
                        )}
                      </div>
                    )}

                    {isExpanded && !hasPhotos && (
                      <div className="border-t border-[var(--border-muted)] p-4 bg-white/[.01]">
                        {job.status === 'generating' ? (
                          <div className="text-center text-gray-500 text-xs">⏳ Generating photos... 5-10 minutes.</div>
                        ) : job.status === 'failed' || job.status === 'queued' ? (
                          <div>
                            {job.error && <div className="mb-3 p-2.5 bg-red-500/10 border border-red-500/20 rounded-xl text-red-300 text-xs">{job.error}</div>}
                            <div className="text-xs text-gray-500 mb-2">📤 Upload reel video manually:</div>
                            <input type="file" accept="video/*" onChange={async (e) => {
                              const file = e.target.files?.[0]; if (!file) return;
                              const formData = new FormData(); formData.append('video', file);
                              try {
                                const res = await fetch(`/api/higgsfield/jobs/${job.id}/upload`, { method: 'POST', body: formData });
                                if (res.ok) { alert('Uploaded! Processing will continue.'); loadJobs(); }
                                else { const data = await res.json(); alert(data.error || 'Upload failed'); }
                              } catch { alert('Upload failed'); }
                            }} className="block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-500" />
                          </div>
                        ) : (
                          <div className="text-center text-gray-500 text-xs">Waiting for photos...</div>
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
      <div className="mt-5 flex gap-3 flex-wrap animate-fade-in-up" style={{ animationDelay: '250ms' }}>
        <a href="https://higgsfield.ai/image/nano_banana_2" target="_blank"
          className="glass px-4 py-2 text-xs text-gray-400 hover:text-purple-300 transition-colors">🔗 Higgsfield</a>
        <a href="https://www.instagram.com" target="_blank"
          className="glass px-4 py-2 text-xs text-gray-400 hover:text-purple-300 transition-colors">📷 Instagram</a>
      </div>

      {/* Help */}
      <div className="glass-static p-5 mt-5 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
        <h3 className="text-sm font-semibold text-white mb-2">💡 How it works</h3>
        <ol className="list-decimal list-inside space-y-1 text-xs text-gray-500">
          <li>Paste Instagram reel URL → Job created</li>
          <li>System extracts frames at 0.5s and 0.7s</li>
          <li>Each frame generates 4 AI photos = 8 total</li>
          <li>Click to select your favorite photo</li>
          <li>Continue to Motion Control</li>
        </ol>
      </div>
    </DashboardLayout>
  );
}
