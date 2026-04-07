'use client';

import React, { useEffect, useState } from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';

export function OfflineBanner() {
  const [isOnline, setIsOnline] = useState(true);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const update = () => {
      const online = navigator.onLine;
      setIsOnline(online);
      setShowBanner(!online);
    };

    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  if (!showBanner) return null;

  return (
    <div className="flex items-center gap-2 bg-red-600 px-4 py-2 text-white text-sm">
      <WifiOff className="h-4 w-4 flex-shrink-0" />
      <span className="flex-1">You're offline. Photos and notes will sync when you reconnect.</span>
      <RefreshCw className="h-4 w-4 flex-shrink-0" />
    </div>
  );
}
