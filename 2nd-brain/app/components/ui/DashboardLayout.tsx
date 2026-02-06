'use client';

import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

interface DashboardLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

export function DashboardLayout({ children, title = 'Dashboard', subtitle }: DashboardLayoutProps) {
  return (
    <div className="flex h-screen overflow-hidden relative">
      {/* ── Deep space background ── */}
      <div className="fixed inset-0 z-0 bg-[#050410]">
        {/* Nebula gradients — cool blue/teal base, no purple */}
        <div
          className="absolute inset-0"
          style={{
            background: [
              'radial-gradient(ellipse 90% 70% at 10% 90%, rgba(6, 78, 59, 0.14), transparent)',
              'radial-gradient(ellipse 70% 60% at 85% 15%, rgba(30, 58, 138, 0.12), transparent)',
              'radial-gradient(ellipse 50% 40% at 50% 50%, rgba(10, 8, 22, 0.95), transparent)',
              'radial-gradient(ellipse 100% 50% at 20% 20%, rgba(12, 45, 72, 0.08), transparent)',
              'radial-gradient(ellipse 60% 80% at 80% 80%, rgba(17, 24, 52, 0.10), transparent)',
            ].join(','),
          }}
        />

        {/* Star field */}
        <div
          className="absolute inset-0 opacity-70"
          style={{
            backgroundImage: Array.from({ length: 60 }, (_, i) => {
              const x = ((i * 37 + 13) % 100);
              const y = ((i * 53 + 7) % 100);
              const size = 0.4 + (i % 4) * 0.4;
              const opacity = 0.2 + (i % 5) * 0.15;
              return `radial-gradient(${size}px ${size}px at ${x}% ${y}%, rgba(255,255,255,${opacity}) 0%, transparent 100%)`;
            }).join(', '),
          }}
        />

        {/* Bright star accents */}
        <div
          className="absolute inset-0 opacity-50"
          style={{
            backgroundImage: Array.from({ length: 8 }, (_, i) => {
              const x = ((i * 71 + 23) % 100);
              const y = ((i * 43 + 17) % 100);
              return `radial-gradient(1.5px 1.5px at ${x}% ${y}%, rgba(200,220,255,0.8) 0%, transparent 100%)`;
            }).join(', '),
          }}
        />

        {/* Subtle green/blue aurora at top */}
        <div
          className="absolute top-0 left-0 right-0 h-[45%] opacity-[0.035]"
          style={{
            background: 'linear-gradient(180deg, rgba(34, 197, 94, 0.4) 0%, rgba(59, 130, 246, 0.25) 35%, transparent 100%)',
          }}
        />

        {/* Bottom subtle glow — teal */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[30%] opacity-[0.02]"
          style={{
            background: 'linear-gradient(0deg, rgba(6, 78, 59, 0.3) 0%, transparent 100%)',
          }}
        />
      </div>

      {/* ── Sidebar ── */}
      <div className="relative z-10 hidden md:block">
        <Sidebar
          user={{ name: 'Petar', email: 'Command Center', initials: 'P' }}
          brandName="Mission Control"
        />
      </div>

      {/* ── Main content ── */}
      <div className="relative z-10 flex flex-col flex-1 min-w-0">
        <TopBar
          title={title}
          subtitle={subtitle}
          initials="P"
          notificationCount={3}
        />
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 md:p-6 lg:p-8 max-w-[1600px]">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
