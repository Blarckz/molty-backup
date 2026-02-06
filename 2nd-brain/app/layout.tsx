import type { Metadata, Viewport } from 'next';
import './globals.css';
import { LayoutShell } from './_components/LayoutShell';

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
        <LayoutShell>{children}</LayoutShell>
      </body>
    </html>
  );
}
