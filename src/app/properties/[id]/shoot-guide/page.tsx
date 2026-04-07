'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { CheckCircle, Circle, ChevronDown, ChevronUp } from 'lucide-react';

import { useProperty } from '@/lib/queries/useProperties';
import { usePropertyPhotos } from '@/lib/queries/usePhotos';
import { usePropertyNotes } from '@/lib/queries/useNotes';
import { ShootChecklist } from '@/components/shoot-guide/ShootChecklist';
import { cacheShootGuide, getCachedShootGuide } from '@/lib/offline/db';

export default function ShootGuidePage() {
  const { id } = useParams<{ id: string }>();
  const { data: property } = useProperty(id);
  const { data: photos = [] } = usePropertyPhotos(id);
  const { data: notes = [] } = usePropertyNotes(id);
  const [offlineReady, setOfflineReady] = useState(false);

  // Cache for offline use
  useEffect(() => {
    if (property && notes.length >= 0) {
      cacheShootGuide(id, { property, notes }).then(() => setOfflineReady(true));
    }
  }, [id, property, notes]);

  // Count shots taken per room
  const shotsByRoom: Record<string, number> = {};
  for (const photo of photos) {
    const room = photo.room_type ?? 'other';
    shotsByRoom[room] = (shotsByRoom[room] ?? 0) + 1;
  }

  return (
    <div className="p-4 md:p-6 space-y-4 max-w-2xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Shoot Guide</h1>
        {property && <p className="text-sm text-slate-500 mt-0.5">{property.name}</p>}
        {offlineReady && (
          <span className="inline-flex items-center gap-1 text-xs text-emerald-600 mt-1">
            <CheckCircle className="h-3 w-3" />
            Cached for offline use
          </span>
        )}
      </div>

      <ShootChecklist
        propertyId={id}
        shotsByRoom={shotsByRoom}
        notes={notes}
      />
    </div>
  );
}
