'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Plus, 
  Edit, 
  Trash2, 
  FileSpreadsheet, 
  Clock, 
  Users, 
  AlertCircle, 
  ChevronRight, 
  ChevronDown,
  FileText,
  Calendar,
  Briefcase,
  BarChart2,
  Camera,
  Clock3
} from 'lucide-react';

type Project = {
  id: string;
  name: string;
  shortCode: string;
  client?: string;
  location?: string;
  type: string;
  status: string;
  budget?: number;
  spent?: number;
  notes?: string;
  startDate?: string;
  plannedEndDate?: string;
};

type CostCategory = {
  id: string;
  projectId: string;
  code: string;
  name: string;
  plannedTotal?: number;
  actualTotal?: number;
};

type CostItem = {
  id: string;
  projectId: string;
  categoryId?: string;
  code: string;
  description: string;
  unit: string;
  quantityPlanned: number;
  quantityCompleted: number;
  unitPricePlanned: number;
  unitPriceActual?: number;
  status: string;
};

type WeeklyReport = {
  id: string;
  projectId: string;
  weekStart: string;
  weekEnd: string;
  weather: string;
  progress: string;
  issues?: string;
  nextSteps?: string;
  createdAt: string;
};

type Document = {
  id: string;
  projectId: string;
  name: string;
  type: string;
  url: string;
  uploadedAt: string;
  size: number;
};

function money(n?: number) {
  if (!n && n !== 0) return '—';
  return new Intl.NumberFormat('hr-HR', { style: 'currency', currency: 'EUR' }).format(n);
}

function statusBadge(status: string) {
  const colors: Record<string, string> = {
    not_started: 'bg-gray-500/20 text-gray-400',
    in_progress: 'bg-purple-500/20 text-purple-400',
    completed: 'bg-green-500/20 text-green-400',
    on_hold: 'bg-yellow-500/20 text-yellow-400',
    active: 'bg-green-500/20 text-green-400',
    planning: 'bg-purple-500/20 text-purple-400',
    complete: 'bg-green-500/20 text-green-400',
    paused: 'bg-yellow-500/20 text-yellow-400',
  };
  return colors[status] || colors.not_started;
}

function formatDate(dateString?: string) {
  if (!dateString) return '—';
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('hr-HR', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric'
    }).format(date);
  } catch (e) {
    return dateString;
  }
}

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.projectId as string;
  
  const [activeTab, setActiveTab] = useState<'overview' | 'costs' | 'reports' | 'documents' | 'timeline'>('overview');
  const [project, setProject] = useState<Project | null>(null);
  const [categories, setCategories] = useState<CostCategory[]>([]);
  const [items, setItems] = useState<CostItem[]>([]);
  const [reports, setReports] = useState<WeeklyReport[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  useEffect(() => {
    // This would be a real API call in production
    // For now, let's mock the data
    
    setTimeout(() => {
      const mockProject: Project = {
        id: projectId,
        name: projectId === 'dnj' ? 'Osnovna škola Dunjkovec' : 
              projectId === 'vrt' ? 'Osnovna škola Vratišinec' :
              projectId === 'ljub' ? 'Vrtić Ljubeščica' :
              projectId === 'rud' ? 'Rudarska škola' : 'Unknown Project',
        shortCode: projectId.toUpperCase(),
        client: 'Međimurska županija',
        location: projectId === 'dnj' ? 'Dunjkovec' : 
                 projectId === 'vrt' ? 'Vratišinec' :
                 projectId === 'ljub' ? 'Ljubeščica' :
                 projectId === 'rud' ? 'Varaždin' : 'Unknown',
        type: 'school',
        status: 'active',
        budget: projectId === 'dnj' ? 1985848 : 
               projectId === 'vrt' ? 3026364 :
               projectId === 'ljub' ? 1250000 :
               projectId === 'rud' ? 850000 : 500000,
        spent: projectId === 'dnj' ? 650000 : 
              projectId === 'vrt' ? 750000 :
              projectId === 'ljub' ? 1200000 :
              projectId === 'rud' ? 0 : 250000,
        notes: projectId === 'dnj' ? 'Krov slivnici + ravni krov - Jani' : 
              projectId === 'ljub' ? 'Cijena dispute - DUNJKOVEC lokacija' :
              projectId === 'rud' ? 'Potpisan ugovor!' : undefined,
        startDate: '2025-10-15',
        plannedEndDate: '2026-12-01'
      };

      const mockCategories: CostCategory[] = [
        { id: 'cat_1', projectId, code: '01', name: 'Zemljani radovi', plannedTotal: 120000, actualTotal: 125000 },
        { id: 'cat_2', projectId, code: '02', name: 'Betonski radovi', plannedTotal: 350000, actualTotal: 345000 },
        { id: 'cat_3', projectId, code: '03', name: 'Zidarski radovi', plannedTotal: 280000, actualTotal: 270000 },
        { id: 'cat_4', projectId, code: '04', name: 'Krovopokrivački radovi', plannedTotal: 180000, actualTotal: 0 },
      ];

      const mockItems: CostItem[] = [
        // Category 1 items
        { 
          id: 'item_1', projectId, categoryId: 'cat_1', 
          code: '01.01', description: 'Iskop zemlje za temelje', 
          unit: 'm³', quantityPlanned: 250, quantityCompleted: 250, 
          unitPricePlanned: 120, unitPriceActual: 125, 
          status: 'completed' 
        },
        { 
          id: 'item_2', projectId, categoryId: 'cat_1', 
          code: '01.02', description: 'Odvoz iskopanog materijala', 
          unit: 'm³', quantityPlanned: 250, quantityCompleted: 250, 
          unitPricePlanned: 80, unitPriceActual: 80, 
          status: 'completed' 
        },
        // Category 2 items
        { 
          id: 'item_3', projectId, categoryId: 'cat_2', 
          code: '02.01', description: 'Betoniranje temelja, beton C25/30', 
          unit: 'm³', quantityPlanned: 120, quantityCompleted: 120, 
          unitPricePlanned: 850, unitPriceActual: 850, 
          status: 'completed' 
        },
        { 
          id: 'item_4', projectId, categoryId: 'cat_2', 
          code: '02.02', description: 'Betoniranje podne ploče, beton C25/30', 
          unit: 'm³', quantityPlanned: 150, quantityCompleted: 150, 
          unitPricePlanned: 780, unitPriceActual: 780, 
          status: 'completed' 
        },
        { 
          id: 'item_5', projectId, categoryId: 'cat_2', 
          code: '02.03', description: 'Betoniranje zidova, beton C25/30', 
          unit: 'm³', quantityPlanned: 180, quantityCompleted: 150, 
          unitPricePlanned: 920, unitPriceActual: 900, 
          status: 'in_progress' 
        },
        // Category 3 items
        { 
          id: 'item_6', projectId, categoryId: 'cat_3', 
          code: '03.01', description: 'Zidanje pregradnih zidova, blok opeka', 
          unit: 'm²', quantityPlanned: 350, quantityCompleted: 280, 
          unitPricePlanned: 120, unitPriceActual: 125, 
          status: 'in_progress' 
        },
        // Category 4 items
        { 
          id: 'item_7', projectId, categoryId: 'cat_4', 
          code: '04.01', description: 'Izrada drvene krovne konstrukcije', 
          unit: 'm²', quantityPlanned: 450, quantityCompleted: 0, 
          unitPricePlanned: 220, unitPriceActual: 0, 
          status: 'not_started' 
        },
        { 
          id: 'item_8', projectId, categoryId: 'cat_4', 
          code: '04.02', description: 'Pokrivanje krova crijepom', 
          unit: 'm²', quantityPlanned: 450, quantityCompleted: 0, 
          unitPricePlanned: 180, unitPriceActual: 0, 
          status: 'not_started' 
        },
      ];

      const mockReports: WeeklyReport[] = [
        {
          id: 'report_1',
          projectId,
          weekStart: '2026-01-27',
          weekEnd: '2026-02-02',
          weather: 'Mostly sunny, some rain on Thursday',
          progress: 'Completed concrete work on building foundations. Started wall construction.',
          issues: 'Delivery delay for roof materials - scheduled for next week.',
          nextSteps: 'Continue wall construction, prepare for roof installation.',
          createdAt: '2026-02-02T18:30:00Z'
        },
        {
          id: 'report_2',
          projectId,
          weekStart: '2026-01-20',
          weekEnd: '2026-01-26',
          weather: 'Cold, occasional snow',
          progress: 'Excavation completed. Foundation work started.',
          issues: 'Cold weather slowed concrete curing - using heaters.',
          nextSteps: 'Complete foundation work. Prepare for wall construction.',
          createdAt: '2026-01-26T17:45:00Z'
        }
      ];

      const mockDocuments: Document[] = [
        {
          id: 'doc_1',
          projectId,
          name: 'Građevinska dozvola.pdf',
          type: 'permit',
          url: '/documents/permit.pdf',
          uploadedAt: '2025-10-01T10:00:00Z',
          size: 2458000
        },
        {
          id: 'doc_2',
          projectId,
          name: 'Glavni projekt.pdf',
          type: 'design',
          url: '/documents/main_design.pdf',
          uploadedAt: '2025-10-05T14:30:00Z',
          size: 15600000
        },
        {
          id: 'doc_3',
          projectId,
          name: 'Ugovor.pdf',
          type: 'contract',
          url: '/documents/contract.pdf',
          uploadedAt: '2025-10-10T09:15:00Z',
          size: 1250000
        },
        {
          id: 'doc_4',
          projectId,
          name: 'Situation_01.pdf',
          type: 'invoice',
          url: '/documents/invoice_01.pdf',
          uploadedAt: '2025-11-30T16:45:00Z',
          size: 950000
        }
      ];

      setProject(mockProject);
      setCategories(mockCategories);
      setItems(mockItems);
      setReports(mockReports);
      setDocuments(mockDocuments);
      setLoading(false);
    }, 500);
  }, [projectId]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#0a0818] p-4">
        <div className="flex items-center justify-center h-[60vh]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-gray-500">Loading...</span>
          </div>
        </div>
      </main>
    );
  }

  if (!project) {
    return (
      <main className="min-h-screen bg-[#0a0818] p-4">
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 text-red-400">
            <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse-glow" />
            <span className="text-sm font-medium">Project not found</span>
          </div>
        </div>
      </main>
    );
  }

  // Calculate totals
  const totalPlanned = items.reduce((sum, i) => sum + (i.quantityPlanned * i.unitPricePlanned), 0);
  const totalActual = items.reduce((sum, i) => sum + (i.quantityCompleted * (i.unitPriceActual || i.unitPricePlanned)), 0);
  const completionPercentage = Math.round((totalActual / totalPlanned) * 100);
  
  // Group items by category
  const itemsByCategory = items.reduce((acc, item) => {
    const catId = item.categoryId || 'uncategorized';
    if (!acc[catId]) acc[catId] = [];
    acc[catId].push(item);
    return acc;
  }, {} as Record<string, CostItem[]>);

  const toggleCategory = (categoryId: string) => {
    if (expandedCategory === categoryId) {
      setExpandedCategory(null);
    } else {
      setExpandedCategory(categoryId);
    }
  };

  return (
    <main className="min-h-screen bg-[#0a0818]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-[#0a0818]/90 backdrop-blur-xl border-b border-[#2a2a4e]/60 p-4">
          <Link href="/construction/erp" className="flex items-center gap-2 text-gray-400 hover:text-purple-400 text-sm mb-3 transition-colors">
            <ArrowLeft size={16} />
            Back to Projects
          </Link>
          
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono bg-white/[0.05] border border-[#2a2a4e]/40 px-2 py-1 rounded-lg text-gray-400">
                  {project.shortCode}
                </span>
                <span className={`text-xs px-2 py-1 rounded-lg ${statusBadge(project.status)}`}>
                  {project.status}
                </span>
              </div>
              <h1 className="text-lg font-semibold text-white">{project.name}</h1>
              {project.location && <p className="text-xs text-gray-500 mt-0.5">{project.location}</p>}
            </div>
            
            <button className="flex items-center justify-center h-10 w-10 bg-white/[0.05] hover:bg-white/[0.08] border border-[#2a2a4e]/40 text-white rounded-xl text-sm transition-colors">
              <Edit size={16} />
            </button>
          </div>
        </div>

        {/* Navigation Tabs - Scrollable on mobile */}
        <div className="sticky top-[97px] z-10 bg-[#0a0818]/90 backdrop-blur-xl border-b border-[#2a2a4e]/60 overflow-x-auto whitespace-nowrap px-2">
          <button 
            className={`px-4 py-2 text-sm transition-colors ${activeTab === 'overview' ? 'text-white border-b-2 border-purple-500' : 'text-gray-500 hover:text-gray-300'}`}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button 
            className={`px-4 py-2 text-sm transition-colors ${activeTab === 'costs' ? 'text-white border-b-2 border-purple-500' : 'text-gray-500 hover:text-gray-300'}`}
            onClick={() => setActiveTab('costs')}
          >
            Cost Items
          </button>
          <button 
            className={`px-4 py-2 text-sm transition-colors ${activeTab === 'reports' ? 'text-white border-b-2 border-purple-500' : 'text-gray-500 hover:text-gray-300'}`}
            onClick={() => setActiveTab('reports')}
          >
            Reports
          </button>
          <button 
            className={`px-4 py-2 text-sm transition-colors ${activeTab === 'documents' ? 'text-white border-b-2 border-purple-500' : 'text-gray-500 hover:text-gray-300'}`}
            onClick={() => setActiveTab('documents')}
          >
            Documents
          </button>
          <button 
            className={`px-4 py-2 text-sm transition-colors ${activeTab === 'timeline' ? 'text-white border-b-2 border-purple-500' : 'text-gray-500 hover:text-gray-300'}`}
            onClick={() => setActiveTab('timeline')}
          >
            Timeline
          </button>
        </div>

        <div className="p-4">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6 stagger">
              {/* Financial Summary */}
              <div className="glass-card overflow-hidden animate-fade-in-up">
                <div className="p-3 border-b border-[#2a2a4e]/40">
                  <h2 className="text-sm font-medium text-white">Financial Summary</h2>
                </div>
                
                <div className="p-4">
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-gray-400">Budget</span>
                    <span className="text-sm text-white font-medium">{money(project.budget)}</span>
                  </div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-gray-400">Spent</span>
                    <span className="text-sm text-white">{money(project.spent)}</span>
                  </div>
                  <div className="flex justify-between mb-3">
                    <span className="text-sm text-gray-400">Remaining</span>
                    <span className="text-sm text-green-400">{money((project.budget || 0) - (project.spent || 0))}</span>
                  </div>
                  
                  <div className="mt-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-500">Completion</span>
                      <span className={`${completionPercentage > 90 ? 'text-red-400' : completionPercentage > 70 ? 'text-yellow-400' : 'text-green-400'}`}>
                        {completionPercentage}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-white/[0.05] rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all ${
                          completionPercentage > 90 ? 'bg-red-500' : 
                          completionPercentage > 70 ? 'bg-yellow-500' : 
                          'bg-green-500'
                        }`}
                        style={{ width: `${Math.min(completionPercentage, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Project Info */}
              <div className="glass-card overflow-hidden animate-fade-in-up">
                <div className="p-3 border-b border-[#2a2a4e]/40">
                  <h2 className="text-sm font-medium text-white">Project Details</h2>
                </div>
                
                <div className="divide-y divide-[#2a2a4e]/30">
                  <div className="flex justify-between p-3">
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Briefcase size={16} />
                      <span>Client</span>
                    </div>
                    <div className="text-sm text-white">{project.client || '—'}</div>
                  </div>
                  
                  <div className="flex justify-between p-3">
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Calendar size={16} />
                      <span>Start Date</span>
                    </div>
                    <div className="text-sm text-white">{formatDate(project.startDate)}</div>
                  </div>
                  
                  <div className="flex justify-between p-3">
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Calendar size={16} />
                      <span>End Date</span>
                    </div>
                    <div className="text-sm text-white">{formatDate(project.plannedEndDate)}</div>
                  </div>
                  
                  <div className="flex justify-between p-3">
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <FileText size={16} />
                      <span>Cost Items</span>
                    </div>
                    <div className="text-sm text-white">{items.length}</div>
                  </div>
                </div>
              </div>
              
              {/* Notes if any */}
              {project.notes && (
                <div className="glass-card overflow-hidden animate-fade-in-up">
                  <div className="p-3 border-b border-[#2a2a4e]/40">
                    <h2 className="text-sm font-medium text-white">Notes</h2>
                  </div>
                  
                  <div className="p-4">
                    <div className="flex items-start gap-3">
                      <AlertCircle size={16} className="text-yellow-500 mt-0.5 flex-shrink-0" />
                      <div className="text-sm text-gray-400">{project.notes}</div>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Recent Reports */}
              <div className="glass-card overflow-hidden animate-fade-in-up">
                <div className="p-3 border-b border-[#2a2a4e]/40 flex justify-between items-center">
                  <h2 className="text-sm font-medium text-white">Recent Reports</h2>
                  <button 
                    onClick={() => setActiveTab('reports')}
                    className="text-xs text-purple-400 hover:text-purple-300 transition-colors"
                  >
                    View All
                  </button>
                </div>
                
                {reports.length > 0 ? (
                  <div className="divide-y divide-[#2a2a4e]/30">
                    {reports.slice(0, 2).map(report => (
                      <div key={report.id} className="p-3">
                        <div className="flex justify-between items-center mb-2">
                          <div className="text-xs text-gray-400">
                            {formatDate(report.weekStart)} - {formatDate(report.weekEnd)}
                          </div>
                          <div className="text-xs text-gray-600">
                            {new Date(report.createdAt).toLocaleString('hr-HR', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </div>
                        </div>
                        <div className="text-sm text-white mb-1 line-clamp-2">
                          {report.progress}
                        </div>
                        {report.issues && (
                          <div className="text-xs text-red-400 mt-1">
                            Issue: {report.issues}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-6 text-center">
                    <Clock size={24} className="text-gray-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-400">No reports yet</p>
                  </div>
                )}
              </div>
              
              {/* Quick Actions */}
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => setActiveTab('costs')}
                  className="glass-card p-3 text-left"
                >
                  <BarChart2 size={18} className="text-purple-400 mb-1" />
                  <div className="text-sm font-medium text-white">Cost Items</div>
                  <div className="text-xs text-gray-500 mt-0.5">View details</div>
                </button>
                
                <button className="glass-card p-3 text-left">
                  <Camera size={18} className="text-green-400 mb-1" />
                  <div className="text-sm font-medium text-white">Take Photo</div>
                  <div className="text-xs text-gray-500 mt-0.5">Document progress</div>
                </button>
                
                <button 
                  onClick={() => setActiveTab('reports')}
                  className="glass-card p-3 text-left"
                >
                  <Clock3 size={18} className="text-orange-400 mb-1" />
                  <div className="text-sm font-medium text-white">Weekly Report</div>
                  <div className="text-xs text-gray-500 mt-0.5">Add new report</div>
                </button>
                
                <button 
                  onClick={() => setActiveTab('documents')}
                  className="glass-card p-3 text-left"
                >
                  <FileText size={18} className="text-purple-400 mb-1" />
                  <div className="text-sm font-medium text-white">Documents</div>
                  <div className="text-xs text-gray-500 mt-0.5">View all files</div>
                </button>
              </div>
            </div>
          )}
          
          {/* Cost Items Tab */}
          {activeTab === 'costs' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-md font-medium text-white">Cost Items</h2>
                <button className="flex items-center gap-1 px-3 py-1.5 bg-purple-500 hover:bg-purple-600 text-white rounded-xl text-sm transition-colors">
                  <Plus size={14} />
                  <span>Add Item</span>
                </button>
              </div>
              
              {/* Cost Summary */}
              <div className="grid grid-cols-2 gap-3">
                <div className="glass-card-static p-3">
                  <div className="text-xs text-gray-500 uppercase mb-1">Planned</div>
                  <div className="text-md font-medium text-white">{money(totalPlanned)}</div>
                </div>
                
                <div className="glass-card-static p-3">
                  <div className="text-xs text-gray-500 uppercase mb-1">Actual</div>
                  <div className="text-md font-medium text-white">{money(totalActual)}</div>
                </div>
              </div>
              
              {/* Categories and Items */}
              <div className="space-y-4 stagger">
                {categories.map(category => (
                  <div key={category.id} className="glass-card overflow-hidden animate-fade-in-up">
                    <button 
                      className="w-full px-4 py-3 flex items-center justify-between text-left border-b border-[#2a2a4e]/40 hover:bg-white/[0.02] transition-colors"
                      onClick={() => toggleCategory(category.id)}
                    >
                      <div>
                        <div className="text-sm font-medium text-white">
                          {category.code} {category.name}
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5">
                          {itemsByCategory[category.id]?.length || 0} items
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-sm text-white">
                            {money(category.plannedTotal)}
                          </div>
                          {category.actualTotal !== undefined && (
                            <div className="text-xs text-gray-500 mt-0.5">
                              {money(category.actualTotal)} actual
                            </div>
                          )}
                        </div>
                        {expandedCategory === category.id ? 
                          <ChevronDown size={16} className="text-purple-400" /> : 
                          <ChevronRight size={16} className="text-gray-500" />
                        }
                      </div>
                    </button>
                    
                    {expandedCategory === category.id && itemsByCategory[category.id] && (
                      <div className="divide-y divide-[#2a2a4e]/30 max-h-80 overflow-y-auto">
                        {itemsByCategory[category.id].map(item => (
                          <div key={item.id} className="px-4 py-3 hover:bg-white/[0.02] transition-colors">
                            <div className="flex justify-between mb-2">
                              <span className="text-xs font-mono text-gray-500">{item.code}</span>
                              <span className={`text-xs px-2 py-0.5 rounded-lg ${statusBadge(item.status)}`}>
                                {item.status.replace('_', ' ')}
                              </span>
                            </div>
                            <div className="text-sm text-white mb-2">{item.description}</div>
                            <div className="flex justify-between text-xs text-gray-500">
                              <div>
                                {item.quantityPlanned} {item.unit} × {money(item.unitPricePlanned)}
                              </div>
                              <div className="font-medium text-white">
                                {money(item.quantityPlanned * item.unitPricePlanned)}
                              </div>
                            </div>
                            {item.quantityCompleted > 0 && (
                              <div className="flex justify-between text-xs text-gray-500 mt-1">
                                <div>Completed: {item.quantityCompleted} {item.unit}</div>
                                <div className={item.unitPriceActual && item.unitPriceActual > item.unitPricePlanned ? 'text-red-400' : 'text-green-400'}>
                                  {money(item.quantityCompleted * (item.unitPriceActual || item.unitPricePlanned))}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              
              {/* Import Button */}
              <button className="w-full p-3 flex items-center justify-center gap-2 bg-white/[0.05] hover:bg-white/[0.08] border border-[#2a2a4e]/60 text-white rounded-xl text-sm transition-colors">
                <FileSpreadsheet size={16} />
                <span>Import from Troškovnik</span>
              </button>
            </div>
          )}
          
          {/* Reports Tab */}
          {activeTab === 'reports' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-md font-medium text-white">Weekly Reports</h2>
                <button className="flex items-center gap-1 px-3 py-1.5 bg-purple-500 hover:bg-purple-600 text-white rounded-xl text-sm transition-colors">
                  <Plus size={14} />
                  <span>New Report</span>
                </button>
              </div>
              
              {reports.length > 0 ? (
                <div className="space-y-4 stagger">
                  {reports.map(report => (
                    <div key={report.id} className="glass-card overflow-hidden animate-fade-in-up">
                      <div className="p-3 border-b border-[#2a2a4e]/40 flex justify-between items-center">
                        <div className="text-sm font-medium text-white">
                          Week {new Date(report.weekStart).toISOString().slice(5, 10)} - {new Date(report.weekEnd).toISOString().slice(5, 10)}
                        </div>
                        <div className="text-xs text-gray-600">
                          {new Date(report.createdAt).toLocaleString('hr-HR', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>
                      
                      <div className="p-4">
                        <div className="mb-3">
                          <div className="text-xs text-gray-500 mb-1">Weather</div>
                          <div className="text-sm text-white">{report.weather}</div>
                        </div>
                        
                        <div className="mb-3">
                          <div className="text-xs text-gray-500 mb-1">Progress</div>
                          <div className="text-sm text-white">{report.progress}</div>
                        </div>
                        
                        {report.issues && (
                          <div className="mb-3">
                            <div className="text-xs text-red-400 mb-1">Issues</div>
                            <div className="text-sm text-white">{report.issues}</div>
                          </div>
                        )}
                        
                        {report.nextSteps && (
                          <div>
                            <div className="text-xs text-gray-500 mb-1">Next Steps</div>
                            <div className="text-sm text-white">{report.nextSteps}</div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="glass-card p-6 text-center">
                  <Clock size={32} className="text-gray-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-400">No reports yet</p>
                  <p className="text-xs text-gray-600 mt-1">Add weekly reports to track progress</p>
                  <button className="mt-4 px-3 py-1.5 bg-purple-500 hover:bg-purple-600 text-white rounded-xl text-sm transition-colors">
                    Create First Report
                  </button>
                </div>
              )}
            </div>
          )}
          
          {/* Documents Tab */}
          {activeTab === 'documents' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-md font-medium text-white">Documents</h2>
                <button className="flex items-center gap-1 px-3 py-1.5 bg-purple-500 hover:bg-purple-600 text-white rounded-xl text-sm transition-colors">
                  <Plus size={14} />
                  <span>Upload</span>
                </button>
              </div>
              
              {documents.length > 0 ? (
                <div className="glass-card overflow-hidden">
                  <div className="p-3 border-b border-[#2a2a4e]/40">
                    <div className="flex justify-between items-center">
                      <div className="text-sm text-gray-400">{documents.length} documents</div>
                      <div className="text-xs text-gray-600">
                        {(documents.reduce((sum, doc) => sum + doc.size, 0) / (1024 * 1024)).toFixed(2)} MB
                      </div>
                    </div>
                  </div>
                  
                  <div className="divide-y divide-[#2a2a4e]/30">
                    {documents.map(doc => (
                      <div key={doc.id} className="p-3 hover:bg-white/[0.02] transition-colors">
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-white/[0.03] border border-[#2a2a4e]/40 rounded-xl">
                            <FileText size={24} className="text-gray-500" />
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="text-sm text-white truncate">{doc.name}</div>
                            <div className="flex items-center gap-3 mt-1">
                              <div className="text-xs text-gray-500">
                                {(doc.size / 1024).toFixed(0)} KB
                              </div>
                              <div className="text-xs text-gray-500">
                                {new Date(doc.uploadedAt).toLocaleDateString('hr-HR', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric'
                                })}
                              </div>
                              <div className="text-xs px-1.5 py-0.5 bg-white/[0.05] border border-[#2a2a4e]/40 rounded-lg text-gray-400">
                                {doc.type}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="glass-card p-6 text-center">
                  <FileText size={32} className="text-gray-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-400">No documents yet</p>
                  <p className="text-xs text-gray-600 mt-1">Upload documents to keep track of important files</p>
                  <button className="mt-4 px-3 py-1.5 bg-purple-500 hover:bg-purple-600 text-white rounded-xl text-sm transition-colors">
                    Upload Document
                  </button>
                </div>
              )}
            </div>
          )}
          
          {/* Timeline Tab */}
          {activeTab === 'timeline' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-md font-medium text-white">Project Timeline</h2>
              </div>
              
              <div className="glass-card p-4">
                <div className="flex justify-between mb-3">
                  <div>
                    <div className="text-sm text-white">Project Duration</div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      {formatDate(project.startDate)} - {formatDate(project.plannedEndDate)}
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-sm text-white">Progress</div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      {completionPercentage}% complete
                    </div>
                  </div>
                </div>
                
                <div className="w-full h-2 bg-white/[0.05] rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-green-500 rounded-full transition-all"
                    style={{ width: `${Math.min(completionPercentage, 100)}%` }}
                  />
                </div>
                
                <div className="flex justify-between text-xs text-gray-500 mt-2">
                  <div>{formatDate(project.startDate)}</div>
                  <div>Today</div>
                  <div>{formatDate(project.plannedEndDate)}</div>
                </div>
              </div>
              
              {/* Timeline visualization - simplified version for mobile */}
              <div className="glass-card p-4">
                <h3 className="text-sm font-medium text-white mb-4">Key Milestones</h3>
                
                <div className="relative pl-6 border-l border-[#2a2a4e]/60">
                  <div className="mb-5 relative">
                    <div className="absolute left-[-13px] top-0 w-5 h-5 rounded-full bg-green-500 border-2 border-[#0a0818]" />
                    <div className="text-sm text-white mb-1">Project Start</div>
                    <div className="text-xs text-gray-500">{formatDate(project.startDate)}</div>
                  </div>
                  
                  <div className="mb-5 relative">
                    <div className="absolute left-[-13px] top-0 w-5 h-5 rounded-full bg-green-500 border-2 border-[#0a0818]" />
                    <div className="text-sm text-white mb-1">Foundation Complete</div>
                    <div className="text-xs text-gray-500">2026-01-25</div>
                  </div>
                  
                  <div className="mb-5 relative">
                    <div className="absolute left-[-13px] top-0 w-5 h-5 rounded-full bg-orange-400 border-2 border-[#0a0818]" />
                    <div className="text-sm text-white mb-1">Structure Complete</div>
                    <div className="text-xs text-gray-500">In progress (estimated 2026-04-15)</div>
                  </div>
                  
                  <div className="mb-5 relative">
                    <div className="absolute left-[-13px] top-0 w-5 h-5 rounded-full bg-white/[0.08] border-2 border-[#0a0818]" />
                    <div className="text-sm text-white mb-1">Interior Works</div>
                    <div className="text-xs text-gray-500">Not started (estimated 2026-07-01)</div>
                  </div>
                  
                  <div className="relative">
                    <div className="absolute left-[-13px] top-0 w-5 h-5 rounded-full bg-white/[0.08] border-2 border-[#0a0818]" />
                    <div className="text-sm text-white mb-1">Project Completion</div>
                    <div className="text-xs text-gray-500">{formatDate(project.plannedEndDate)}</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Floating Action Button */}
        <div className="fixed bottom-6 right-6">
          <button className="flex items-center justify-center h-14 w-14 bg-purple-500 hover:bg-purple-600 text-white rounded-full shadow-lg shadow-purple-500/25 transition-colors">
            <Plus size={24} />
          </button>
        </div>
      </div>
    </main>
  );
}
