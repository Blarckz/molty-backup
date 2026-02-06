"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Activity, Search, Shield, Compass, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const navLinks = [
  { href: "/", label: "Home", icon: Activity },
  { href: "/scanner", label: "Account Scanner", icon: Search },
  { href: "/tools", label: "Shadowban Checker", icon: Shield },
  { href: "/explorer", label: "Subreddit Explorer", icon: Compass },
  { href: "/picker", label: "Subreddit Picker", icon: Sparkles },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-50 border-b border-white/5 bg-[#060411]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#FF4500] to-[#7C3AED]">
            <Activity className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold text-white">
            Reddit<span className="text-[#FF4500]">Pulse</span>
          </span>
        </Link>
        <div className="flex items-center gap-1 sm:gap-2">
          {navLinks.slice(1).map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href || pathname.startsWith(link.href + "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{link.label}</span>
              </Link>
            );
          })}
          <div className="hidden items-center gap-3 pl-4 border-l border-white/10 ml-2 md:flex">
            <Button
              variant="ghost"
              className="text-sm text-white/60 hover:bg-white/5 hover:text-white"
            >
              Log In
            </Button>
            <Button className="bg-[#FF4500] text-sm font-semibold text-white hover:bg-[#FF5722]" asChild>
              <Link href="/scanner">Start Free Scan</Link>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
