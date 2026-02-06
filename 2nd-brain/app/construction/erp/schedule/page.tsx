'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Upload, 
  Calendar, 
  CheckCircle, 
  AlertTriangle, 
  X, 
  ChevronRight,
  ChevronDown,
  Clock,
  Users,
  Link as LinkIcon,
  Download,
  Search,
  Filter,
  RefreshCw
} from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

type Project = {
  id: string;
  name: string;
  shortCode: string;
};

type Task = {
  id: string;
  projectId: string;
  name: string;
  start: string;
  finish: string;
  duration: number; // in days
  progress: number; // 0-100
  dependencies?: string[];
  level: number; // 0 = main task, 1 = subtask, etc.
  parentId?: string;
  milestone: boolean;
  assignedTo?: string;
  resources?: string[];
  cost?: number;
  priority?: 'low' | 'normal' | 'high';
  status?: 'not_started' | 'in_progress' | 'completed' | 'on_hold';
  notes?: string;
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

function calculateDaysRemaining(dateString: string) {
  try {
    const finish = new Date(dateString);
    const today = new Date();
    
    const diffTime = finish.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  } catch (e) {
    return 0;
  }
}

export default function SchedulePage() {
  const [selectedProject, setSelectedProject] = useState<string | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [expandedTasks, setExpandedTasks] = useState<Record<string, boolean>>({});
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Initialize with mock data
  useEffect(() => {
    const mockProjects: Project[] = [
      { id: 'dnj', name: 'Osnovna škola Dunjkovec', shortCode: 'DNJ' },
      { id: 'vrt', name: 'Osnovna škola Vratišinec', shortCode: 'VRT' },
      { id: 'ljub', name: 'Vrtić Ljubeščica', shortCode: 'LJUB' },
      { id: 'rud', name: 'Rudarska škola', shortCode: 'RUD' },
      { id: 'sdj', name: 'Sveti Đurđ', shortCode: 'SDJ' }
    ];
    
    // Set mock data for first project
    const mockTasks: Task[] = [
      {
        id: 'task_1',
        projectId: 'dnj',
        name: 'Project Initialization',
        start: '2025-10-15',
        finish: '2025-11-05',
        duration: 21,
        progress: 100,
        level: 0,
        milestone: false,
        status: 'completed'
      },
      {
        id: 'task_2',
        projectId: 'dnj',
        name: 'Site Preparation',
        start: '2025-11-06',
        finish: '2025-11-30',
        duration: 24,
        progress: 100,
        parentId: 'task_1',
        level: 1,
        milestone: false,
        status: 'completed'
      },
      {
        id: 'task_3',
        projectId: 'dnj',
        name: 'Foundation Work',
        start: '2025-12-01',
        finish: '2026-01-10',
        duration: 40,
        progress: 100,
        level: 0,
        milestone: false,
        status: 'completed'
      },
      {
        id: 'task_4',
        projectId: 'dnj',
        name: 'Excavation',
        start: '2025-12-01',
        finish: '2025-12-15',
        duration: 15,
        progress: 100,
        parentId: 'task_3',
        level: 1,
        milestone: false,
        status: 'completed'
      },
      {
        id: 'task_5',
        projectId: 'dnj',
        name: 'Concrete Pouring',
        start: '2025-12-16',
        finish: '2026-01-10',
        duration: 25,
        progress: 100,
        parentId: 'task_3',
        level: 1,
        milestone: false,
        status: 'completed'
      },
      {
        id: 'task_6',
        projectId: 'dnj',
        name: 'Foundation Completion',
        start: '2026-01-10',
        finish: '2026-01-10',
        duration: 0,
        progress: 100,
        parentId: 'task_3',
        level: 1,
        milestone: true,
        status: 'completed'
      },
      {
        id: 'task_7',
        projectId: 'dnj',
        name: 'Structural Work',
        start: '2026-01-11',
        finish: '2026-04-30',
        duration: 110,
        progress: 65,
        dependencies: ['task_6'],
        level: 0,
        milestone: false,
        status: 'in_progress'
      },
      {
        id: 'task_8',
        projectId: 'dnj',
        name: 'Column Construction',
        start: '2026-01-11',
        finish: '2026-01-31',
        duration: 20,
        progress: 100,
        parentId: 'task_7',
        level: 1,
        milestone: false,
        status: 'completed'
      },
      {
        id: 'task_9',
        projectId: 'dnj',
        name: 'Wall Construction',
        start: '2026-02-01',
        finish: '2026-03-15',
        duration: 45,
        progress: 90,
        parentId: 'task_7',
        level: 1,
        milestone: false,
        status: 'in_progress'
      },
      {
        id: 'task_10',
        projectId: 'dnj',
        name: 'Roof Framing',
        start: '2026-03-16',
        finish: '2026-04-30',
        duration: 45,
        progress: 20,
        dependencies: ['task_9'],
        parentId: 'task_7',
        level: 1,
        milestone: false,
        status: 'in_progress'
      },
      {
        id: 'task_11',
        projectId: 'dnj',
        name: 'Structure Complete',
        start: '2026-04-30',
        finish: '2026-04-30',
        duration: 0,
        progress: 0,
        dependencies: ['task_10'],
        parentId: 'task_7',
        level: 1,
        milestone: true,
        status: 'not_started'
      },
      {
        id: 'task_12',
        projectId: 'dnj',
        name: 'Interior Work',
        start: '2026-05-01',
        finish: '2026-09-30',
        duration: 152,
        progress: 0,
        dependencies: ['task_11'],
        level: 0,
        milestone: false,
        status: 'not_started'
      },
      {
        id: 'task_13',
        projectId: 'dnj',
        name: 'Electrical',
        start: '2026-05-01',
        finish: '2026-06-30',
        duration: 60,
        progress: 0,
        parentId: 'task_12',
        level: 1,
        milestone: false,
        status: 'not_started'
      },
      {
        id: 'task_14',
        projectId: 'dnj',
        name: 'Plumbing',
        start: '2026-05-01',
        finish: '2026-06-30',
        duration: 60,
        progress: 0,
        parentId: 'task_12',
        level: 1,
        milestone: false,
        status: 'not_started'
      },
      {
        id: 'task_15',
        projectId: 'dnj',
        name: 'Drywall & Finish',
        start: '2026-07-01',
        finish: '2026-08-31',
        duration: 61,
        progress: 0,
        dependencies: ['task_13', 'task_14'],
        parentId: 'task_12',
        level: 1,
        milestone: false,
        status: 'not_started'
      },
      {
        id: 'task_16',
        projectId: 'dnj',
        name: 'Flooring & Painting',
        start: '2026-09-01',
        finish: '2026-09-30',
        duration: 30,
        progress: 0,
        dependencies: ['task_15'],
        parentId: 'task_12',
        level: 1,
        milestone: false,
        status: 'not_started'
      },
      {
        id: 'task_17',
        projectId: 'dnj',
        name: 'Project Completion',
        start: '2026-09-30',
        finish: '2026-09-30',
        duration: 0,
        progress: 0,
        dependencies: ['task_16'],
        level: 0,
        milestone: true,
        status: 'not_started'
      },
    ];
    
    setProjects(mockProjects);
    setTasks(mockTasks);
    setSelectedProject('dnj');
  }, []);
  
  // Handle file upload
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    // Check if it's an XML file
    if (!file.name.endsWith('.xml')) {
      setUploadStatus('error');
      setStatusMessage('Please select a valid MS Project XML file (.xml)');
      return;
    }
    
    setUploadStatus('uploading');
    setStatusMessage(`Processing ${file.name}...`);
    
    // Simulate file upload and parsing
    setTimeout(() => {
      setUploadStatus('success');
      setStatusMessage('Schedule imported successfully!');
      
      // In a real app, we would parse the XML file here
      // For now, we just use our mock data
      
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      
      // After 3 seconds, hide the success message
      setTimeout(() => {
        setUploadStatus('idle');
        setStatusMessage('');
      }, 3000);
      
    }, 2000);
  };
  
  // Filter tasks by selected project
  const filteredTasks = tasks.filter(task => {
    // Filter by project
    if (selectedProject && task.projectId !== selectedProject) {
      return false;
    }
    
    // Filter by status
    if (filterStatus !== 'all' && task.status !== filterStatus) {
      return false;
    }
    
    // Filter by search query
    if (searchQuery && !task.name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    
    return true;
  });
  
  // Get parent-level tasks
  const parentTasks = filteredTasks.filter(task => task.level === 0);
  
  // Get child tasks for a parent
  const getChildTasks = (parentId: string) => {
    return filteredTasks.filter(task => task.parentId === parentId);
  };
  
  // Toggle task expansion
  const toggleTaskExpand = (taskId: string) => {
    setExpandedTasks(prev => ({
      ...prev,
      [taskId]: !prev[taskId]
    }));
  };
  
  // Calculate project progress
  const calculateProjectProgress = () => {
    if (!selectedProject) return 0;
    
    const projectTasks = tasks.filter(task => 
      task.projectId === selectedProject && !task.milestone
    );
    
    if (projectTasks.length === 0) return 0;
    
    const totalDuration = projectTasks.reduce((sum, task) => sum + task.duration, 0);
    const weightedProgress = projectTasks.reduce(
      (sum, task) => sum + (task.duration * task.progress), 
      0
    );
    
    return Math.round(weightedProgress / totalDuration);
  };
  
  // Get task status class
  const getTaskStatusClass = (task: Task) => {
    const daysRemaining = calculateDaysRemaining(task.finish);
    
    if (task.status === 'completed') {
      return 'bg-green-500/20 text-green-400';
    } else if (task.status === 'on_hold') {
      return 'bg-yellow-500/20 text-yellow-400';
    } else if (daysRemaining < 0) {
      return 'bg-red-500/20 text-red-400';
    } else if (daysRemaining < 7) {
      return 'bg-yellow-500/20 text-yellow-400';
    } else {
      return 'bg-blue-500/20 text-blue-400';
    }
  };
  
  return (
    <DashboardLayout title="Project Schedule" subtitle="MS Project integration for timeline management">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            
            <h1 className="text-xl font-semibold text-white">Project Schedule</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">MS Project integration for timeline management</p>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className={`flex items-center gap-2 px-4 py-2 ${
                uploadStatus === 'uploading' 
                  ? 'bg-[#30363d] text-[var(--text-secondary)] cursor-not-allowed' 
                  : 'bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white'
              } rounded-lg text-sm`}
              disabled={uploadStatus === 'uploading'}
            >
              <Upload size={16} />
              Import XML
            </button>
            <input
              type="file"
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".xml"
            />
          </div>
        </div>
        
        {/* Upload Status Messages */}
        {uploadStatus !== 'idle' && (
          <div className={`mb-4 p-3 rounded-lg flex items-center gap-3 ${
            uploadStatus === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/30' :
            uploadStatus === 'error' ? 'bg-red-500/10 text-red-400 border border-red-500/30' :
            'bg-white/[0.03] text-[var(--text-secondary)] border border-[#2a2a4e]/60'
          }`}>
            {uploadStatus === 'success' && <CheckCircle size={18} />}
            {uploadStatus === 'error' && <AlertTriangle size={18} />}
            {uploadStatus === 'uploading' && (
              <svg className="animate-spin h-4 w-4 text-[var(--text-secondary)]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            )}
            <span>{statusMessage}</span>
            {uploadStatus !== 'uploading' && (
              <button 
                onClick={() => {
                  setUploadStatus('idle');
                  setStatusMessage('');
                }}
                className="ml-auto text-[var(--text-secondary)] hover:text-[var(--text-secondary)]"
              >
                <X size={16} />
              </button>
            )}
          </div>
        )}
        
        {/* Project Selection & Filters */}
        <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4 mb-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs text-[var(--text-secondary)] mb-1">Project</label>
              <div className="relative">
                <select 
                  className="w-full px-3 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-md text-[var(--text-secondary)] appearance-none"
                  value={selectedProject || ''}
                  onChange={(e) => setSelectedProject(e.target.value || null)}
                >
                  <option value="">Select a project</option>
                  {projects.map(project => (
                    <option key={project.id} value={project.id}>{project.name}</option>
                  ))}
                </select>
                <ChevronDown size={16} className="absolute right-3 top-3 text-[var(--text-secondary)] pointer-events-none" />
              </div>
            </div>
            
            {selectedProject && (
              <>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">Filter by Status</label>
                  <div className="relative">
                    <div className="flex items-center gap-1 px-3 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-md text-sm text-[var(--text-secondary)]">
                      <Filter size={16} className="text-[var(--text-secondary)]" />
                      <select 
                        className="bg-transparent border-none text-[var(--text-secondary)] focus:outline-none appearance-none pr-8"
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                      >
                        <option value="all">All Tasks</option>
                        <option value="not_started">Not Started</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="on_hold">On Hold</option>
                      </select>
                      <ChevronDown size={16} className="absolute right-3 top-3 text-[var(--text-secondary)] pointer-events-none" />
                    </div>
                  </div>
                </div>
                
                <div className="flex-1 min-w-[200px]">
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">Search Tasks</label>
                  <div className="relative">
                    <Search size={16} className="absolute left-3 top-[11px] text-[var(--text-secondary)]" />
                    <input
                      type="text"
                      placeholder="Search tasks..."
                      className="w-full pl-9 pr-4 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-md text-[var(--text-secondary)] text-sm placeholder-[#8b949e] focus:outline-none focus:border-[var(--accent)]/50 transition"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
        
        {/* Project Progress */}
        {selectedProject && (
          <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4 mb-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-lg font-medium text-white">
                  {projects.find(p => p.id === selectedProject)?.name}
                </h2>
                <div className="text-sm text-[var(--text-secondary)] mt-1">
                  {filteredTasks.filter(t => !t.milestone).length} tasks • 
                  {filteredTasks.filter(t => t.status === 'completed').length} completed
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-sm text-[var(--text-secondary)] mb-1">Overall Progress</div>
                <div className="text-2xl font-semibold text-white">
                  {calculateProjectProgress()}%
                </div>
              </div>
            </div>
            
            <div className="w-full h-2.5 bg-white/[0.05] rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#3fb950]" 
                style={{ width: `${calculateProjectProgress()}%` }}
              ></div>
            </div>
          </div>
        )}
        
        {selectedProject ? (
          parentTasks.length > 0 ? (
            <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg overflow-hidden">
              <table className="w-full min-w-full">
                <thead className="bg-white/[0.05] text-[var(--text-secondary)] text-xs uppercase">
                  <tr>
                    <th className="px-4 py-3 text-left">Task Name</th>
                    <th className="px-4 py-3 text-center hidden md:table-cell">Start</th>
                    <th className="px-4 py-3 text-center hidden md:table-cell">Finish</th>
                    <th className="px-4 py-3 text-center">Duration</th>
                    <th className="px-4 py-3 text-center">Progress</th>
                    <th className="px-4 py-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#21262d]">
                  {parentTasks.map(task => {
                    const childTasks = getChildTasks(task.id);
                    const hasChildren = childTasks.length > 0;
                    const isExpanded = expandedTasks[task.id];
                    
                    return (
                      <>
                        <tr 
                          key={task.id} 
                          className={`hover:bg-white/[0.05]/50 transition-colors ${task.milestone ? 'bg-white/[0.05]/30' : ''}`}
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              {hasChildren ? (
                                <button
                                  className="text-[var(--text-secondary)] hover:text-[var(--text-secondary)] transition-colors"
                                  onClick={() => toggleTaskExpand(task.id)}
                                >
                                  {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                                </button>
                              ) : (
                                <span className="w-4"></span>
                              )}
                              
                              {task.milestone ? (
                                <div className="flex items-center gap-2 font-medium">
                                  <span className="text-orange-400">◆</span>
                                  <span className="text-white">{task.name}</span>
                                </div>
                              ) : (
                                <span className="text-white font-medium">{task.name}</span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center text-sm text-[var(--text-secondary)] hidden md:table-cell">
                            {formatDate(task.start)}
                          </td>
                          <td className="px-4 py-3 text-center text-sm text-[var(--text-secondary)] hidden md:table-cell">
                            {formatDate(task.finish)}
                          </td>
                          <td className="px-4 py-3 text-center text-sm text-[var(--text-secondary)]">
                            {task.duration > 0 ? `${task.duration} days` : '—'}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-center gap-2">
                              <div className="w-16 h-2 bg-white/[0.05] rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-[#3fb950]" 
                                  style={{ width: `${task.progress}%` }}
                                ></div>
                              </div>
                              <span className="text-sm text-[var(--text-secondary)]">{task.progress}%</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <div className={`inline-flex items-center px-2 py-1 rounded text-xs ${getTaskStatusClass(task)}`}>
                              {task.status === 'not_started' ? 'Not Started' :
                               task.status === 'in_progress' ? 'In Progress' :
                               task.status === 'completed' ? 'Completed' : 'On Hold'}
                            </div>
                          </td>
                        </tr>
                        
                        {/* Child Tasks */}
                        {isExpanded && childTasks.map(childTask => (
                          <tr 
                            key={childTask.id} 
                            className={`hover:bg-white/[0.05]/50 transition-colors ${childTask.milestone ? 'bg-white/[0.05]/30' : ''}`}
                          >
                            <td className="px-4 py-2">
                              <div className="flex items-center gap-2 pl-8">
                                {childTask.milestone ? (
                                  <div className="flex items-center gap-2">
                                    <span className="text-orange-400">◆</span>
                                    <span className="text-[var(--text-secondary)]">{childTask.name}</span>
                                  </div>
                                ) : (
                                  <span className="text-[var(--text-secondary)]">{childTask.name}</span>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-2 text-center text-xs text-[var(--text-secondary)] hidden md:table-cell">
                              {formatDate(childTask.start)}
                            </td>
                            <td className="px-4 py-2 text-center text-xs text-[var(--text-secondary)] hidden md:table-cell">
                              {formatDate(childTask.finish)}
                            </td>
                            <td className="px-4 py-2 text-center text-xs text-[var(--text-secondary)]">
                              {childTask.duration > 0 ? `${childTask.duration} days` : '—'}
                            </td>
                            <td className="px-4 py-2">
                              <div className="flex items-center justify-center gap-2">
                                <div className="w-16 h-2 bg-white/[0.05] rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-[#3fb950]" 
                                    style={{ width: `${childTask.progress}%` }}
                                  ></div>
                                </div>
                                <span className="text-xs text-[var(--text-secondary)]">{childTask.progress}%</span>
                              </div>
                            </td>
                            <td className="px-4 py-2 text-center">
                              <div className={`inline-flex items-center px-2 py-0.5 rounded text-xs ${getTaskStatusClass(childTask)}`}>
                                {childTask.status === 'not_started' ? 'Not Started' :
                                 childTask.status === 'in_progress' ? 'In Progress' :
                                 childTask.status === 'completed' ? 'Completed' : 'On Hold'}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </>
                    );
                  })}
                </tbody>
              </table>
              
              <div className="p-4 border-t border-[#2a2a4e]/45 flex justify-between items-center">
                <div className="text-sm text-[var(--text-secondary)]">
                  {parentTasks.length} main tasks • {filteredTasks.length} total tasks
                </div>
                
                <div className="flex gap-2">
                  <button className="flex items-center gap-1 text-sm text-blue-400 hover:underline">
                    <Download size={14} />
                    <span>Export</span>
                  </button>
                  <button className="flex items-center gap-1 text-sm text-blue-400 hover:underline">
                    <RefreshCw size={14} />
                    <span>Refresh</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-8 text-center">
              <Calendar size={32} className="mx-auto mb-3 text-[var(--text-secondary)]" />
              <p className="text-white mb-2">No schedule data found</p>
              <p className="text-sm text-[var(--text-secondary)] mb-4">Import an MS Project XML file to get started</p>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-lg text-sm inline-flex items-center gap-2"
              >
                <Upload size={16} />
                Import XML
              </button>
            </div>
          )
        ) : (
          <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-8 text-center">
            <Calendar size={32} className="mx-auto mb-3 text-[var(--text-secondary)]" />
            <p className="text-white mb-2">Select a project to view schedule</p>
            <p className="text-sm text-[var(--text-secondary)] mb-4">
              Choose a project from the dropdown above or import a new schedule
            </p>
          </div>
        )}
        
        {/* Instructions for MS Project Export */}
        <div className="mt-6 bg-transparent border border-[#2a2a4e]/60 rounded-lg p-4">
          <h3 className="text-sm font-medium text-white mb-2">How to Export from MS Project</h3>
          <ol className="text-sm text-[var(--text-secondary)] space-y-2 list-decimal pl-5">
            <li>Open your project in Microsoft Project</li>
            <li>Go to <span className="text-[var(--text-secondary)] italic">File &gt; Save As</span></li>
            <li>Choose <span className="text-[var(--text-secondary)] italic">XML format (*.xml)</span> from the dropdown</li>
            <li>Save the file to your computer</li>
            <li>Click <span className="text-[var(--text-secondary)] italic">Import XML</span> above and select your saved file</li>
          </ol>
        </div>
    </DashboardLayout>
  );
}