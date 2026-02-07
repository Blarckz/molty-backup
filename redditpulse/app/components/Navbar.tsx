"use client";

import { useState } from "react";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Activity, Menu, X, LogOut, Settings, LayoutDashboard } from "lucide-react";

const navLinks = [
  { label: "Explorer", href: "/explorer" },
  { label: "Picker", href: "/picker" },
  { label: "Subreddits", href: "/subreddits" },
  { label: "Scanner", href: "/scanner" },
  { label: "Competitors", href: "/competitors" },
  { label: "Tools", href: "/tools" },
  { label: "Pricing", href: "/pricing" },
];

export default function Navbar() {
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-[#060411]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#FF4500] to-[#7C3AED]">
            <Activity className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold text-white">
            Reddit<span className="text-[#FF4500]">Pulse</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm text-white/60 transition-colors hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Desktop CTA */}
        <div className="hidden items-center gap-3 md:flex">
          {session ? (
            <>
              <Link href="/dashboard">
                <Button
                  variant="ghost"
                  className="text-sm text-white/60 hover:bg-white/5 hover:text-white"
                >
                  <LayoutDashboard className="mr-1.5 h-4 w-4" />
                  Dashboard
                </Button>
              </Link>
              <Link href="/settings">
                <Button
                  variant="ghost"
                  className="text-sm text-white/60 hover:bg-white/5 hover:text-white"
                >
                  <Settings className="mr-1.5 h-4 w-4" />
                  Settings
                </Button>
              </Link>
              <Button
                variant="ghost"
                className="text-sm text-white/60 hover:bg-white/5 hover:text-white"
                onClick={() => signOut({ callbackUrl: "/" })}
              >
                <LogOut className="mr-1.5 h-4 w-4" />
                Log Out
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button
                  variant="ghost"
                  className="text-sm text-white/60 hover:bg-white/5 hover:text-white"
                >
                  Log In
                </Button>
              </Link>
              <Link href="/register">
                <Button className="bg-[#FF4500] text-sm font-semibold text-white hover:bg-[#FF5722]">
                  Start Free Scan
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          className="text-white md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-white/5 bg-[#060411]/95 backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-1 px-4 py-4">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="rounded-lg px-3 py-2 text-sm text-white/60 transition-colors hover:bg-white/5 hover:text-white"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-3 flex flex-col gap-2 border-t border-white/5 pt-3">
              {session ? (
                <>
                  <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                    <Button
                      variant="ghost"
                      className="w-full justify-start text-sm text-white/60 hover:bg-white/5 hover:text-white"
                    >
                      <LayoutDashboard className="mr-1.5 h-4 w-4" />
                      Dashboard
                    </Button>
                  </Link>
                  <Link href="/settings" onClick={() => setMobileOpen(false)}>
                    <Button
                      variant="ghost"
                      className="w-full justify-start text-sm text-white/60 hover:bg-white/5 hover:text-white"
                    >
                      <Settings className="mr-1.5 h-4 w-4" />
                      Settings
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    className="justify-start text-sm text-white/60 hover:bg-white/5 hover:text-white"
                    onClick={() => signOut({ callbackUrl: "/" })}
                  >
                    <LogOut className="mr-1.5 h-4 w-4" />
                    Log Out
                  </Button>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={() => setMobileOpen(false)}>
                    <Button
                      variant="ghost"
                      className="w-full justify-start text-sm text-white/60 hover:bg-white/5 hover:text-white"
                    >
                      Log In
                    </Button>
                  </Link>
                  <Link href="/register" onClick={() => setMobileOpen(false)}>
                    <Button className="w-full bg-[#FF4500] text-sm font-semibold text-white hover:bg-[#FF5722]">
                      Start Free Scan
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
