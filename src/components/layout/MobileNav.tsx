'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Camera, Home, BarChart2, Shield, Layers } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/', icon: Layers, label: 'Home' },
  { href: '/capture', icon: Camera, label: 'Capture' },
  { href: '/properties', icon: Home, label: 'Properties' },
  { href: '/optimization', icon: BarChart2, label: 'Optimize' },
  { href: '/guardrails', icon: Shield, label: 'AI Info' },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex md:hidden border-t border-border bg-white safe-bottom">
      {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
        const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex flex-1 flex-col items-center gap-1 py-2 text-xs font-medium transition-colors',
              active ? 'text-blue-600' : 'text-slate-500',
            )}
          >
            <Icon className="h-5 w-5" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
