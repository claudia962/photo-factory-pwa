'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Camera, Zap, Grid, Info } from 'lucide-react';
import { LevelIndicator } from '@/components/camera/LevelIndicator';
import { useUploadPhoto, useTriggerProcessing } from '@/lib/queries/usePhotos';
import { useProperties } from '@/lib/queries/useProperties';
import { queuePhoto } from '@/lib/offline/db';
import { ROOM_LABELS, ROOM_TYPES } from '@/lib/utils';

const MAX_PX = 4000;
const JPEG_QUALITY = 0.85;

export default function CapturePage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturing, setCapturing] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [roomType, setRoomType] = useState('living');
  const [propertyId, setPropertyId] = useState('');
  const [lastCapture, setLastCapture] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'done' | 'offline' | 'error'>('idle');

  const { data: properties = [] } = useProperties();
  const uploadPhoto = useUploadPhoto();
  const triggerProcessing = useTriggerProcessing();

  // Start camera
  useEffect(() => {
    let active = true;
    navigator.mediaDevices
      .getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 4096 }, height: { ideal: 3072 } },
        audio: false,
      })
      .then((s) => {
        if (!active) { s.getTracks().forEach((t) => t.stop()); return; }
        setStream(s);
        if (videoRef.current) videoRef.current.srcObject = s;
      })
      .catch(console.error);

    return () => {
      active = false;
      stream?.getTracks().forEach((t) => t.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const capture = useCallback(async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    setCapturing(true);

    // Compress to max 4000px
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const scale = Math.min(1, MAX_PX / Math.max(vw, vh));
    canvas.width = Math.round(vw * scale);
    canvas.height = Math.round(vh * scale);
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
    setLastCapture(dataUrl);

    // Convert to File
    const blob = await new Promise<Blob>((res) => canvas.toBlob((b) => res(b!), 'image/jpeg', JPEG_QUALITY));
    const file = new File([blob], `capture_${Date.now()}.jpg`, { type: 'image/jpeg' });

    if (!navigator.onLine) {
      // Queue offline
      await queuePhoto({
        localUri: dataUrl,
        propertyId: propertyId || 'unassigned',
        roomType,
        capturedAt: Date.now(),
        status: 'queued',
        retryCount: 0,
      });
      setUploadStatus('offline');
      setCapturing(false);
      return;
    }

    if (!propertyId) {
      setUploadStatus('error');
      setCapturing(false);
      return;
    }

    try {
      setUploadStatus('uploading');
      const { photo_id } = await uploadPhoto.mutateAsync({ propertyId, file, roomType });
      await triggerProcessing.mutateAsync(photo_id);
      setUploadStatus('done');
    } catch {
      setUploadStatus('error');
    } finally {
      setCapturing(false);
    }
  }, [propertyId, roomType, uploadPhoto, triggerProcessing]);

  return (
    <div className="flex flex-col h-full bg-black">
      {/* Camera viewport */}
      <div className="relative flex-1 overflow-hidden">
        <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover" />
        <canvas ref={canvasRef} className="hidden" />

        {/* Grid overlay */}
        {showGrid && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-30" viewBox="0 0 3 3">
            <line x1="1" y1="0" x2="1" y2="3" stroke="white" strokeWidth="0.02" />
            <line x1="2" y1="0" x2="2" y2="3" stroke="white" strokeWidth="0.02" />
            <line x1="0" y1="1" x2="3" y2="1" stroke="white" strokeWidth="0.02" />
            <line x1="0" y1="2" x2="3" y2="2" stroke="white" strokeWidth="0.02" />
          </svg>
        )}

        {/* Level indicator */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2">
          <LevelIndicator />
        </div>

        {/* Top bar */}
        <div className="absolute top-4 right-4 flex flex-col gap-2">
          <button
            onClick={() => setShowGrid((g) => !g)}
            className={`p-2 rounded-full ${showGrid ? 'bg-blue-600' : 'bg-black/50'} text-white`}
            aria-label="Toggle grid"
          >
            <Grid className="h-5 w-5" />
          </button>
        </div>

        {/* Info banner for HDR */}
        <div className="absolute bottom-24 left-4 right-4">
          <div className="rounded-lg bg-black/60 px-3 py-2 text-xs text-white/70 flex items-center gap-2">
            <Info className="h-3.5 w-3.5 flex-shrink-0" />
            For HDR and gyroscope level, use the mobile app. Browser capture uploads single exposure.
          </div>
        </div>

        {/* Status */}
        {uploadStatus !== 'idle' && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2">
            <div className={`rounded-full px-3 py-1 text-xs font-medium ${
              uploadStatus === 'done' ? 'bg-emerald-500 text-white'
              : uploadStatus === 'offline' ? 'bg-amber-500 text-white'
              : uploadStatus === 'error' ? 'bg-red-500 text-white'
              : 'bg-blue-600 text-white'
            }`}>
              {uploadStatus === 'uploading' && 'Uploading...'}
              {uploadStatus === 'done' && 'Uploaded & processing'}
              {uploadStatus === 'offline' && 'Queued for sync'}
              {uploadStatus === 'error' && 'Upload failed — select a property first'}
            </div>
          </div>
        )}

        {/* Last capture thumbnail */}
        {lastCapture && (
          <div className="absolute bottom-24 right-4 h-14 w-14 rounded-lg overflow-hidden border-2 border-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={lastCapture} alt="Last capture" className="w-full h-full object-cover" />
          </div>
        )}
      </div>

      {/* Bottom controls */}
      <div className="bg-black px-4 pt-3 pb-6 safe-bottom space-y-3">
        {/* Property + room selectors */}
        <div className="grid grid-cols-2 gap-2">
          <select
            value={propertyId}
            onChange={(e) => setPropertyId(e.target.value)}
            className="rounded-lg bg-white/10 text-white text-sm px-3 py-2 border border-white/20 focus:outline-none"
          >
            <option value="">Select property</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <select
            value={roomType}
            onChange={(e) => setRoomType(e.target.value)}
            className="rounded-lg bg-white/10 text-white text-sm px-3 py-2 border border-white/20 focus:outline-none"
          >
            {ROOM_TYPES.map((rt) => (
              <option key={rt} value={rt}>{ROOM_LABELS[rt] ?? rt}</option>
            ))}
          </select>
        </div>

        {/* Shutter */}
        <div className="flex justify-center">
          <button
            onClick={capture}
            disabled={capturing || !stream}
            className="h-16 w-16 rounded-full border-4 border-white bg-white/20 flex items-center justify-center disabled:opacity-50 hover:bg-white/30 transition-colors"
            aria-label="Capture photo"
          >
            <Camera className="h-7 w-7 text-white" />
          </button>
        </div>
      </div>
    </div>
  );
}
