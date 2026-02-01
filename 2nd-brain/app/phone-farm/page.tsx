'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Device {
  serial: string;
  model?: string;
  status: 'online' | 'offline' | 'unauthorized';
  battery?: number;
  screen?: boolean;
  app?: string;
}

export default function PhoneFarmPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchDevices();
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchDevices, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchDevices = async () => {
    try {
      const res = await fetch('/api/phone-farm/devices');
      const json = await res.json();
      setDevices(json.devices || []);
    } catch (err) {
      console.error('Failed to load:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const refresh = () => {
    setRefreshing(true);
    fetchDevices();
  };

  const sendCommand = async (serial: string, command: string) => {
    try {
      await fetch('/api/phone-farm/command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serial, command })
      });
      // Refresh after command
      setTimeout(fetchDevices, 2000);
    } catch (err) {
      console.error('Command failed:', err);
    }
  };

  const onlineCount = devices.filter(d => d.status === 'online').length;
  const offlineCount = devices.filter(d => d.status === 'offline').length;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white p-6">
        <div className="max-w-4xl mx-auto animate-pulse space-y-4">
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
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📱</span>
            <div>
              <h1 className="text-lg font-bold">Phone Farm</h1>
              <p className="text-xs text-gray-500">
                {onlineCount} online • {offlineCount} offline
              </p>
            </div>
          </div>
          
          <button 
            onClick={refresh}
            disabled={refreshing}
            className={`p-2 rounded-lg bg-gray-800 hover:bg-gray-700 ${refreshing ? 'opacity-50' : ''}`}
          >
            <svg className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-4 text-center">
            <p className="text-3xl font-bold text-green-400">{onlineCount}</p>
            <p className="text-sm text-green-400/70">Online</p>
          </div>
          <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 text-center">
            <p className="text-3xl font-bold text-red-400">{offlineCount}</p>
            <p className="text-sm text-red-400/70">Offline</p>
          </div>
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-4 text-center">
            <p className="text-3xl font-bold text-yellow-400">{devices.filter(d => d.status === 'unauthorized').length}</p>
            <p className="text-sm text-yellow-400/70">Unauthorized</p>
          </div>
        </div>

        {/* No Devices */}
        {devices.length === 0 && (
          <div className="text-center py-16 bg-gray-800/20 rounded-2xl">
            <p className="text-4xl mb-4">📱</p>
            <p className="text-gray-400">No devices detected</p>
            <p className="text-sm text-gray-600 mt-2">
              Connect phones via USB with ADB debugging enabled
            </p>
          </div>
        )}

        {/* Device Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {devices.map((device, i) => (
            <div 
              key={device.serial}
              className={`rounded-2xl p-4 border transition-all ${
                device.status === 'online' 
                  ? 'bg-gray-800/30 border-gray-700/30' 
                  : device.status === 'unauthorized'
                    ? 'bg-yellow-500/10 border-yellow-500/30'
                    : 'bg-red-500/10 border-red-500/30'
              }`}
            >
              {/* Device Icon */}
              <div className="flex items-center gap-2 mb-3">
                <span className="text-2xl">
                  {device.status === 'online' ? '📱' : device.status === 'unauthorized' ? '🔓' : '💀'}
                </span>
                <span className={`w-2 h-2 rounded-full ${
                  device.status === 'online' ? 'bg-green-500' : 
                  device.status === 'unauthorized' ? 'bg-yellow-500' : 'bg-red-500'
                }`} />
              </div>

              {/* Device Info */}
              <p className="font-medium truncate">{device.model || `Device ${i + 1}`}</p>
              <p className="text-xs text-gray-500 truncate mb-3">{device.serial}</p>

              {/* Battery */}
              {device.battery !== undefined && (
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs">🔋</span>
                  <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${
                        device.battery > 50 ? 'bg-green-500' :
                        device.battery > 20 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${device.battery}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-400">{device.battery}%</span>
                </div>
              )}

              {/* Current App */}
              {device.app && (
                <p className="text-xs text-gray-500 truncate mb-3">
                  📲 {device.app}
                </p>
              )}

              {/* Quick Actions */}
              {device.status === 'online' && (
                <div className="flex gap-2">
                  <button 
                    onClick={() => sendCommand(device.serial, 'screen-on')}
                    className="flex-1 text-xs bg-gray-700 hover:bg-gray-600 px-2 py-1.5 rounded"
                  >
                    Screen On
                  </button>
                  <button 
                    onClick={() => sendCommand(device.serial, 'screenshot')}
                    className="flex-1 text-xs bg-gray-700 hover:bg-gray-600 px-2 py-1.5 rounded"
                  >
                    📷
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Help */}
        <div className="bg-gray-800/20 rounded-2xl p-5 border border-gray-700/30">
          <h3 className="font-semibold mb-3">📚 Quick Guide</h3>
          <ul className="space-y-2 text-sm text-gray-400">
            <li>• Connect phones via USB to the server</li>
            <li>• Enable USB debugging in Developer Options</li>
            <li>• Accept the RSA key prompt on each phone</li>
            <li>• Use QtScrcpy for multi-phone control via screen mirror</li>
          </ul>
        </div>
      </main>
    </div>
  );
}
