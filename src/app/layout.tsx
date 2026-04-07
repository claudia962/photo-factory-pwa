'use client';

import React from 'react';
import { Inter } from 'next/font/google';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '../styles/globals.css';

import { Sidebar } from '@/components/layout/Sidebar';
import { MobileNav } from '@/components/layout/MobileNav';
import { OfflineBanner } from '@/components/layout/OfflineBanner';
import { InstallPrompt } from '@/components/layout/InstallPrompt';

const inter = Inter({ subsets: ['latin'] });

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#2563eb" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <title>PhotoBnB</title>
      </head>
      <body className={inter.className}>
        <QueryClientProvider client={queryClient}>
          <div className="flex h-screen overflow-hidden bg-background">
            {/* Desktop sidebar */}
            <Sidebar />

            {/* Main content */}
            <main className="flex flex-1 flex-col overflow-hidden">
              <OfflineBanner />
              <div className="flex-1 overflow-auto pb-16 md:pb-0">
                {children}
              </div>
            </main>
          </div>

          {/* Mobile bottom nav */}
          <MobileNav />

          {/* PWA install prompt */}
          <InstallPrompt />
        </QueryClientProvider>
      </body>
    </html>
  );
}
