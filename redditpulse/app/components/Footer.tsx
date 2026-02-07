import Link from "next/link";
import { Activity } from "lucide-react";
import { Separator } from "@/components/ui/separator";

const footerLinks = {
  Product: [
    { label: "Account Scanner", href: "/scanner" },
    { label: "Subreddit Intelligence", href: "/subreddits" },
    { label: "Shadowban Checker", href: "/tools" },
    { label: "Competitor Analysis", href: "/competitors" },
    { label: "Pricing", href: "/pricing" },
  ],
  Features: [
    { label: "Post Removal Detection", href: "/dashboard" },
    { label: "RTS Score™", href: "/scanner" },
    { label: "RedGIFs Analytics", href: "/dashboard" },
    { label: "Ban Wave Detector", href: "/dashboard" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
  ],
};

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-[#030209]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#FF4500] to-[#7C3AED]">
                <Activity className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-bold text-white">
                Reddit<span className="text-[#FF4500]">Pulse</span>
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-white/40">
              The most advanced analytics platform for Reddit creators. See what
              Reddit won&apos;t show you.
            </p>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h3 className="mb-4 text-sm font-semibold text-white/80">
                {title}
              </h3>
              <ul className="flex flex-col gap-2">
                {links.map((link) => (
                  <li key={link.label}>
                    {link.href.startsWith("/") ? (
                      <Link
                        href={link.href}
                        className="text-sm text-white/40 transition-colors hover:text-white/70"
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        className="text-sm text-white/40 transition-colors hover:text-white/70"
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <Separator className="my-8 bg-white/5" />

        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-xs text-white/30">
            © {new Date().getFullYear()} RedditPulse. All rights reserved. Not
            affiliated with Reddit, Inc.
          </p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-xs text-white/30">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse-dot" />
              All systems operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
