'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Plus,
  Users,
  Star,
  Clock,
  AlertTriangle,
  ThumbsUp,
  BarChart2,
  ArrowUp,
  ArrowDown,
  Filter,
  Search,
  Calendar,
  Award,
  XCircle
} from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

type Contractor = {
  id: string;
  name: string;
  type: string;
  email?: string;
  phone?: string;
  contactPerson?: string;
  rating: number;
  onTimePercentage: number;
  qualityScore: number;
  costAdherence: number;
  active: boolean;
  projectCount: number;
  lastProject?: string;
  notes?: string;
};

type Project = {
  id: string;
  name: string;
  shortCode: string;
};

type ContractorMetric = {
  contractorId: string;
  projectId: string;
  metric: string;
  score: number;
  date: string;
  notes?: string;
};

function formatDate(dateString?: string) {
  if (!dateString) return '—';
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('hr-HR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch (e) {
    return dateString;
  }
}

export default function ContractorPerformancePage() {
  const [contractors, setContractors] = useState<Contractor[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [metrics, setMetrics] = useState<ContractorMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'rating' | 'onTime' | 'quality' | 'cost'>('rating');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [selectedContractorId, setSelectedContractorId] = useState<string | null>(null);
  
  useEffect(() => {
    // In a real implementation, we would fetch data from an API
    // For now, let's create some mock data
    
    setTimeout(() => {
      // Mock projects
      const mockProjects: Project[] = [
        { id: 'dnj', name: 'Osnovna škola Dunjkovec', shortCode: 'DNJ' },
        { id: 'vrt', name: 'Osnovna škola Vratišinec', shortCode: 'VRT' },
        { id: 'ljub', name: 'Vrtić Ljubeščica', shortCode: 'LJUB' },
        { id: 'rud', name: 'Rudarska škola', shortCode: 'RUD' },
        { id: 'sdj', name: 'Sveti Đurđ', shortCode: 'SDJ' }
      ];
      
      // Mock contractors
      const mockContractors: Contractor[] = [
        {
          id: 'cont_1',
          name: 'Elektro Instalacije d.o.o.',
          type: 'electrical',
          email: 'info@elektroinstalacije.hr',
          phone: '+385 91 123 4567',
          contactPerson: 'Marko Marić',
          rating: 4.7,
          onTimePercentage: 92,
          qualityScore: 4.8,
          costAdherence: 4.5,
          active: true,
          projectCount: 3,
          lastProject: 'dnj',
          notes: 'Very reliable electrical contractor'
        },
        {
          id: 'cont_2',
          name: 'Gradnja Plus',
          type: 'general',
          email: 'info@gradnjaplus.hr',
          phone: '+385 91 234 5678',
          contactPerson: 'Ivan Horvat',
          rating: 4.2,
          onTimePercentage: 85,
          qualityScore: 4.3,
          costAdherence: 4.0,
          active: true,
          projectCount: 2,
          lastProject: 'vrt'
        },
        {
          id: 'cont_3',
          name: 'Stolarija Novak',
          type: 'carpentry',
          email: 'kontakt@stolarijanovak.hr',
          phone: '+385 91 345 6789',
          contactPerson: 'Josip Novak',
          rating: 4.9,
          onTimePercentage: 96,
          qualityScore: 4.9,
          costAdherence: 4.7,
          active: true,
          projectCount: 4,
          lastProject: 'ljub',
          notes: 'Excellent craftsmanship, slightly more expensive'
        },
        {
          id: 'cont_4',
          name: 'Krovopokrivač Međimurje',
          type: 'roofing',
          email: 'info@krovopokrivac-m.hr',
          phone: '+385 91 456 7890',
          contactPerson: 'Stjepan Kovač',
          rating: 4.5,
          onTimePercentage: 88,
          qualityScore: 4.6,
          costAdherence: 4.4,
          active: true,
          projectCount: 2,
          lastProject: 'dnj'
        },
        {
          id: 'cont_5',
          name: 'VoDoKom Instalacije',
          type: 'plumbing',
          email: 'ured@vodokom.hr',
          phone: '+385 91 567 8901',
          contactPerson: 'Tomislav Novak',
          rating: 3.8,
          onTimePercentage: 75,
          qualityScore: 4.0,
          costAdherence: 3.5,
          active: true,
          projectCount: 1,
          lastProject: 'sdj',
          notes: 'Often behind schedule, but acceptable quality'
        },
        {
          id: 'cont_6',
          name: 'Fasaderski Obrt Lesjak',
          type: 'facade',
          email: 'lesjak@fasade.hr',
          phone: '+385 91 678 9012',
          contactPerson: 'Damir Lesjak',
          rating: 4.1,
          onTimePercentage: 82,
          qualityScore: 4.3,
          costAdherence: 3.9,
          active: false,
          projectCount: 1,
          lastProject: 'ljub',
          notes: 'Currently inactive due to capacity issues'
        }
      ];
      
      // Mock metrics (for performance history)
      const mockMetrics: ContractorMetric[] = [
        // Contractor 1 metrics
        { contractorId: 'cont_1', projectId: 'dnj', metric: 'quality', score: 4.8, date: '2026-01-15', notes: 'Excellent electrical work' },
        { contractorId: 'cont_1', projectId: 'dnj', metric: 'timeliness', score: 4.5, date: '2026-01-15', notes: 'Completed on schedule' },
        { contractorId: 'cont_1', projectId: 'dnj', metric: 'cost', score: 4.6, date: '2026-01-15', notes: 'Slightly over budget' },
        { contractorId: 'cont_1', projectId: 'vrt', metric: 'quality', score: 4.9, date: '2025-11-20' },
        { contractorId: 'cont_1', projectId: 'vrt', metric: 'timeliness', score: 4.7, date: '2025-11-20' },
        { contractorId: 'cont_1', projectId: 'vrt', metric: 'cost', score: 4.8, date: '2025-11-20' },
        { contractorId: 'cont_1', projectId: 'ljub', metric: 'quality', score: 4.7, date: '2025-09-10' },
        { contractorId: 'cont_1', projectId: 'ljub', metric: 'timeliness', score: 4.6, date: '2025-09-10' },
        { contractorId: 'cont_1', projectId: 'ljub', metric: 'cost', score: 4.4, date: '2025-09-10' },
        
        // Contractor 2 metrics
        { contractorId: 'cont_2', projectId: 'vrt', metric: 'quality', score: 4.3, date: '2026-01-05' },
        { contractorId: 'cont_2', projectId: 'vrt', metric: 'timeliness', score: 4.1, date: '2026-01-05' },
        { contractorId: 'cont_2', projectId: 'vrt', metric: 'cost', score: 4.0, date: '2026-01-05' },
        { contractorId: 'cont_2', projectId: 'dnj', metric: 'quality', score: 4.2, date: '2025-10-25' },
        { contractorId: 'cont_2', projectId: 'dnj', metric: 'timeliness', score: 3.8, date: '2025-10-25', notes: 'Two weeks behind schedule' },
        { contractorId: 'cont_2', projectId: 'dnj', metric: 'cost', score: 4.0, date: '2025-10-25' },
        
        // Add more metrics for other contractors...
      ];
      
      setProjects(mockProjects);
      setContractors(mockContractors);
      setMetrics(mockMetrics);
      setLoading(false);
    }, 500);
  }, []);
  
  // Get selected contractor
  const selectedContractor = selectedContractorId 
    ? contractors.find(c => c.id === selectedContractorId) 
    : null;
  
  // Get metrics for selected contractor
  const contractorMetrics = selectedContractorId 
    ? metrics.filter(m => m.contractorId === selectedContractorId)
    : [];
  
  // Filter contractors
  const filteredContractors = contractors.filter(contractor => {
    // Filter by search query
    if (searchQuery && !contractor.name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    
    // Filter by contractor type
    if (filterType !== 'all' && contractor.type !== filterType) {
      return false;
    }
    
    return true;
  }).sort((a, b) => {
    // Sort contractors
    if (sortBy === 'name') {
      return sortDirection === 'asc'
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name);
    } else if (sortBy === 'rating') {
      return sortDirection === 'asc'
        ? a.rating - b.rating
        : b.rating - a.rating;
    } else if (sortBy === 'onTime') {
      return sortDirection === 'asc'
        ? a.onTimePercentage - b.onTimePercentage
        : b.onTimePercentage - a.onTimePercentage;
    } else if (sortBy === 'quality') {
      return sortDirection === 'asc'
        ? a.qualityScore - b.qualityScore
        : b.qualityScore - a.qualityScore;
    } else {
      // Sort by cost adherence
      return sortDirection === 'asc'
        ? a.costAdherence - b.costAdherence
        : b.costAdherence - a.costAdherence;
    }
  });
  
  // Get unique contractor types
  const contractorTypes = Array.from(new Set(contractors.map(c => c.type)));
  
  // Group metrics by project and calculate averages
  const metricsByProject: Record<string, { quality: number; timeliness: number; cost: number; date: string; }> = {};
  
  if (selectedContractorId) {
    const relevantMetrics = metrics.filter(m => m.contractorId === selectedContractorId);
    
    projects.forEach(project => {
      const projectMetrics = relevantMetrics.filter(m => m.projectId === project.id);
      if (projectMetrics.length > 0) {
        const quality = projectMetrics.find(m => m.metric === 'quality')?.score || 0;
        const timeliness = projectMetrics.find(m => m.metric === 'timeliness')?.score || 0;
        const cost = projectMetrics.find(m => m.metric === 'cost')?.score || 0;
        const date = projectMetrics[0]?.date || '';
        
        metricsByProject[project.id] = { quality, timeliness, cost, date };
      }
    });
  }
  
  // Toggle sort direction or change sort field
  const toggleSort = (field: 'name' | 'rating' | 'onTime' | 'quality' | 'cost') => {
    if (sortBy === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortDirection('desc');
    }
  };
  
  if (loading) {
    return (
      <DashboardLayout title="Contractor Performance" subtitle="Track and analyze contractor metrics">
        <div className="text-[var(--text-secondary)]">Loading...</div>
      </DashboardLayout>
    );
  }
  
  return (
    <DashboardLayout title="Contractor Performance" subtitle="Track and analyze contractor metrics">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <Link href="/construction/erp/contractors" className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-white text-sm mb-2">
              <ArrowLeft size={16} />
              Back to Contractors
            </Link>
            <h1 className="text-xl font-semibold text-white">Contractor Performance</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">Track and analyze contractor metrics</p>
          </div>
          
          <button className="flex items-center gap-2 px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-lg text-sm">
            <Plus size={16} />
            Add Rating
          </button>
        </div>
        
        {/* Filters and Search */}
        <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search size={16} className="absolute left-3 top-[11px] text-[var(--text-secondary)]" />
                <input
                  type="text"
                  placeholder="Search contractors..."
                  className="w-full pl-9 pr-4 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-lg text-[var(--text-secondary)] text-sm placeholder-[#8b949e] focus:outline-none focus:border-[var(--accent)]/50 transition"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              
              <div className="relative">
                <div className="flex items-center gap-1 px-3 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-lg text-sm text-[var(--text-secondary)]">
                  <Filter size={16} />
                  <select 
                    className="bg-transparent border-none text-[var(--text-secondary)] focus:outline-none appearance-none pr-6"
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                  >
                    <option value="all">All Types</option>
                    {contractorTypes.map(type => (
                      <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-[var(--text-secondary)]">Sort by:</span>
              <button 
                className={`px-2 py-1 text-xs rounded ${sortBy === 'rating' ? 'bg-transparent text-white' : 'text-[var(--text-secondary)]'}`}
                onClick={() => toggleSort('rating')}
              >
                Rating {sortBy === 'rating' && (sortDirection === 'asc' ? '↑' : '↓')}
              </button>
              <button 
                className={`px-2 py-1 text-xs rounded ${sortBy === 'onTime' ? 'bg-transparent text-white' : 'text-[var(--text-secondary)]'}`}
                onClick={() => toggleSort('onTime')}
              >
                On-Time {sortBy === 'onTime' && (sortDirection === 'asc' ? '↑' : '↓')}
              </button>
              <button 
                className={`px-2 py-1 text-xs rounded ${sortBy === 'quality' ? 'bg-transparent text-white' : 'text-[var(--text-secondary)]'}`}
                onClick={() => toggleSort('quality')}
              >
                Quality {sortBy === 'quality' && (sortDirection === 'asc' ? '↑' : '↓')}
              </button>
              <button 
                className={`px-2 py-1 text-xs rounded ${sortBy === 'cost' ? 'bg-transparent text-white' : 'text-[var(--text-secondary)]'}`}
                onClick={() => toggleSort('cost')}
              >
                Cost {sortBy === 'cost' && (sortDirection === 'asc' ? '↑' : '↓')}
              </button>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Contractor List */}
          <div className={`md:col-span-${selectedContractorId ? '5' : '12'} bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg overflow-hidden`}>
            <div className="p-3 border-b border-[#2a2a4e]/45">
              <h2 className="text-sm font-medium text-white">Contractors</h2>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full min-w-full">
                <thead className="bg-transparent">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase">Name</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-[var(--text-secondary)] uppercase">Rating</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-[var(--text-secondary)] uppercase">On-Time</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-[var(--text-secondary)] uppercase hidden md:table-cell">Quality</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-[var(--text-secondary)] uppercase hidden md:table-cell">Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#21262d]">
                  {filteredContractors.map(contractor => (
                    <tr 
                      key={contractor.id} 
                      className={`hover:bg-white/[0.05]/50 transition-colors cursor-pointer ${selectedContractorId === contractor.id ? 'bg-white/[0.05]/50' : ''}`}
                      onClick={() => setSelectedContractorId(contractor.id)}
                    >
                      <td className="px-4 py-3">
                        <div>
                          <div className="text-sm text-white font-medium">
                            {contractor.name}
                            {!contractor.active && (
                              <span className="ml-2 px-1 py-0.5 text-xs rounded-sm bg-white/[0.05] text-[var(--text-secondary)]">Inactive</span>
                            )}
                          </div>
                          <div className="text-xs text-[var(--text-secondary)] capitalize">{contractor.type}</div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <Star size={14} className="text-yellow-400 fill-yellow-400" />
                          <span className="text-sm text-white">{contractor.rating.toFixed(1)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className={`text-sm ${contractor.onTimePercentage >= 90 ? 'text-green-400' : contractor.onTimePercentage >= 75 ? 'text-yellow-400' : 'text-red-400'}`}>
                          {contractor.onTimePercentage}%
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center hidden md:table-cell">
                        <div className="flex items-center justify-center gap-1">
                          <span className={`text-sm ${contractor.qualityScore >= 4.5 ? 'text-green-400' : contractor.qualityScore >= 3.5 ? 'text-yellow-400' : 'text-red-400'}`}>
                            {contractor.qualityScore.toFixed(1)}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center hidden md:table-cell">
                        <div className="flex items-center justify-center gap-1">
                          <span className={`text-sm ${contractor.costAdherence >= 4.5 ? 'text-green-400' : contractor.costAdherence >= 3.5 ? 'text-yellow-400' : 'text-red-400'}`}>
                            {contractor.costAdherence.toFixed(1)}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {filteredContractors.length === 0 && (
                <div className="p-6 text-center">
                  <Users size={24} className="mx-auto mb-2 text-[var(--text-muted)]" />
                  <p className="text-sm text-[var(--text-secondary)]">No contractors found</p>
                  <p className="text-xs text-[var(--text-muted)] mt-1">Try adjusting your filters</p>
                </div>
              )}
            </div>
          </div>
          
          {/* Contractor Details */}
          {selectedContractorId && selectedContractor && (
            <div className="md:col-span-7 space-y-6">
              {/* Overview Card */}
              <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg overflow-hidden">
                <div className="p-3 border-b border-[#2a2a4e]/45 flex justify-between items-center">
                  <h2 className="text-sm font-medium text-white">{selectedContractor.name}</h2>
                  <button 
                    className="text-[var(--text-secondary)] hover:text-white"
                    onClick={() => setSelectedContractorId(null)}
                  >
                    <XCircle size={16} />
                  </button>
                </div>
                
                <div className="p-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div>
                      <div className="flex items-center gap-2 text-[var(--text-secondary)] text-sm mb-1">
                        <span className="capitalize">{selectedContractor.type}</span>
                        <span>•</span>
                        <span>{selectedContractor.projectCount} projects</span>
                      </div>
                      
                      {selectedContractor.contactPerson && (
                        <div className="text-sm text-white">
                          Contact: {selectedContractor.contactPerson}
                          {selectedContractor.phone && ` • ${selectedContractor.phone}`}
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm text-white">
                      <span>Status:</span>
                      <span className={`px-2 py-1 rounded ${selectedContractor.active ? 'bg-green-500/20 text-green-400' : 'bg-white/[0.05] text-[var(--text-secondary)]'}`}>
                        {selectedContractor.active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Overall Rating */}
                    <div className="bg-transparent rounded-lg p-3">
                      <div className="text-xs text-[var(--text-secondary)] mb-1">Overall Rating</div>
                      <div className="flex items-center gap-2">
                        <Star size={18} className={`${selectedContractor.rating >= 4.5 ? 'text-yellow-400 fill-yellow-400' : selectedContractor.rating >= 3.5 ? 'text-yellow-400' : 'text-[var(--text-secondary)]'}`} />
                        <span className="text-lg font-medium text-white">{selectedContractor.rating.toFixed(1)}</span>
                        <span className="text-xs text-[var(--text-secondary)]">/ 5.0</span>
                      </div>
                    </div>
                    
                    {/* On-Time Performance */}
                    <div className="bg-transparent rounded-lg p-3">
                      <div className="text-xs text-[var(--text-secondary)] mb-1">On-Time Performance</div>
                      <div className="flex items-center gap-2">
                        <Clock size={18} className={`${selectedContractor.onTimePercentage >= 90 ? 'text-green-400' : selectedContractor.onTimePercentage >= 75 ? 'text-yellow-400' : 'text-red-400'}`} />
                        <span className="text-lg font-medium text-white">{selectedContractor.onTimePercentage}%</span>
                      </div>
                    </div>
                    
                    {/* Quality Score */}
                    <div className="bg-transparent rounded-lg p-3">
                      <div className="text-xs text-[var(--text-secondary)] mb-1">Quality Score</div>
                      <div className="flex items-center gap-2">
                        <ThumbsUp size={18} className={`${selectedContractor.qualityScore >= 4.5 ? 'text-green-400' : selectedContractor.qualityScore >= 3.5 ? 'text-yellow-400' : 'text-red-400'}`} />
                        <span className="text-lg font-medium text-white">{selectedContractor.qualityScore.toFixed(1)}</span>
                        <span className="text-xs text-[var(--text-secondary)]">/ 5.0</span>
                      </div>
                    </div>
                    
                    {/* Cost Adherence */}
                    <div className="bg-transparent rounded-lg p-3">
                      <div className="text-xs text-[var(--text-secondary)] mb-1">Budget Adherence</div>
                      <div className="flex items-center gap-2">
                        <BarChart2 size={18} className={`${selectedContractor.costAdherence >= 4.5 ? 'text-green-400' : selectedContractor.costAdherence >= 3.5 ? 'text-yellow-400' : 'text-red-400'}`} />
                        <span className="text-lg font-medium text-white">{selectedContractor.costAdherence.toFixed(1)}</span>
                        <span className="text-xs text-[var(--text-secondary)]">/ 5.0</span>
                      </div>
                    </div>
                  </div>
                  
                  {selectedContractor.notes && (
                    <div className="mt-4 text-sm text-[var(--text-secondary)] p-3 border border-[#2a2a4e]/45 rounded-lg">
                      {selectedContractor.notes}
                    </div>
                  )}
                </div>
              </div>
              
              {/* Project Performance History */}
              <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg overflow-hidden">
                <div className="p-3 border-b border-[#2a2a4e]/45">
                  <h2 className="text-sm font-medium text-white">Performance by Project</h2>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full min-w-full">
                    <thead className="bg-transparent">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase">Project</th>
                        <th className="px-4 py-3 text-center text-xs font-medium text-[var(--text-secondary)] uppercase">Quality</th>
                        <th className="px-4 py-3 text-center text-xs font-medium text-[var(--text-secondary)] uppercase">Timeliness</th>
                        <th className="px-4 py-3 text-center text-xs font-medium text-[var(--text-secondary)] uppercase">Cost</th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-[var(--text-secondary)] uppercase">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#21262d]">
                      {Object.keys(metricsByProject).map(projectId => {
                        const project = projects.find(p => p.id === projectId);
                        const metrics = metricsByProject[projectId];
                        
                        return project ? (
                          <tr key={projectId} className="hover:bg-white/[0.05]/50 transition-colors">
                            <td className="px-4 py-3">
                              <Link href={`/construction/erp/${projectId}`} className="text-blue-400 hover:underline">
                                {project.shortCode} - {project.name}
                              </Link>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded ${metrics.quality >= 4.5 ? 'bg-green-500/20 text-green-400' : metrics.quality >= 3.5 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'}`}>
                                <span>{metrics.quality.toFixed(1)}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded ${metrics.timeliness >= 4.5 ? 'bg-green-500/20 text-green-400' : metrics.timeliness >= 3.5 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'}`}>
                                <span>{metrics.timeliness.toFixed(1)}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded ${metrics.cost >= 4.5 ? 'bg-green-500/20 text-green-400' : metrics.cost >= 3.5 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'}`}>
                                <span>{metrics.cost.toFixed(1)}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-right text-sm text-[var(--text-secondary)]">
                              {formatDate(metrics.date)}
                            </td>
                          </tr>
                        ) : null;
                      })}
                    </tbody>
                  </table>
                  
                  {Object.keys(metricsByProject).length === 0 && (
                    <div className="p-6 text-center">
                      <Calendar size={24} className="mx-auto mb-2 text-[var(--text-muted)]" />
                      <p className="text-sm text-[var(--text-secondary)]">No performance data available</p>
                      <button className="mt-4 px-3 py-1.5 bg-green-600/20 border border-green-500/30 text-white rounded-md text-sm">
                        Add First Rating
                      </button>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Performance Trends */}
              <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg overflow-hidden">
                <div className="p-3 border-b border-[#2a2a4e]/45">
                  <h2 className="text-sm font-medium text-white">Rating Trends</h2>
                </div>
                
                <div className="p-4">
                  {/* We would ideally render charts here showing performance over time */}
                  {/* For simplicity, we'll just show a placeholder */}
                  <div className="h-48 flex items-center justify-center bg-transparent rounded-lg">
                    <div className="text-center">
                      <Award size={32} className="mx-auto mb-2 text-[var(--text-muted)]" />
                      <p className="text-sm text-[var(--text-secondary)]">Performance trends visualization will appear here</p>
                      <p className="text-xs text-[var(--text-muted)] mt-1">Track metrics over time to see trends</p>
                    </div>
                  </div>
                  
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    <div>
                      <div className="text-xs text-[var(--text-secondary)] mb-1">Overall Trend</div>
                      <div className="flex items-center justify-center gap-1 text-green-400">
                        <ArrowUp size={14} />
                        <span className="text-sm">Improving</span>
                      </div>
                    </div>
                    
                    <div>
                      <div className="text-xs text-[var(--text-secondary)] mb-1">Quality Trend</div>
                      <div className="flex items-center justify-center gap-1 text-green-400">
                        <ArrowUp size={14} />
                        <span className="text-sm">Improving</span>
                      </div>
                    </div>
                    
                    <div>
                      <div className="text-xs text-[var(--text-secondary)] mb-1">Timeliness Trend</div>
                      <div className="flex items-center justify-center gap-1 text-yellow-400">
                        <ArrowDown size={14} />
                        <span className="text-sm">Declining</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Actions */}
              <div className="flex flex-wrap gap-3">
                <button className="px-4 py-2 bg-white/[0.05] hover:bg-white/[0.06] text-white rounded-lg text-sm flex items-center gap-2">
                  <Plus size={16} />
                  Add Rating
                </button>
                
                <button className="px-4 py-2 bg-white/[0.05] hover:bg-white/[0.06] text-white rounded-lg text-sm flex items-center gap-2">
                  <Calendar size={16} />
                  Schedule Check-in
                </button>
                
                <button className="px-4 py-2 bg-white/[0.05] hover:bg-white/[0.06] text-white rounded-lg text-sm flex items-center gap-2">
                  <AlertTriangle size={16} />
                  Flag Issue
                </button>
              </div>
            </div>
          )}
        </div>
    </DashboardLayout>
  );
}