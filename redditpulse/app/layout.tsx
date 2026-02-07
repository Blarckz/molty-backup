import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AuthProvider } from "@/lib/auth/provider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "RedditPulse — Reddit Account Analytics",
  description:
    "The most advanced Reddit analytics platform for NSFW creators. Post removal detection, shadowban monitoring, RedGIFs view analytics, karma tracking, and subreddit intelligence across 25,000+ communities.",
  keywords: [
    "reddit analytics",
    "reddit account scanner",
    "post removal detection",
    "shadowban checker",
    "redgifs analytics",
    "nsfw creator tools",
    "karma tracking",
    "subreddit intelligence",
  ],
  openGraph: {
    title: "RedditPulse — See What Reddit Won't Show You",
    description:
      "Post removal detection, shadowban monitoring, RedGIFs analytics, and subreddit intelligence for serious Reddit creators.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans antialiased`}>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
