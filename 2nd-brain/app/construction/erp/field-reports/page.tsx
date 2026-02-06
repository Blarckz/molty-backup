'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Camera, 
  Calendar,
  CloudDrizzle,
  CloudLightning,
  CloudRain,
  CloudSnow,
  Cloud,
  Sun,
  AlertTriangle,
  Check,
  MapPin,
  Upload,
  CheckCircle,
  X,
  ChevronDown,
  PlusCircle,
  MoreHorizontal,
  Send,
  Download,
  Trash2,
  Edit2
} from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

type Project = {
  id: string;
  name: string;
  shortCode: string;
  location?: string;
  status: string;
};

type FieldReport = {
  id: string;
  projectId: string;
  date: string;
  createdAt: string;
  weather: 'sunny' | 'cloudy' | 'rainy' | 'storm' | 'snow' | 'drizzle';
  temperature?: number;
  progress: string;
  issues?: string[];
  photos: {
    id: string;
    url: string;
    caption?: string;
    timestamp: string;
    category: 'progress' | 'issue' | 'general';
  }[];
  personnel: {
    type: string;
    count: number;
  }[];
  location?: {
    lat: number;
    lng: number;
    address?: string;
  };
  createdBy: string;
  updatedAt?: string;
  status: 'draft' | 'submitted' | 'approved' | 'rejected';
  signature?: string;
};

function formatDate(dateString: string) {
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

export default function FieldReportsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [reports, setReports] = useState<FieldReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showReportDetails, setShowReportDetails] = useState<string | null>(null);
  const [photoModalUrl, setPhotoModalUrl] = useState<string | null>(null);
  
  useEffect(() => {
    // In a real app, we would fetch data from an API
    // For now, let's mock the data
    setTimeout(() => {
      const mockProjects: Project[] = [
        { id: 'dnj', name: 'Osnovna škola Dunjkovec', shortCode: 'DNJ', location: 'Dunjkovec', status: 'active' },
        { id: 'vrt', name: 'Osnovna škola Vratišinec', shortCode: 'VRT', location: 'Vratišinec', status: 'active' },
        { id: 'ljub', name: 'Vrtić Ljubeščica', shortCode: 'LJUB', location: 'Ljubeščica', status: 'active' },
        { id: 'rud', name: 'Rudarska škola', shortCode: 'RUD', status: 'active' },
        { id: 'sdj', name: 'Sveti Đurđ', shortCode: 'SDJ', location: 'Sveti Đurđ', status: 'active' }
      ];
      
      const mockReports: FieldReport[] = [
        {
          id: 'report_1',
          projectId: 'dnj',
          date: '2026-02-03',
          createdAt: '2026-02-03T14:30:00Z',
          weather: 'rainy',
          temperature: 6,
          progress: 'Concrete work on walls proceeding as planned. 80% of second floor walls complete.',
          issues: ['Delivery delay for roof materials', 'Water accumulation in foundation area due to rain'],
          photos: [
            { 
              id: 'photo_1_1', 
              url: 'https://images.unsplash.com/photo-1590931809151-d50efd85bf2c?w=800&auto=format&fit=crop', 
              caption: 'Second floor walls - east side', 
              timestamp: '2026-02-03T14:15:00Z',
              category: 'progress'
            },
            { 
              id: 'photo_1_2', 
              url: 'https://images.unsplash.com/photo-1621155346337-1d19476ba7d6?w=800&auto=format&fit=crop', 
              caption: 'Water accumulation issue', 
              timestamp: '2026-02-03T14:20:00Z',
              category: 'issue'
            },
            { 
              id: 'photo_1_3', 
              url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&auto=format&fit=crop', 
              caption: 'Concrete mixer in operation', 
              timestamp: '2026-02-03T14:25:00Z',
              category: 'general'
            }
          ],
          personnel: [
            { type: 'Concrete workers', count: 8 },
            { type: 'Carpenters', count: 3 },
            { type: 'General labor', count: 5 }
          ],
          location: {
            lat: 46.3825,
            lng: 16.3438,
            address: 'Construction site, Dunjkovec'
          },
          createdBy: 'Petar',
          status: 'submitted'
        },
        {
          id: 'report_2',
          projectId: 'vrt',
          date: '2026-02-02',
          createdAt: '2026-02-02T16:45:00Z',
          weather: 'cloudy',
          temperature: 8,
          progress: 'Foundation work completed. Preparation for wall construction starting tomorrow.',
          photos: [
            { 
              id: 'photo_2_1', 
              url: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=800&auto=format&fit=crop', 
              caption: 'Completed foundation', 
              timestamp: '2026-02-02T16:30:00Z',
              category: 'progress'
            }
          ],
          personnel: [
            { type: 'Concrete workers', count: 6 },
            { type: 'General labor', count: 4 }
          ],
          location: {
            lat: 46.3825,
            lng: 16.3438,
            address: 'Construction site, Vratišinec'
          },
          createdBy: 'Petar',
          updatedAt: '2026-02-02T17:30:00Z',
          status: 'approved'
        },
        {
          id: 'report_3',
          projectId: 'ljub',
          date: '2026-02-01',
          createdAt: '2026-02-01T15:00:00Z',
          weather: 'sunny',
          temperature: 10,
          progress: 'Installing interior doors and trim work. 60% complete.',
          issues: ['Missing hardware for some door installations'],
          photos: [
            { 
              id: 'photo_3_1', 
              url: 'https://images.unsplash.com/photo-1600607686527-6fb886090705?w=800&auto=format&fit=crop', 
              caption: 'Interior doors installation', 
              timestamp: '2026-02-01T14:45:00Z',
              category: 'progress'
            },
            { 
              id: 'photo_3_2', 
              url: 'https://images.unsplash.com/photo-1565538810643-b5bdb714032a?w=800&auto=format&fit=crop', 
              caption: 'Missing hardware components', 
              timestamp: '2026-02-01T14:50:00Z',
              category: 'issue'
            }
          ],
          personnel: [
            { type: 'Carpenters', count: 4 },
            { type: 'Painters', count: 2 }
          ],
          location: {
            lat: 46.3825,
            lng: 16.3438,
            address: 'Construction site, Ljubeščica'
          },
          createdBy: 'Ivan',
          status: 'approved'
        },
        {
          id: 'report_4',
          projectId: 'dnj',
          date: '2026-01-31',
          createdAt: '2026-01-31T13:15:00Z',
          weather: 'sunny',
          temperature: 9,
          progress: 'Second floor concrete pouring completed. Starting preparations for wall construction.',
          photos: [
            { 
              id: 'photo_4_1', 
              url: 'https://images.unsplash.com/photo-1603577057077-3b25da81d510?w=800&auto=format&fit=crop', 
              caption: 'Completed concrete pouring', 
              timestamp: '2026-01-31T13:00:00Z',
              category: 'progress'
            }
          ],
          personnel: [
            { type: 'Concrete workers', count: 10 },
            { type: 'General labor', count: 6 }
          ],
          createdBy: 'Petar',
          status: 'approved'
        }
      ];
      
      setProjects(mockProjects);
      setReports(mockReports);
      setLoading(false);
    }, 500);
  }, []);
  
  // Filter reports based on selected project
  const filteredReports = reports.filter(report => {
    if (selectedProject === 'all') return true;
    return report.projectId === selectedProject;
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  // Get selected report
  const selectedReport = showReportDetails
    ? reports.find(report => report.id === showReportDetails)
    : null;
  
  // Weather icon based on condition
  const weatherIcon = (condition: FieldReport['weather']) => {
    switch (condition) {
      case 'sunny': return <Sun size={18} className="text-yellow-400" />;
      case 'cloudy': return <Cloud size={18} className="text-[var(--text-secondary)]" />;
      case 'rainy': return <CloudRain size={18} className="text-blue-400" />;
      case 'drizzle': return <CloudDrizzle size={18} className="text-blue-400" />;
      case 'storm': return <CloudLightning size={18} className="text-yellow-400" />;
      case 'snow': return <CloudSnow size={18} className="text-[var(--text-secondary)]" />;
      default: return <Cloud size={18} className="text-[var(--text-secondary)]" />;
    }
  };
  
  const getWeatherText = (condition: FieldReport['weather']) => {
    switch (condition) {
      case 'sunny': return 'Sunny';
      case 'cloudy': return 'Cloudy';
      case 'rainy': return 'Rainy';
      case 'drizzle': return 'Drizzle';
      case 'storm': return 'Stormy';
      case 'snow': return 'Snowy';
      default: return 'Unknown';
    }
  };
  
  if (loading) {
    return (
      <DashboardLayout title="Field Reports" subtitle="Daily site progress and documentation">
        <div className="text-[var(--text-secondary)]">Loading...</div>
      </DashboardLayout>
    );
  }
  
  return (
    <DashboardLayout title="Field Reports" subtitle="Daily site progress and documentation">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            
            <h1 className="text-xl font-semibold text-white">Field Reports</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">Daily site progress and documentation</p>
          </div>
          
          <button 
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-lg text-sm"
          >
            <Camera size={16} />
            New Report
          </button>
        </div>
        
        {/* Filters */}
        <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative">
              <div className="flex items-center gap-1 px-3 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-lg text-sm text-[var(--text-secondary)]">
                <select 
                  className="bg-transparent border-none text-[var(--text-secondary)] focus:outline-none appearance-none pr-8"
                  value={selectedProject}
                  onChange={(e) => setSelectedProject(e.target.value)}
                >
                  <option value="all">All Projects</option>
                  {projects.map(project => (
                    <option key={project.id} value={project.id}>{project.shortCode} - {project.name}</option>
                  ))}
                </select>
                <ChevronDown size={16} className="text-[var(--text-secondary)]" />
              </div>
            </div>
            
            <div className="text-sm text-[var(--text-secondary)]">
              {filteredReports.length} report{filteredReports.length !== 1 ? 's' : ''}
            </div>
          </div>
        </div>
        
        {/* Reports List */}
        {filteredReports.length > 0 ? (
          <div className="space-y-4">
            {filteredReports.map(report => {
              const project = projects.find(p => p.id === report.projectId);
              
              return (
                <div 
                  key={report.id} 
                  className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg overflow-hidden cursor-pointer hover:border-[#2a2a4e]/60 transition-colors"
                  onClick={() => setShowReportDetails(report.id)}
                >
                  <div className="p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Calendar size={14} className="text-[var(--text-secondary)]" />
                          <span className="text-sm text-white">{formatDate(report.date)}</span>
                          <span className="text-xs px-2 py-0.5 rounded bg-white/[0.05] text-[var(--text-secondary)]">
                            {project?.shortCode}
                          </span>
                        </div>
                        <h3 className="text-white font-medium">
                          {project?.name || 'Unknown Project'}
                        </h3>
                      </div>
                      
                      <div>
                        <div className={`px-2 py-1 rounded text-xs ${
                          report.status === 'approved' ? 'bg-green-500/20 text-green-400' :
                          report.status === 'rejected' ? 'bg-red-500/20 text-red-400' :
                          report.status === 'submitted' ? 'bg-blue-500/20 text-blue-400' :
                          'bg-white/[0.05] text-[var(--text-secondary)]'
                        }`}>
                          {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-3 text-sm text-[var(--text-secondary)]">
                      {weatherIcon(report.weather)}
                      <span>{getWeatherText(report.weather)}{report.temperature && `, ${report.temperature}°C`}</span>
                      
                      {report.location && (
                        <>
                          <span className="mx-2">•</span>
                          <MapPin size={14} className="text-[var(--text-secondary)]" />
                          <span>{report.location.address || 'Site location'}</span>
                        </>
                      )}
                    </div>
                    
                    <p className="text-sm text-[var(--text-secondary)] mb-4 line-clamp-2">
                      {report.progress}
                    </p>
                    
                    {/* Photo Thumbnails */}
                    {report.photos.length > 0 && (
                      <div className="flex items-center gap-2 mb-3 overflow-x-auto pb-2">
                        {report.photos.map(photo => (
                          <div 
                            key={photo.id} 
                            className="relative flex-shrink-0 w-16 h-16 rounded-md overflow-hidden border border-[#2a2a4e]/60"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPhotoModalUrl(photo.url);
                            }}
                          >
                            <img 
                              src={photo.url} 
                              alt={photo.caption || 'Site photo'} 
                              className="w-full h-full object-cover"
                            />
                            <div className={`absolute top-0 right-0 w-2 h-2 m-0.5 rounded-full ${
                              photo.category === 'issue' ? 'bg-red-400' :
                              photo.category === 'progress' ? 'bg-green-400' :
                              'bg-blue-400'
                            }`}></div>
                          </div>
                        ))}
                        <div className="text-xs text-[var(--text-secondary)]">
                          {report.photos.length} photo{report.photos.length !== 1 ? 's' : ''}
                        </div>
                      </div>
                    )}
                    
                    {/* Issues Preview */}
                    {report.issues && report.issues.length > 0 && (
                      <div className="flex items-start gap-2 mt-2">
                        <AlertTriangle size={16} className="text-yellow-400 mt-0.5" />
                        <div className="text-xs text-[var(--text-secondary)]">
                          {report.issues.length} issue{report.issues.length !== 1 ? 's' : ''} reported
                        </div>
                      </div>
                    )}
                    
                    {/* Personnel Info */}
                    {report.personnel && report.personnel.length > 0 && (
                      <div className="flex items-center gap-2 mt-2 text-xs text-[var(--text-secondary)]">
                        <span>Personnel:</span>
                        <span>
                          {report.personnel.reduce((sum, p) => sum + p.count, 0)} workers
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-8 text-center">
            <Camera size={32} className="mx-auto mb-3 text-[var(--text-secondary)]" />
            <p className="text-[var(--text-secondary)] mb-2">No field reports yet</p>
            <p className="text-sm text-[var(--text-secondary)] mb-4">Create your first site report to document progress</p>
            <button 
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-lg text-sm inline-flex items-center gap-2"
            >
              <Camera size={16} />
              New Report
            </button>
          </div>
        )}
        
        {/* Photo Modal */}
        {photoModalUrl && (
          <div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
            onClick={() => setPhotoModalUrl(null)}
          >
            <div className="relative max-w-4xl max-h-full">
              <img 
                src={photoModalUrl} 
                alt="Enlarged photo" 
                className="max-w-full max-h-[90vh] rounded-lg object-contain"
              />
              <button 
                className="absolute top-2 right-2 text-white bg-black/50 rounded-full p-1"
                onClick={() => setPhotoModalUrl(null)}
              >
                <X size={20} />
              </button>
            </div>
          </div>
        )}
        
        {/* Report Details Modal */}
        {selectedReport && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4">
            <div className="bg-white/[0.03] border border-[#2a2a4e]/60 rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 z-10 bg-white/[0.03] border-b border-[#2a2a4e]/45 p-4 flex justify-between items-center">
                <h2 className="text-lg font-medium text-white">Report Details</h2>
                <button 
                  className="text-[var(--text-secondary)] hover:text-white"
                  onClick={() => setShowReportDetails(null)}
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="p-4">
                {/* Report Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Calendar size={16} className="text-[var(--text-secondary)]" />
                      <span className="text-sm text-white">{formatDate(selectedReport.date)}</span>
                      <span className={`px-2 py-0.5 rounded text-xs ${
                        selectedReport.status === 'approved' ? 'bg-green-500/20 text-green-400' :
                        selectedReport.status === 'rejected' ? 'bg-red-500/20 text-red-400' :
                        selectedReport.status === 'submitted' ? 'bg-blue-500/20 text-blue-400' :
                        'bg-white/[0.05] text-[var(--text-secondary)]'
                      }`}>
                        {selectedReport.status.charAt(0).toUpperCase() + selectedReport.status.slice(1)}
                      </span>
                    </div>
                    <h3 className="text-white font-medium">
                      {projects.find(p => p.id === selectedReport.projectId)?.name || 'Unknown Project'}
                    </h3>
                  </div>
                  
                  <div className="text-xs text-[var(--text-secondary)]">
                    Created by {selectedReport.createdBy} • {new Date(selectedReport.createdAt).toLocaleString('hr-HR')}
                  </div>
                </div>
                
                {/* Weather & Location */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="bg-transparent border border-[#2a2a4e]/45 rounded-lg p-3">
                    <div className="text-xs text-[var(--text-secondary)] mb-2">Weather Conditions</div>
                    <div className="flex items-center gap-3">
                      {weatherIcon(selectedReport.weather)}
                      <span className="text-[var(--text-secondary)]">
                        {getWeatherText(selectedReport.weather)}
                        {selectedReport.temperature && `, ${selectedReport.temperature}°C`}
                      </span>
                    </div>
                  </div>
                  
                  {selectedReport.location && (
                    <div className="bg-transparent border border-[#2a2a4e]/45 rounded-lg p-3">
                      <div className="text-xs text-[var(--text-secondary)] mb-2">Location</div>
                      <div className="flex items-center gap-3">
                        <MapPin size={18} className="text-[var(--text-secondary)]" />
                        <span className="text-[var(--text-secondary)]">
                          {selectedReport.location.address || 'Construction site'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Progress Section */}
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-white mb-2">Progress Update</h4>
                  <div className="bg-transparent border border-[#2a2a4e]/45 rounded-lg p-4 text-[var(--text-secondary)]">
                    {selectedReport.progress}
                  </div>
                </div>
                
                {/* Issues Section */}
                {selectedReport.issues && selectedReport.issues.length > 0 && (
                  <div className="mb-6">
                    <h4 className="text-sm font-medium text-white mb-2">Issues Reported</h4>
                    <div className="space-y-2">
                      {selectedReport.issues.map((issue, index) => (
                        <div key={index} className="bg-transparent border border-[#2a2a4e]/45 rounded-lg p-3">
                          <div className="flex items-start gap-2">
                            <AlertTriangle size={16} className="text-yellow-400 mt-1 flex-shrink-0" />
                            <span className="text-[var(--text-secondary)]">{issue}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Personnel Section */}
                {selectedReport.personnel && selectedReport.personnel.length > 0 && (
                  <div className="mb-6">
                    <h4 className="text-sm font-medium text-white mb-2">Personnel on Site</h4>
                    <div className="bg-transparent border border-[#2a2a4e]/45 rounded-lg">
                      <table className="w-full min-w-full">
                        <thead className="border-b border-[#2a2a4e]/45">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs text-[var(--text-secondary)]">Type</th>
                            <th className="px-4 py-2 text-right text-xs text-[var(--text-secondary)]">Count</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedReport.personnel.map((personnel, index) => (
                            <tr key={index} className="border-b border-[#2a2a4e]/45 last:border-0">
                              <td className="px-4 py-2 text-[var(--text-secondary)]">{personnel.type}</td>
                              <td className="px-4 py-2 text-right text-[var(--text-secondary)]">{personnel.count}</td>
                            </tr>
                          ))}
                          <tr className="bg-white/[0.05]/30">
                            <td className="px-4 py-2 text-[var(--text-secondary)] font-medium">Total</td>
                            <td className="px-4 py-2 text-right text-[var(--text-secondary)] font-medium">
                              {selectedReport.personnel.reduce((sum, p) => sum + p.count, 0)}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
                
                {/* Photos Section */}
                {selectedReport.photos.length > 0 && (
                  <div className="mb-6">
                    <h4 className="text-sm font-medium text-white mb-2">Photos</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selectedReport.photos.map(photo => (
                        <div 
                          key={photo.id} 
                          className="bg-transparent border border-[#2a2a4e]/45 rounded-lg overflow-hidden cursor-pointer"
                          onClick={() => setPhotoModalUrl(photo.url)}
                        >
                          <div className="relative h-48">
                            <img 
                              src={photo.url} 
                              alt={photo.caption || 'Site photo'} 
                              className="w-full h-full object-cover"
                            />
                            <div className={`absolute top-2 right-2 px-2 py-0.5 rounded text-xs ${
                              photo.category === 'issue' ? 'bg-red-500/70 text-white' :
                              photo.category === 'progress' ? 'bg-green-500/70 text-white' :
                              'bg-blue-500/70 text-white'
                            }`}>
                              {photo.category.charAt(0).toUpperCase() + photo.category.slice(1)}
                            </div>
                          </div>
                          {photo.caption && (
                            <div className="p-3 text-sm text-[var(--text-secondary)]">
                              {photo.caption}
                            </div>
                          )}
                          <div className="px-3 pb-3 text-xs text-[var(--text-secondary)]">
                            {new Date(photo.timestamp).toLocaleString('hr-HR', { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Actions */}
                <div className="flex flex-wrap gap-3 pt-4 border-t border-[#2a2a4e]/45">
                  {selectedReport.status === 'submitted' && (
                    <>
                      <button className="px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-lg text-sm flex items-center gap-2">
                        <CheckCircle size={16} />
                        Approve Report
                      </button>
                      <button className="px-4 py-2 bg-[#da3633] hover:bg-[#f85149] text-white rounded-lg text-sm flex items-center gap-2">
                        <X size={16} />
                        Reject
                      </button>
                    </>
                  )}
                  
                  <button className="px-4 py-2 bg-white/[0.05] hover:bg-white/[0.06] text-white rounded-lg text-sm flex items-center gap-2">
                    <Download size={16} />
                    Download PDF
                  </button>
                  
                  <button className="px-4 py-2 bg-white/[0.05] hover:bg-white/[0.06] text-white rounded-lg text-sm flex items-center gap-2">
                    <Send size={16} />
                    Share
                  </button>
                  
                  <div className="relative ml-auto">
                    <button className="px-3 py-2 bg-white/[0.05] hover:bg-white/[0.06] text-white rounded-lg text-sm">
                      <MoreHorizontal size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Create Report Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4">
            <div className="bg-white/[0.03] border border-[#2a2a4e]/60 rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 z-10 bg-white/[0.03] border-b border-[#2a2a4e]/45 p-4 flex justify-between items-center">
                <h2 className="text-lg font-medium text-white">New Field Report</h2>
                <button 
                  className="text-[var(--text-secondary)] hover:text-white"
                  onClick={() => setShowCreateModal(false)}
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="p-4">
                <form>
                  {/* Project & Date */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm text-[var(--text-secondary)] mb-1">Project *</label>
                      <select 
                        className="w-full px-3 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-md text-[var(--text-secondary)]"
                        required
                      >
                        <option value="">Select a project</option>
                        {projects.map(project => (
                          <option key={project.id} value={project.id}>{project.name}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm text-[var(--text-secondary)] mb-1">Date *</label>
                      <input 
                        type="date" 
                        className="w-full px-3 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-md text-[var(--text-secondary)]"
                        defaultValue={new Date().toISOString().split('T')[0]}
                        required
                      />
                    </div>
                  </div>
                  
                  {/* Weather Conditions */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm text-[var(--text-secondary)] mb-1">Weather</label>
                      <select className="w-full px-3 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-md text-[var(--text-secondary)]">
                        <option value="sunny">Sunny</option>
                        <option value="cloudy">Cloudy</option>
                        <option value="rainy">Rainy</option>
                        <option value="drizzle">Drizzle</option>
                        <option value="storm">Stormy</option>
                        <option value="snow">Snowy</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm text-[var(--text-secondary)] mb-1">Temperature (°C)</label>
                      <input 
                        type="number" 
                        className="w-full px-3 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-md text-[var(--text-secondary)]"
                        placeholder="e.g. 18"
                      />
                    </div>
                  </div>
                  
                  {/* Progress Update */}
                  <div className="mb-4">
                    <label className="block text-sm text-[var(--text-secondary)] mb-1">Progress Update *</label>
                    <textarea 
                      className="w-full px-3 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-md text-[var(--text-secondary)] h-24"
                      placeholder="Describe today's progress..."
                      required
                    />
                  </div>
                  
                  {/* Issues */}
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-sm text-[var(--text-secondary)]">Issues Encountered</label>
                      <button 
                        type="button"
                        className="text-xs text-blue-400 flex items-center gap-1"
                      >
                        <PlusCircle size={12} />
                        Add Issue
                      </button>
                    </div>
                    <input 
                      type="text" 
                      className="w-full px-3 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-md text-[var(--text-secondary)] mb-2"
                      placeholder="Describe an issue..."
                    />
                  </div>
                  
                  {/* Personnel */}
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-sm text-[var(--text-secondary)]">Personnel on Site</label>
                      <button 
                        type="button"
                        className="text-xs text-blue-400 flex items-center gap-1"
                      >
                        <PlusCircle size={12} />
                        Add Category
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-3 mb-2">
                      <div>
                        <input 
                          type="text" 
                          className="w-full px-3 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-md text-[var(--text-secondary)]"
                          placeholder="Worker type..."
                        />
                      </div>
                      <div className="col-span-2">
                        <input 
                          type="number" 
                          className="w-full px-3 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-md text-[var(--text-secondary)]"
                          placeholder="Number of workers"
                        />
                      </div>
                    </div>
                  </div>
                  
                  {/* Photos */}
                  <div className="mb-4">
                    <label className="block text-sm text-[var(--text-secondary)] mb-1">Upload Photos</label>
                    <div className="border-2 border-dashed border-[#2a2a4e]/60 rounded-lg p-6 text-center">
                      <Camera size={32} className="mx-auto mb-3 text-[var(--text-secondary)]" />
                      <p className="text-[var(--text-secondary)] mb-2">Drag and drop photos here</p>
                      <p className="text-xs text-[var(--text-secondary)] mb-4">or</p>
                      <button 
                        type="button"
                        className="px-4 py-2 bg-white/[0.05] hover:bg-white/[0.06] text-white rounded-lg text-sm"
                      >
                        Browse Files
                      </button>
                    </div>
                  </div>
                  
                  {/* Submit Buttons */}
                  <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-[#2a2a4e]/45">
                    <button 
                      type="button"
                      className="px-4 py-2 bg-white/[0.05] hover:bg-white/[0.06] text-white rounded-lg text-sm"
                      onClick={() => setShowCreateModal(false)}
                    >
                      Cancel
                    </button>
                    
                    <button 
                      type="button"
                      className="px-4 py-2 bg-white/[0.05] hover:bg-white/[0.06] text-white rounded-lg text-sm"
                    >
                      Save as Draft
                    </button>
                    
                    <button 
                      type="button"
                      className="px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-lg text-sm"
                    >
                      Submit Report
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
        
        {/* Floating Action Button (Mobile) */}
        <div className="fixed bottom-6 right-6 md:hidden">
          <button 
            onClick={() => setShowCreateModal(true)}
            className="flex items-center justify-center h-14 w-14 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-full shadow-lg"
          >
            <Camera size={24} />
          </button>
        </div>
    </DashboardLayout>
  );
}