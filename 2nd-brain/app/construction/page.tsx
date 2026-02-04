'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronRight, Search, FileText, Calendar, Euro } from 'lucide-react';

type Stavka = {
  rb: string;
  opis: string;
  jm: string | null;
  kolicina: number | null;
  jed_cijena: number | null;
  ugovoreno: number | null;
  prethodno_kol: number | null;
  ovaj_mj_kol: number | null;
  ukupno_kol: number | null;
};

type Kategorija = {
  naziv: string;
  stavke: Stavka[];
};

type Project = {
  naziv: string;
  situacija: number;
  datum: string;
  kategorije: Kategorija[];
};

function formatMoney(n: number | null): string {
  if (n === null || n === undefined) return '—';
  return `€${n.toLocaleString('hr-HR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatNum(n: number | null): string {
  if (n === null || n === undefined) return '—';
  return n.toLocaleString('hr-HR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function CategorySection({ kategorija, search }: { kategorija: Kategorija; search: string }) {
  const [expanded, setExpanded] = useState(true);
  
  const filtered = search 
    ? kategorija.stavke.filter(s => 
        s.rb.toLowerCase().includes(search.toLowerCase()) ||
        s.opis.toLowerCase().includes(search.toLowerCase())
      )
    : kategorija.stavke;
  
  const total = kategorija.stavke.reduce((sum, s) => sum + (s.ugovoreno || 0), 0);
  
  if (search && filtered.length === 0) return null;
  
  return (
    <div className="bg-[#161b22] border border-[#30363d] rounded-lg overflow-hidden mb-4">
      <button 
        onClick={() => setExpanded(!expanded)}
        className="w-full px-3 py-3 flex items-center justify-between hover:bg-[#1c2128]"
      >
        <div className="flex items-center gap-2 min-w-0">
          {expanded ? <ChevronDown size={18} className="shrink-0" /> : <ChevronRight size={18} className="shrink-0" />}
          <span className="font-semibold text-[#e6edf3] text-sm truncate">{kategorija.naziv}</span>
          <span className="text-xs text-[#8b949e] shrink-0">({filtered.length})</span>
        </div>
        <span className="text-[#3fb950] font-mono text-sm shrink-0 ml-2">{formatMoney(total)}</span>
      </button>
      
      {expanded && (
        <div className="border-t border-[#30363d]">
          {/* Mobile: Card layout */}
          <div className="md:hidden divide-y divide-[#21262d] max-h-[60vh] overflow-y-auto">
            {filtered.map((stavka, i) => {
              const pct = stavka.kolicina && stavka.ukupno_kol 
                ? (stavka.ukupno_kol / stavka.kolicina * 100) 
                : 0;
              const isHeader = !stavka.ugovoreno && stavka.opis && !stavka.jm;
              
              return (
                <div 
                  key={`${stavka.rb}-${i}`}
                  className={`px-3 py-2 ${isHeader ? 'bg-[#0d1117]' : ''}`}
                >
                  {/* Row 1: RB + Opis */}
                  <div className="flex gap-2 mb-1">
                    <span className="text-[#8b949e] font-mono text-xs shrink-0">{stavka.rb}</span>
                    <span className={`text-xs ${isHeader ? 'font-semibold text-[#e6edf3]' : 'text-[#c9d1d9]'}`}>
                      {stavka.opis.substring(0, 80)}{stavka.opis.length > 80 ? '...' : ''}
                    </span>
                  </div>
                  {/* Row 2: Values (only if not header) */}
                  {!isHeader && stavka.ugovoreno && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#8b949e]">
                        {stavka.jm && stavka.kolicina ? `${formatNum(stavka.kolicina)} ${stavka.jm}` : ''}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[#e6edf3]">{formatMoney(stavka.ugovoreno)}</span>
                        {pct > 0 && (
                          <span className={`font-mono ${pct >= 100 ? 'text-[#3fb950]' : 'text-[#d29922]'}`}>
                            {pct.toFixed(0)}%
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Desktop: Table layout */}
          <div className="hidden md:block">
            <div className="grid grid-cols-12 gap-2 px-4 py-2 bg-[#0d1117] text-xs text-[#8b949e] font-medium">
              <div className="col-span-1">R.B.</div>
              <div className="col-span-4">Opis</div>
              <div className="col-span-1 text-center">J.M.</div>
              <div className="col-span-1 text-right">Kol.</div>
              <div className="col-span-1 text-right">Jed.Cij.</div>
              <div className="col-span-2 text-right">Ugovoreno</div>
              <div className="col-span-1 text-right">Izvršeno</div>
              <div className="col-span-1 text-right">%</div>
            </div>
            
            <div className="max-h-96 overflow-y-auto">
              {filtered.map((stavka, i) => {
                const pct = stavka.kolicina && stavka.ukupno_kol 
                  ? (stavka.ukupno_kol / stavka.kolicina * 100) 
                  : 0;
                const isHeader = !stavka.ugovoreno && stavka.opis && !stavka.jm;
                
                return (
                  <div 
                    key={`${stavka.rb}-${i}`}
                    className={`grid grid-cols-12 gap-2 px-4 py-2 border-t border-[#21262d] text-sm hover:bg-[#1c2128] ${
                      isHeader ? 'bg-[#0d1117] font-medium' : ''
                    }`}
                  >
                    <div className="col-span-1 text-[#8b949e] font-mono text-xs">{stavka.rb}</div>
                    <div className="col-span-4 text-[#e6edf3] truncate" title={stavka.opis}>
                      {stavka.opis.substring(0, 60)}{stavka.opis.length > 60 ? '...' : ''}
                    </div>
                    <div className="col-span-1 text-center text-[#8b949e]">{stavka.jm || ''}</div>
                    <div className="col-span-1 text-right font-mono text-[#8b949e]">
                      {stavka.kolicina ? formatNum(stavka.kolicina) : ''}
                    </div>
                    <div className="col-span-1 text-right font-mono text-[#8b949e]">
                      {stavka.jed_cijena ? formatMoney(stavka.jed_cijena) : ''}
                    </div>
                    <div className="col-span-2 text-right font-mono text-[#e6edf3]">
                      {stavka.ugovoreno ? formatMoney(stavka.ugovoreno) : ''}
                    </div>
                    <div className="col-span-1 text-right font-mono text-[#8b949e]">
                      {stavka.ukupno_kol ? formatNum(stavka.ukupno_kol) : ''}
                    </div>
                    <div className={`col-span-1 text-right font-mono ${
                      pct >= 100 ? 'text-[#3fb950]' : pct > 0 ? 'text-[#d29922]' : 'text-[#8b949e]'
                    }`}>
                      {pct > 0 ? `${pct.toFixed(0)}%` : ''}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ConstructionPage() {
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/construction/troskovnik')
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          setError(data.error);
        } else {
          setProject(data);
        }
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#0d1117] p-6">
        <div className="text-[#8b949e]">Učitavam troškovnik...</div>
      </main>
    );
  }

  if (error || !project) {
    return (
      <main className="min-h-screen bg-[#0d1117] p-6">
        <div className="text-[#f85149]">Greška: {error || 'Nema podataka'}</div>
      </main>
    );
  }

  const totalUgovoreno = project.kategorije.reduce(
    (sum, k) => sum + k.stavke.reduce((s, st) => s + (st.ugovoreno || 0), 0), 
    0
  );
  const totalStavki = project.kategorije.reduce((sum, k) => sum + k.stavke.length, 0);

  return (
    <main className="min-h-screen bg-[#0d1117]">
      <div className="max-w-7xl mx-auto p-4 md:p-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 text-[#8b949e] text-sm mb-2">
            <Link href="/" className="hover:text-[#58a6ff]">Dashboard</Link>
            <span>/</span>
            <span>Construction</span>
          </div>
          <h1 className="text-2xl font-bold text-[#e6edf3]">{project.naziv}</h1>
          <p className="text-[#8b949e]">Situacija {project.situacija} • {project.datum}</p>
        </div>

        {/* Stats - compact on mobile */}
        <div className="grid grid-cols-2 gap-2 md:gap-4 mb-4 md:mb-6">
          <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-3">
            <div className="text-[#8b949e] text-xs mb-1">Ugovoreno</div>
            <div className="text-base md:text-xl font-bold text-[#e6edf3]">{formatMoney(totalUgovoreno)}</div>
          </div>
          <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-3">
            <div className="text-[#8b949e] text-xs mb-1">Stavki</div>
            <div className="text-base md:text-xl font-bold text-[#e6edf3]">{totalStavki}</div>
          </div>
          <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-3">
            <div className="text-[#8b949e] text-xs mb-1">Kategorija</div>
            <div className="text-base md:text-xl font-bold text-[#e6edf3]">{project.kategorije.length}</div>
          </div>
          <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-3">
            <div className="text-[#8b949e] text-xs mb-1">Izvršenost</div>
            <div className="text-base md:text-xl font-bold text-[#d29922]">~15%</div>
          </div>
        </div>

        {/* Search */}
        <div className="mb-4">
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8b949e]" />
            <input
              type="text"
              placeholder="Pretraži stavke..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-[#161b22] border border-[#30363d] rounded-lg text-[#e6edf3] placeholder-[#8b949e] focus:outline-none focus:border-[#58a6ff]"
            />
          </div>
        </div>

        {/* Categories */}
        {project.kategorije.map((kat, i) => (
          <CategorySection key={i} kategorija={kat} search={search} />
        ))}
      </div>
    </main>
  );
}
