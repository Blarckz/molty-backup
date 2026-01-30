import type { Metadata } from 'next';
import './globals.css';
import { TopNav } from './_components/TopNav';

export const metadata: Metadata = {
  title: 'Molty Mission Control',
  description: 'Petar 2nd brain',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <TopNav />
        {children}
      </body>
    </html>
  );
}
