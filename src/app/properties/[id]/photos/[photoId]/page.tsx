'use client';

import React, { useState, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle2, AlertTriangle, XCircle, ThumbsUp, ThumbsDown } from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';

import api, { photoUrl } from '@/lib/api';

interface Photo {
  id: string;
  property_id: string;
  room_type: string | null;
  status: string;
  original_path: string;
  stage1_path: string | null;
  stage2_path: string | null;
  final_path: string | null;
  processing_duration_ms: number | null;
}

interface Verification {
  id: string;
  classification: 'GREEN' | 'YELLOW' | 'RED';
  classification_reason: string | null;
  geometry_passed: boolean | null;
  wall_deviation_px: number | null;
  semantic_passed: boolean | null;
  objects_added: string[] | null;
  objects_removed: string[] | null;
  preservation_zones_violated: boolean;
  cross_arch_passed: boolean | null;
  cross_arch_assessment: string | null;
  human_reviewed: boolean;
  human_approved: boolean | null;
}

interface QualityScore {
  stage: string;
  overall_score: number | null;
  composition_score: number | null;
  lighting_score: number | null;
  sharpness_score: number | null;
}

export default function PhotoDetailPage() {
  const { id: propertyId, photoId } = useParams<{ id: string; photoId: string }>();
  const router = useRouter();
  const [sliderPos, setSliderPos] = useState(50);
  const sliderRef = useRef<HTMLDivElement>(null);

  const { data: photos = [] } = useQuery<Photo[]>({
    queryKey: ['photos', 'property', propertyId],
    queryFn: async () => (await api.get<Photo[]>(`/photos/property/${propertyId}`)).data,
  });
  const photo = photos.find((p) => p.id === photoId);

  const { data: verification } = useQuery<Verification>({
    queryKey: ['verification', photoId],
    queryFn: async () => (await api.get<Verification>(`/verify/${photoId}`)).data,
    retry: false,
  });

  const { data: scores = [] } = useQuery<QualityScore[]>({
    queryKey: ['quality', photoId],
    queryFn: async () => (await api.get<QualityScore[]>(`/quality/${photoId}`)).data,
  });

  const reviewMutation = useMutation({
    mutationFn: async (approved: boolean) => {
      await api.post(`/verify/${photoId}/review`, {
        approved,
        notes: approved ? 'Approved via PWA' : 'Rejected via PWA',
        reviewed_by: 'pwa_user',
      });
      if (approved) {
        await api.post('/learn', {
          photo_id: photoId,
          signal_type: 'human_approval',
          signal_value: { approved_by: 'pwa_user' },
        });
      } else {
        await api.post('/learn', {
          photo_id: photoId,
          signal_type: 'human_rejection',
          signal_value: { rejected_by: 'pwa_user' },
        });
      }
    },
  });

  const handleSlider = useCallback((e: React.PointerEvent | React.TouchEvent) => {
    if (!sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.PointerEvent).clientX;
    const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    setSliderPos(pct);
  }, []);

  if (!photo) {
    return <div className="p-6 text-slate-500">Photo not found.</div>;
  }

  const origSrc = photoUrl(photo.original_path);
  const finalSrc = photoUrl(photo.final_path ?? photo.stage1_path);
  const classColors = { GREEN: 'text-emerald-600 bg-emerald-50', YELLOW: 'text-amber-600 bg-amber-50', RED: 'text-red-600 bg-red-50' };

  return (
    <div className="p-4 md:p-6 space-y-4 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => router.back()} className="text-slate-400 hover:text-slate-700">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-lg font-bold text-slate-900">Photo Detail</h1>
          <p className="text-xs text-slate-500">{photo.room_type ?? 'Unknown room'} · {photo.status}</p>
        </div>
      </div>

      {/* Before/After Slider */}
      {origSrc && finalSrc && (
        <div className="card overflow-hidden">
          <p className="px-4 pt-3 text-sm font-medium text-slate-700">Before / After</p>
          <div
            ref={sliderRef}
            className="relative aspect-[4/3] cursor-col-resize select-none"
            onPointerMove={(e) => e.buttons === 1 && handleSlider(e)}
            onPointerDown={handleSlider}
            onTouchMove={handleSlider}
          >
            {/* After (full) */}
            <img src={finalSrc} alt="After" className="absolute inset-0 w-full h-full object-cover" />
            {/* Before (clipped) */}
            <div className="absolute inset-0 overflow-hidden" style={{ width: `${sliderPos}%` }}>
              <img src={origSrc} alt="Before" className="absolute inset-0 w-full h-full object-cover" style={{ minWidth: sliderRef.current?.offsetWidth }} />
            </div>
            {/* Divider */}
            <div className="absolute top-0 bottom-0" style={{ left: `${sliderPos}%` }}>
              <div className="w-0.5 h-full bg-white shadow-lg" />
              <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center">
                <span className="text-xs text-slate-500">⟷</span>
              </div>
            </div>
            {/* Labels */}
            <span className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded">Original</span>
            <span className="absolute top-2 right-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded">Enhanced</span>
          </div>
        </div>
      )}

      {/* Verification */}
      {verification && (
        <div className="card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-medium text-sm text-slate-900">Verification</h2>
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${classColors[verification.classification]}`}>
              {verification.classification}
            </span>
          </div>
          {verification.classification_reason && (
            <p className="text-xs text-slate-600">{verification.classification_reason}</p>
          )}

          <div className="grid grid-cols-2 gap-2 text-xs">
            <CheckItem label="Geometry" passed={verification.geometry_passed} detail={verification.wall_deviation_px != null ? `${verification.wall_deviation_px}px deviation` : undefined} />
            <CheckItem label="Semantic" passed={verification.semantic_passed} detail={verification.objects_added?.length ? `+${verification.objects_added.join(', ')}` : undefined} />
            <CheckItem label="Preservation Zones" passed={!verification.preservation_zones_violated} />
            <CheckItem label="Cross-arch (Claude)" passed={verification.cross_arch_passed} detail={verification.cross_arch_assessment?.slice(0, 60)} />
          </div>

          {/* Approve / Reject */}
          {(verification.classification === 'YELLOW' || verification.classification === 'RED') && !verification.human_reviewed && (
            <div className="flex gap-2 pt-2 border-t border-border">
              <button
                onClick={() => reviewMutation.mutate(true)}
                disabled={reviewMutation.isPending}
                className="btn-primary flex-1 flex items-center justify-center gap-2 text-xs"
              >
                <ThumbsUp className="h-3.5 w-3.5" /> Approve
              </button>
              <button
                onClick={() => reviewMutation.mutate(false)}
                disabled={reviewMutation.isPending}
                className="btn-secondary flex-1 flex items-center justify-center gap-2 text-xs text-red-600"
              >
                <ThumbsDown className="h-3.5 w-3.5" /> Reject
              </button>
            </div>
          )}
          {verification.human_reviewed && (
            <p className="text-xs text-slate-500 pt-2 border-t border-border">
              Manually {verification.human_approved ? 'approved' : 'rejected'}
            </p>
          )}
        </div>
      )}

      {/* Quality Scores */}
      {scores.length > 0 && (
        <div className="card p-4 space-y-2">
          <h2 className="font-medium text-sm text-slate-900">Quality Scores</h2>
          {scores.map((s, i) => (
            <div key={i} className="flex items-center justify-between text-xs">
              <span className="text-slate-600 capitalize">{s.stage}</span>
              <div className="flex gap-3">
                {s.overall_score != null && <span className="font-medium">Overall: {(s.overall_score * 100).toFixed(0)}%</span>}
                {s.composition_score != null && <span className="text-slate-400">Comp: {(s.composition_score * 100).toFixed(0)}</span>}
                {s.lighting_score != null && <span className="text-slate-400">Light: {(s.lighting_score * 100).toFixed(0)}</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Processing info */}
      <div className="text-xs text-slate-400">
        {photo.processing_duration_ms && `Processed in ${photo.processing_duration_ms}ms`}
      </div>
    </div>
  );
}

function CheckItem({ label, passed, detail }: { label: string; passed: boolean | null; detail?: string }) {
  const Icon = passed === true ? CheckCircle2 : passed === false ? XCircle : AlertTriangle;
  const color = passed === true ? 'text-emerald-500' : passed === false ? 'text-red-500' : 'text-amber-500';
  return (
    <div className="flex items-start gap-1.5">
      <Icon className={`h-3.5 w-3.5 mt-0.5 flex-shrink-0 ${color}`} />
      <div>
        <p className="text-slate-700 font-medium">{label}</p>
        {detail && <p className="text-slate-400">{detail}</p>}
      </div>
    </div>
  );
}
