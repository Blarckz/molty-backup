'use client';

import { useEffect, useState } from 'react';
import { Plus, Save, X, Users, Search, ChevronLeft, Mail, Phone, CalendarDays, Tag } from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

type Contact = {
  id: string;
  name: string;
  role?: string;
  email?: string;
  phone?: string;
  tags?: string[];
  notes?: string;
  lastContact?: string;
  followUp?: string;
};

export default function PeoplePage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selected, setSelected] = useState<string>('');
  const [editing, setEditing] = useState<Contact | null>(null);
  const [search, setSearch] = useState('');
  const [showList, setShowList] = useState(true);

  useEffect(() => {
    fetch('/api/people', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        setContacts(d.contacts || []);
        if (!selected && d.contacts?.length) setSelected(d.contacts[0].id);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = contacts.filter((c) => {
    const q = search.toLowerCase();
    if (!q) return true;
    return `${c.name} ${c.role || ''} ${(c.tags || []).join(' ')} ${c.notes || ''}`.toLowerCase().includes(q);
  });

  const current = contacts.find((c) => c.id === selected);

  const saveContact = async (c: Contact) => {
    await fetch('/api/people', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(c),
    });
    setContacts((prev) => {
      const idx = prev.findIndex((x) => x.id === c.id);
      if (idx >= 0) { const copy = [...prev]; copy[idx] = c; return copy; }
      return [...prev, c];
    });
    setEditing(null);
    setSelected(c.id);
  };

  const addNew = () => {
    const newC: Contact = { id: `contact-${crypto.randomUUID()}`, name: 'New Contact', role: '', tags: [], notes: '' };
    setEditing(newC);
    setShowList(false);
  };

  const selectContact = (id: string) => { setSelected(id); setEditing(null); setShowList(false); };

  return (
    <DashboardLayout title="People" subtitle={`${contacts.length} contacts`}>
      <div className="flex flex-col md:flex-row gap-5 min-h-[70vh]">
        {/* Sidebar */}
        <aside className={`${showList ? 'flex' : 'hidden'} md:flex w-full md:w-72 flex-shrink-0 flex-col`}>
          <div className="glass-static p-4 flex flex-col flex-1 animate-fade-in-up">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Users size={16} className="text-blue-400" />
                <span className="text-sm font-semibold text-white">People</span>
              </div>
              <button onClick={addNew}
                className="p-1.5 rounded-lg bg-blue-500/15 text-blue-400 hover:bg-blue-500/25 transition-colors">
                <Plus size={14} />
              </button>
            </div>

            <div className="relative mb-3">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search contacts…"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-[var(--bg-base)] border border-[var(--border)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent)] outline-none transition-colors"
              />
            </div>

            <div className="flex-1 overflow-y-auto space-y-1">
              {filtered.length === 0 && <div className="text-sm p-3 text-gray-500">No contacts found.</div>}
              {filtered.map((c) => {
                const active = c.id === selected;
                return (
                  <button
                    key={c.id} onClick={() => selectContact(c.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg transition-all border-l-2 ${
                      active ? 'bg-[var(--bg-hover)] border-blue-500' : 'hover:bg-white/[.03] border-transparent'
                    }`}
                  >
                    <div className="text-xs font-medium text-white">{c.name}</div>
                    <div className="text-[10px] mt-0.5 text-gray-600">{c.role || '—'}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Content */}
        <section className={`${showList ? 'hidden' : 'flex'} md:flex flex-1 flex-col`}>
          {/* Mobile back */}
          <div className="md:hidden mb-3">
            <button onClick={() => { setShowList(true); setEditing(null); }}
              className="flex items-center gap-1.5 text-xs text-purple-400">
              <ChevronLeft size={14} /> Back to list
            </button>
          </div>

          {editing ? (
            <div className="glass-static p-6 animate-fade-in-up">
              <div className="max-w-xl">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-lg font-bold text-white">Edit Contact</h2>
                  <button onClick={() => setEditing(null)} className="text-gray-500 hover:text-white transition-colors"><X size={18} /></button>
                </div>
                <div className="space-y-4">
                  {[
                    { key: 'name', label: 'Name' },
                    { key: 'role', label: 'Role' },
                    { key: 'email', label: 'Email' },
                    { key: 'phone', label: 'Phone' },
                  ].map(({ key, label }) => (
                    <div key={key}>
                      <label className="block text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1.5">{label}</label>
                      <input
                        value={(editing as unknown as Record<string, string>)[key] || ''}
                        onChange={(e) => setEditing({ ...editing, [key]: e.target.value })}
                        className="w-full rounded-xl px-3 py-2.5 text-sm bg-[var(--bg-base)] border border-[var(--border)] text-white focus:border-[var(--accent)] outline-none transition-colors"
                      />
                    </div>
                  ))}
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1.5">Tags</label>
                    <input
                      value={(editing.tags || []).join(', ')}
                      onChange={(e) => setEditing({ ...editing, tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) })}
                      className="w-full rounded-xl px-3 py-2.5 text-sm bg-[var(--bg-base)] border border-[var(--border)] text-white focus:border-[var(--accent)] outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1.5">Notes</label>
                    <textarea value={editing.notes || ''}
                      onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                      rows={4}
                      className="w-full rounded-xl px-3 py-2.5 text-sm bg-[var(--bg-base)] border border-[var(--border)] text-white focus:border-[var(--accent)] outline-none transition-colors resize-none" />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1.5">Follow-up</label>
                    <input value={editing.followUp || ''}
                      onChange={(e) => setEditing({ ...editing, followUp: e.target.value })}
                      placeholder="e.g. Call next week about X"
                      className="w-full rounded-xl px-3 py-2.5 text-sm bg-[var(--bg-base)] border border-[var(--border)] text-white placeholder-gray-600 focus:border-[var(--accent)] outline-none transition-colors" />
                  </div>
                  <button onClick={() => saveContact(editing)}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-500 hover:to-emerald-500 transition-all shadow-lg shadow-green-500/20">
                    <Save size={15} /> Save
                  </button>
                </div>
              </div>
            </div>
          ) : current ? (
            <div className="glass-static p-6 md:p-8 animate-fade-in-up">
              <div className="max-w-2xl">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div>
                    <h1 className="text-xl md:text-2xl font-bold text-white">{current.name}</h1>
                    <div className="mt-1.5 text-sm text-gray-500">{current.role || '—'}</div>
                    {(current.tags || []).length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {(current.tags || []).map((t) => (
                          <span key={t} className="text-[10px] px-2 py-0.5 rounded-md bg-white/[.04] text-gray-500 flex items-center gap-1">
                            <Tag size={9} /> {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <button onClick={() => setEditing(current)}
                    className="px-3 py-1.5 text-xs rounded-lg bg-white/[.04] border border-[var(--border)] text-gray-400 hover:text-white hover:border-purple-500/30 transition-all self-start">
                    Edit
                  </button>
                </div>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { label: 'Email', value: current.email, icon: Mail },
                    { label: 'Phone', value: current.phone, icon: Phone },
                    { label: 'Last Contact', value: current.lastContact, icon: CalendarDays },
                    { label: 'Follow-up', value: current.followUp, icon: CalendarDays },
                  ].filter(({ value }) => value).map(({ label, value, icon: Icon }) => (
                    <div key={label} className="rounded-xl p-4 bg-[var(--bg-base)] border border-[var(--border-muted)]">
                      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-gray-600 font-bold">
                        <Icon size={11} /> {label}
                      </div>
                      <div className="mt-1.5 text-sm text-white break-all">{value}</div>
                    </div>
                  ))}
                </div>

                {current.notes && (
                  <div className="mt-4 rounded-xl p-4 bg-[var(--bg-base)] border border-[var(--border-muted)]">
                    <div className="text-[10px] uppercase tracking-wider mb-2 text-gray-600 font-bold">Notes</div>
                    <div className="text-sm whitespace-pre-wrap text-gray-400">{current.notes}</div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="glass-static p-8 text-center text-gray-500 animate-fade-in">Select a contact or add a new one.</div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
