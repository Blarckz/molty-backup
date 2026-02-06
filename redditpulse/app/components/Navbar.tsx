"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Activity, Menu, X } from "lucide-react";

const navLinks = [
  { label: "Explorer", href: "#features" },
  { label: "Scanner", href: "#how-it-works" },
  { label: "Tools", href: "#comparison" },
  { label: "Pricing", href: "#pricing" },
];

export default function Navbar() {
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
            <a
              key={link.label}
              href={link.href}
              className="text-sm text-white/60 transition-colors hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Desktop CTA */}
        <div className="hidden items-center gap-3 md:flex">
          <Button
            variant="ghost"
            className="text-sm text-white/60 hover:bg-white/5 hover:text-white"
          >
            Log In
          </Button>
          <Button className="bg-[#FF4500] text-sm font-semibold text-white hover:bg-[#FF5722]">
            Start Free Scan
          </Button>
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
              <a
                key={link.label}
                href={link.href}
                className="rounded-lg px-3 py-2 text-sm text-white/60 transition-colors hover:bg-white/5 hover:text-white"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </a>
            ))}
            <div className="mt-3 flex flex-col gap-2 border-t border-white/5 pt-3">
              <Button
                variant="ghost"
                className="justify-start text-sm text-white/60 hover:bg-white/5 hover:text-white"
              >
                Log In
              </Button>
              <Button className="bg-[#FF4500] text-sm font-semibold text-white hover:bg-[#FF5722]">
                Start Free Scan
              </Button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
