'use client';

import { usePathname } from 'next/navigation';
import { TopNav } from './TopNav';
import BottomNav from '@/components/BottomNav';

/** Routes that use the new DashboardLayout (Sidebar + TopBar) and skip legacy nav */
const DASHBOARD_ROUTES = ['/dashboard', '/tasks'];

export function LayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDashboard = DASHBOARD_ROUTES.some(
    (route) => pathname === route || pathname?.startsWith(route + '/')
  );

  if (isDashboard) {
    // Dashboard pages provide their own Sidebar + TopBar
    return <>{children}</>;
  }

  // Legacy pages use TopNav + BottomNav
  return (
    <div className="pb-20 md:pb-0">
      <TopNav />
      {children}
      <BottomNav />
    </div>
  );
}
