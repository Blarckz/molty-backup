'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Bell,
  AlertTriangle,
  Clock,
  CheckCircle,
  Calendar,
  DollarSign,
  FileText,
  Users,
  ClipboardCheck,
  ChevronRight,
  X,
  Filter,
  Settings
} from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

type Alert = {
  id: string;
  type: 'deadline' | 'inspection' | 'approval' | 'budget' | 'safety' | 'contractor' | 'change_order';
  priority: 'low' | 'normal' | 'high' | 'critical';
  title: string;
  description: string;
  projectId?: string;
  projectName?: string;
  dueDate?: string;
  createdAt: string;
  actionUrl?: string;
  actionLabel?: string;
  dismissed: boolean;
  read: boolean;
};

function formatDate(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  
  return date.toLocaleDateString('hr-HR', { month: 'short', day: 'numeric' });
}

function formatDueDate(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays < 0) return `${Math.abs(diffDays)} days overdue`;
  if (diffDays === 0) return 'Due today';
  if (diffDays === 1) return 'Due tomorrow';
  if (diffDays < 7) return `Due in ${diffDays} days`;
  
  return date.toLocaleDateString('hr-HR', { month: 'short', day: 'numeric' });
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [showDismissed, setShowDismissed] = useState(false);

  useEffect(() => {
    setTimeout(() => {
      const mockAlerts: Alert[] = [
        {
          id: 'alert_1',
          type: 'deadline',
          priority: 'critical',
          title: 'Wall Bracing Follow-up Overdue',
          description: 'Follow-up inspection for west wall bracing was due Feb 12. Immediate attention required.',
          projectId: 'dnj',
          projectName: 'Osnovna škola Dunjkovec',
          dueDate: '2026-02-12',
          createdAt: '2026-02-13T08:00:00Z',
          actionUrl: '/construction/erp/inspections',
          actionLabel: 'View Inspection',
          dismissed: false,
          read: false
        },
        {
          id: 'alert_2',
          type: 'inspection',
          priority: 'high',
          title: 'Electrical Inspection Scheduled',
          description: 'Rough electrical inspection scheduled for Feb 15. Ensure all work is complete.',
          projectId: 'dnj',
          projectName: 'Osnovna škola Dunjkovec',
          dueDate: '2026-02-15',
          createdAt: '2026-02-10T10:00:00Z',
          actionUrl: '/construction/erp/inspections',
          actionLabel: 'View Details',
          dismissed: false,
          read: true
        },
        {
          id: 'alert_3',
          type: 'approval',
          priority: 'high',
          title: 'Change Order Pending Approval',
          description: 'CO-DNJ-002 Foundation Reinforcement (€28,000) requires approval decision.',
          projectId: 'dnj',
          projectName: 'Osnovna škola Dunjkovec',
          createdAt: '2026-02-02T11:00:00Z',
          actionUrl: '/construction/erp/change-orders',
          actionLabel: 'Review',
          dismissed: false,
          read: true
        },
        {
          id: 'alert_4',
          type: 'budget',
          priority: 'normal',
          title: 'Budget Threshold Warning',
          description: 'Project has utilized 85% of allocated budget. Review remaining costs.',
          projectId: 'ljub',
          projectName: 'Vrtić Ljubeščica',
          createdAt: '2026-02-01T14:00:00Z',
          actionUrl: '/construction/erp/financial',
          actionLabel: 'View Financial',
          dismissed: false,
          read: true
        },
        {
          id: 'alert_5',
          type: 'inspection',
          priority: 'critical',
          title: 'Final Inspection Approaching',
          description: 'Final building inspection scheduled for Feb 20. All certifications must be ready.',
          projectId: 'ljub',
          projectName: 'Vrtić Ljubeščica',
          dueDate: '2026-02-20',
          createdAt: '2026-02-04T09:00:00Z',
          actionUrl: '/construction/erp/inspections',
          actionLabel: 'View Checklist',
          dismissed: false,
          read: false
        },
        {
          id: 'alert_6',
          type: 'contractor',
          priority: 'normal',
          title: 'Contractor Performance Review Due',
          description: 'VoDoKom Instalacije has 3 projects completed. Performance review recommended.',
          createdAt: '2026-02-03T12:00:00Z',
          actionUrl: '/construction/erp/contractors/performance',
          actionLabel: 'Review',
          dismissed: false,
          read: true
        },
        {
          id: 'alert_7',
          type: 'change_order',
          priority: 'low',
          title: 'Change Order Draft Pending',
          description: 'CO-DNJ-003 Electrical Panel Relocation is in draft status. Submit for review.',
          projectId: 'dnj',
          projectName: 'Osnovna škola Dunjkovec',
          createdAt: '2026-02-03T16:00:00Z',
          actionUrl: '/construction/erp/change-orders',
          actionLabel: 'Complete Draft',
          dismissed: false,
          read: true
        },
        {
          id: 'alert_8',
          type: 'safety',
          priority: 'normal',
          title: 'Weekly Safety Inspection Due',
          description: 'Weekly safety inspection for Dunjkovec site should be completed.',
          projectId: 'dnj',
          projectName: 'Osnovna škola Dunjkovec',
          dueDate: '2026-02-10',
          createdAt: '2026-02-08T08:00:00Z',
          actionUrl: '/construction/erp/inspections',
          actionLabel: 'Start Inspection',
          dismissed: true,
          read: true
        }
      ];

      setAlerts(mockAlerts);
      setLoading(false);
    }, 300);
  }, []);

  const filteredAlerts = alerts.filter(alert => {
    if (!showDismissed && alert.dismissed) return false;
    if (filterType !== 'all' && alert.type !== filterType) return false;
    if (filterPriority !== 'all' && alert.priority !== filterPriority) return false;
    return true;
  }).sort((a, b) => {
    // Sort by priority first (critical > high > normal > low), then by date
    const priorityOrder = { critical: 0, high: 1, normal: 2, low: 3 };
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const unreadCount = alerts.filter(a => !a.read && !a.dismissed).length;
  const criticalCount = alerts.filter(a => a.priority === 'critical' && !a.dismissed).length;
  const highCount = alerts.filter(a => a.priority === 'high' && !a.dismissed).length;

  const getTypeIcon = (type: Alert['type']) => {
    switch (type) {
      case 'deadline': return <Clock size={16} />;
      case 'inspection': return <ClipboardCheck size={16} />;
      case 'approval': return <FileText size={16} />;
      case 'budget': return <DollarSign size={16} />;
      case 'safety': return <AlertTriangle size={16} />;
      case 'contractor': return <Users size={16} />;
      case 'change_order': return <FileText size={16} />;
      default: return <Bell size={16} />;
    }
  };

  const getPriorityStyle = (priority: Alert['priority']) => {
    switch (priority) {
      case 'critical': return 'border-l-red-500 bg-red-500/5';
      case 'high': return 'border-l-orange-500 bg-orange-500/5';
      case 'normal': return 'border-l-blue-500';
      case 'low': return 'border-l-[#30363d]';
      default: return 'border-l-[#30363d]';
    }
  };

  const getPriorityBadge = (priority: Alert['priority']) => {
    switch (priority) {
      case 'critical': return 'bg-red-500/20 text-red-400';
      case 'high': return 'bg-orange-500/20 text-orange-400';
      case 'normal': return 'bg-blue-500/20 text-blue-400';
      case 'low': return 'bg-white/[0.05] text-[var(--text-secondary)]';
      default: return 'bg-white/[0.05] text-[var(--text-secondary)]';
    }
  };

  const dismissAlert = (alertId: string) => {
    setAlerts(alerts.map(a => 
      a.id === alertId ? { ...a, dismissed: true } : a
    ));
  };

  const markAsRead = (alertId: string) => {
    setAlerts(alerts.map(a => 
      a.id === alertId ? { ...a, read: true } : a
    ));
  };

  if (loading) {
    return (
      <DashboardLayout title="Alerts & Notifications" subtitle="Stay on top of important updates">
        <div className="text-[var(--text-secondary)]">Loading...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Alerts & Notifications" subtitle="Stay on top of important updates">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            
            <h1 className="text-xl font-semibold text-white flex items-center gap-2">
              <Bell size={20} />
              Alerts & Notifications
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">Stay on top of important updates</p>
          </div>
          
          <button className="p-2 bg-white/[0.05] hover:bg-white/[0.06] text-[var(--text-secondary)] rounded-lg">
            <Settings size={18} />
          </button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4">
            <div className="text-xs text-[var(--text-secondary)] uppercase mb-1">Unread</div>
            <div className="text-2xl font-semibold text-white">{unreadCount}</div>
          </div>
          <div className="bg-white/[0.03] border border-red-500/30 rounded-lg p-4">
            <div className="text-xs text-red-400 uppercase mb-1">Critical</div>
            <div className="text-2xl font-semibold text-red-400">{criticalCount}</div>
          </div>
          <div className="bg-white/[0.03] border border-orange-500/30 rounded-lg p-4">
            <div className="text-xs text-orange-400 uppercase mb-1">High Priority</div>
            <div className="text-2xl font-semibold text-orange-400">{highCount}</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4 mb-6">
          <div className="flex flex-wrap items-center gap-4">
            <select 
              className="px-3 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-md text-[var(--text-secondary)] text-sm"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="deadline">Deadlines</option>
              <option value="inspection">Inspections</option>
              <option value="approval">Approvals</option>
              <option value="budget">Budget</option>
              <option value="safety">Safety</option>
              <option value="contractor">Contractor</option>
              <option value="change_order">Change Orders</option>
            </select>
            
            <select 
              className="px-3 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-md text-[var(--text-secondary)] text-sm"
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
            >
              <option value="all">All Priorities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="normal">Normal</option>
              <option value="low">Low</option>
            </select>
            
            <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)] cursor-pointer">
              <input 
                type="checkbox"
                checked={showDismissed}
                onChange={(e) => setShowDismissed(e.target.checked)}
                className="rounded bg-transparent border-[#2a2a4e]/60"
              />
              Show dismissed
            </label>
          </div>
        </div>

        {/* Alerts List */}
        <div className="space-y-3">
          {filteredAlerts.map(alert => (
            <div 
              key={alert.id}
              className={`bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg overflow-hidden border-l-4 ${getPriorityStyle(alert.priority)} ${alert.dismissed ? 'opacity-50' : ''}`}
              onClick={() => markAsRead(alert.id)}
            >
              <div className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1">
                    <div className={`p-2 rounded-lg ${alert.read ? 'bg-white/[0.05] text-[var(--text-secondary)]' : 'bg-blue-500/20 text-blue-400'}`}>
                      {getTypeIcon(alert.type)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-sm font-medium ${alert.read ? 'text-[var(--text-secondary)]' : 'text-white'}`}>
                          {alert.title}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded text-xs ${getPriorityBadge(alert.priority)}`}>
                          {alert.priority}
                        </span>
                        {!alert.read && (
                          <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                        )}
                      </div>
                      
                      <p className="text-sm text-[var(--text-secondary)] mb-2">{alert.description}</p>
                      
                      <div className="flex items-center gap-4 text-xs text-[var(--text-muted)]">
                        {alert.projectName && (
                          <span>{alert.projectName}</span>
                        )}
                        {alert.dueDate && (
                          <span className={
                            new Date(alert.dueDate) < new Date() ? 'text-red-400' : ''
                          }>
                            {formatDueDate(alert.dueDate)}
                          </span>
                        )}
                        <span>{formatDate(alert.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {alert.actionUrl && !alert.dismissed && (
                      <Link 
                        href={alert.actionUrl}
                        className="px-3 py-1.5 bg-white/[0.05] hover:bg-white/[0.06] text-white rounded text-xs flex items-center gap-1"
                      >
                        {alert.actionLabel || 'View'}
                        <ChevronRight size={14} />
                      </Link>
                    )}
                    
                    {!alert.dismissed && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          dismissAlert(alert.id);
                        }}
                        className="p-1.5 text-[var(--text-secondary)] hover:text-white hover:bg-white/[0.05] rounded"
                        title="Dismiss"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {filteredAlerts.length === 0 && (
          <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-8 text-center">
            <CheckCircle size={32} className="mx-auto mb-3 text-green-400" />
            <p className="text-[var(--text-secondary)]">All caught up!</p>
            <p className="text-sm text-[var(--text-secondary)] mt-1">No alerts matching your filters</p>
          </div>
        )}
    </DashboardLayout>
  );
}