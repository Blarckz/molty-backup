'use client';

import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

interface DashboardLayoutProps { children: React.ReactNode; title?: string; subtitle?: string; }

export function DashboardLayout({ children, title = 'Dashboard', subtitle }: DashboardLayoutProps) {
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

      <div className="relative z-10 hidden md:block">
        <Sidebar user={{ name: 'Petar', email: 'petar@build.hr', initials: 'P' }} brandName="ProjectFlow" />
      </div>
      <div className="relative z-10 flex flex-col flex-1 min-w-0">
        <TopBar title={title} subtitle={subtitle} initials="P" notificationCount={3} />
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 md:p-6 lg:p-8 max-w-[1600px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
