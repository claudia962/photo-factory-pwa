'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Camera, Home, BarChart2, Shield, Settings, Layers } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/', icon: Layers, label: 'Dashboard' },
  { href: '/capture', icon: Camera, label: 'Capture' },
  { href: '/properties', icon: Home, label: 'Properties' },
  { href: '/optimization', icon: BarChart2, label: 'Optimization' },
  { href: '/guardrails', icon: Shield, label: 'How AI Works' },
  { href: '/settings', icon: Settings, label: 'Settings' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex w-56 flex-shrink-0 flex-col border-r border-border bg-white">
      {/* Logo */}
      <div className="flex h-14 items-center gap-2 px-4 border-b border-border">
        <div className="h-7 w-7 rounded-lg bg-blue-600 flex items-center justify-center">
          <Camera className="h-4 w-4 text-white" />
        </div>
        <span className="font-bold text-slate-900">PhotoBnB</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-2 space-y-0.5">
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                active
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
              )}
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-border">
        <p className="text-xs text-slate-400">PhotoBnB v1.0</p>
      </div>
    </aside>
  );
}
