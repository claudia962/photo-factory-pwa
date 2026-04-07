'use client';

import React, { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!deferredPrompt || dismissed) return null;

  const handleInstall = async () => {
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    } else {
      setDismissed(true);
    }
  };

  return (
    <div className="fixed bottom-20 left-4 right-4 md:bottom-6 md:left-auto md:right-6 md:w-80 z-50 card p-4 shadow-lg flex items-start gap-3">
      <div className="h-9 w-9 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0">
        <Download className="h-4 w-4 text-white" />
      </div>
      <div className="flex-1">
        <p className="font-medium text-sm text-slate-900">Install PhotoBnB</p>
        <p className="text-xs text-slate-500 mt-0.5">Add to home screen for offline access</p>
        <button onClick={handleInstall} className="btn-primary mt-2 text-xs px-3 py-1.5">
          Install
        </button>
      </div>
      <button onClick={() => setDismissed(true)} className="text-slate-400 hover:text-slate-600 mt-0.5">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
