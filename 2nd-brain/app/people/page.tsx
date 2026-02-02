'use client';

import { useEffect, useState } from 'react';
import { Plus, Save, X, Users, Search, ChevronLeft } from 'lucide-react';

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
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = c;
        return copy;
      }
      return [...prev, c];
    });
    setEditing(null);
    setSelected(c.id);
  };

  const addNew = () => {
    const newC: Contact = {
      id: `contact-${crypto.randomUUID()}`,
      name: 'New Contact',
      role: '',
      tags: [],
      notes: '',
    };
    setEditing(newC);
    setShowList(false);
  };

  const selectContact = (id: string) => {
    setSelected(id);
    setEditing(null);
    setShowList(false);
  };

  return (
    <main className="min-h-[calc(100vh-48px)] flex flex-col md:flex-row bg-[#0d1117]">
      {/* Sidebar */}
      <aside className={`${showList ? 'flex' : 'hidden'} md:flex w-full md:w-72 flex-shrink-0 border-r border-[#21262d] bg-[#161b22] flex-col`}>
        <div className="p-3 border-b border-[#21262d]">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Users size={16} className="text-[#58a6ff]" />
              <span className="text-sm font-semibold text-[#e6edf3]">People</span>
            </div>
            <button
              onClick={addNew}
              className="p-1.5 rounded bg-[#388bfd26] text-[#58a6ff] hover:bg-[#388bfd40]"
            >
              <Plus size={14} />
            </button>
          </div>

          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6e7681]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search contacts…"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-md bg-[#0d1117] border border-[#30363d] text-[#e6edf3] placeholder-[#6e7681] focus:border-[#58a6ff] outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {filtered.length === 0 && <div className="text-sm p-3 text-[#6e7681]">No contacts found.</div>}
          {filtered.map((c) => {
            const active = c.id === selected;
            return (
              <button
                key={c.id}
                onClick={() => selectContact(c.id)}
                className={`w-full text-left px-3 py-2.5 rounded-md mb-1 transition-colors ${
                  active ? 'bg-[#21262d] border-l-2 border-[#58a6ff]' : 'hover:bg-[#21262d]/50 border-l-2 border-transparent'
                }`}
              >
                <div className="text-sm font-medium text-[#e6edf3]">{c.name}</div>
                <div className="text-xs mt-0.5 text-[#6e7681]">{c.role || '—'}</div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main */}
      <section className={`${showList ? 'hidden' : 'flex'} md:flex flex-1 flex-col overflow-y-auto`}>
        {/* Mobile back button */}
        <div className="md:hidden p-3 border-b border-[#21262d] bg-[#161b22]">
          <button 
            onClick={() => { setShowList(true); setEditing(null); }}
            className="flex items-center gap-2 text-sm text-[#58a6ff]"
          >
            <ChevronLeft size={16} />
            Back to list
          </button>
        </div>

        <div className="flex-1 p-4 md:p-8">
          {editing ? (
            <div className="max-w-xl">
              <div className="flex items-center justify-between mb-4 md:mb-6">
                <h2 className="text-lg md:text-xl font-bold text-[#e6edf3]">Edit Contact</h2>
                <button onClick={() => setEditing(null)} className="text-[#6e7681] hover:text-[#e6edf3]">
                  <X size={20} />
                </button>
              </div>
              <div className="space-y-4">
                {[
                  { key: 'name', label: 'Name' },
                  { key: 'role', label: 'Role' },
                  { key: 'email', label: 'Email' },
                  { key: 'phone', label: 'Phone' },
                ].map(({ key, label }) => (
                  <div key={key}>
                    <label className="block text-xs mb-1 text-[#6e7681]">{label}</label>
                    <input
                      value={(editing as unknown as Record<string, string>)[key] || ''}
                      onChange={(e) => setEditing({ ...editing, [key]: e.target.value })}
                      className="w-full rounded-md px-3 py-2 text-sm bg-[#0d1117] border border-[#30363d] text-[#e6edf3] focus:border-[#58a6ff] outline-none"
                    />
                  </div>
                ))}
                <div>
                  <label className="block text-xs mb-1 text-[#6e7681]">Tags (comma-separated)</label>
                  <input
                    value={(editing.tags || []).join(', ')}
                    onChange={(e) => setEditing({ ...editing, tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) })}
                    className="w-full rounded-md px-3 py-2 text-sm bg-[#0d1117] border border-[#30363d] text-[#e6edf3] focus:border-[#58a6ff] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1 text-[#6e7681]">Notes</label>
                  <textarea
                    value={editing.notes || ''}
                    onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                    rows={4}
                    className="w-full rounded-md px-3 py-2 text-sm bg-[#0d1117] border border-[#30363d] text-[#e6edf3] focus:border-[#58a6ff] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1 text-[#6e7681]">Follow-up</label>
                  <input
                    value={editing.followUp || ''}
                    onChange={(e) => setEditing({ ...editing, followUp: e.target.value })}
                    placeholder="e.g. Call next week about X"
                    className="w-full rounded-md px-3 py-2 text-sm bg-[#0d1117] border border-[#30363d] text-[#e6edf3] placeholder-[#6e7681] focus:border-[#58a6ff] outline-none"
                  />
                </div>
                <button
                  onClick={() => saveContact(editing)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm bg-[#3fb950] text-white hover:bg-[#2ea043]"
                >
                  <Save size={16} /> Save
                </button>
              </div>
            </div>
          ) : current ? (
            <div className="max-w-2xl">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <h1 className="text-xl md:text-3xl font-bold text-[#e6edf3]">{current.name}</h1>
                  <div className="mt-2 text-sm text-[#6e7681]">{current.role || '—'}</div>
                  {(current.tags || []).length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(current.tags || []).map((t) => (
                        <span key={t} className="text-xs px-2 py-1 rounded bg-[#21262d] text-[#8b949e]">#{t}</span>
                      ))}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => setEditing(current)}
                  className="px-3 py-1.5 text-sm rounded-md bg-[#21262d] border border-[#30363d] text-[#8b949e] hover:text-[#e6edf3] hover:border-[#8b949e] self-start"
                >
                  Edit
                </button>
              </div>

              <div className="mt-6 md:mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                {[
                  { label: 'Email', value: current.email },
                  { label: 'Phone', value: current.phone },
                  { label: 'Last Contact', value: current.lastContact },
                  { label: 'Follow-up', value: current.followUp },
                ].filter(({ value }) => value).map(({ label, value }) => (
                  <div key={label} className="rounded-lg p-3 md:p-4 bg-[#161b22] border border-[#21262d]">
                    <div className="text-xs uppercase tracking-wider text-[#6e7681]">{label}</div>
                    <div className="mt-1 text-sm text-[#e6edf3] break-all">{value}</div>
                  </div>
                ))}
              </div>

              {current.notes && (
                <div className="mt-4 md:mt-6 rounded-lg p-3 md:p-4 bg-[#161b22] border border-[#21262d]">
                  <div className="text-xs uppercase tracking-wider mb-2 text-[#6e7681]">Notes</div>
                  <div className="text-sm whitespace-pre-wrap text-[#8b949e]">{current.notes}</div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-[#6e7681]">Select a contact or add a new one.</div>
          )}
        </div>
      </section>
    </main>
  );
}
