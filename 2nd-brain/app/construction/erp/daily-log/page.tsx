'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Plus,
  Calendar,
  Clock,
  Users,
  CloudRain,
  Sun,
  Cloud,
  CloudSnow,
  Truck,
  Package,
  AlertTriangle,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  FileText,
  Camera,
  Download
} from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

type Project = {
  id: string;
  name: string;
  shortCode: string;
};

type DailyLog = {
  id: string;
  projectId: string;
  date: string;
  weather: {
    condition: 'sunny' | 'cloudy' | 'rainy' | 'snow';
    tempHigh: number;
    tempLow: number;
    workableHours: number;
  };
  labor: {
    category: string;
    count: number;
    hours: number;
  }[];
  equipment: {
    name: string;
    hoursUsed: number;
    status: 'active' | 'idle' | 'maintenance';
  }[];
  materials: {
    name: string;
    quantity: number;
    unit: string;
    delivered: boolean;
  }[];
  workCompleted: string[];
  workPlanned: string[];
  delays: {
    description: string;
    hours: number;
    reason: string;
  }[];
  safety: {
    incidents: number;
    nearMisses: number;
    notes?: string;
  };
  visitors: string[];
  notes?: string;
  createdBy: string;
  photos?: number;
};

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('hr-HR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

export default function DailyLogPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<string>('dnj');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    setTimeout(() => {
      const mockProjects: Project[] = [
        { id: 'dnj', name: 'Osnovna škola Dunjkovec', shortCode: 'DNJ' },
        { id: 'vrt', name: 'Osnovna škola Vratišinec', shortCode: 'VRT' },
        { id: 'ljub', name: 'Vrtić Ljubeščica', shortCode: 'LJUB' },
      ];

      const mockLogs: DailyLog[] = [
        {
          id: 'log_1',
          projectId: 'dnj',
          date: '2026-02-03',
          weather: { condition: 'cloudy', tempHigh: 8, tempLow: 2, workableHours: 8 },
          labor: [
            { category: 'Concrete Workers', count: 8, hours: 64 },
            { category: 'Carpenters', count: 4, hours: 32 },
            { category: 'General Labor', count: 6, hours: 48 },
            { category: 'Electricians', count: 2, hours: 16 },
          ],
          equipment: [
            { name: 'Tower Crane', hoursUsed: 6, status: 'active' },
            { name: 'Concrete Pump', hoursUsed: 4, status: 'active' },
            { name: 'Excavator', hoursUsed: 0, status: 'idle' },
          ],
          materials: [
            { name: 'Concrete C25/30', quantity: 45, unit: 'm³', delivered: true },
            { name: 'Rebar Φ12', quantity: 2.5, unit: 't', delivered: true },
            { name: 'Formwork panels', quantity: 50, unit: 'pcs', delivered: false },
          ],
          workCompleted: [
            'Completed wall section B3-B5 (second floor)',
            'Installed electrical conduits in section A',
            'Prepared formwork for beam B6',
          ],
          workPlanned: [
            'Continue wall section B5-B7',
            'Pour beam B6',
            'Start electrical rough-in section B',
          ],
          delays: [
            { description: 'Formwork delivery delayed', hours: 2, reason: 'Supplier issue' },
          ],
          safety: { incidents: 0, nearMisses: 0 },
          visitors: ['Investor representative', 'Structural engineer'],
          notes: 'Good progress overall despite material delay.',
          createdBy: 'Petar',
          photos: 5
        },
        {
          id: 'log_2',
          projectId: 'dnj',
          date: '2026-02-02',
          weather: { condition: 'sunny', tempHigh: 10, tempLow: 3, workableHours: 8 },
          labor: [
            { category: 'Concrete Workers', count: 10, hours: 80 },
            { category: 'Carpenters', count: 4, hours: 32 },
            { category: 'General Labor', count: 5, hours: 40 },
          ],
          equipment: [
            { name: 'Tower Crane', hoursUsed: 7, status: 'active' },
            { name: 'Concrete Pump', hoursUsed: 6, status: 'active' },
          ],
          materials: [
            { name: 'Concrete C25/30', quantity: 60, unit: 'm³', delivered: true },
            { name: 'Rebar Φ12', quantity: 3, unit: 't', delivered: true },
          ],
          workCompleted: [
            'Completed wall section B1-B3 (second floor)',
            'Poured floor slab section C',
          ],
          workPlanned: [
            'Continue wall construction',
            'Start electrical rough-in',
          ],
          delays: [],
          safety: { incidents: 0, nearMisses: 1, notes: 'Worker almost tripped on debris - area cleaned immediately' },
          visitors: [],
          createdBy: 'Petar',
          photos: 8
        },
        {
          id: 'log_3',
          projectId: 'vrt',
          date: '2026-02-03',
          weather: { condition: 'cloudy', tempHigh: 7, tempLow: 1, workableHours: 8 },
          labor: [
            { category: 'Concrete Workers', count: 6, hours: 48 },
            { category: 'General Labor', count: 4, hours: 32 },
          ],
          equipment: [
            { name: 'Excavator', hoursUsed: 4, status: 'active' },
            { name: 'Dump Truck', hoursUsed: 6, status: 'active' },
          ],
          materials: [
            { name: 'Gravel', quantity: 30, unit: 'm³', delivered: true },
            { name: 'Sand', quantity: 15, unit: 'm³', delivered: true },
          ],
          workCompleted: [
            'Completed site preparation for east wing',
            'Installed drainage pipes',
          ],
          workPlanned: [
            'Start foundation excavation',
            'Continue drainage work',
          ],
          delays: [],
          safety: { incidents: 0, nearMisses: 0 },
          visitors: ['Building inspector'],
          createdBy: 'Ivan',
          photos: 3
        }
      ];

      setProjects(mockProjects);
      setLogs(mockLogs);
      setLoading(false);
    }, 300);
  }, []);

  const currentLog = logs.find(l => l.projectId === selectedProject && l.date === selectedDate);
  
  const navigateDate = (direction: 'prev' | 'next') => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + (direction === 'next' ? 1 : -1));
    setSelectedDate(current.toISOString().split('T')[0]);
  };

  const weatherIcon = (condition: string) => {
    switch (condition) {
      case 'sunny': return <Sun size={24} className="text-yellow-400" />;
      case 'cloudy': return <Cloud size={24} className="text-[var(--text-secondary)]" />;
      case 'rainy': return <CloudRain size={24} className="text-blue-400" />;
      case 'snow': return <CloudSnow size={24} className="text-white" />;
      default: return <Cloud size={24} className="text-[var(--text-secondary)]" />;
    }
  };

  const totalLabor = currentLog?.labor.reduce((sum, l) => sum + l.count, 0) || 0;
  const totalHours = currentLog?.labor.reduce((sum, l) => sum + l.hours, 0) || 0;

  if (loading) {
    return (
      <DashboardLayout title="Daily Site Log" subtitle="Daily construction diary and records">
        <div className="text-[var(--text-secondary)]">Loading...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Daily Site Log" subtitle="Daily construction diary and records">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            
            <h1 className="text-xl font-semibold text-white">Daily Site Log</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">Daily construction diary and records</p>
          </div>
          
          <button className="flex items-center gap-2 px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-lg text-sm">
            <Plus size={16} />
            New Entry
          </button>
        </div>

        {/* Date & Project Navigation */}
        <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <select 
              className="px-3 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-md text-[var(--text-secondary)] text-sm"
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
            >
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.shortCode} - {p.name}</option>
              ))}
            </select>
            
            <div className="flex items-center gap-2">
              <button 
                onClick={() => navigateDate('prev')}
                className="p-2 bg-transparent border border-[#2a2a4e]/60 rounded-md text-[var(--text-secondary)] hover:text-white"
              >
                <ChevronLeft size={16} />
              </button>
              
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-md text-[var(--text-secondary)] text-sm"
              />
              
              <button 
                onClick={() => navigateDate('next')}
                className="p-2 bg-transparent border border-[#2a2a4e]/60 rounded-md text-[var(--text-secondary)] hover:text-white"
              >
                <ChevronRight size={16} />
              </button>
              
              <button 
                onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}
                className="px-3 py-2 bg-white/[0.05] hover:bg-white/[0.06] text-[var(--text-secondary)] rounded-md text-sm"
              >
                Today
              </button>
            </div>
          </div>
          
          <div className="mt-3 text-center text-white font-medium">
            {formatDate(selectedDate)}
          </div>
        </div>

        {currentLog ? (
          <div className="space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  {weatherIcon(currentLog.weather.condition)}
                </div>
                <div className="text-sm text-[var(--text-secondary)]">
                  {currentLog.weather.tempHigh}° / {currentLog.weather.tempLow}°
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  {currentLog.weather.workableHours}h workable
                </div>
              </div>
              
              <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4">
                <div className="flex items-center gap-2 text-[var(--text-secondary)] mb-1">
                  <Users size={16} />
                  <span className="text-xs uppercase">Labor</span>
                </div>
                <div className="text-xl font-semibold text-white">{totalLabor}</div>
                <div className="text-xs text-[var(--text-muted)]">{totalHours} man-hours</div>
              </div>
              
              <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4">
                <div className="flex items-center gap-2 text-[var(--text-secondary)] mb-1">
                  <Truck size={16} />
                  <span className="text-xs uppercase">Equipment</span>
                </div>
                <div className="text-xl font-semibold text-white">
                  {currentLog.equipment.filter(e => e.status === 'active').length}
                </div>
                <div className="text-xs text-[var(--text-muted)]">active units</div>
              </div>
              
              <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4">
                <div className="flex items-center gap-2 text-[var(--text-secondary)] mb-1">
                  <Package size={16} />
                  <span className="text-xs uppercase">Deliveries</span>
                </div>
                <div className="text-xl font-semibold text-white">
                  {currentLog.materials.filter(m => m.delivered).length}
                </div>
                <div className="text-xs text-[var(--text-muted)]">of {currentLog.materials.length} items</div>
              </div>
              
              <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4">
                <div className="flex items-center gap-2 text-[var(--text-secondary)] mb-1">
                  <AlertTriangle size={16} />
                  <span className="text-xs uppercase">Safety</span>
                </div>
                <div className={`text-xl font-semibold ${currentLog.safety.incidents > 0 ? 'text-red-400' : 'text-green-400'}`}>
                  {currentLog.safety.incidents === 0 ? '✓' : currentLog.safety.incidents}
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  {currentLog.safety.nearMisses} near miss{currentLog.safety.nearMisses !== 1 ? 'es' : ''}
                </div>
              </div>
            </div>

            {/* Work Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4">
                <h3 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
                  <CheckCircle size={16} className="text-green-400" />
                  Work Completed
                </h3>
                <ul className="space-y-2">
                  {currentLog.workCompleted.map((item, i) => (
                    <li key={i} className="text-sm text-[var(--text-secondary)] flex items-start gap-2">
                      <span className="text-green-400 mt-1">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4">
                <h3 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
                  <Clock size={16} className="text-blue-400" />
                  Planned for Tomorrow
                </h3>
                <ul className="space-y-2">
                  {currentLog.workPlanned.map((item, i) => (
                    <li key={i} className="text-sm text-[var(--text-secondary)] flex items-start gap-2">
                      <span className="text-blue-400 mt-1">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Labor Breakdown */}
            <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4">
              <h3 className="text-sm font-medium text-white mb-3">Labor Breakdown</h3>
              <div className="overflow-x-auto">
                <table className="w-full min-w-full">
                  <thead className="text-xs text-[var(--text-secondary)] uppercase">
                    <tr>
                      <th className="text-left py-2">Category</th>
                      <th className="text-right py-2">Workers</th>
                      <th className="text-right py-2">Hours</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {currentLog.labor.map((l, i) => (
                      <tr key={i} className="border-t border-[#2a2a4e]/45">
                        <td className="py-2 text-[var(--text-secondary)]">{l.category}</td>
                        <td className="py-2 text-right text-white">{l.count}</td>
                        <td className="py-2 text-right text-[var(--text-secondary)]">{l.hours}h</td>
                      </tr>
                    ))}
                    <tr className="border-t border-[#2a2a4e]/60 font-medium">
                      <td className="py-2 text-white">Total</td>
                      <td className="py-2 text-right text-white">{totalLabor}</td>
                      <td className="py-2 text-right text-white">{totalHours}h</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Delays */}
            {currentLog.delays.length > 0 && (
              <div className="bg-white/[0.03] border border-yellow-500/30 rounded-lg p-4">
                <h3 className="text-sm font-medium text-yellow-400 mb-3 flex items-center gap-2">
                  <AlertTriangle size={16} />
                  Delays Reported
                </h3>
                <div className="space-y-2">
                  {currentLog.delays.map((delay, i) => (
                    <div key={i} className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-sm text-[var(--text-secondary)]">{delay.description}</div>
                        <div className="text-xs text-[var(--text-secondary)]">Reason: {delay.reason}</div>
                      </div>
                      <div className="text-sm text-yellow-400 whitespace-nowrap">
                        -{delay.hours}h
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Notes & Actions */}
            {currentLog.notes && (
              <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4">
                <h3 className="text-sm font-medium text-white mb-2">Notes</h3>
                <p className="text-sm text-[var(--text-secondary)]">{currentLog.notes}</p>
              </div>
            )}

            {/* Footer Actions */}
            <div className="flex flex-wrap gap-3">
              <button className="px-4 py-2 bg-white/[0.05] hover:bg-white/[0.06] text-white rounded-lg text-sm flex items-center gap-2">
                <Camera size={16} />
                Photos ({currentLog.photos || 0})
              </button>
              <button className="px-4 py-2 bg-white/[0.05] hover:bg-white/[0.06] text-white rounded-lg text-sm flex items-center gap-2">
                <FileText size={16} />
                Edit Entry
              </button>
              <button className="px-4 py-2 bg-white/[0.05] hover:bg-white/[0.06] text-white rounded-lg text-sm flex items-center gap-2">
                <Download size={16} />
                Export PDF
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-8 text-center">
            <Calendar size={32} className="mx-auto mb-3 text-[var(--text-secondary)]" />
            <p className="text-[var(--text-secondary)] mb-2">No log entry for this date</p>
            <p className="text-sm text-[var(--text-secondary)] mb-4">Create a new entry to document site activities</p>
            <button className="px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-lg text-sm inline-flex items-center gap-2">
              <Plus size={16} />
              Create Entry
            </button>
          </div>
        )}
    </DashboardLayout>
  );
}