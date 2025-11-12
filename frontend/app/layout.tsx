{/*created with assistance from AI autocomplete*/}
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import { ensurePackageName } from '@/utils/globals';

// This ensures packageName is defined globally
ensurePackageName();
// Define a package name constant to avoid build errors
const packageName = ensurePackageName();

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Bug Bounty Platform',
  description: 'Report and track security vulnerabilities',
  icons: {
    icon: [
      {
        url: '/favicon.ico',
        sizes: '32x32',
        type: 'image/x-icon',
      },
      {
        url: '/Colored_Bug.png',
        sizes: 'any',
        type: 'image/png',
      }
    ],
    apple: {
      url: '/Colored_Bug.png',
      sizes: '180x180',
      type: 'image/png',
    }
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <script dangerouslySetInnerHTML={{ __html: `window.packageName = 'Bug Bounty';` }} />
      </head>
      <body className={inter.className}>
        <Providers>
          <main className="min-h-screen">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
} 