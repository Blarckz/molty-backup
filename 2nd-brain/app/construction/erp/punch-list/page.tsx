'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Plus,
  CheckCircle,
  Circle,
  Clock,
  AlertTriangle,
  Camera,
  User,
  MapPin,
  Filter,
  Search,
  ChevronDown,
  ChevronRight,
  MoreHorizontal,
  XCircle
} from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

type Project = {
  id: string;
  name: string;
  shortCode: string;
};

type PunchItem = {
  id: string;
  projectId: string;
  number: number;
  location: string;
  description: string;
  category: 'finish' | 'electrical' | 'plumbing' | 'hvac' | 'structural' | 'safety' | 'cleanup' | 'other';
  priority: 'low' | 'normal' | 'high' | 'critical';
  status: 'open' | 'in_progress' | 'completed' | 'verified';
  assignedTo?: string;
  reportedBy: string;
  reportedDate: string;
  dueDate?: string;
  completedDate?: string;
  verifiedDate?: string;
  verifiedBy?: string;
  photos?: number;
  notes?: string;
};

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('hr-HR', {
    month: 'short',
    day: 'numeric'
  });
}

export default function PunchListPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [items, setItems] = useState<PunchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('open');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [groupBy, setGroupBy] = useState<'location' | 'category' | 'assignee'>('location');

  useEffect(() => {
    setTimeout(() => {
      const mockProjects: Project[] = [
        { id: 'dnj', name: 'Osnovna škola Dunjkovec', shortCode: 'DNJ' },
        { id: 'vrt', name: 'Osnovna škola Vratišinec', shortCode: 'VRT' },
        { id: 'ljub', name: 'Vrtić Ljubeščica', shortCode: 'LJUB' },
      ];

      const mockItems: PunchItem[] = [
        {
          id: 'pi_1',
          projectId: 'ljub',
          number: 1,
          location: 'Room 101 - Classroom',
          description: 'Paint touch-up needed on west wall corner',
          category: 'finish',
          priority: 'low',
          status: 'open',
          assignedTo: 'Bojadiser d.o.o.',
          reportedBy: 'Nadzor',
          reportedDate: '2026-02-01',
          photos: 2
        },
        {
          id: 'pi_2',
          projectId: 'ljub',
          number: 2,
          location: 'Room 101 - Classroom',
          description: 'Light switch plate missing',
          category: 'electrical',
          priority: 'normal',
          status: 'in_progress',
          assignedTo: 'ElektroServis',
          reportedBy: 'Nadzor',
          reportedDate: '2026-02-01',
          dueDate: '2026-02-10',
          notes: 'Parts ordered, arriving Feb 8'
        },
        {
          id: 'pi_3',
          projectId: 'ljub',
          number: 3,
          location: 'Room 102 - Bathroom',
          description: 'Sink drain leaking',
          category: 'plumbing',
          priority: 'high',
          status: 'completed',
          assignedTo: 'VoDoKom',
          reportedBy: 'Inspector',
          reportedDate: '2026-01-28',
          completedDate: '2026-02-02',
          photos: 3
        },
        {
          id: 'pi_4',
          projectId: 'ljub',
          number: 4,
          location: 'Room 102 - Bathroom',
          description: 'Toilet not properly secured',
          category: 'plumbing',
          priority: 'high',
          status: 'verified',
          assignedTo: 'VoDoKom',
          reportedBy: 'Inspector',
          reportedDate: '2026-01-28',
          completedDate: '2026-01-30',
          verifiedDate: '2026-02-01',
          verifiedBy: 'Nadzor'
        },
        {
          id: 'pi_5',
          projectId: 'ljub',
          number: 5,
          location: 'Hallway A',
          description: 'Emergency exit sign not illuminated',
          category: 'safety',
          priority: 'critical',
          status: 'open',
          assignedTo: 'ElektroServis',
          reportedBy: 'Inspector',
          reportedDate: '2026-02-03',
          dueDate: '2026-02-05'
        },
        {
          id: 'pi_6',
          projectId: 'ljub',
          number: 6,
          location: 'Hallway A',
          description: 'Floor tile chip near entrance',
          category: 'finish',
          priority: 'normal',
          status: 'open',
          assignedTo: 'Keramičar',
          reportedBy: 'Petar',
          reportedDate: '2026-02-02',
          photos: 1
        },
        {
          id: 'pi_7',
          projectId: 'ljub',
          number: 7,
          location: 'HVAC Room',
          description: 'Ventilation unit vibration excessive',
          category: 'hvac',
          priority: 'high',
          status: 'in_progress',
          assignedTo: 'KlimaServis',
          reportedBy: 'Inspector',
          reportedDate: '2026-02-01',
          notes: 'Technician scheduled for Feb 6'
        },
        {
          id: 'pi_8',
          projectId: 'ljub',
          number: 8,
          location: 'Exterior - South',
          description: 'Construction debris to be removed',
          category: 'cleanup',
          priority: 'normal',
          status: 'open',
          reportedBy: 'Petar',
          reportedDate: '2026-02-03'
        },
        {
          id: 'pi_9',
          projectId: 'dnj',
          number: 1,
          location: 'Second Floor - East Wing',
          description: 'Ceiling grid misaligned',
          category: 'finish',
          priority: 'normal',
          status: 'open',
          assignedTo: 'Stropovi d.o.o.',
          reportedBy: 'Nadzor',
          reportedDate: '2026-02-03',
          photos: 2
        },
        {
          id: 'pi_10',
          projectId: 'dnj',
          number: 2,
          location: 'Ground Floor - Entry',
          description: 'Door closer adjustment needed',
          category: 'other',
          priority: 'low',
          status: 'completed',
          assignedTo: 'Stolar',
          reportedBy: 'Petar',
          reportedDate: '2026-02-01',
          completedDate: '2026-02-03'
        }
      ];

      setProjects(mockProjects);
      setItems(mockItems);
      setLoading(false);
    }, 300);
  }, []);

  const filteredItems = items.filter(item => {
    if (selectedProject !== 'all' && item.projectId !== selectedProject) return false;
    if (filterStatus !== 'all' && item.status !== filterStatus) return false;
    if (filterCategory !== 'all' && item.category !== filterCategory) return false;
    if (searchQuery && 
        !item.description.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !item.location.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  // Group items
  const groupedItems = filteredItems.reduce((acc, item) => {
    let key: string;
    switch (groupBy) {
      case 'category': key = item.category; break;
      case 'assignee': key = item.assignedTo || 'Unassigned'; break;
      default: key = item.location;
    }
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {} as Record<string, PunchItem[]>);

  const openCount = items.filter(i => i.status === 'open').length;
  const inProgressCount = items.filter(i => i.status === 'in_progress').length;
  const completedCount = items.filter(i => i.status === 'completed' || i.status === 'verified').length;
  const criticalCount = items.filter(i => i.priority === 'critical' && i.status !== 'completed' && i.status !== 'verified').length;

  const getStatusIcon = (status: PunchItem['status']) => {
    switch (status) {
      case 'open': return <Circle size={16} className="text-[var(--text-secondary)]" />;
      case 'in_progress': return <Clock size={16} className="text-yellow-400" />;
      case 'completed': return <CheckCircle size={16} className="text-blue-400" />;
      case 'verified': return <CheckCircle size={16} className="text-green-400" />;
    }
  };

  const getPriorityBadge = (priority: PunchItem['priority']) => {
    const styles: Record<string, string> = {
      low: 'bg-white/[0.05] text-[var(--text-secondary)]',
      normal: 'bg-blue-500/20 text-blue-400',
      high: 'bg-orange-500/20 text-orange-400',
      critical: 'bg-red-500/20 text-red-400'
    };
    return styles[priority] || styles.normal;
  };

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      finish: 'Finishing',
      electrical: 'Electrical',
      plumbing: 'Plumbing',
      hvac: 'HVAC',
      structural: 'Structural',
      safety: 'Safety',
      cleanup: 'Cleanup',
      other: 'Other'
    };
    return labels[category] || category;
  };

  const toggleItemStatus = (itemId: string) => {
    setItems(items.map(item => {
      if (item.id !== itemId) return item;
      const statusOrder: PunchItem['status'][] = ['open', 'in_progress', 'completed', 'verified'];
      const currentIndex = statusOrder.indexOf(item.status);
      const nextStatus = statusOrder[(currentIndex + 1) % statusOrder.length];
      return { 
        ...item, 
        status: nextStatus,
        completedDate: nextStatus === 'completed' ? new Date().toISOString().split('T')[0] : item.completedDate,
        verifiedDate: nextStatus === 'verified' ? new Date().toISOString().split('T')[0] : item.verifiedDate
      };
    }));
  };

  if (loading) {
    return (
      <DashboardLayout title="Punch List" subtitle="Track items for completion before close-out">
        <div className="text-[var(--text-secondary)]">Loading...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Punch List" subtitle="Track items for completion before close-out">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            
            <h1 className="text-xl font-semibold text-white">Punch List</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">Track items for completion before close-out</p>
          </div>
          
          <button className="flex items-center gap-2 px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-lg text-sm">
            <Plus size={16} />
            Add Item
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4">
            <div className="text-xs text-[var(--text-secondary)] uppercase mb-1">Open</div>
            <div className="text-2xl font-semibold text-white">{openCount}</div>
          </div>
          <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4">
            <div className="text-xs text-yellow-400 uppercase mb-1">In Progress</div>
            <div className="text-2xl font-semibold text-yellow-400">{inProgressCount}</div>
          </div>
          <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4">
            <div className="text-xs text-green-400 uppercase mb-1">Completed</div>
            <div className="text-2xl font-semibold text-green-400">{completedCount}</div>
          </div>
          <div className="bg-white/[0.03] border border-red-500/30 rounded-lg p-4">
            <div className="text-xs text-red-400 uppercase mb-1">Critical</div>
            <div className="text-2xl font-semibold text-red-400">{criticalCount}</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4 mb-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-[11px] text-[var(--text-secondary)]" />
              <input
                type="text"
                placeholder="Search..."
                className="pl-9 pr-4 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-md text-[var(--text-secondary)] text-sm w-48"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <select 
              className="px-3 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-md text-[var(--text-secondary)] text-sm"
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
            >
              <option value="all">All Projects</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.shortCode}</option>
              ))}
            </select>
            
            <select 
              className="px-3 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-md text-[var(--text-secondary)] text-sm"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="verified">Verified</option>
            </select>
            
            <select 
              className="px-3 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-md text-[var(--text-secondary)] text-sm"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="all">All Categories</option>
              <option value="finish">Finishing</option>
              <option value="electrical">Electrical</option>
              <option value="plumbing">Plumbing</option>
              <option value="hvac">HVAC</option>
              <option value="safety">Safety</option>
              <option value="cleanup">Cleanup</option>
              <option value="other">Other</option>
            </select>
            
            <div className="ml-auto flex items-center gap-2 text-sm text-[var(--text-secondary)]">
              <span>Group by:</span>
              <select 
                className="px-2 py-1 bg-transparent border border-[#2a2a4e]/60 rounded text-[var(--text-secondary)] text-sm"
                value={groupBy}
                onChange={(e) => setGroupBy(e.target.value as any)}
              >
                <option value="location">Location</option>
                <option value="category">Category</option>
                <option value="assignee">Assignee</option>
              </select>
            </div>
          </div>
        </div>

        {/* Grouped Items */}
        <div className="space-y-6">
          {Object.entries(groupedItems).map(([group, groupItems]) => (
            <div key={group} className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg overflow-hidden">
              <div className="px-4 py-3 bg-white/[0.05] flex items-center justify-between">
                <h3 className="text-sm font-medium text-white flex items-center gap-2">
                  {groupBy === 'location' && <MapPin size={14} />}
                  {groupBy === 'category' && getCategoryLabel(group)}
                  {groupBy !== 'category' && group}
                </h3>
                <span className="text-xs text-[var(--text-secondary)]">{groupItems.length} items</span>
              </div>
              
              <div className="divide-y divide-[#21262d]">
                {groupItems.map(item => (
                  <div key={item.id} className="p-4 hover:bg-white/[0.05]/30">
                    <div className="flex items-start gap-3">
                      <button 
                        onClick={() => toggleItemStatus(item.id)}
                        className="mt-0.5 flex-shrink-0"
                      >
                        {getStatusIcon(item.status)}
                      </button>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-mono text-[var(--text-secondary)]">
                            #{item.number}
                          </span>
                          <span className={`px-1.5 py-0.5 rounded text-xs ${getPriorityBadge(item.priority)}`}>
                            {item.priority}
                          </span>
                          <span className="text-xs text-[var(--text-muted)] px-1.5 py-0.5 rounded bg-white/[0.05]">
                            {getCategoryLabel(item.category)}
                          </span>
                        </div>
                        
                        <p className={`text-sm ${item.status === 'verified' ? 'text-[var(--text-secondary)] line-through' : 'text-[var(--text-secondary)]'}`}>
                          {item.description}
                        </p>
                        
                        <div className="flex items-center gap-4 mt-2 text-xs text-[var(--text-muted)]">
                          {groupBy !== 'location' && (
                            <span className="flex items-center gap-1">
                              <MapPin size={12} />
                              {item.location}
                            </span>
                          )}
                          {item.assignedTo && groupBy !== 'assignee' && (
                            <span className="flex items-center gap-1">
                              <User size={12} />
                              {item.assignedTo}
                            </span>
                          )}
                          {item.dueDate && (
                            <span className={new Date(item.dueDate) < new Date() && item.status !== 'completed' && item.status !== 'verified' ? 'text-red-400' : ''}>
                              Due: {formatDate(item.dueDate)}
                            </span>
                          )}
                          {item.photos && item.photos > 0 && (
                            <span className="flex items-center gap-1">
                              <Camera size={12} />
                              {item.photos}
                            </span>
                          )}
                        </div>
                        
                        {item.notes && (
                          <div className="mt-2 text-xs text-[var(--text-secondary)] italic">
                            Note: {item.notes}
                          </div>
                        )}
                      </div>
                      
                      <button className="text-[var(--text-secondary)] hover:text-white p-1">
                        <MoreHorizontal size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        
        {filteredItems.length === 0 && (
          <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-8 text-center">
            <CheckCircle size={32} className="mx-auto mb-3 text-green-400" />
            <p className="text-[var(--text-secondary)]">No punch list items found</p>
            <p className="text-sm text-[var(--text-secondary)] mt-1">All clear or adjust your filters</p>
          </div>
        )}
    </DashboardLayout>
  );
}