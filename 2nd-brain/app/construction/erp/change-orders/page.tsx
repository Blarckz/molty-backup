'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Plus,
  FileText,
  DollarSign,
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Filter,
  Search,
  ChevronDown,
  MoreHorizontal,
  Edit2,
  Trash2,
  Download,
  Send
} from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

type Project = {
  id: string;
  name: string;
  shortCode: string;
};

type ChangeOrder = {
  id: string;
  projectId: string;
  number: string;
  title: string;
  description: string;
  reason: 'client_request' | 'design_change' | 'unforeseen_conditions' | 'error_correction' | 'regulatory' | 'other';
  status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected' | 'implemented';
  costImpact: number;
  scheduleImpact: number; // days
  requestedBy: string;
  assignedTo?: string;
  createdAt: string;
  updatedAt?: string;
  submittedAt?: string;
  approvedAt?: string;
  approvedBy?: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  attachments?: string[];
  notes?: string;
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

function money(n: number) {
  return new Intl.NumberFormat('hr-HR', { style: 'currency', currency: 'EUR' }).format(n);
}

export default function ChangeOrdersPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [changeOrders, setChangeOrders] = useState<ChangeOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<ChangeOrder | null>(null);

  useEffect(() => {
    setTimeout(() => {
      const mockProjects: Project[] = [
        { id: 'dnj', name: 'Osnovna škola Dunjkovec', shortCode: 'DNJ' },
        { id: 'vrt', name: 'Osnovna škola Vratišinec', shortCode: 'VRT' },
        { id: 'ljub', name: 'Vrtić Ljubeščica', shortCode: 'LJUB' },
        { id: 'rud', name: 'Rudarska škola', shortCode: 'RUD' },
      ];

      const mockChangeOrders: ChangeOrder[] = [
        {
          id: 'co_1',
          projectId: 'dnj',
          number: 'CO-DNJ-001',
          title: 'Additional Roof Drainage System',
          description: 'Add extra roof drainage capacity due to updated rainfall calculations.',
          reason: 'design_change',
          status: 'approved',
          costImpact: 15000,
          scheduleImpact: 5,
          requestedBy: 'Nadzor',
          assignedTo: 'Petar',
          createdAt: '2026-01-20T10:00:00Z',
          submittedAt: '2026-01-21T14:00:00Z',
          approvedAt: '2026-01-25T16:00:00Z',
          approvedBy: 'Investor',
          priority: 'high',
          notes: 'Approved by investor. Materials ordered.'
        },
        {
          id: 'co_2',
          projectId: 'dnj',
          number: 'CO-DNJ-002',
          title: 'Foundation Reinforcement',
          description: 'Additional reinforcement required due to soil conditions.',
          reason: 'unforeseen_conditions',
          status: 'under_review',
          costImpact: 28000,
          scheduleImpact: 10,
          requestedBy: 'Petar',
          createdAt: '2026-02-01T09:00:00Z',
          submittedAt: '2026-02-02T11:00:00Z',
          priority: 'urgent'
        },
        {
          id: 'co_3',
          projectId: 'vrt',
          number: 'CO-VRT-001',
          title: 'Window Size Modification',
          description: 'Client requested larger windows on south facade.',
          reason: 'client_request',
          status: 'submitted',
          costImpact: 8500,
          scheduleImpact: 3,
          requestedBy: 'Client',
          assignedTo: 'Petar',
          createdAt: '2026-01-28T14:00:00Z',
          submittedAt: '2026-01-29T10:00:00Z',
          priority: 'normal'
        },
        {
          id: 'co_4',
          projectId: 'ljub',
          number: 'CO-LJUB-001',
          title: 'HVAC System Upgrade',
          description: 'Upgrade ventilation system to meet new regulations.',
          reason: 'regulatory',
          status: 'approved',
          costImpact: 35000,
          scheduleImpact: 14,
          requestedBy: 'Inspektor',
          assignedTo: 'Petar',
          createdAt: '2026-01-15T08:00:00Z',
          submittedAt: '2026-01-16T09:00:00Z',
          approvedAt: '2026-01-20T15:00:00Z',
          approvedBy: 'Investor',
          priority: 'high',
          notes: 'Required for final inspection approval.'
        },
        {
          id: 'co_5',
          projectId: 'dnj',
          number: 'CO-DNJ-003',
          title: 'Electrical Panel Relocation',
          description: 'Move main electrical panel to new location per updated design.',
          reason: 'design_change',
          status: 'draft',
          costImpact: 4200,
          scheduleImpact: 2,
          requestedBy: 'Petar',
          createdAt: '2026-02-03T16:00:00Z',
          priority: 'low'
        }
      ];

      setProjects(mockProjects);
      setChangeOrders(mockChangeOrders);
      setLoading(false);
    }, 300);
  }, []);

  const filteredOrders = changeOrders.filter(order => {
    if (selectedProject !== 'all' && order.projectId !== selectedProject) return false;
    if (filterStatus !== 'all' && order.status !== filterStatus) return false;
    if (searchQuery && !order.title.toLowerCase().includes(searchQuery.toLowerCase()) && 
        !order.number.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const totalCostImpact = filteredOrders.reduce((sum, o) => sum + o.costImpact, 0);
  const approvedCost = filteredOrders.filter(o => o.status === 'approved' || o.status === 'implemented')
    .reduce((sum, o) => sum + o.costImpact, 0);
  const pendingCost = filteredOrders.filter(o => o.status === 'submitted' || o.status === 'under_review')
    .reduce((sum, o) => sum + o.costImpact, 0);

  const getStatusBadge = (status: ChangeOrder['status']) => {
    const styles: Record<string, string> = {
      draft: 'bg-gray-500/20 text-gray-400',
      submitted: 'bg-blue-500/20 text-blue-400',
      under_review: 'bg-yellow-500/20 text-yellow-400',
      approved: 'bg-green-500/20 text-green-400',
      rejected: 'bg-red-500/20 text-red-400',
      implemented: 'bg-purple-500/20 text-purple-400'
    };
    return styles[status] || styles.draft;
  };

  const getPriorityBadge = (priority: ChangeOrder['priority']) => {
    const styles: Record<string, string> = {
      low: 'text-gray-400',
      normal: 'text-blue-400',
      high: 'text-orange-400',
      urgent: 'text-red-400'
    };
    return styles[priority] || styles.normal;
  };

  if (loading) {
    return (
      <DashboardLayout title="Change Orders" subtitle="Track scope changes and their impact">
        <div className="text-[var(--text-secondary)]">Loading...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Change Orders" subtitle="Track scope changes and their impact">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            
            <h1 className="text-xl font-semibold text-white">Change Orders</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">Track scope changes and their impact</p>
          </div>
          
          <button 
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-lg text-sm"
          >
            <Plus size={16} />
            New Change Order
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4">
            <div className="text-xs text-[var(--text-secondary)] uppercase mb-1">Total Orders</div>
            <div className="text-2xl font-semibold text-white">{filteredOrders.length}</div>
          </div>
          <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4">
            <div className="text-xs text-[var(--text-secondary)] uppercase mb-1">Total Impact</div>
            <div className="text-xl font-semibold text-white">{money(totalCostImpact)}</div>
          </div>
          <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4">
            <div className="text-xs text-[var(--text-secondary)] uppercase mb-1">Approved</div>
            <div className="text-xl font-semibold text-green-400">{money(approvedCost)}</div>
          </div>
          <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4">
            <div className="text-xs text-[var(--text-secondary)] uppercase mb-1">Pending</div>
            <div className="text-xl font-semibold text-yellow-400">{money(pendingCost)}</div>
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
              <option value="draft">Draft</option>
              <option value="submitted">Submitted</option>
              <option value="under_review">Under Review</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="implemented">Implemented</option>
            </select>
          </div>
        </div>

        {/* Change Orders List */}
        <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-full">
              <thead className="bg-white/[0.05]">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase">Number</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase">Title</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-[var(--text-secondary)] uppercase">Project</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-[var(--text-secondary)] uppercase">Cost</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-[var(--text-secondary)] uppercase">Days</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-[var(--text-secondary)] uppercase">Status</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-[var(--text-secondary)] uppercase">Priority</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-[var(--text-secondary)] uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#21262d]">
                {filteredOrders.map(order => (
                  <tr key={order.id} className="hover:bg-white/[0.05]/50 cursor-pointer" onClick={() => setSelectedOrder(order)}>
                    <td className="px-4 py-3 text-sm font-mono text-blue-400">{order.number}</td>
                    <td className="px-4 py-3">
                      <div className="text-sm text-white">{order.title}</div>
                      <div className="text-xs text-[var(--text-secondary)] mt-0.5">{order.reason.replace('_', ' ')}</div>
                    </td>
                    <td className="px-4 py-3 text-center text-sm text-[var(--text-secondary)]">
                      {projects.find(p => p.id === order.projectId)?.shortCode}
                    </td>
                    <td className="px-4 py-3 text-right text-sm">
                      <span className={order.costImpact > 0 ? 'text-red-400' : 'text-green-400'}>
                        {order.costImpact > 0 ? '+' : ''}{money(order.costImpact)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-sm text-[var(--text-secondary)]">
                      {order.scheduleImpact > 0 ? `+${order.scheduleImpact}` : order.scheduleImpact}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-1 rounded text-xs ${getStatusBadge(order.status)}`}>
                        {order.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs font-medium ${getPriorityBadge(order.priority)}`}>
                        {order.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button className="text-[var(--text-secondary)] hover:text-white p-1">
                        <MoreHorizontal size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {filteredOrders.length === 0 && (
            <div className="p-8 text-center">
              <FileText size={32} className="mx-auto mb-3 text-[var(--text-secondary)]" />
              <p className="text-[var(--text-secondary)]">No change orders found</p>
            </div>
          )}
        </div>

        {/* Detail Modal */}
        {selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setSelectedOrder(null)}>
            <div className="bg-white/[0.03] border border-[#2a2a4e]/60 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="p-4 border-b border-[#2a2a4e]/45 flex justify-between items-start">
                <div>
                  <div className="text-sm font-mono text-blue-400">{selectedOrder.number}</div>
                  <h2 className="text-lg font-medium text-white mt-1">{selectedOrder.title}</h2>
                </div>
                <button onClick={() => setSelectedOrder(null)} className="text-[var(--text-secondary)] hover:text-white">
                  <XCircle size={20} />
                </button>
              </div>
              
              <div className="p-4 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs text-[var(--text-secondary)] mb-1">Status</div>
                    <span className={`px-2 py-1 rounded text-sm ${getStatusBadge(selectedOrder.status)}`}>
                      {selectedOrder.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div>
                    <div className="text-xs text-[var(--text-secondary)] mb-1">Priority</div>
                    <span className={`text-sm font-medium ${getPriorityBadge(selectedOrder.priority)}`}>
                      {selectedOrder.priority}
                    </span>
                  </div>
                </div>
                
                <div>
                  <div className="text-xs text-[var(--text-secondary)] mb-1">Description</div>
                  <p className="text-sm text-[var(--text-secondary)]">{selectedOrder.description}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-transparent rounded-lg p-3">
                    <div className="text-xs text-[var(--text-secondary)] mb-1">Cost Impact</div>
                    <div className={`text-lg font-semibold ${selectedOrder.costImpact > 0 ? 'text-red-400' : 'text-green-400'}`}>
                      {selectedOrder.costImpact > 0 ? '+' : ''}{money(selectedOrder.costImpact)}
                    </div>
                  </div>
                  <div className="bg-transparent rounded-lg p-3">
                    <div className="text-xs text-[var(--text-secondary)] mb-1">Schedule Impact</div>
                    <div className="text-lg font-semibold text-white">
                      {selectedOrder.scheduleImpact > 0 ? '+' : ''}{selectedOrder.scheduleImpact} days
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-[var(--text-secondary)]">Requested by:</span>
                    <span className="text-white ml-2">{selectedOrder.requestedBy}</span>
                  </div>
                  <div>
                    <span className="text-[var(--text-secondary)]">Created:</span>
                    <span className="text-white ml-2">{formatDate(selectedOrder.createdAt)}</span>
                  </div>
                  {selectedOrder.approvedAt && (
                    <>
                      <div>
                        <span className="text-[var(--text-secondary)]">Approved by:</span>
                        <span className="text-white ml-2">{selectedOrder.approvedBy}</span>
                      </div>
                      <div>
                        <span className="text-[var(--text-secondary)]">Approved:</span>
                        <span className="text-white ml-2">{formatDate(selectedOrder.approvedAt)}</span>
                      </div>
                    </>
                  )}
                </div>
                
                {selectedOrder.notes && (
                  <div className="bg-transparent rounded-lg p-3">
                    <div className="text-xs text-[var(--text-secondary)] mb-1">Notes</div>
                    <p className="text-sm text-[var(--text-secondary)]">{selectedOrder.notes}</p>
                  </div>
                )}
                
                <div className="flex gap-2 pt-4 border-t border-[#2a2a4e]/45">
                  {selectedOrder.status === 'draft' && (
                    <button className="px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-lg text-sm flex items-center gap-2">
                      <Send size={16} />
                      Submit
                    </button>
                  )}
                  {selectedOrder.status === 'submitted' && (
                    <button className="px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-lg text-sm flex items-center gap-2">
                      <CheckCircle size={16} />
                      Approve
                    </button>
                  )}
                  <button className="px-4 py-2 bg-white/[0.05] hover:bg-white/[0.06] text-white rounded-lg text-sm flex items-center gap-2">
                    <Edit2 size={16} />
                    Edit
                  </button>
                  <button className="px-4 py-2 bg-white/[0.05] hover:bg-white/[0.06] text-white rounded-lg text-sm flex items-center gap-2">
                    <Download size={16} />
                    Export
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
    </DashboardLayout>
  );
}