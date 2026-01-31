import type { Metadata, Viewport } from 'next';
import './globals.css';
import { TopNav } from './_components/TopNav';

export const metadata: Metadata = {
  title: 'Molty Mission Control',
  description: 'Petar 2nd brain',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="overflow-x-hidden">
        <TopNav />
        {children}
      </body>
    </html>
  );
}
