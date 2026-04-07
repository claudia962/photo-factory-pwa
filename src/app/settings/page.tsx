'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Shield, ExternalLink, ChevronRight } from 'lucide-react';

export default function SettingsPage() {
  const [apiBase, setApiBase] = useState(
    typeof window !== 'undefined'
      ? localStorage.getItem('api_base_url') ?? 'http://localhost:8001'
      : 'http://localhost:8001',
  );

  const saveApiBase = () => {
    localStorage.setItem('api_base_url', apiBase);
  };

  return (
    <div className="p-4 md:p-6 space-y-5 max-w-lg mx-auto">
      <h1 className="text-xl font-bold text-slate-900">Settings</h1>

      {/* API Connection */}
      <section className="card p-4 space-y-3">
        <h2 className="text-sm font-semibold text-slate-700">API Connection</h2>
        <div className="space-y-2">
          <label className="text-xs text-slate-500">Backend URL</label>
          <div className="flex gap-2">
            <input
              type="url"
              value={apiBase}
              onChange={(e) => setApiBase(e.target.value)}
              className="flex-1 rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="http://localhost:8001"
            />
            <button onClick={saveApiBase} className="btn-primary text-sm px-3">
              Save
            </button>
          </div>
          <p className="text-xs text-slate-400">Default: http://localhost:8001</p>
        </div>
      </section>

      {/* AI */}
      <section className="card overflow-hidden">
        <Link
          href="/guardrails"
          className="flex items-center gap-3 p-4 hover:bg-slate-50 transition-colors"
        >
          <Shield className="h-4 w-4 text-blue-600 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-medium text-slate-900">How AI Works</p>
            <p className="text-xs text-slate-500">Guardrails, preservation zones, verification</p>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-400" />
        </Link>
      </section>

      {/* About */}
      <section className="card p-4 space-y-2">
        <h2 className="text-sm font-semibold text-slate-700">About</h2>
        <div className="flex justify-between text-sm">
          <span className="text-slate-500">Version</span>
          <span className="text-slate-700">1.0.0</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-500">PWA</span>
          <span className="text-slate-700">Next.js 14 + next-pwa</span>
        </div>
        <a
          href="https://photobnb.app/privacy"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-sm text-blue-600 hover:underline mt-2"
        >
          Privacy Policy <ExternalLink className="h-3 w-3" />
        </a>
      </section>
    </div>
  );
}
