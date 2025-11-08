import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

// Initialize Inter font with subsets and display settings
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'Trade Journal',
  description: 'A simple trade journaling app',
  manifest: '/manifest.json',
  themeColor: '#00bfa5',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable}`}>
      <body className="min-h-screen bg-gray-100 font-sans">
        <div className="mx-auto min-h-screen max-w-md bg-white">
          {children}
        </div>
      </body>
    </html>
  );
}
