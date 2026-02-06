'use client';

import { DashboardLayout } from '@/app/components/ui';

interface DocPageLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}

export function DocPageLayout({ children, title, subtitle }: DocPageLayoutProps) {
  return (
    <DashboardLayout title={title} subtitle={subtitle}>
      {children}
    </DashboardLayout>
  );
}
