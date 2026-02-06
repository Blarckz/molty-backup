'use client';

import { useState } from 'react';
import { Search, Bell, Moon, Sun, Command } from 'lucide-react';

export interface TopBarProps {
  title?: string; subtitle?: string; avatarUrl?: string; initials?: string;
  notificationCount?: number; isDarkMode?: boolean;
  onToggleDarkMode?: () => void; onSearch?: (q: string) => void; onNotificationsClick?: () => void;
}

export function TopBar({
  title = 'Dashboard', subtitle, avatarUrl, initials = 'AF',
  notificationCount = 3, isDarkMode = true, onToggleDarkMode, onSearch, onNotificationsClick,
}: TopBarProps) {
  const [q, setQ] = useState('');
  const [focused, setFocused] = useState(false);

  return (
    <header className="flex items-center justify-between h-[68px] px-6 bg-[#0a0716]/50 backdrop-blur-2xl border-b border-[#1e1a35]/60 shrink-0">
      <div className="flex items-center gap-4">
        <h1 className="text-[17px] font-bold text-white tracking-tight">{title}</h1>
        {subtitle && <span className="text-[13px] text-gray-500 font-medium hidden sm:inline-block">{subtitle}</span>}
      </div>

      <div className="flex items-center gap-2.5">
        <form onSubmit={e => { e.preventDefault(); onSearch?.(q); }} className="relative hidden md:block">
          <Search size={15} className={`absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors ${focused ? 'text-purple-400' : 'text-gray-600'}`} />
          <input type="text" placeholder="Search..." value={q} onChange={e => setQ(e.target.value)}
            onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
            className="w-[220px] lg:w-[260px] h-10 pl-10 pr-16 bg-[#12102a]/70 border border-[#2a2a4e]/50 rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:border-purple-500/40 focus:ring-1 focus:ring-purple-500/20 transition-all" />
          <div className={`absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium transition-colors ${focused ? 'bg-purple-500/15 text-purple-400' : 'bg-[#1e1a35]/80 text-gray-600'}`}>
            <Command size={10} /><span>K</span>
          </div>
        </form>

        <button onClick={onNotificationsClick} className="relative w-10 h-10 rounded-xl bg-[#12102a]/60 border border-[#2a2a4e]/40 flex items-center justify-center text-gray-500 hover:text-white hover:bg-[#1e1a35] hover:border-purple-500/30 transition-all">
          <Bell size={18} />
          {notificationCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[20px] h-[20px] rounded-full bg-gradient-to-br from-purple-500 to-violet-600 text-[10px] font-bold text-white flex items-center justify-center px-1 shadow-lg shadow-purple-500/30">
              {notificationCount > 9 ? '9+' : notificationCount}
            </span>
          )}
        </button>

        <button onClick={onToggleDarkMode} className="w-10 h-10 rounded-xl bg-[#12102a]/60 border border-[#2a2a4e]/40 flex items-center justify-center text-gray-500 hover:text-white hover:bg-[#1e1a35] hover:border-purple-500/30 transition-all">
          {isDarkMode ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        <button className="relative group">
          {avatarUrl
            ? <img src={avatarUrl} alt="User" className="w-10 h-10 rounded-full object-cover ring-2 ring-purple-500/30 group-hover:ring-purple-500/60 transition-all" />
            : <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 via-violet-500 to-blue-500 flex items-center justify-center text-white text-sm font-bold ring-2 ring-purple-500/30 group-hover:ring-purple-500/60 transition-all shadow-lg shadow-purple-500/15">{initials}</div>
          }
          <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-500 border-2 border-[#0a0716] shadow-sm shadow-green-500/50" />
        </button>
      </div>
    </header>
  );
}
