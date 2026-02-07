'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Building2,
  MessageSquare,
  BarChart3,
  CheckSquare,
  Smartphone,
} from 'lucide-react';

const navItems = [
  { href: '/',             label: 'Home',    icon: Home },
  { href: '/construction', label: 'Build',   icon: Building2 },
  { href: '/reddit',       label: 'Reddit',  icon: MessageSquare },
  { href: '/ig-tracker',   label: 'IG',      icon: BarChart3 },
  { href: '/tasks',        label: 'Tasks',   icon: CheckSquare },
  { href: '/phone-farm',   label: 'Farm',    icon: Smartphone },
];

export function MobileNav() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/' || pathname === '/home' || pathname === '/dashboard';
    return pathname === href || pathname?.startsWith(href + '/');
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-[9999] md:hidden">
      {/* Gradient fade above nav */}
      <div className="h-4 bg-gradient-to-t from-[#050410] to-transparent pointer-events-none" />
      <div className="bg-[#0a0716]/95 backdrop-blur-xl border-t border-[#1e1a35]/60">
        <div className="flex items-center justify-around h-14 px-1 max-w-lg mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-0.5 min-w-[3rem] px-2 py-1.5 rounded-xl transition-all ${
                  active
                    ? 'text-purple-400'
                    : 'text-gray-600 active:text-gray-400'
                }`}
              >
                <Icon size={20} strokeWidth={active ? 2.5 : 1.8} />
                <span className={`text-[10px] leading-tight ${active ? 'font-semibold' : 'font-medium'}`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
        {/* Safe area padding for notched phones */}
        <div className="h-[env(safe-area-inset-bottom,0px)]" />
      </div>
    </nav>
  );
}
