'use client';

import { usePathname } from 'next/navigation';
import { TopNav } from './TopNav';
import { MobileNav } from './MobileNav';

/** Only the root landing page still uses legacy TopNav.
 *  All other pages use DashboardLayout (Sidebar + TopBar) internally.
 *  MobileNav (bottom bar) shows on ALL pages for easy phone navigation. */
const LEGACY_ROUTES = ['/'];

export function LayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLegacy = LEGACY_ROUTES.includes(pathname || '/');

  if (isLegacy) {
    return (
      <div className="pb-20 md:pb-0">
        <TopNav />
        {children}
        <MobileNav />
      </div>
    );
  }

  // All other pages provide their own Sidebar + TopBar via DashboardLayout
  return (
    <>
      {children}
      <MobileNav />
    </>
  );
}
