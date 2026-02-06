'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import {
  LayoutDashboard, CheckSquare, FolderKanban, Calendar,
  BarChart3, MessageSquare, Sparkles, Menu, X, Zap,
} from 'lucide-react';

const mobileNav = [
  { href: '/dashboard',    label: 'Dashboard',    icon: LayoutDashboard },
  { href: '/tasks',        label: 'Tasks',        icon: CheckSquare },
  { href: '/construction', label: 'Construction', icon: FolderKanban },
  { href: '/ig-tracker',   label: 'IG Tracker',   icon: BarChart3 },
  { href: '/reddit',       label: 'Reddit',       icon: MessageSquare },
  { href: '/higgsfield',   label: 'Higgsfield',   icon: Sparkles },
  { href: '/calendar',     label: 'Calendar',     icon: Calendar },
];

interface DashboardLayoutProps { children: React.ReactNode; title?: string; subtitle?: string; }

export function DashboardLayout({ children, title = 'Dashboard', subtitle }: DashboardLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="flex h-screen overflow-hidden relative">
      {/* Deep space bg */}
      <div className="fixed inset-0 z-0 bg-[#050410]">
        <div className="absolute inset-0" style={{
          background: [
            'radial-gradient(ellipse 90% 70% at 8% 92%, rgba(88,28,135,0.16), transparent)',
            'radial-gradient(ellipse 70% 60% at 88% 12%, rgba(30,58,138,0.12), transparent)',
            'radial-gradient(ellipse 50% 40% at 50% 50%, rgba(12,8,22,0.95), transparent)',
            'radial-gradient(ellipse 100% 50% at 20% 20%, rgba(59,28,100,0.07), transparent)',
            'radial-gradient(ellipse 60% 80% at 82% 82%, rgba(17,24,62,0.10), transparent)',
          ].join(','),
        }} />
        <div className="absolute inset-0 opacity-70" style={{
          backgroundImage: Array.from({ length: 55 }, (_, i) => {
            const x = (i * 37 + 13) % 100, y = (i * 53 + 7) % 100;
            const s = 0.4 + (i % 4) * 0.4, o = 0.2 + (i % 5) * 0.15;
            return `radial-gradient(${s}px ${s}px at ${x}% ${y}%, rgba(255,255,255,${o}) 0%, transparent 100%)`;
          }).join(', '),
        }} />
        <div className="absolute inset-0 opacity-50" style={{
          backgroundImage: Array.from({ length: 7 }, (_, i) => {
            const x = (i * 71 + 23) % 100, y = (i * 43 + 17) % 100;
            return `radial-gradient(1.5px 1.5px at ${x}% ${y}%, rgba(200,200,255,0.7) 0%, transparent 100%)`;
          }).join(', '),
        }} />
        <div className="absolute top-0 left-0 right-0 h-[40%] opacity-[0.035]"
          style={{ background: 'linear-gradient(180deg, rgba(139,92,246,0.5) 0%, rgba(59,130,246,0.25) 35%, transparent 100%)' }} />
        <div className="absolute bottom-0 left-0 right-0 h-[25%] opacity-[0.02]"
          style={{ background: 'linear-gradient(0deg, rgba(88,28,135,0.35) 0%, transparent 100%)' }} />
      </div>

      {/* Desktop sidebar */}
      <div className="relative z-10 hidden md:block">
        <Sidebar user={{ name: 'Petar', email: 'petar@build.hr', initials: 'P' }} brandName="ProjectFlow" />
      </div>

      <div className="relative z-10 flex flex-col flex-1 min-w-0">
        {/* Mobile header */}
        <header className="md:hidden flex items-center justify-between h-14 px-4 bg-[#0a0716]/80 backdrop-blur-xl border-b border-[#1e1a35]/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 via-violet-500 to-blue-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
              <Zap size={14} className="text-white" />
            </div>
            <h1 className="text-[15px] font-bold text-white tracking-tight">{title}</h1>
          </div>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="w-10 h-10 rounded-xl bg-[#12102a]/60 border border-[#2a2a4e]/40 flex items-center justify-center text-gray-400 hover:text-white transition-all"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </header>

        {/* Mobile dropdown nav */}
        {mobileMenuOpen && (
          <nav className="md:hidden absolute top-14 left-0 right-0 z-50 bg-[#0a0716]/95 backdrop-blur-xl border-b border-[#1e1a35]/60 px-3 py-2 space-y-1">
            {mobileNav.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || (item.href !== '/' && pathname?.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    active
                      ? 'bg-purple-600/20 text-white'
                      : 'text-gray-500 hover:text-white hover:bg-white/[.04]'
                  }`}
                >
                  <Icon size={18} className={active ? 'text-purple-400' : 'text-gray-600'} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}

        {/* Desktop topbar */}
        <div className="hidden md:block">
          <TopBar title={title} subtitle={subtitle} initials="P" notificationCount={3} />
        </div>

        <main className="flex-1 overflow-y-auto">
          <div className="p-4 md:p-6 lg:p-8 max-w-[1600px]">{children}</div>
        </main>

        {/* Mobile bottom nav */}
        <nav className="md:hidden flex items-center justify-around h-16 bg-[#0a0716]/90 backdrop-blur-xl border-t border-[#1e1a35]/60 shrink-0 px-2">
          {mobileNav.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || (item.href !== '/' && pathname?.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all ${
                  active ? 'text-purple-400' : 'text-gray-600'
                }`}
              >
                <Icon size={20} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
