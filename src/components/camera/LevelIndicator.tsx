'use client';

import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface Orientation {
  beta: number | null; // tilt front-back
  gamma: number | null; // tilt left-right
}

export function LevelIndicator() {
  const [orientation, setOrientation] = useState<Orientation>({ beta: null, gamma: null });
  const [permissionGranted, setPermissionGranted] = useState<boolean | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (!mountedRef.current) return;
      setOrientation({ beta: e.beta, gamma: e.gamma });
    };

    // iOS 13+ requires permission
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      // Will be triggered by user gesture
      setPermissionGranted(false);
    } else {
      window.addEventListener('deviceorientation', handleOrientation);
      setPermissionGranted(true);
    }

    return () => {
      mountedRef.current = false;
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, []);

  const requestPermission = async () => {
    try {
      const result = await (DeviceOrientationEvent as any).requestPermission();
      if (result === 'granted') {
        window.addEventListener('deviceorientation', (e: DeviceOrientationEvent) => {
          setOrientation({ beta: e.beta, gamma: e.gamma });
        });
        setPermissionGranted(true);
      }
    } catch {
      setPermissionGranted(false);
    }
  };

  if (permissionGranted === false) {
    return (
      <button
        onClick={requestPermission}
        className="rounded-full bg-black/60 px-3 py-1.5 text-xs text-white border border-white/30"
      >
        Enable Level
      </button>
    );
  }

  const roll = orientation.gamma ?? 0;
  const isLevel = Math.abs(roll) <= 1;
  const isClose = Math.abs(roll) <= 3;
  const clampedRoll = Math.max(-15, Math.min(15, roll));
  const bubbleOffset = (clampedRoll / 15) * 28; // px

  return (
    <div className="flex flex-col items-center gap-1">
      {/* Track */}
      <div className="relative h-4 w-20 rounded-full bg-black/50 border border-white/30 overflow-visible">
        {/* Center line */}
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/40 -translate-x-1/2" />
        {/* Bubble */}
        <div
          className={cn(
            'absolute top-1 bottom-1 w-4 rounded-full transition-all duration-100',
            isLevel ? 'bg-green-400' : isClose ? 'bg-yellow-400' : 'bg-red-400',
          )}
          style={{ left: `calc(50% + ${bubbleOffset}px - 8px)` }}
        />
      </div>
      {!isLevel && (
        <span className={cn('text-xs font-medium', isClose ? 'text-yellow-400' : 'text-red-400')}>
          {roll.toFixed(1)}°
        </span>
      )}
    </div>
  );
}
