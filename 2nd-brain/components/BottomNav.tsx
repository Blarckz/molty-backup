'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/home', icon: '🏠', label: 'Home' },
  { href: '/ig-tracker/overview', icon: '📊', label: 'IG' },
  { href: '/va-tasks', icon: '📋', label: 'Tasks' },
  { href: '/content-ideas', icon: '💡', label: 'Ideas' },
  { href: '/phone-farm', icon: '📱', label: 'Farm' },
];

export default function BottomNav() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === '/home') return pathname === '/home' || pathname === '/';
    return pathname.startsWith(href.split('/').slice(0, 2).join('/'));
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[#0a0a0a]/95 backdrop-blur border-t border-gray-800/50 z-50 md:hidden">
      <div className="flex justify-around items-center h-16 px-2 max-w-lg mx-auto">
        {navItems.map(item => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center w-16 h-14 rounded-xl transition-all ${
                active 
                  ? 'bg-gray-800/50 text-white' 
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="text-[10px] mt-0.5">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
