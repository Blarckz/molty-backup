'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Plus,
  HelpCircle,
  MessageSquare,
  Clock,
  CheckCircle,
  AlertCircle,
  User,
  Calendar,
  Filter,
  Search,
  ChevronDown,
  ChevronRight,
  Send,
  Paperclip,
  XCircle
} from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

type Project = {
  id: string;
  name: string;
  shortCode: string;
};

type RFI = {
  id: string;
  projectId: string;
  number: string;
  subject: string;
  question: string;
  answer?: string;
  category: 'design' | 'structural' | 'mep' | 'materials' | 'site_conditions' | 'schedule' | 'other';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  status: 'draft' | 'submitted' | 'pending' | 'answered' | 'closed';
  sentTo: string;
  sentBy: string;
  createdAt: string;
  submittedAt?: string;
  dueDate?: string;
  answeredAt?: string;
  answeredBy?: string;
  costImpact?: number;
  scheduleImpact?: number;
  attachments?: number;
  relatedDrawings?: string[];
};

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('hr-HR', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

function daysUntil(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export default function RFIsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [rfis, setRfis] = useState<RFI[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRFI, setSelectedRFI] = useState<RFI | null>(null);

  useEffect(() => {
    setTimeout(() => {
      const mockProjects: Project[] = [
        { id: 'dnj', name: 'Osnovna škola Dunjkovec', shortCode: 'DNJ' },
        { id: 'vrt', name: 'Osnovna škola Vratišinec', shortCode: 'VRT' },
        { id: 'ljub', name: 'Vrtić Ljubeščica', shortCode: 'LJUB' },
      ];

      const mockRFIs: RFI[] = [
        {
          id: 'rfi_1',
          projectId: 'dnj',
          number: 'RFI-DNJ-001',
          subject: 'Foundation Reinforcement Details',
          question: 'The structural drawings show conflicting reinforcement details for the foundation at grid B-3. Drawing S-102 shows Φ16 bars at 200mm spacing, while S-105 shows Φ12 bars at 150mm spacing. Please clarify which specification should be followed.',
          answer: 'Please follow drawing S-105 (Φ12 @ 150mm). Drawing S-102 was from an earlier revision. Updated S-102 Rev B has been issued.',
          category: 'structural',
          priority: 'high',
          status: 'answered',
          sentTo: 'Strukturni Projektant (Ing. Horvat)',
          sentBy: 'Petar',
          createdAt: '2026-01-20T10:00:00Z',
          submittedAt: '2026-01-20T14:00:00Z',
          dueDate: '2026-01-27',
          answeredAt: '2026-01-24T16:00:00Z',
          answeredBy: 'Ing. Horvat',
          relatedDrawings: ['S-102', 'S-105']
        },
        {
          id: 'rfi_2',
          projectId: 'dnj',
          number: 'RFI-DNJ-002',
          subject: 'Electrical Panel Location',
          question: 'The architectural plan shows the main electrical panel in Room 104, but this location conflicts with the new HVAC duct routing. Can we relocate the panel to Room 103? If so, what modifications to the electrical design are required?',
          category: 'mep',
          priority: 'high',
          status: 'pending',
          sentTo: 'Elektro Projektant (Ing. Novak)',
          sentBy: 'Petar',
          createdAt: '2026-02-01T09:00:00Z',
          submittedAt: '2026-02-01T10:00:00Z',
          dueDate: '2026-02-08',
          attachments: 2,
          relatedDrawings: ['E-201', 'M-103']
        },
        {
          id: 'rfi_3',
          projectId: 'dnj',
          number: 'RFI-DNJ-003',
          subject: 'Window Frame Material',
          question: 'Specification calls for aluminum window frames, but client has mentioned interest in PVC frames for better insulation. Is this an acceptable substitution? What are the cost and performance implications?',
          category: 'materials',
          priority: 'normal',
          status: 'submitted',
          sentTo: 'Arhitekt (Ing. Kovač)',
          sentBy: 'Petar',
          createdAt: '2026-02-03T11:00:00Z',
          submittedAt: '2026-02-03T14:00:00Z',
          dueDate: '2026-02-10'
        },
        {
          id: 'rfi_4',
          projectId: 'ljub',
          number: 'RFI-LJUB-001',
          subject: 'Exterior Finish Clarification',
          question: 'The rendering shows a textured stucco finish on the south facade, but the specification mentions smooth finish. Please confirm the intended finish type and any color requirements.',
          answer: 'Textured stucco as shown in rendering is correct. Specification has been updated. Color: RAL 9001 (Cream White).',
          category: 'design',
          priority: 'normal',
          status: 'closed',
          sentTo: 'Arhitekt',
          sentBy: 'Ivan',
          createdAt: '2026-01-15T08:00:00Z',
          submittedAt: '2026-01-15T10:00:00Z',
          dueDate: '2026-01-22',
          answeredAt: '2026-01-18T14:00:00Z',
          answeredBy: 'Arhitekt'
        },
        {
          id: 'rfi_5',
          projectId: 'ljub',
          number: 'RFI-LJUB-002',
          subject: 'HVAC Duct Sizing Verification',
          question: 'Supply duct dimensions at Zone 3 appear undersized based on our CFM calculations. Drawings show 300x200mm but calculations suggest 400x250mm minimum. Please verify.',
          category: 'mep',
          priority: 'urgent',
          status: 'pending',
          sentTo: 'HVAC Projektant',
          sentBy: 'Petar',
          createdAt: '2026-02-02T16:00:00Z',
          submittedAt: '2026-02-02T17:00:00Z',
          dueDate: '2026-02-05',
          scheduleImpact: 3,
          relatedDrawings: ['M-201', 'M-202']
        },
        {
          id: 'rfi_6',
          projectId: 'vrt',
          number: 'RFI-VRT-001',
          subject: 'Site Drainage Conflict',
          question: 'Existing underground utilities (water main) conflict with proposed drainage routing at the east corner. Request alternative routing suggestions or relocation requirements for existing utilities.',
          category: 'site_conditions',
          priority: 'high',
          status: 'draft',
          sentTo: 'Civil Projektant',
          sentBy: 'Petar',
          createdAt: '2026-02-04T08:00:00Z',
          attachments: 3,
          relatedDrawings: ['C-101', 'C-102', 'Survey-001']
        }
      ];

      setProjects(mockProjects);
      setRfis(mockRFIs);
      setLoading(false);
    }, 300);
  }, []);

  const filteredRFIs = rfis.filter(rfi => {
    if (selectedProject !== 'all' && rfi.projectId !== selectedProject) return false;
    if (filterStatus !== 'all' && rfi.status !== filterStatus) return false;
    if (searchQuery && 
        !rfi.subject.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !rfi.number.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const openCount = rfis.filter(r => r.status === 'submitted' || r.status === 'pending').length;
  const answeredCount = rfis.filter(r => r.status === 'answered' || r.status === 'closed').length;
  const overdueCount = rfis.filter(r => 
    (r.status === 'submitted' || r.status === 'pending') && 
    r.dueDate && 
    daysUntil(r.dueDate) < 0
  ).length;

  const getStatusBadge = (status: RFI['status']) => {
    const styles: Record<string, string> = {
      draft: 'bg-gray-500/20 text-gray-400',
      submitted: 'bg-blue-500/20 text-blue-400',
      pending: 'bg-yellow-500/20 text-yellow-400',
      answered: 'bg-green-500/20 text-green-400',
      closed: 'bg-purple-500/20 text-purple-400'
    };
    return styles[status] || styles.draft;
  };

  const getPriorityBadge = (priority: RFI['priority']) => {
    const styles: Record<string, string> = {
      low: 'text-gray-400',
      normal: 'text-blue-400',
      high: 'text-orange-400',
      urgent: 'text-red-400'
    };
    return styles[priority] || styles.normal;
  };

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      design: 'Design',
      structural: 'Structural',
      mep: 'MEP',
      materials: 'Materials',
      site_conditions: 'Site Conditions',
      schedule: 'Schedule',
      other: 'Other'
    };
    return labels[category] || category;
  };

  if (loading) {
    return (
      <DashboardLayout title="Requests for Information" subtitle="Track questions and clarifications">
        <div className="text-[var(--text-secondary)]">Loading...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Requests for Information" subtitle="Track questions and clarifications">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            
            <h1 className="text-xl font-semibold text-white flex items-center gap-2">
              <HelpCircle size={20} />
              Requests for Information
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">Track questions and clarifications</p>
          </div>
          
          <button className="flex items-center gap-2 px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-lg text-sm">
            <Plus size={16} />
            New RFI
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4">
            <div className="flex items-center gap-2 text-yellow-400 mb-1">
              <Clock size={16} />
              <span className="text-xs uppercase">Open</span>
            </div>
            <div className="text-2xl font-semibold text-white">{openCount}</div>
          </div>
          <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4">
            <div className="flex items-center gap-2 text-green-400 mb-1">
              <CheckCircle size={16} />
              <span className="text-xs uppercase">Answered</span>
            </div>
            <div className="text-2xl font-semibold text-white">{answeredCount}</div>
          </div>
          <div className="bg-white/[0.03] border border-red-500/30 rounded-lg p-4">
            <div className="flex items-center gap-2 text-red-400 mb-1">
              <AlertCircle size={16} />
              <span className="text-xs uppercase">Overdue</span>
            </div>
            <div className="text-2xl font-semibold text-red-400">{overdueCount}</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4 mb-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-[11px] text-[var(--text-secondary)]" />
              <input
                type="text"
                placeholder="Search RFIs..."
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
              <option value="draft">Draft</option>
              <option value="submitted">Submitted</option>
              <option value="pending">Pending</option>
              <option value="answered">Answered</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>

        {/* RFI List */}
        <div className="space-y-3">
          {filteredRFIs.map(rfi => {
            const isOverdue = rfi.dueDate && daysUntil(rfi.dueDate) < 0 && 
              (rfi.status === 'submitted' || rfi.status === 'pending');
            
            return (
              <div 
                key={rfi.id}
                className={`bg-white/[0.03] border rounded-lg overflow-hidden cursor-pointer hover:border-[#2a2a4e]/60 transition ${
                  isOverdue ? 'border-red-500/50' : 'border-[#2a2a4e]/45'
                }`}
                onClick={() => setSelectedRFI(rfi)}
              >
                <div className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-mono text-blue-400">{rfi.number}</span>
                        <span className={`px-2 py-0.5 rounded text-xs ${getStatusBadge(rfi.status)}`}>
                          {rfi.status}
                        </span>
                        <span className={`text-xs font-medium ${getPriorityBadge(rfi.priority)}`}>
                          {rfi.priority}
                        </span>
                        <span className="text-xs text-[var(--text-muted)] px-1.5 py-0.5 rounded bg-white/[0.05]">
                          {getCategoryLabel(rfi.category)}
                        </span>
                      </div>
                      
                      <h3 className="text-sm font-medium text-white mb-1">{rfi.subject}</h3>
                      
                      <p className="text-sm text-[var(--text-secondary)] line-clamp-2">{rfi.question}</p>
                      
                      <div className="flex items-center gap-4 mt-2 text-xs text-[var(--text-muted)]">
                        <span>{projects.find(p => p.id === rfi.projectId)?.shortCode}</span>
                        <span className="flex items-center gap-1">
                          <User size={12} />
                          {rfi.sentTo}
                        </span>
                        {rfi.dueDate && (
                          <span className={`flex items-center gap-1 ${isOverdue ? 'text-red-400' : ''}`}>
                            <Calendar size={12} />
                            Due: {formatDate(rfi.dueDate)}
                            {isOverdue && ' (OVERDUE)'}
                          </span>
                        )}
                        {rfi.attachments && rfi.attachments > 0 && (
                          <span className="flex items-center gap-1">
                            <Paperclip size={12} />
                            {rfi.attachments}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <ChevronRight size={16} className="text-[var(--text-muted)] mt-2" />
                  </div>
                </div>
                
                {rfi.answer && (
                  <div className="px-4 py-3 bg-green-500/5 border-t border-green-500/20">
                    <div className="text-xs text-green-400 mb-1 flex items-center gap-1">
                      <MessageSquare size={12} />
                      Response from {rfi.answeredBy}
                    </div>
                    <p className="text-sm text-[var(--text-secondary)] line-clamp-2">{rfi.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        
        {filteredRFIs.length === 0 && (
          <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-8 text-center">
            <HelpCircle size={32} className="mx-auto mb-3 text-[var(--text-secondary)]" />
            <p className="text-[var(--text-secondary)]">No RFIs found</p>
            <p className="text-sm text-[var(--text-secondary)] mt-1">Create a new RFI to get clarification</p>
          </div>
        )}

        {/* Detail Modal */}
        {selectedRFI && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setSelectedRFI(null)}>
            <div className="bg-white/[0.03] border border-[#2a2a4e]/60 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="p-4 border-b border-[#2a2a4e]/45 flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-mono text-blue-400">{selectedRFI.number}</span>
                    <span className={`px-2 py-0.5 rounded text-xs ${getStatusBadge(selectedRFI.status)}`}>
                      {selectedRFI.status}
                    </span>
                  </div>
                  <h2 className="text-lg font-medium text-white">{selectedRFI.subject}</h2>
                </div>
                <button onClick={() => setSelectedRFI(null)} className="text-[var(--text-secondary)] hover:text-white">
                  <XCircle size={20} />
                </button>
              </div>
              
              <div className="p-4 space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-[var(--text-secondary)]">Sent To:</span>
                    <span className="text-white ml-2">{selectedRFI.sentTo}</span>
                  </div>
                  <div>
                    <span className="text-[var(--text-secondary)]">Sent By:</span>
                    <span className="text-white ml-2">{selectedRFI.sentBy}</span>
                  </div>
                  <div>
                    <span className="text-[var(--text-secondary)]">Created:</span>
                    <span className="text-white ml-2">{formatDate(selectedRFI.createdAt)}</span>
                  </div>
                  {selectedRFI.dueDate && (
                    <div>
                      <span className="text-[var(--text-secondary)]">Due:</span>
                      <span className={`ml-2 ${daysUntil(selectedRFI.dueDate) < 0 ? 'text-red-400' : 'text-white'}`}>
                        {formatDate(selectedRFI.dueDate)}
                      </span>
                    </div>
                  )}
                </div>
                
                {selectedRFI.relatedDrawings && selectedRFI.relatedDrawings.length > 0 && (
                  <div>
                    <div className="text-xs text-[var(--text-secondary)] mb-1">Related Drawings</div>
                    <div className="flex gap-2 flex-wrap">
                      {selectedRFI.relatedDrawings.map(d => (
                        <span key={d} className="px-2 py-1 bg-white/[0.05] rounded text-xs text-[var(--text-secondary)]">{d}</span>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="bg-transparent rounded-lg p-4">
                  <div className="text-xs text-[var(--text-secondary)] mb-2">Question</div>
                  <p className="text-sm text-[var(--text-secondary)] whitespace-pre-wrap">{selectedRFI.question}</p>
                </div>
                
                {selectedRFI.answer && (
                  <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                    <div className="text-xs text-green-400 mb-2 flex items-center gap-2">
                      <CheckCircle size={14} />
                      Answer from {selectedRFI.answeredBy} ({selectedRFI.answeredAt && formatDate(selectedRFI.answeredAt)})
                    </div>
                    <p className="text-sm text-[var(--text-secondary)] whitespace-pre-wrap">{selectedRFI.answer}</p>
                  </div>
                )}
                
                {(selectedRFI.costImpact || selectedRFI.scheduleImpact) && (
                  <div className="grid grid-cols-2 gap-4">
                    {selectedRFI.costImpact && (
                      <div className="bg-transparent rounded-lg p-3">
                        <div className="text-xs text-[var(--text-secondary)] mb-1">Cost Impact</div>
                        <div className="text-lg font-semibold text-red-400">
                          +€{selectedRFI.costImpact.toLocaleString()}
                        </div>
                      </div>
                    )}
                    {selectedRFI.scheduleImpact && (
                      <div className="bg-transparent rounded-lg p-3">
                        <div className="text-xs text-[var(--text-secondary)] mb-1">Schedule Impact</div>
                        <div className="text-lg font-semibold text-yellow-400">
                          +{selectedRFI.scheduleImpact} days
                        </div>
                      </div>
                    )}
                  </div>
                )}
                
                <div className="flex gap-2 pt-4 border-t border-[#2a2a4e]/45">
                  {selectedRFI.status === 'draft' && (
                    <button className="px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-lg text-sm flex items-center gap-2">
                      <Send size={16} />
                      Submit
                    </button>
                  )}
                  {selectedRFI.status === 'answered' && (
                    <button className="px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-lg text-sm flex items-center gap-2">
                      <CheckCircle size={16} />
                      Close RFI
                    </button>
                  )}
                  <button className="px-4 py-2 bg-white/[0.05] hover:bg-white/[0.06] text-white rounded-lg text-sm flex items-center gap-2">
                    <Paperclip size={16} />
                    Attachments ({selectedRFI.attachments || 0})
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
    </DashboardLayout>
  );
}