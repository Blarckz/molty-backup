'use client';

import { useEffect, useState } from 'react';
import { Smartphone, RefreshCw, Wifi, WifiOff, ShieldAlert, Battery, Monitor, Camera } from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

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
    const interval = setInterval(fetchDevices, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchDevices = async () => {
    try {
      const res = await fetch('/api/phone-farm/devices');
      const json = await res.json();
      setDevices(json.devices || []);
    } catch (err) { console.error('Failed to load:', err); }
    finally { setLoading(false); setRefreshing(false); }
  };

  const refresh = () => { setRefreshing(true); fetchDevices(); };

  const sendCommand = async (serial: string, command: string) => {
    try {
      await fetch('/api/phone-farm/command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serial, command })
      });
      setTimeout(fetchDevices, 2000);
    } catch (err) { console.error('Command failed:', err); }
  };

  const onlineCount = devices.filter(d => d.status === 'online').length;
  const offlineCount = devices.filter(d => d.status === 'offline').length;
  const unauthCount = devices.filter(d => d.status === 'unauthorized').length;

  return (
    <DashboardLayout title="Phone Farm" subtitle={`${onlineCount} online • ${offlineCount} offline`}>
      {/* Refresh button */}
      <div className="flex justify-end mb-4">
        <button onClick={refresh} disabled={refreshing}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium glass transition-all ${refreshing ? 'opacity-50' : 'hover:text-purple-300'} text-gray-400`}>
          <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3 mb-6 stagger">
        {[
          { label: 'Online', value: onlineCount, icon: Wifi, color: 'green' },
          { label: 'Offline', value: offlineCount, icon: WifiOff, color: 'red' },
          { label: 'Unauthorized', value: unauthCount, icon: ShieldAlert, color: 'yellow' },
        ].map((s, i) => {
          const colors: Record<string, string> = {
            green: 'text-green-400 bg-green-500/10 border-green-500/20',
            red: 'text-red-400 bg-red-500/10 border-red-500/20',
            yellow: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
          };
          const Icon = s.icon;
          return (
            <div key={i} className={`glass p-4 text-center animate-fade-in-up border ${colors[s.color]}`}>
              <Icon size={20} className={`mx-auto mb-2 ${colors[s.color].split(' ')[0]}`} />
              <p className={`text-2xl font-bold ${colors[s.color].split(' ')[0]}`}>{s.value}</p>
              <p className={`text-[10px] ${colors[s.color].split(' ')[0]} opacity-70`}>{s.label}</p>
            </div>
          );
        })}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* No Devices */}
      {!loading && devices.length === 0 && (
        <div className="glass-static p-12 text-center animate-fade-in">
          <Smartphone size={40} className="text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">No devices detected</p>
          <p className="text-xs text-gray-600 mt-2">Connect phones via USB with ADB debugging enabled</p>
        </div>
      )}

      {/* Device Grid */}
      {!loading && devices.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 stagger">
          {devices.map((device, i) => {
            const statusColor = device.status === 'online' ? 'border-green-500/20' : device.status === 'unauthorized' ? 'border-yellow-500/20' : 'border-red-500/20';
            const dotColor = device.status === 'online' ? 'bg-green-500' : device.status === 'unauthorized' ? 'bg-yellow-500' : 'bg-red-500';
            return (
              <div key={device.serial} className={`glass p-4 animate-fade-in-up border ${statusColor}`}>
                {/* Header */}
                <div className="flex items-center gap-2 mb-3">
                  <Smartphone size={18} className="text-gray-400" />
                  <span className={`w-2 h-2 rounded-full ${dotColor}`} />
                </div>

                {/* Info */}
                <p className="text-sm font-medium text-white truncate">{device.model || `Device ${i + 1}`}</p>
                <p className="text-[10px] text-gray-600 truncate font-mono mb-3">{device.serial}</p>

                {/* Battery */}
                {device.battery !== undefined && (
                  <div className="flex items-center gap-2 mb-3">
                    <Battery size={12} className="text-gray-500" />
                    <div className="flex-1 h-1.5 bg-[var(--bg-base)] rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${
                        device.battery > 50 ? 'bg-green-500' : device.battery > 20 ? 'bg-yellow-500' : 'bg-red-500'
                      }`} style={{ width: `${device.battery}%` }} />
                    </div>
                    <span className="text-[10px] text-gray-500 font-mono">{device.battery}%</span>
                  </div>
                )}

                {/* Current App */}
                {device.app && (
                  <p className="text-[10px] text-gray-600 truncate mb-3">📲 {device.app}</p>
                )}

                {/* Actions */}
                {device.status === 'online' && (
                  <div className="flex gap-2">
                    <button onClick={() => sendCommand(device.serial, 'screen-on')}
                      className="flex-1 flex items-center justify-center gap-1 text-[10px] bg-white/[.04] hover:bg-white/[.08] border border-[var(--border-muted)] px-2 py-1.5 rounded-lg text-gray-400 hover:text-white transition-all">
                      <Monitor size={10} /> Screen
                    </button>
                    <button onClick={() => sendCommand(device.serial, 'screenshot')}
                      className="flex-1 flex items-center justify-center gap-1 text-[10px] bg-white/[.04] hover:bg-white/[.08] border border-[var(--border-muted)] px-2 py-1.5 rounded-lg text-gray-400 hover:text-white transition-all">
                      <Camera size={10} /> Capture
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Guide */}
      <div className="glass-static p-5 mt-6 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
        <h3 className="text-sm font-semibold text-white mb-3">📚 Quick Guide</h3>
        <ul className="space-y-1.5 text-xs text-gray-500">
          <li>• Connect phones via USB to the server</li>
          <li>• Enable USB debugging in Developer Options</li>
          <li>• Accept the RSA key prompt on each phone</li>
          <li>• Use QtScrcpy for multi-phone control via screen mirror</li>
        </ul>
      </div>
    </DashboardLayout>
  );
}
