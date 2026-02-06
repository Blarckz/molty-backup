'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/app/components/ui';
import { Settings, RefreshCw, Plus, X, AlertCircle, CheckCircle, Zap, Users, Activity } from 'lucide-react';

interface SettingsData {
  accounts: string[];
  checkIntervalMin: number;
  checkIntervalMax: number;
  alertsEnabled: boolean;
  followerMilestones: number[];
  viewMilestones: number[];
}

interface TrackerStatus {
  running: boolean;
  queuePosition: number;
  checksToday: number;
  lastCheck: string;
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsData | null>(null);
  const [status, setStatus] = useState<TrackerStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [newAccount, setNewAccount] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchStatus, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [settingsRes, statusRes] = await Promise.all([
        fetch('/api/ig-tracker/settings'),
        fetch('/api/ig-tracker/settings?status=1'),
      ]);
      const settingsData = await settingsRes.json();
      const statusData = await statusRes.json();
      setSettings(settingsData);
      setStatus(statusData.status);
    } catch (err) { console.error('Failed to load:', err); }
    finally { setLoading(false); }
  };

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/ig-tracker/settings?status=1');
      const data = await res.json();
      setStatus(data.status);
    } catch {}
  };

  const addAccount = async () => {
    if (!newAccount.trim() || !settings) return;

    const handle = newAccount.trim().replace('@', '').toLowerCase();
    if (settings.accounts.includes(handle)) {
      setMessage({ type: 'error', text: 'Account already in list' });
      return;
    }

    setSaving(true);
    try {
      await fetch('/api/ig-tracker/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'addAccount', handle }),
      });
      setSettings({ ...settings, accounts: [...settings.accounts, handle] });
      setNewAccount('');
      setMessage({ type: 'success', text: 'Account added!' });
    } catch {
      setMessage({ type: 'error', text: 'Failed to add account' });
    } finally { setSaving(false); }
  };

  const removeAccount = async (handle: string) => {
    if (!settings) return;
    if (!confirm(`Remove @${handle} from tracking?`)) return;

    setSaving(true);
    try {
      await fetch('/api/ig-tracker/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'removeAccount', handle }),
      });
      setSettings({
        ...settings,
        accounts: settings.accounts.filter(a => a !== handle)
      });
      setMessage({ type: 'success', text: 'Account removed' });
    } catch {
      setMessage({ type: 'error', text: 'Failed to remove account' });
    } finally { setSaving(false); }
  };

  const restartTracker = async () => {
    if (!confirm('Restart the IG tracker? Current operation will be interrupted.')) return;

    try {
      await fetch('/api/ig-tracker/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'restart' }),
      });
      setMessage({ type: 'success', text: 'Tracker restarting...' });
      setTimeout(fetchStatus, 5000);
    } catch {
      setMessage({ type: 'error', text: 'Failed to restart' });
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Settings" subtitle="Loading...">
        <div className="flex items-center justify-center h-[60vh]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-gray-500">Loading settings…</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Settings" subtitle="Tracker configuration">
      {/* Action Bar */}
      <div className="flex items-center justify-between mb-6 animate-fade-in-up">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-purple-500/20 flex items-center justify-center">
            <Settings size={18} className="text-purple-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Tracker Settings</h2>
            <p className="text-xs text-gray-500">Configure accounts, milestones, and more</p>
          </div>
        </div>
      </div>

      {/* Message Toast */}
      {message && (
        <div className={`mb-4 p-3 rounded-xl flex justify-between items-center text-sm animate-fade-in-up ${
          message.type === 'success'
            ? 'bg-green-500/10 border border-green-500/20 text-green-400'
            : 'bg-red-500/10 border border-red-500/20 text-red-400'
        }`}>
          <span className="flex items-center gap-2">
            {message.type === 'success' ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
            {message.text}
          </span>
          <button onClick={() => setMessage(null)} className="ml-3 hover:text-white transition-colors">
            <X size={14} />
          </button>
        </div>
      )}

      <div className="max-w-2xl space-y-6">
        {/* Tracker Status */}
        <div className="glass-glow p-5 animate-fade-in-up" style={{ animationDelay: '80ms' }}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Activity size={14} className="text-purple-400" />
              <span className="text-xs font-bold uppercase tracking-[0.15em] text-gray-400">Tracker Status</span>
            </div>
            <span className={`px-3 py-1 rounded-lg text-xs font-medium border ${
              status?.running
                ? 'bg-green-500/10 text-green-400 border-green-500/20'
                : 'bg-red-500/10 text-red-400 border-red-500/20'
            }`}>
              <span className="flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${status?.running ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
                {status?.running ? 'Running' : 'Stopped'}
              </span>
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center mb-4">
            <div className="bg-[#12102a]/60 rounded-xl p-3 border border-[#2a2a4e]/20">
              <p className="text-2xl font-bold text-white">{status?.queuePosition ?? '-'}</p>
              <p className="text-[10px] uppercase tracking-wider text-gray-600 font-medium">Queue Position</p>
            </div>
            <div className="bg-[#12102a]/60 rounded-xl p-3 border border-[#2a2a4e]/20">
              <p className="text-2xl font-bold text-white">{status?.checksToday ?? '-'}</p>
              <p className="text-[10px] uppercase tracking-wider text-gray-600 font-medium">Checks Today</p>
            </div>
            <div className="bg-[#12102a]/60 rounded-xl p-3 border border-[#2a2a4e]/20">
              <p className="text-2xl font-bold text-purple-400">{settings?.accounts.length ?? '-'}</p>
              <p className="text-[10px] uppercase tracking-wider text-gray-600 font-medium">Accounts</p>
            </div>
          </div>

          <button
            onClick={restartTracker}
            className="w-full py-2.5 bg-[#12102a]/60 hover:bg-[#1e1a35] border border-[#2a2a4e]/30 hover:border-purple-500/30 rounded-xl text-sm font-medium text-gray-400 hover:text-white transition-all duration-200 flex items-center justify-center gap-2"
          >
            <RefreshCw size={14} /> Restart Tracker
          </button>
        </div>

        {/* Accounts List */}
        <div className="glass-static p-5 animate-fade-in-up" style={{ animationDelay: '160ms' }}>
          <div className="flex items-center gap-2 mb-4">
            <Users size={14} className="text-blue-400" />
            <span className="text-xs font-bold uppercase tracking-[0.15em] text-gray-400">
              Tracked Accounts ({settings?.accounts.length || 0})
            </span>
          </div>

          {/* Add Account */}
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={newAccount}
              onChange={(e) => setNewAccount(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addAccount()}
              placeholder="@username"
              className="flex-1 bg-[#12102a]/70 border border-[#2a2a4e]/50 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/40 focus:ring-1 focus:ring-purple-500/20 transition-all"
            />
            <button
              onClick={addAccount}
              disabled={saving || !newAccount.trim()}
              className="px-5 py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 rounded-xl text-sm font-medium text-white disabled:opacity-50 transition-all shadow-lg shadow-green-500/20 flex items-center gap-1.5"
            >
              <Plus size={14} /> Add
            </button>
          </div>

          {/* Account List */}
          <div className="space-y-1.5 max-h-96 overflow-y-auto">
            {settings?.accounts.map(handle => (
              <div
                key={handle}
                className="flex items-center justify-between py-2.5 px-3 bg-[#12102a]/60 rounded-xl text-sm border border-[#2a2a4e]/20 hover:border-[#2a2a4e]/50 transition-all duration-200 group"
              >
                <a
                  href={`https://instagram.com/${handle}`}
                  target="_blank"
                  className="text-purple-400 hover:text-purple-300 font-medium transition-colors"
                >
                  @{handle}
                </a>
                <button
                  onClick={() => removeAccount(handle)}
                  className="text-gray-700 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Milestone Settings */}
        <div className="glass-static p-5 animate-fade-in-up" style={{ animationDelay: '240ms' }}>
          <div className="flex items-center gap-2 mb-4">
            <Zap size={14} className="text-yellow-400" />
            <span className="text-xs font-bold uppercase tracking-[0.15em] text-gray-400">Milestone Alerts</span>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.15em] text-gray-500 font-bold mb-2">Follower Milestones</p>
              <div className="flex flex-wrap gap-2">
                {settings?.followerMilestones.map(m => (
                  <span key={m} className="bg-purple-500/15 text-purple-400 px-3 py-1.5 rounded-lg text-sm font-medium border border-purple-500/20">
                    {m.toLocaleString()}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-[0.15em] text-gray-500 font-bold mb-2">View Milestones</p>
              <div className="flex flex-wrap gap-2">
                {settings?.viewMilestones.map(m => (
                  <span key={m} className="bg-blue-500/15 text-blue-400 px-3 py-1.5 rounded-lg text-sm font-medium border border-blue-500/20">
                    {m.toLocaleString()}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Help */}
        <div className="text-center text-gray-600 text-xs py-4 animate-fade-in">
          <p>Tracker checks each account every ~20 min in rotation</p>
          <p className="mt-1">Changes take effect on next check cycle</p>
        </div>
      </div>
    </DashboardLayout>
  );
}
