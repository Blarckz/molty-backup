'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Settings {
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
  const [settings, setSettings] = useState<Settings | null>(null);
  const [status, setStatus] = useState<TrackerStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [newAccount, setNewAccount] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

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
    } catch (err) {
      console.error('Failed to load:', err);
    } finally {
      setLoading(false);
    }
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
      setMessage('Account already in list');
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
      setMessage('Account added!');
    } catch (err) {
      setMessage('Failed to add account');
    } finally {
      setSaving(false);
    }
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
      setMessage('Account removed');
    } catch (err) {
      setMessage('Failed to remove account');
    } finally {
      setSaving(false);
    }
  };

  const restartTracker = async () => {
    if (!confirm('Restart the IG tracker? Current operation will be interrupted.')) return;
    
    try {
      await fetch('/api/ig-tracker/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'restart' }),
      });
      setMessage('Tracker restarting...');
      setTimeout(fetchStatus, 5000);
    } catch (err) {
      setMessage('Failed to restart');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white p-6">
        <div className="max-w-2xl mx-auto animate-pulse space-y-4">
          <div className="h-8 bg-gray-800 rounded w-48"></div>
          <div className="h-64 bg-gray-800 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#0a0a0a]/95 backdrop-blur border-b border-gray-800/50">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/ig-tracker" className="text-gray-400 hover:text-white">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <h1 className="text-lg font-semibold">⚙️ Tracker Settings</h1>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Message */}
        {message && (
          <div className="bg-blue-500/20 border border-blue-500/30 rounded-xl p-3 text-sm text-center">
            {message}
          </div>
        )}

        {/* Tracker Status */}
        <div className="bg-gray-800/30 rounded-2xl p-5 border border-gray-700/30">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Tracker Status</h2>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
              status?.running ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
            }`}>
              {status?.running ? '● Running' : '○ Stopped'}
            </span>
          </div>
          
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold">{status?.queuePosition ?? '-'}</p>
              <p className="text-xs text-gray-500">Queue Position</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{status?.checksToday ?? '-'}</p>
              <p className="text-xs text-gray-500">Checks Today</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{settings?.accounts.length ?? '-'}</p>
              <p className="text-xs text-gray-500">Accounts</p>
            </div>
          </div>

          <button
            onClick={restartTracker}
            className="mt-4 w-full py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm"
          >
            🔄 Restart Tracker
          </button>
        </div>

        {/* Accounts List */}
        <div className="bg-gray-800/30 rounded-2xl p-5 border border-gray-700/30">
          <h2 className="font-semibold mb-4">Tracked Accounts ({settings?.accounts.length || 0})</h2>
          
          {/* Add Account */}
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={newAccount}
              onChange={(e) => setNewAccount(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addAccount()}
              placeholder="@username"
              className="flex-1 bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-blue-500"
            />
            <button
              onClick={addAccount}
              disabled={saving || !newAccount.trim()}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium disabled:opacity-50"
            >
              Add
            </button>
          </div>

          {/* Account List */}
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {settings?.accounts.map(handle => (
              <div 
                key={handle}
                className="flex items-center justify-between py-2 px-3 bg-gray-800/30 rounded-lg"
              >
                <a 
                  href={`https://instagram.com/${handle}`}
                  target="_blank"
                  className="text-blue-400 hover:underline"
                >
                  @{handle}
                </a>
                <button
                  onClick={() => removeAccount(handle)}
                  className="text-gray-500 hover:text-red-400 text-sm"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Milestone Settings */}
        <div className="bg-gray-800/30 rounded-2xl p-5 border border-gray-700/30">
          <h2 className="font-semibold mb-4">Milestone Alerts</h2>
          
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-400 mb-2">Follower Milestones</p>
              <div className="flex flex-wrap gap-2">
                {settings?.followerMilestones.map(m => (
                  <span key={m} className="bg-purple-500/20 text-purple-400 px-3 py-1 rounded-full text-sm">
                    {m.toLocaleString()}
                  </span>
                ))}
              </div>
            </div>
            
            <div>
              <p className="text-sm text-gray-400 mb-2">View Milestones</p>
              <div className="flex flex-wrap gap-2">
                {settings?.viewMilestones.map(m => (
                  <span key={m} className="bg-blue-500/20 text-blue-400 px-3 py-1 rounded-full text-sm">
                    {m.toLocaleString()}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Help */}
        <div className="text-center text-gray-500 text-xs py-4">
          <p>Tracker checks each account every ~20 min in rotation</p>
          <p className="mt-1">Changes take effect on next check cycle</p>
        </div>
      </main>
    </div>
  );
}
