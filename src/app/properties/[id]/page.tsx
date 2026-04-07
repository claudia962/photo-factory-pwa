'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Camera,
  Map,
  FileText,
  AlertTriangle,
  BarChart2,
  ChevronRight,
  Plus,
} from 'lucide-react';

import { useProperty } from '@/lib/queries/useProperties';
import { usePropertyPhotos } from '@/lib/queries/usePhotos';
import { usePropertyNotes } from '@/lib/queries/useNotes';
import { useReshootAlerts } from '@/lib/queries/useReshootAlerts';
import { useDescriptions, useGenerateDescription } from '@/lib/queries/useDescriptions';
import { photoUrl } from '@/lib/api';
import { ROOM_LABELS } from '@/lib/utils';

export default function PropertyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: property, isLoading: propLoading } = useProperty(id);
  const { data: photos = [] } = usePropertyPhotos(id);
  const { data: notes = [] } = usePropertyNotes(id);
  const { data: alerts = [] } = useReshootAlerts(id);
  const { data: descriptions = [] } = useDescriptions(id);
  const generateDesc = useGenerateDescription(id);
  const [activeTab, setActiveTab] = useState<'photos' | 'notes' | 'alerts' | 'description'>('photos');

  const activeAlerts = alerts.filter((a) => !a.dismissed && !a.actioned);

  // Group photos by room type
  const byRoom: Record<string, typeof photos> = {};
  for (const p of photos) {
    const key = p.room_type ?? 'other';
    (byRoom[key] = byRoom[key] ?? []).push(p);
  }

  if (propLoading) {
    return (
      <div className="p-4 md:p-6 animate-pulse space-y-4">
        <div className="h-8 bg-slate-200 rounded w-1/2" />
        <div className="h-4 bg-slate-100 rounded w-1/3" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="p-4 md:p-6">
        <p className="text-slate-500">Property not found.</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-4 max-w-3xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900">{property.name}</h1>
        {property.address && <p className="text-sm text-slate-500 mt-0.5">{property.address}</p>}

        {/* Quick action bar */}
        <div className="flex gap-2 mt-3 flex-wrap">
          <Link href={`/capture?propertyId=${id}`} className="btn-primary flex items-center gap-1 text-xs px-3 py-1.5">
            <Camera className="h-3.5 w-3.5" />
            Capture Photos
          </Link>
          <Link href={`/properties/${id}/shoot-guide`} className="btn-secondary flex items-center gap-1 text-xs px-3 py-1.5">
            <Map className="h-3.5 w-3.5" />
            Shoot Guide
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2">
        <StatChip label="Photos" value={photos.length} />
        <StatChip label="Notes" value={notes.length} />
        <StatChip
          label="Alerts"
          value={activeAlerts.length}
          red={activeAlerts.length > 0}
        />
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border overflow-x-auto">
        {(['photos', 'notes', 'alerts', 'description'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-medium capitalize border-b-2 transition-colors ${
              activeTab === tab
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            {tab}
            {tab === 'alerts' && activeAlerts.length > 0 && (
              <span className="ml-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs text-white">
                {activeAlerts.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'photos' && (
        <div className="space-y-4">
          {Object.keys(byRoom).length === 0 ? (
            <EmptyTabState
              icon={Camera}
              message="No photos yet"
              actionLabel="Capture Photos"
              actionHref={`/capture?propertyId=${id}`}
            />
          ) : (
            Object.entries(byRoom).map(([room, roomPhotos]) => (
              <div key={room}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-sm text-slate-700">
                    {ROOM_LABELS[room] ?? room}
                    <span className="ml-2 text-slate-400 font-normal">({roomPhotos.length})</span>
                  </h3>
                  <Link
                    href={`/properties/${id}/photos?room=${room}`}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    View all
                  </Link>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {roomPhotos.slice(0, 3).map((photo) => {
                    const imgSrc = photoUrl(photo.final_path ?? photo.stage1_path ?? photo.original_path);
                    return (
                      <Link key={photo.id} href={`/properties/${id}/photos/${photo.id}`}>
                        <div className="aspect-[4/3] rounded-md bg-slate-100 overflow-hidden">
                          {imgSrc ? (
                            <img src={imgSrc} alt={photo.room_type ?? 'photo'} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Camera className="h-6 w-6 text-slate-300" />
                            </div>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'notes' && (
        <div className="space-y-2">
          <div className="flex justify-end">
            <Link href={`/properties/${id}/notes`} className="btn-primary flex items-center gap-1 text-xs px-3 py-1.5">
              <Plus className="h-3.5 w-3.5" />
              Add Note
            </Link>
          </div>
          {notes.length === 0 ? (
            <EmptyTabState icon={FileText} message="No field notes yet" actionLabel="Add a note" actionHref={`/properties/${id}/notes`} />
          ) : (
            notes.map((note) => (
              <div key={note.id} className="card p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm text-slate-900 flex-1">{note.note_text}</p>
                  {note.auto_generated && (
                    <span className="badge-green flex-shrink-0">AI</span>
                  )}
                </div>
                {note.room_type && (
                  <p className="text-xs text-slate-400 mt-1">{ROOM_LABELS[note.room_type] ?? note.room_type}</p>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'alerts' && (
        <div className="space-y-2">
          {activeAlerts.length === 0 ? (
            <div className="card p-8 text-center">
              <p className="text-slate-500 text-sm">No active reshoot alerts.</p>
            </div>
          ) : (
            activeAlerts.map((alert) => (
              <div key={alert.id} className="card p-3">
                <div className="flex items-start gap-3">
                  <AlertTriangle
                    className={`h-4 w-4 mt-0.5 flex-shrink-0 ${
                      alert.severity === 'critical' || alert.severity === 'high'
                        ? 'text-red-500'
                        : 'text-amber-500'
                    }`}
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={alert.severity === 'critical' || alert.severity === 'high' ? 'badge-red' : 'badge-yellow'}
                      >
                        {alert.severity}
                      </span>
                      <span className="text-xs text-slate-500">{alert.alert_type.replace(/_/g, ' ')}</span>
                    </div>
                    <p className="text-sm text-slate-900">{alert.reason}</p>
                    {alert.recommended_action && (
                      <p className="text-xs text-slate-500 mt-1">{alert.recommended_action}</p>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'description' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              onClick={() => generateDesc.mutate()}
              disabled={generateDesc.isPending}
              className="btn-primary text-xs flex items-center gap-2"
            >
              {generateDesc.isPending ? 'Generating...' : descriptions.length ? 'Regenerate' : 'Generate Description'}
            </button>
          </div>
          {generateDesc.isError && (
            <div className="card p-3 text-sm text-red-600">{(generateDesc.error as Error).message}</div>
          )}
          {descriptions.length === 0 ? (
            <div className="card p-8 text-center">
              <FileText className="h-10 w-10 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No descriptions yet. Generate one from your approved photos.</p>
            </div>
          ) : (
            descriptions.map((desc) => (
              <div key={desc.id} className="card p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium text-sm text-slate-900">{desc.title_suggestion ?? 'Listing Description'}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${desc.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    v{desc.version} {desc.is_active ? '· Active' : ''}
                  </span>
                </div>
                <p className="text-sm text-slate-600 whitespace-pre-line">{desc.description_text}</p>
                {desc.amenities_detected && desc.amenities_detected.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {desc.amenities_detected.map((a) => (
                      <span key={a} className="bg-slate-100 text-slate-600 text-xs px-2 py-0.5 rounded-full">{a}</span>
                    ))}
                  </div>
                )}
                {desc.style_tags && desc.style_tags.length > 0 && (
                  <div className="flex gap-1">
                    {desc.style_tags.map((t) => (
                      <span key={t} className="badge-green">{t}</span>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function StatChip({ label, value, red }: { label: string; value: number; red?: boolean }) {
  return (
    <div className="card p-3 text-center">
      <p className={`text-xl font-bold ${red && value > 0 ? 'text-red-600' : 'text-slate-900'}`}>{value}</p>
      <p className="text-xs text-slate-500 mt-0.5">{label}</p>
    </div>
  );
}

function EmptyTabState({
  icon: Icon,
  message,
  actionLabel,
  actionHref,
}: {
  icon: React.ElementType;
  message: string;
  actionLabel: string;
  actionHref: string;
}) {
  return (
    <div className="card p-8 text-center space-y-3">
      <Icon className="h-10 w-10 text-slate-300 mx-auto" />
      <p className="text-slate-500 text-sm">{message}</p>
      <Link href={actionHref} className="btn-primary text-sm inline-flex">
        {actionLabel}
      </Link>
    </div>
  );
}
