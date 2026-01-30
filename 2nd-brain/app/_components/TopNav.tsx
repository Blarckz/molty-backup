'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Activity, FileText, Users, Brain, ListTodo, Zap, Building2 } from 'lucide-react';

const items = [
  { href: '/dashboard', label: 'Mission Control', icon: Zap },
  { href: '/construction', label: 'Construction', icon: Building2 },
  { href: '/tasks', label: 'Tasks', icon: ListTodo },
  { href: '/docs', label: 'Docs', icon: FileText },
  { href: '/memory', label: 'Memory', icon: Brain },
  { href: '/people', label: 'People', icon: Users },
  { href: '/activity', label: 'Activity', icon: Activity },
];

type Status = {
  ts?: number;
  active_task?: string;
  mood?: string;
  last_update?: string;
};

export function TopNav() {
  const pathname = usePathname();
  const [status, setStatus] = useState<Status>({});

  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const tick = async () => {
      const res = await fetch('/api/status', { cache: 'no-store' }).catch(() => null);
      if (res) setStatus(await res.json());
    };
    tick();
    const id = setInterval(tick, 5000);
    return () => clearInterval(id);
  }, []);

  const stale = (() => {
    const ts = typeof status.ts === 'number' ? status.ts : Date.parse(String(status.last_update || ''));
    if (!Number.isFinite(ts)) return true;
    return now - ts > 2 * 60 * 1000;
  })();

  return (
    <header className="sticky top-0 z-50 bg-[#161b22] border-b border-[#21262d]">
      <div className="px-4 h-12 flex items-center justify-between">
        <div className="flex items-center gap-1">
          <Link 
            href="/dashboard" 
            className="flex items-center gap-2 px-3 py-1.5 rounded-md font-semibold text-sm mr-2 text-[#58a6ff]"
          >
            <div className="w-5 h-5 rounded bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-[10px] font-bold text-white">
              M
            </div>
            Molty
          </Link>

          <nav className="flex items-center">
            {items.map((it) => {
              const active = pathname === it.href || (it.href !== '/' && pathname?.startsWith(it.href));
              const Icon = it.icon;
              return (
                <Link
                  key={it.href}
                  href={it.href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-colors ${
                    active 
                      ? 'text-[#e6edf3] bg-[#21262d]' 
                      : 'text-[#8b949e] hover:text-[#e6edf3] hover:bg-[#21262d]/50'
                  }`}
                >
                  <Icon size={14} />
                  {it.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${stale ? 'bg-[#6e7681]' : 'bg-[#3fb950]'}`} />
            <span className="text-xs font-mono text-[#6e7681]">
              {stale ? 'stale' : (status.mood || 'online')}
            </span>
          </div>
          <div className="text-xs max-w-[240px] truncate text-[#8b949e]" title={status.active_task || ''}>
            {status.active_task || '—'}
          </div>
        </div>
      </div>
    </header>
  );
}
