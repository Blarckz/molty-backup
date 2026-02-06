'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Plus,
  ClipboardCheck,
  CheckCircle,
  XCircle,
  AlertCircle,
  Calendar,
  User,
  Camera,
  FileText,
  Filter,
  Search,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

type Project = {
  id: string;
  name: string;
  shortCode: string;
};

type ChecklistItem = {
  id: string;
  description: string;
  status: 'pending' | 'pass' | 'fail' | 'na';
  notes?: string;
  photos?: string[];
};

type Inspection = {
  id: string;
  projectId: string;
  type: 'foundation' | 'framing' | 'electrical' | 'plumbing' | 'hvac' | 'final' | 'safety' | 'custom';
  title: string;
  scheduledDate: string;
  completedDate?: string;
  inspector: string;
  status: 'scheduled' | 'in_progress' | 'passed' | 'failed' | 'conditional';
  checklist: ChecklistItem[];
  overallNotes?: string;
  followUpRequired: boolean;
  followUpDate?: string;
};

function formatDate(dateString: string) {
  try {
    return new Date(dateString).toLocaleDateString('hr-HR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch (e) {
    return dateString;
  }
}

export default function InspectionsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [expandedInspection, setExpandedInspection] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    setTimeout(() => {
      const mockProjects: Project[] = [
        { id: 'dnj', name: 'Osnovna škola Dunjkovec', shortCode: 'DNJ' },
        { id: 'vrt', name: 'Osnovna škola Vratišinec', shortCode: 'VRT' },
        { id: 'ljub', name: 'Vrtić Ljubeščica', shortCode: 'LJUB' },
        { id: 'rud', name: 'Rudarska škola', shortCode: 'RUD' },
      ];

      const mockInspections: Inspection[] = [
        {
          id: 'insp_1',
          projectId: 'dnj',
          type: 'foundation',
          title: 'Foundation Inspection',
          scheduledDate: '2026-01-10',
          completedDate: '2026-01-10',
          inspector: 'Marko Horvat (Nadzor)',
          status: 'passed',
          checklist: [
            { id: 'c1', description: 'Concrete strength test results', status: 'pass', notes: 'C25/30 confirmed' },
            { id: 'c2', description: 'Rebar placement and coverage', status: 'pass' },
            { id: 'c3', description: 'Foundation dimensions per plan', status: 'pass' },
            { id: 'c4', description: 'Waterproofing membrane', status: 'pass' },
            { id: 'c5', description: 'Drainage system', status: 'pass' },
          ],
          overallNotes: 'Foundation work meets all specifications.',
          followUpRequired: false
        },
        {
          id: 'insp_2',
          projectId: 'dnj',
          type: 'framing',
          title: 'Structural Framing Inspection',
          scheduledDate: '2026-02-05',
          completedDate: '2026-02-05',
          inspector: 'Marko Horvat (Nadzor)',
          status: 'conditional',
          checklist: [
            { id: 'c1', description: 'Column alignment', status: 'pass' },
            { id: 'c2', description: 'Beam connections', status: 'pass' },
            { id: 'c3', description: 'Wall bracing', status: 'fail', notes: 'Additional bracing needed on west wall' },
            { id: 'c4', description: 'Floor level tolerance', status: 'pass' },
            { id: 'c5', description: 'Anchor bolt placement', status: 'pass' },
          ],
          overallNotes: 'Conditional pass - west wall bracing must be addressed before roofing.',
          followUpRequired: true,
          followUpDate: '2026-02-12'
        },
        {
          id: 'insp_3',
          projectId: 'dnj',
          type: 'electrical',
          title: 'Rough Electrical Inspection',
          scheduledDate: '2026-02-15',
          inspector: 'Ivan Novak (Elektro)',
          status: 'scheduled',
          checklist: [
            { id: 'c1', description: 'Wiring runs and routing', status: 'pending' },
            { id: 'c2', description: 'Junction boxes installed', status: 'pending' },
            { id: 'c3', description: 'Panel location and clearance', status: 'pending' },
            { id: 'c4', description: 'Grounding system', status: 'pending' },
            { id: 'c5', description: 'Circuit identification', status: 'pending' },
          ],
          followUpRequired: false
        },
        {
          id: 'insp_4',
          projectId: 'vrt',
          type: 'foundation',
          title: 'Foundation Inspection',
          scheduledDate: '2026-02-02',
          completedDate: '2026-02-02',
          inspector: 'Ana Kovač (Nadzor)',
          status: 'passed',
          checklist: [
            { id: 'c1', description: 'Concrete strength test results', status: 'pass' },
            { id: 'c2', description: 'Rebar placement and coverage', status: 'pass' },
            { id: 'c3', description: 'Foundation dimensions per plan', status: 'pass' },
            { id: 'c4', description: 'Waterproofing membrane', status: 'pass' },
          ],
          overallNotes: 'All items passed inspection.',
          followUpRequired: false
        },
        {
          id: 'insp_5',
          projectId: 'ljub',
          type: 'final',
          title: 'Final Building Inspection',
          scheduledDate: '2026-02-20',
          inspector: 'Državni Inspektor',
          status: 'scheduled',
          checklist: [
            { id: 'c1', description: 'Fire safety systems', status: 'pending' },
            { id: 'c2', description: 'Emergency exits and signage', status: 'pending' },
            { id: 'c3', description: 'HVAC commissioning', status: 'pending' },
            { id: 'c4', description: 'Accessibility compliance', status: 'pending' },
            { id: 'c5', description: 'Electrical certification', status: 'pending' },
            { id: 'c6', description: 'Plumbing certification', status: 'pending' },
            { id: 'c7', description: 'Final cleaning', status: 'pending' },
          ],
          followUpRequired: false
        },
        {
          id: 'insp_6',
          projectId: 'dnj',
          type: 'safety',
          title: 'Weekly Safety Inspection',
          scheduledDate: '2026-02-03',
          completedDate: '2026-02-03',
          inspector: 'Petar (ZNR)',
          status: 'passed',
          checklist: [
            { id: 'c1', description: 'PPE compliance', status: 'pass' },
            { id: 'c2', description: 'Scaffolding secure', status: 'pass' },
            { id: 'c3', description: 'Fall protection in place', status: 'pass' },
            { id: 'c4', description: 'Site cleanliness', status: 'pass' },
            { id: 'c5', description: 'Emergency equipment accessible', status: 'pass' },
          ],
          followUpRequired: false
        }
      ];

      setProjects(mockProjects);
      setInspections(mockInspections);
      setLoading(false);
    }, 300);
  }, []);

  const filteredInspections = inspections.filter(insp => {
    if (selectedProject !== 'all' && insp.projectId !== selectedProject) return false;
    if (filterStatus !== 'all' && insp.status !== filterStatus) return false;
    return true;
  }).sort((a, b) => new Date(b.scheduledDate).getTime() - new Date(a.scheduledDate).getTime());

  const upcomingCount = inspections.filter(i => i.status === 'scheduled').length;
  const passedCount = inspections.filter(i => i.status === 'passed').length;
  const failedCount = inspections.filter(i => i.status === 'failed' || i.status === 'conditional').length;

  const getStatusBadge = (status: Inspection['status']) => {
    const styles: Record<string, { class: string; icon: React.ReactNode }> = {
      scheduled: { class: 'bg-blue-500/20 text-blue-400', icon: <Calendar size={14} /> },
      in_progress: { class: 'bg-yellow-500/20 text-yellow-400', icon: <ClipboardCheck size={14} /> },
      passed: { class: 'bg-green-500/20 text-green-400', icon: <CheckCircle size={14} /> },
      failed: { class: 'bg-red-500/20 text-red-400', icon: <XCircle size={14} /> },
      conditional: { class: 'bg-orange-500/20 text-orange-400', icon: <AlertCircle size={14} /> }
    };
    return styles[status] || styles.scheduled;
  };

  const getItemStatusIcon = (status: ChecklistItem['status']) => {
    switch (status) {
      case 'pass': return <CheckCircle size={16} className="text-green-400" />;
      case 'fail': return <XCircle size={16} className="text-red-400" />;
      case 'na': return <span className="text-[var(--text-secondary)] text-xs">N/A</span>;
      default: return <div className="w-4 h-4 border-2 border-[#2a2a4e]/60 rounded" />;
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Inspections & QC" subtitle="Quality control checklists and inspections">
        <div className="text-[var(--text-secondary)]">Loading...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Inspections & QC" subtitle="Quality control checklists and inspections">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            
            <h1 className="text-xl font-semibold text-white">Inspections & QC</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">Quality control checklists and inspections</p>
          </div>
          
          <button 
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-lg text-sm"
          >
            <Plus size={16} />
            Schedule Inspection
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4">
            <div className="flex items-center gap-2 text-blue-400 mb-2">
              <Calendar size={18} />
              <span className="text-xs uppercase">Upcoming</span>
            </div>
            <div className="text-2xl font-semibold text-white">{upcomingCount}</div>
          </div>
          <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4">
            <div className="flex items-center gap-2 text-green-400 mb-2">
              <CheckCircle size={18} />
              <span className="text-xs uppercase">Passed</span>
            </div>
            <div className="text-2xl font-semibold text-white">{passedCount}</div>
          </div>
          <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4">
            <div className="flex items-center gap-2 text-orange-400 mb-2">
              <AlertCircle size={18} />
              <span className="text-xs uppercase">Need Attention</span>
            </div>
            <div className="text-2xl font-semibold text-white">{failedCount}</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4 mb-6">
          <div className="flex flex-wrap items-center gap-4">
            <select 
              className="px-3 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-md text-[var(--text-secondary)] text-sm"
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
            >
              <option value="all">All Projects</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.shortCode} - {p.name}</option>
              ))}
            </select>
            
            <select 
              className="px-3 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-md text-[var(--text-secondary)] text-sm"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="scheduled">Scheduled</option>
              <option value="in_progress">In Progress</option>
              <option value="passed">Passed</option>
              <option value="failed">Failed</option>
              <option value="conditional">Conditional</option>
            </select>
          </div>
        </div>

        {/* Inspections List */}
        <div className="space-y-4">
          {filteredInspections.map(inspection => {
            const statusStyle = getStatusBadge(inspection.status);
            const isExpanded = expandedInspection === inspection.id;
            const passCount = inspection.checklist.filter(c => c.status === 'pass').length;
            const failCount = inspection.checklist.filter(c => c.status === 'fail').length;
            
            return (
              <div key={inspection.id} className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg overflow-hidden">
                <div 
                  className="p-4 cursor-pointer hover:bg-white/[0.05]/50"
                  onClick={() => setExpandedInspection(isExpanded ? null : inspection.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button className="text-[var(--text-secondary)]">
                        {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                      </button>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-white font-medium">{inspection.title}</span>
                          <span className={`px-2 py-0.5 rounded text-xs flex items-center gap-1 ${statusStyle.class}`}>
                            {statusStyle.icon}
                            {inspection.status.replace('_', ' ')}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 mt-1 text-xs text-[var(--text-secondary)]">
                          <span>{projects.find(p => p.id === inspection.projectId)?.shortCode}</span>
                          <span className="flex items-center gap-1">
                            <Calendar size={12} />
                            {formatDate(inspection.scheduledDate)}
                          </span>
                          <span className="flex items-center gap-1">
                            <User size={12} />
                            {inspection.inspector}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      {inspection.status !== 'scheduled' && (
                        <div className="text-sm">
                          <span className="text-green-400">{passCount}</span>
                          <span className="text-[var(--text-secondary)]"> / </span>
                          {failCount > 0 && <span className="text-red-400">{failCount}</span>}
                          {failCount > 0 && <span className="text-[var(--text-secondary)]"> / </span>}
                          <span className="text-[var(--text-secondary)]">{inspection.checklist.length}</span>
                        </div>
                      )}
                      
                      {inspection.followUpRequired && (
                        <div className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded text-xs flex items-center gap-1">
                          <AlertCircle size={12} />
                          Follow-up
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Expanded Checklist */}
                {isExpanded && (
                  <div className="border-t border-[#2a2a4e]/45 p-4 bg-transparent">
                    <h4 className="text-sm font-medium text-white mb-3">Checklist Items</h4>
                    <div className="space-y-2">
                      {inspection.checklist.map(item => (
                        <div key={item.id} className="flex items-start gap-3 p-2 rounded bg-white/[0.03]">
                          {getItemStatusIcon(item.status)}
                          <div className="flex-1">
                            <div className="text-sm text-[var(--text-secondary)]">{item.description}</div>
                            {item.notes && (
                              <div className="text-xs text-[var(--text-secondary)] mt-1">{item.notes}</div>
                            )}
                          </div>
                          {item.photos && item.photos.length > 0 && (
                            <button className="text-blue-400 text-xs flex items-center gap-1">
                              <Camera size={12} />
                              {item.photos.length}
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                    
                    {inspection.overallNotes && (
                      <div className="mt-4 p-3 bg-white/[0.03] rounded">
                        <div className="text-xs text-[var(--text-secondary)] mb-1">Inspector Notes</div>
                        <p className="text-sm text-[var(--text-secondary)]">{inspection.overallNotes}</p>
                      </div>
                    )}
                    
                    {inspection.followUpRequired && inspection.followUpDate && (
                      <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded flex items-center gap-2">
                        <AlertCircle size={16} className="text-yellow-400" />
                        <span className="text-sm text-yellow-400">
                          Follow-up inspection scheduled for {formatDate(inspection.followUpDate)}
                        </span>
                      </div>
                    )}
                    
                    <div className="mt-4 flex gap-2">
                      {inspection.status === 'scheduled' && (
                        <button className="px-3 py-1.5 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded text-sm">
                          Start Inspection
                        </button>
                      )}
                      <button className="px-3 py-1.5 bg-white/[0.05] hover:bg-white/[0.06] text-white rounded text-sm flex items-center gap-1">
                        <FileText size={14} />
                        Export Report
                      </button>
                      <button className="px-3 py-1.5 bg-white/[0.05] hover:bg-white/[0.06] text-white rounded text-sm flex items-center gap-1">
                        <Camera size={14} />
                        Add Photos
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        
        {filteredInspections.length === 0 && (
          <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-8 text-center">
            <ClipboardCheck size={32} className="mx-auto mb-3 text-[var(--text-secondary)]" />
            <p className="text-[var(--text-secondary)]">No inspections found</p>
            <p className="text-sm text-[var(--text-secondary)] mt-1">Schedule an inspection to get started</p>
          </div>
        )}
    </DashboardLayout>
  );
}