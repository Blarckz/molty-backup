'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Upload,
  FileText, 
  FileSpreadsheet, 
  FilePlus, 
  File, 
  FileCode,
  FileImage,
  FileArchive,
  Filter, 
  Search, 
  Download, 
  Trash2, 
  MoreHorizontal,
  ExternalLink,
  Share2,
  Eye
} from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

type Document = {
  id: string;
  projectId?: string;
  name: string;
  type: string;
  category: string;
  url: string;
  uploadedBy?: string;
  uploadedAt: string;
  size: number;
  notes?: string;
  starred?: boolean;
};

type Project = {
  id: string;
  name: string;
  shortCode: string;
};

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function formatDate(dateString: string): string {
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

function getDocumentIcon(type: string, name: string) {
  const extension = name.split('.').pop()?.toLowerCase();
  
  if (extension === 'pdf') return <FileText size={20} className="text-red-400" />;
  if (['doc', 'docx'].includes(extension || '')) return <FileText size={20} className="text-blue-400" />;
  if (['xls', 'xlsx', 'csv'].includes(extension || '')) return <FileSpreadsheet size={20} className="text-green-400" />;
  if (['jpg', 'jpeg', 'png', 'gif'].includes(extension || '')) return <FileImage size={20} className="text-orange-400" />;
  if (['zip', 'rar', 'tar', 'gz'].includes(extension || '')) return <FileArchive size={20} className="text-purple-400" />;
  if (['js', 'ts', 'html', 'css', 'json', 'xml'].includes(extension || '')) return <FileCode size={20} className="text-orange-300" />;
  
  return <File size={20} className="text-[var(--text-secondary)]" />;
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterProject, setFilterProject] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'size'>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [showUploadModal, setShowUploadModal] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Generate mock data when component mounts
  useEffect(() => {
    // Mock projects
    const mockProjects: Project[] = [
      { id: 'dnj', name: 'Osnovna škola Dunjkovec', shortCode: 'DNJ' },
      { id: 'vrt', name: 'Osnovna škola Vratišinec', shortCode: 'VRT' },
      { id: 'ljub', name: 'Vrtić Ljubeščica', shortCode: 'LJUB' },
      { id: 'rud', name: 'Rudarska škola', shortCode: 'RUD' },
      { id: 'sdj', name: 'Sveti Đurđ', shortCode: 'SDJ' }
    ];

    // Mock documents
    const mockDocuments: Document[] = [
      {
        id: 'doc_1',
        projectId: 'dnj',
        name: 'Građevinska dozvola.pdf',
        type: 'permit',
        category: 'Legal',
        url: '/documents/permit.pdf',
        uploadedBy: 'Petar',
        uploadedAt: '2025-10-01T10:00:00Z',
        size: 2458000,
        starred: true
      },
      {
        id: 'doc_2',
        projectId: 'dnj',
        name: 'Glavni projekt.pdf',
        type: 'design',
        category: 'Design',
        url: '/documents/main_design.pdf',
        uploadedBy: 'Petar',
        uploadedAt: '2025-10-05T14:30:00Z',
        size: 15600000
      },
      {
        id: 'doc_3',
        projectId: 'vrt',
        name: 'Ugovor.pdf',
        type: 'contract',
        category: 'Legal',
        url: '/documents/contract.pdf',
        uploadedBy: 'Petar',
        uploadedAt: '2025-10-10T09:15:00Z',
        size: 1250000,
        starred: true
      },
      {
        id: 'doc_4',
        projectId: 'vrt',
        name: 'Situation_01.pdf',
        type: 'invoice',
        category: 'Financial',
        url: '/documents/invoice_01.pdf',
        uploadedBy: 'Petar',
        uploadedAt: '2025-11-30T16:45:00Z',
        size: 950000
      },
      {
        id: 'doc_5',
        projectId: 'ljub',
        name: 'Troškovnik.xlsx',
        type: 'estimates',
        category: 'Financial',
        url: '/documents/estimates.xlsx',
        uploadedBy: 'Petar',
        uploadedAt: '2026-01-15T11:20:00Z',
        size: 3500000
      },
      {
        id: 'doc_6',
        projectId: 'rud',
        name: 'Site Photos.zip',
        type: 'photos',
        category: 'Media',
        url: '/documents/photos.zip',
        uploadedBy: 'Petar',
        uploadedAt: '2026-01-25T15:10:00Z',
        size: 25600000,
        notes: 'Photos from initial site visit'
      },
      {
        id: 'doc_7',
        projectId: 'dnj',
        name: 'Weekly Report - Jan 29.docx',
        type: 'report',
        category: 'Reports',
        url: '/documents/report.docx',
        uploadedBy: 'Petar',
        uploadedAt: '2026-01-29T17:00:00Z',
        size: 850000
      },
      {
        id: 'doc_8',
        projectId: 'sdj',
        name: 'Electrical Drawings.pdf',
        type: 'design',
        category: 'Design',
        url: '/documents/electrical.pdf',
        uploadedBy: 'Petar',
        uploadedAt: '2026-02-01T10:45:00Z',
        size: 7200000
      },
      {
        id: 'doc_9',
        name: 'Construction Standards 2026.pdf',
        type: 'reference',
        category: 'Reference',
        url: '/documents/standards.pdf',
        uploadedBy: 'Petar',
        uploadedAt: '2026-01-05T09:30:00Z',
        size: 4100000,
        notes: 'Latest construction standards - applies to all projects'
      }
    ];
    
    setProjects(mockProjects);
    setDocuments(mockDocuments);
    setLoading(false);
  }, []);
  
  // Filter and sort documents
  const filteredDocuments = documents.filter(doc => {
    // Filter by search query
    if (searchQuery && !doc.name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    
    // Filter by category
    if (filterCategory !== 'all' && doc.category !== filterCategory) {
      return false;
    }
    
    // Filter by project
    if (filterProject !== 'all' && doc.projectId !== filterProject) {
      return false;
    }
    
    return true;
  }).sort((a, b) => {
    // Sort documents
    if (sortBy === 'name') {
      return sortDirection === 'asc'
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name);
    } else if (sortBy === 'size') {
      return sortDirection === 'asc'
        ? a.size - b.size
        : b.size - a.size;
    } else {
      // Default sort by date
      return sortDirection === 'asc'
        ? new Date(a.uploadedAt).getTime() - new Date(b.uploadedAt).getTime()
        : new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
    }
  });
  
  // Get unique categories
  const categories = Array.from(new Set(documents.map(doc => doc.category)));
  
  // Calculate total size
  const totalSize = filteredDocuments.reduce((sum, doc) => sum + doc.size, 0);
  
  // Handle file upload
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;
    
    // In a real app, we would upload the file to a server here
    // For now, just simulate adding it to our list
    
    const file = files[0];
    const newDocument: Document = {
      id: `doc_${documents.length + 1}`,
      name: file.name,
      type: 'other',
      category: 'Uncategorized',
      url: '/documents/new_file',
      uploadedBy: 'Petar',
      uploadedAt: new Date().toISOString(),
      size: file.size,
      projectId: filterProject !== 'all' ? filterProject : undefined
    };
    
    setDocuments([newDocument, ...documents]);
    setShowUploadModal(false);
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  
  // Toggle sort direction or change sort field
  const toggleSort = (field: 'name' | 'date' | 'size') => {
    if (sortBy === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortDirection('desc');
    }
  };
  
  if (loading) {
    return (
      <DashboardLayout title="Document Management" subtitle="Store and organize project files">
        <div className="text-[var(--text-secondary)]">Loading...</div>
      </DashboardLayout>
    );
  }
  
  return (
    <DashboardLayout title="Document Management" subtitle="Store and organize project files">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-white">Document Management</h1>
            <p className="text-sm text-gray-500 mt-1">Store and organize project files</p>
          </div>
          <button 
            onClick={() => setShowUploadModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-lg text-sm"
          >
            <Upload size={16} />
            Upload
          </button>
        </div>
        
        {/* Filters and Search */}
        <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg p-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search size={16} className="absolute left-3 top-[11px] text-[var(--text-secondary)]" />
                <input
                  type="text"
                  placeholder="Search documents..."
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
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                  >
                    <option value="all">All Categories</option>
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="relative">
                <div className="flex items-center gap-1 px-3 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-lg text-sm text-[var(--text-secondary)]">
                  <FileText size={16} />
                  <select 
                    className="bg-transparent border-none text-[var(--text-secondary)] focus:outline-none appearance-none pr-6"
                    value={filterProject}
                    onChange={(e) => setFilterProject(e.target.value)}
                  >
                    <option value="all">All Projects</option>
                    {projects.map(project => (
                      <option key={project.id} value={project.id}>{project.shortCode} - {project.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            
            <div className="text-sm text-[var(--text-secondary)]">
              {filteredDocuments.length} document{filteredDocuments.length !== 1 ? 's' : ''} ({formatBytes(totalSize)})
            </div>
          </div>
        </div>
        
        {/* Document List */}
        <div className="bg-white/[0.03] border border-[#2a2a4e]/45 rounded-lg overflow-hidden">
          {/* Table Header */}
          <table className="w-full min-w-full">
            <thead className="bg-white/[0.05] text-[var(--text-secondary)] text-xs uppercase">
              <tr>
                <th className="px-4 py-3 text-left w-12">
                  <input 
                    type="checkbox" 
                    className="w-4 h-4 rounded bg-transparent border-[#6e7681] focus:ring-[var(--accent)]/50"
                  />
                </th>
                <th 
                  className="px-4 py-3 text-left cursor-pointer" 
                  onClick={() => toggleSort('name')}
                >
                  <div className="flex items-center gap-1">
                    <span>Name</span>
                    {sortBy === 'name' && (
                      <span>{sortDirection === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th className="px-4 py-3 text-left hidden md:table-cell">Category</th>
                <th className="px-4 py-3 text-left hidden lg:table-cell">Project</th>
                <th 
                  className="px-4 py-3 text-left cursor-pointer hidden md:table-cell" 
                  onClick={() => toggleSort('date')}
                >
                  <div className="flex items-center gap-1">
                    <span>Date</span>
                    {sortBy === 'date' && (
                      <span>{sortDirection === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th 
                  className="px-4 py-3 text-left cursor-pointer hidden lg:table-cell" 
                  onClick={() => toggleSort('size')}
                >
                  <div className="flex items-center gap-1">
                    <span>Size</span>
                    {sortBy === 'size' && (
                      <span>{sortDirection === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#21262d]">
              {filteredDocuments.map((document) => (
                <tr 
                  key={document.id} 
                  className="hover:bg-white/[0.05]/50 transition-colors"
                >
                  <td className="px-4 py-3">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 rounded bg-transparent border-[#6e7681] focus:ring-[var(--accent)]/50"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {getDocumentIcon(document.type, document.name)}
                      <div>
                        <div className="text-sm text-[var(--text-secondary)] font-medium">
                          {document.name}
                          {document.starred && (
                            <span className="ml-2 text-yellow-400">★</span>
                          )}
                        </div>
                        {document.notes && (
                          <div className="text-xs text-[var(--text-secondary)] mt-0.5">{document.notes}</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-[var(--text-secondary)] hidden md:table-cell">
                    {document.category}
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    {document.projectId ? (
                      <Link 
                        href={`/construction/erp/${document.projectId}`}
                        className="text-sm text-blue-400 hover:underline"
                      >
                        {projects.find(p => p.id === document.projectId)?.shortCode || document.projectId}
                      </Link>
                    ) : (
                      <span className="text-sm text-[var(--text-secondary)]">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-[var(--text-secondary)] hidden md:table-cell">
                    {formatDate(document.uploadedAt)}
                  </td>
                  <td className="px-4 py-3 text-sm text-[var(--text-secondary)] hidden lg:table-cell">
                    {formatBytes(document.size)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-1 text-[var(--text-secondary)] hover:text-white transition-colors" title="Download">
                        <Download size={16} />
                      </button>
                      <button className="p-1 text-[var(--text-secondary)] hover:text-white transition-colors" title="View">
                        <Eye size={16} />
                      </button>
                      <button className="p-1 text-[var(--text-secondary)] hover:text-white transition-colors" title="Share">
                        <Share2 size={16} />
                      </button>
                      <div className="relative group">
                        <button className="p-1 text-[var(--text-secondary)] hover:text-white transition-colors" title="More">
                          <MoreHorizontal size={16} />
                        </button>
                        <div className="absolute right-0 mt-1 w-48 bg-white/[0.03] border border-[#2a2a4e]/60 rounded-md shadow-lg z-10 hidden group-hover:block">
                          <div className="py-1">
                            <button className="w-full text-left px-4 py-2 text-sm text-[var(--text-secondary)] hover:bg-white/[0.05]">
                              Rename
                            </button>
                            <button className="w-full text-left px-4 py-2 text-sm text-[var(--text-secondary)] hover:bg-white/[0.05]">
                              Move to project
                            </button>
                            <button className="w-full text-left px-4 py-2 text-sm text-[var(--text-secondary)] hover:bg-white/[0.05]">
                              Change category
                            </button>
                            <button className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-white/[0.05]">
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredDocuments.length === 0 && (
            <div className="p-8 text-center">
              <FileText size={32} className="mx-auto mb-3 text-[var(--text-secondary)]" />
              <p className="text-[var(--text-secondary)]">No documents found</p>
              <p className="text-sm text-[var(--text-muted)] mt-1">Try adjusting your search or filters</p>
            </div>
          )}
        </div>
      
      {/* Upload Modal */}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="glass-card-static w-full max-w-md p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Upload Document</h2>
            <div className="mb-4">
              <label className="block text-sm text-gray-400 mb-1">Project</label>
              <select className="w-full px-3 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-lg text-gray-300">
                <option value="">Select project (optional)</option>
                {projects.map(project => (
                  <option key={project.id} value={project.id}>{project.name}</option>
                ))}
              </select>
            </div>
            <div className="mb-4">
              <label className="block text-sm text-gray-400 mb-1">Category</label>
              <select className="w-full px-3 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-lg text-gray-300">
                <option value="">Select category</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
                <option value="new">+ Create new category</option>
              </select>
            </div>
            <div className="border-2 border-dashed border-[#2a2a4e]/60 rounded-lg p-6 mb-4">
              <input type="file" className="hidden" ref={fileInputRef} onChange={handleFileUpload} />
              <div className="text-center">
                <FilePlus size={36} className="mx-auto mb-3 text-gray-500" />
                <p className="text-gray-400 mb-2">Drag files here or click to browse</p>
                <p className="text-xs text-gray-600">Max file size: 100MB</p>
                <button className="mt-4 px-4 py-2 bg-white/[0.05] hover:bg-white/[0.08] text-gray-300 rounded-lg text-sm" onClick={() => fileInputRef.current?.click()}>
                  Browse Files
                </button>
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm text-gray-400 mb-1">Notes (optional)</label>
              <textarea className="w-full px-3 py-2 bg-transparent border border-[#2a2a4e]/60 rounded-lg text-gray-300 h-20 resize-none" placeholder="Add additional information about this document" />
            </div>
            <div className="flex justify-end gap-3">
              <button className="px-4 py-2 bg-white/[0.05] hover:bg-white/[0.08] text-gray-300 rounded-lg text-sm" onClick={() => setShowUploadModal(false)}>Cancel</button>
              <button className="px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-lg text-sm" onClick={() => fileInputRef.current?.click()}>Upload</button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}