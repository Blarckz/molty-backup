'use client';

import { useSession } from 'next-auth/react';
import { hasAccess, getUpgradeTarget, type PlanTier } from '@/lib/feature-gates';
import { Lock } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface UpgradeGateProps {
  feature: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export default function UpgradeGate({ feature, children, fallback }: UpgradeGateProps) {
  const { data: session } = useSession();
  const userTier: PlanTier = (session?.user as any)?.plan || 'FREE';
  
  if (hasAccess(userTier, feature)) {
    return <>{children}</>;
  }
  
  const target = getUpgradeTarget(feature);
  
  return (
    <div className="relative">
      <div className="blur-sm pointer-events-none select-none">
        {fallback || children}
      </div>
      <div className="absolute inset-0 flex items-center justify-center bg-[#060411]/60 backdrop-blur-sm rounded-xl">
        <div className="text-center p-6">
          <Lock className="h-8 w-8 text-white/40 mx-auto mb-3" />
          <p className="text-sm text-white/60 mb-3">
            {target === 'CREATOR' ? 'Creator' : 'Agency'} feature
          </p>
          <Link href="/pricing">
            <Button className="bg-[#FF4500] text-white hover:bg-[#FF5722]">
              Upgrade to {target}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
