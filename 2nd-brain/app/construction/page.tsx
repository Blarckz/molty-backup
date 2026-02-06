'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ChevronDown,
  ChevronRight,
  Search,
  FileText,
  Euro,
  Layers,
  BarChart3,
  Package,
  Activity,
} from 'lucide-react';
import { DashboardLayout } from '@/app/components/ui';

/* ═══════════════════════════════════════════════════
   TYPES
   ═══════════════════════════════════════════════════ */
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

/* ═══════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════ */
function formatMoney(n: number | null): string {
  if (n === null || n === undefined) return '—';
  return `€${n.toLocaleString('hr-HR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatNum(n: number | null): string {
  if (n === null || n === undefined) return '—';
  return n.toLocaleString('hr-HR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/* ═══════════════════════════════════════════════════
   CATEGORY SECTION — glass morphism edition
   ═══════════════════════════════════════════════════ */
function CategorySection({ kategorija, search }: { kategorija: Kategorija; search: string }) {
  const [expanded, setExpanded] = useState(true);

  const filtered = search
    ? kategorija.stavke.filter(
        (s) =>
          s.rb.toLowerCase().includes(search.toLowerCase()) ||
          s.opis.toLowerCase().includes(search.toLowerCase()),
      )
    : kategorija.stavke;

  const total = kategorija.stavke.reduce((sum, s) => sum + (s.ugovoreno || 0), 0);

  if (search && filtered.length === 0) return null;

  return (
    <div className="glass-card overflow-hidden mb-4 animate-fade-in-up">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-white/[0.03] transition-colors duration-200"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {expanded ? (
            <ChevronDown size={16} className="shrink-0 text-green-400" />
          ) : (
            <ChevronRight size={16} className="shrink-0 text-gray-500" />
          )}
          <span className="font-semibold text-white text-sm truncate">{kategorija.naziv}</span>
          <span className="text-[10px] text-gray-500 bg-white/[0.04] px-2 py-0.5 rounded-md font-medium">
            {filtered.length}
          </span>
        </div>
        <span className="text-green-400 font-mono text-sm font-semibold shrink-0 ml-2">
          {formatMoney(total)}
        </span>
      </button>

      {expanded && (
        <div className="border-t border-[#2a2a4e]/40">
          {/* Mobile: Card layout */}
          <div className="md:hidden divide-y divide-[#2a2a4e]/20 max-h-[60vh] overflow-y-auto">
            {filtered.map((stavka, i) => {
              const pct =
                stavka.kolicina && stavka.ukupno_kol
                  ? (stavka.ukupno_kol / stavka.kolicina) * 100
                  : 0;
              const isHeader = !stavka.ugovoreno && stavka.opis && !stavka.jm;

              return (
                <div
                  key={`${stavka.rb}-${i}`}
                  className={`px-4 py-2.5 ${isHeader ? 'bg-white/[0.02]' : ''}`}
                >
                  <div className="flex gap-2 mb-1">
                    <span className="text-gray-500 font-mono text-xs shrink-0">{stavka.rb}</span>
                    <span
                      className={`text-xs ${isHeader ? 'font-semibold text-white' : 'text-gray-300'}`}
                    >
                      {stavka.opis.substring(0, 80)}
                      {stavka.opis.length > 80 ? '...' : ''}
                    </span>
                  </div>
                  {!isHeader && stavka.ugovoreno && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500">
                        {stavka.jm && stavka.kolicina
                          ? `${formatNum(stavka.kolicina)} ${stavka.jm}`
                          : ''}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-white">{formatMoney(stavka.ugovoreno)}</span>
                        {pct > 0 && (
                          <span
                            className={`font-mono font-medium ${
                              pct >= 100 ? 'text-green-400' : 'text-orange-400'
                            }`}
                          >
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
            <div className="grid grid-cols-12 gap-2 px-4 py-2.5 bg-white/[0.02] text-[10px] text-gray-500 font-bold uppercase tracking-wider">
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
                const pct =
                  stavka.kolicina && stavka.ukupno_kol
                    ? (stavka.ukupno_kol / stavka.kolicina) * 100
                    : 0;
                const isHeader = !stavka.ugovoreno && stavka.opis && !stavka.jm;

                return (
                  <div
                    key={`${stavka.rb}-${i}`}
                    className={`grid grid-cols-12 gap-2 px-4 py-2 border-t border-[#2a2a4e]/20 text-sm hover:bg-white/[0.02] transition-colors ${
                      isHeader ? 'bg-white/[0.02] font-medium' : ''
                    }`}
                  >
                    <div className="col-span-1 text-gray-500 font-mono text-xs">{stavka.rb}</div>
                    <div className="col-span-4 text-white truncate" title={stavka.opis}>
                      {stavka.opis.substring(0, 60)}
                      {stavka.opis.length > 60 ? '...' : ''}
                    </div>
                    <div className="col-span-1 text-center text-gray-500">{stavka.jm || ''}</div>
                    <div className="col-span-1 text-right font-mono text-gray-500">
                      {stavka.kolicina ? formatNum(stavka.kolicina) : ''}
                    </div>
                    <div className="col-span-1 text-right font-mono text-gray-500">
                      {stavka.jed_cijena ? formatMoney(stavka.jed_cijena) : ''}
                    </div>
                    <div className="col-span-2 text-right font-mono text-white">
                      {stavka.ugovoreno ? formatMoney(stavka.ugovoreno) : ''}
                    </div>
                    <div className="col-span-1 text-right font-mono text-gray-500">
                      {stavka.ukupno_kol ? formatNum(stavka.ukupno_kol) : ''}
                    </div>
                    <div
                      className={`col-span-1 text-right font-mono font-medium ${
                        pct >= 100
                          ? 'text-green-400'
                          : pct > 0
                            ? 'text-orange-400'
                            : 'text-gray-600'
                      }`}
                    >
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

/* ═══════════════════════════════════════════════════
   PAGE
   ═══════════════════════════════════════════════════ */
export default function ConstructionPage() {
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/construction/troskovnik')
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setError(data.error);
        } else {
          setProject(data);
        }
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Construction" subtitle="Troškovnik">
        <div className="flex items-center justify-center h-[60vh]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm text-gray-500">Učitavam troškovnik…</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !project) {
    return (
      <DashboardLayout title="Construction" subtitle="Troškovnik">
        <div className="glass-card p-6">
          <div className="flex items-center gap-3 text-red-400">
            <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse-glow" />
            <span className="text-sm font-medium">Greška: {error || 'Nema podataka'}</span>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const totalUgovoreno = project.kategorije.reduce(
    (sum, k) => sum + k.stavke.reduce((s, st) => s + (st.ugovoreno || 0), 0),
    0,
  );
  const totalStavki = project.kategorije.reduce((sum, k) => sum + k.stavke.length, 0);

  return (
    <DashboardLayout title="Construction" subtitle={project.naziv}>
      {/* ── Project Header ── */}
      <div className="mb-6 animate-fade-in-up">
        <div className="flex items-center gap-2 text-gray-500 text-xs mb-3">
          <Link href="/dashboard" className="hover:text-green-400 transition-colors">
            Dashboard
          </Link>
          <ChevronRight size={12} />
          <span className="text-gray-400">Construction</span>
        </div>
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl bg-green-500/15 flex items-center justify-center">
            <FileText size={18} className="text-green-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">{project.naziv}</h2>
            <p className="text-xs text-gray-500">
              Situacija {project.situacija} • {project.datum}
            </p>
          </div>
        </div>
      </div>

      {/* ── Stats Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6 stagger-children">
        <div className="glass-card p-4 animate-fade-in-up">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-green-500/15 flex items-center justify-center">
              <Euro size={14} className="text-green-400" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
              Ugovoreno
            </span>
          </div>
          <div className="text-lg font-bold text-white">{formatMoney(totalUgovoreno)}</div>
        </div>

        <div className="glass-card p-4 animate-fade-in-up">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-blue-500/15 flex items-center justify-center">
              <Package size={14} className="text-blue-400" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
              Stavki
            </span>
          </div>
          <div className="text-lg font-bold text-white">{totalStavki}</div>
        </div>

        <div className="glass-card p-4 animate-fade-in-up">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-orange-500/15 flex items-center justify-center">
              <Layers size={14} className="text-orange-400" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
              Kategorija
            </span>
          </div>
          <div className="text-lg font-bold text-white">{project.kategorije.length}</div>
        </div>

        <div className="glass-card p-4 animate-fade-in-up">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-orange-500/15 flex items-center justify-center">
              <BarChart3 size={14} className="text-orange-400" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">
              Izvršenost
            </span>
          </div>
          <div className="text-lg font-bold text-orange-400">~15%</div>
        </div>
      </div>

      {/* ── Search ── */}
      <div className="mb-5 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600"
          />
          <input
            type="text"
            placeholder="Pretraži stavke..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="
              w-full pl-10 pr-4 py-2.5
              bg-[#12102a]/70 border border-[#2a2a4e]/50
              rounded-xl text-sm text-white placeholder-gray-600
              focus:outline-none focus:border-green-500/40 focus:ring-1 focus:ring-green-500/20 focus:bg-[#12102a]
              transition-all duration-200
            "
          />
        </div>
      </div>

      {/* ── Categories ── */}
      <div className="stagger-children">
        {project.kategorije.map((kat, i) => (
          <CategorySection key={i} kategorija={kat} search={search} />
        ))}
      </div>
    </DashboardLayout>
  );
}
