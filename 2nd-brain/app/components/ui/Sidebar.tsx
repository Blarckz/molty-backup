'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, CheckSquare, FolderKanban, Calendar,
  BarChart3, MessageSquare, Sparkles, ChevronLeft, ChevronRight, Zap,
} from 'lucide-react';

export interface NavItem { href: string; label: string; icon: React.ElementType; }
export interface Project { name: string; color: string; href?: string; }
export interface SidebarProps {
  navItems?: NavItem[];
  projects?: Project[];
  user?: { name: string; email: string; avatarUrl?: string; initials?: string; };
  brandName?: string;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
}

const defaultNav: NavItem[] = [
  { href: '/dashboard',    label: 'Dashboard',    icon: LayoutDashboard },
  { href: '/tasks',        label: 'Tasks',        icon: CheckSquare },
  { href: '/construction', label: 'Construction', icon: FolderKanban },
  { href: '/ig-tracker',   label: 'IG Tracker',   icon: BarChart3 },
  { href: '/reddit',       label: 'Reddit',       icon: MessageSquare },
  { href: '/higgsfield',   label: 'Higgsfield',   icon: Sparkles },
  { href: '/calendar',     label: 'Calendar',     icon: Calendar },
];

const defaultProjects: Project[] = [
  { name: 'OŠ Dunjkovec',    color: '#3b82f6', href: '/construction' },
  { name: 'OŠ Vratišinec',   color: '#22c55e', href: '/construction' },
  { name: 'Vrtić Ljubeščica',color: '#f59e0b', href: '/construction' },
  { name: 'Rudarska škola',  color: '#22c55e', href: '/construction' },
  { name: 'Sveti Đurđ',      color: '#ef4444', href: '/construction' },
];

export function Sidebar({
  navItems = defaultNav, projects = defaultProjects,
  user = { name: 'Petar', email: 'petar@build.hr', initials: 'P' },
  brandName = 'ProjectFlow',
  collapsed: controlledCollapsed, onCollapsedChange,
}: SidebarProps) {
  const [int, setInt] = useState(false);
  const collapsed = controlledCollapsed ?? int;
  const setCollapsed = onCollapsedChange ?? setInt;
  const pathname = usePathname();

  return (
    <aside className={`relative flex flex-col h-screen bg-[#0a0716]/90 border-r border-[#1e1a35]/80 backdrop-blur-2xl transition-all duration-300 ease-[cubic-bezier(.16,1,.3,1)] ${collapsed ? 'w-[72px]' : 'w-[260px]'}`}>
      {/* Brand */}
      <div className="flex items-center gap-3 px-5 h-[68px] shrink-0">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 via-violet-500 to-blue-500 flex items-center justify-center shrink-0 shadow-lg shadow-purple-500/20">
          <Zap size={18} className="text-white" />
        </div>
        <span className={`text-white font-bold text-[15px] tracking-tight transition-all duration-300 ${collapsed ? 'opacity-0 w-0 overflow-hidden' : 'opacity-100'}`}>
          {brandName}
        </span>
      </div>

      {/* Collapse */}
      <button onClick={() => setCollapsed(!collapsed)} className="absolute -right-3.5 top-[76px] z-20 w-7 h-7 rounded-full bg-[#12102a] border border-[#2a2a4e]/70 flex items-center justify-center text-gray-500 hover:text-white hover:bg-[#1e1a35] hover:border-purple-500/40 transition-all shadow-lg shadow-black/30">
        {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      {/* Nav */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto overflow-x-hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || (item.href !== '/' && pathname?.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href} title={collapsed ? item.label : undefined}
              className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200 group overflow-hidden ${active ? 'bg-gradient-to-r from-purple-600/20 to-purple-600/5 text-white' : 'text-gray-500 hover:text-white hover:bg-white/[.04]'} ${collapsed ? 'justify-center px-0' : ''}`}>
              {active && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-purple-500 shadow-lg shadow-purple-500/50" />}
              <Icon size={20} className={`shrink-0 ${active ? 'text-purple-400' : 'text-gray-600 group-hover:text-gray-300'}`} />
              <span className={`truncate transition-all duration-300 ${collapsed ? 'opacity-0 w-0 overflow-hidden ml-0' : 'opacity-100'}`}>{item.label}</span>
            </Link>
          );
        })}

        {/* Projects */}
        <div className={`pt-8 transition-all duration-300 ${collapsed ? 'opacity-0 h-0 overflow-hidden' : 'opacity-100'}`}>
          {projects.length > 0 && (
            <>
              <div className="flex items-center justify-between px-3 mb-3">
                <span className="text-[10px] font-bold uppercase tracking-[.15em] text-gray-600">Projects</span>
                <span className="text-[10px] text-gray-700 font-medium bg-white/[.04] px-1.5 py-0.5 rounded-md">{projects.length}</span>
              </div>
              {projects.map((p) => (
                <Link key={p.name} href={p.href ?? '#'} className="flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] text-gray-500 hover:text-white hover:bg-white/[.04] transition-all group">
                  <span className="w-2 h-2 rounded-full shrink-0 group-hover:scale-125 transition-transform" style={{ backgroundColor: p.color, boxShadow: `0 0 6px ${p.color}40` }} />
                  <span className="truncate">{p.name}</span>
                </Link>
              ))}
            </>
          )}
        </div>
        {collapsed && projects.length > 0 && (
          <div className="pt-8 space-y-3 flex flex-col items-center">
            {projects.map((p) => <span key={p.name} className="w-2.5 h-2.5 rounded-full cursor-pointer hover:scale-150 transition-transform" style={{ backgroundColor: p.color, boxShadow: `0 0 6px ${p.color}40` }} title={p.name} />)}
          </div>
        )}
      </nav>

      {/* User */}
      <div className={`shrink-0 border-t border-[#1e1a35]/80 p-3 ${collapsed ? 'flex justify-center' : ''}`}>
        <div className={`flex items-center gap-3 ${collapsed ? '' : 'px-2 py-2.5'} rounded-xl hover:bg-white/[.03] transition-colors cursor-pointer`}>
          {user.avatarUrl
            ? <img src={user.avatarUrl} alt={user.name} className="w-9 h-9 rounded-full object-cover shrink-0 ring-2 ring-purple-500/30" />
            : <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-lg shadow-purple-500/20">{user.initials ?? user.name.split(' ').map(n=>n[0]).join('')}</div>
          }
          <div className={`min-w-0 transition-all duration-300 ${collapsed ? 'opacity-0 w-0 overflow-hidden' : 'opacity-100'}`}>
            <p className="text-sm font-semibold text-white truncate">{user.name}</p>
            <p className="text-[11px] text-gray-600 truncate">{user.email}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
