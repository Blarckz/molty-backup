'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus, Users, Phone, Mail, Star, Building2 } from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

type Contractor = {
  id: string;
  name: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  trade?: string;
  rating?: number;
  notes?: string;
};

type ContractorAssignment = {
  id: string;
  projectId: string;
  contractorId: string;
  contractValue: number;
  paid: number;
  status: string;
};

type Project = {
  id: string;
  name: string;
  shortCode: string;
};

function money(n?: number) {
  if (!n && n !== 0) return '—';
  return new Intl.NumberFormat('hr-HR', { style: 'currency', currency: 'EUR' }).format(n);
}

export default function ContractorsPage() {
  const [contractors, setContractors] = useState<Contractor[]>([]);
  const [assignments, setAssignments] = useState<ContractorAssignment[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newContractor, setNewContractor] = useState({
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    trade: '',
    notes: ''
  });

  useEffect(() => {
    Promise.all([
      fetch('/api/construction').then(r => r.json()),
      fetch('/api/construction?type=contractors').then(r => r.json()),
      fetch('/api/construction?type=contractorAssignments').then(r => r.json())
    ]).then(([mainData, conData, assData]) => {
      setProjects(mainData.projects || []);
      setContractors(conData.contractors || []);
      setAssignments(assData.contractorAssignments || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const getContractorAssignments = (contractorId: string) => {
    return assignments.filter(a => a.contractorId === contractorId);
  };

  const getProjectName = (projectId: string) => {
    return projects.find(p => p.id === projectId)?.shortCode || projectId;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/construction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add',
          type: 'contractors',
          item: newContractor
        })
      });
      
      if (res.ok) {
        const { item } = await res.json();
        setContractors([...contractors, item]);
        setShowForm(false);
        setNewContractor({ name: '', contactPerson: '', phone: '', email: '', trade: '', notes: '' });
      }
    } catch (err) {
      alert('Failed to add contractor');
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Contractors" subtitle="Manage partners and subcontractors">
        <div className="text-[var(--text-secondary)]">Loading...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Contractors" subtitle="Manage partners and subcontractors">
        {/* Header */}
        <div className="mb-6">
          <Link href="/construction/erp" className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-white text-sm mb-4">
            <ArrowLeft size={16} />
            Back to ERP
          </Link>
          
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-xl font-semibold text-white">Contractors</h1>
              <p className="text-sm text-[var(--text-secondary)] mt-1">Manage partners and subcontractors</p>
            </div>
            <button 
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-lg text-sm font-medium"
            >
              <Plus size={16} />
              Add Contractor
            </button>
          </div>
        </div>

        {/* Add Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white/[0.03] rounded-lg p-6 w-full max-w-md border border-[#2a2a4e]/60">
              <h2 className="text-lg font-semibold text-white mb-4">Add Contractor</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm text-[var(--text-secondary)] mb-1">Company Name *</label>
                  <input
                    type="text"
                    value={newContractor.name}
                    onChange={e => setNewContractor({ ...newContractor, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-transparent border border-[#2a2a4e]/60 text-white focus:border-[var(--accent)]/50 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-[var(--text-secondary)] mb-1">Contact Person</label>
                  <input
                    type="text"
                    value={newContractor.contactPerson}
                    onChange={e => setNewContractor({ ...newContractor, contactPerson: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-transparent border border-[#2a2a4e]/60 text-white focus:border-[var(--accent)]/50 focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm text-[var(--text-secondary)] mb-1">Phone</label>
                    <input
                      type="tel"
                      value={newContractor.phone}
                      onChange={e => setNewContractor({ ...newContractor, phone: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-transparent border border-[#2a2a4e]/60 text-white focus:border-[var(--accent)]/50 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-[var(--text-secondary)] mb-1">Trade</label>
                    <input
                      type="text"
                      value={newContractor.trade}
                      onChange={e => setNewContractor({ ...newContractor, trade: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-transparent border border-[#2a2a4e]/60 text-white focus:border-[var(--accent)]/50 focus:outline-none"
                      placeholder="e.g., Electrical"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-[var(--text-secondary)] mb-1">Email</label>
                  <input
                    type="email"
                    value={newContractor.email}
                    onChange={e => setNewContractor({ ...newContractor, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-transparent border border-[#2a2a4e]/60 text-white focus:border-[var(--accent)]/50 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-[var(--text-secondary)] mb-1">Notes</label>
                  <textarea
                    value={newContractor.notes}
                    onChange={e => setNewContractor({ ...newContractor, notes: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-transparent border border-[#2a2a4e]/60 text-white focus:border-[var(--accent)]/50 focus:outline-none resize-none"
                    rows={2}
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="flex-1 px-4 py-2 border border-[#2a2a4e]/60 text-[var(--text-secondary)] rounded-lg hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-green-600/20 border border-green-500/30 hover:bg-green-600/30 text-white rounded-lg"
                  >
                    Add
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Contractors Grid */}
        {contractors.length === 0 ? (
          <div className="text-center py-12 rounded-lg bg-white/[0.03] border border-[#2a2a4e]/45">
            <Users size={48} className="mx-auto mb-4 text-[var(--text-muted)]" />
            <p className="text-[var(--text-secondary)]">No contractors yet</p>
            <p className="text-sm text-[var(--text-muted)] mt-1">Add your first contractor</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {contractors.map(contractor => {
              const contractorAssignments = getContractorAssignments(contractor.id);
              const totalValue = contractorAssignments.reduce((sum, a) => sum + (a.contractValue || 0), 0);
              const totalPaid = contractorAssignments.reduce((sum, a) => sum + (a.paid || 0), 0);
              
              return (
                <div key={contractor.id} className="p-4 rounded-lg bg-white/[0.03] border border-[#2a2a4e]/45">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-sm font-medium text-white">{contractor.name}</h3>
                      {contractor.trade && (
                        <span className="text-xs text-[var(--text-secondary)]">{contractor.trade}</span>
                      )}
                    </div>
                    {contractor.rating && (
                      <div className="flex items-center gap-1 text-yellow-500">
                        <Star size={14} fill="currentColor" />
                        <span className="text-xs">{contractor.rating}</span>
                      </div>
                    )}
                  </div>
                  
                  {contractor.contactPerson && (
                    <div className="text-xs text-[var(--text-muted)] mb-2">{contractor.contactPerson}</div>
                  )}
                  
                  <div className="space-y-1 mb-3">
                    {contractor.phone && (
                      <a href={`tel:${contractor.phone}`} className="flex items-center gap-2 text-xs text-[var(--text-secondary)] hover:text-white">
                        <Phone size={12} />
                        {contractor.phone}
                      </a>
                    )}
                    {contractor.email && (
                      <a href={`mailto:${contractor.email}`} className="flex items-center gap-2 text-xs text-[var(--text-secondary)] hover:text-white">
                        <Mail size={12} />
                        {contractor.email}
                      </a>
                    )}
                  </div>
                  
                  {contractorAssignments.length > 0 && (
                    <div className="pt-3 border-t border-[#2a2a4e]/45">
                      <div className="flex items-center gap-1 text-xs text-[var(--text-muted)] mb-2">
                        <Building2 size={12} />
                        {contractorAssignments.length} project{contractorAssignments.length > 1 ? 's' : ''}
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-[var(--text-secondary)]">Contract value:</span>
                        <span className="text-white">{money(totalValue)}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-[var(--text-secondary)]">Paid:</span>
                        <span className="text-green-400">{money(totalPaid)}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
    </DashboardLayout>
  );
}
