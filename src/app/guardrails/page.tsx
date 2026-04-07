'use client';

import React, { useState } from 'react';
import { CheckCircle2, XCircle, AlertCircle, Shield, ChevronDown, ChevronUp, Eye } from 'lucide-react';

const STAGES = [
  {
    number: 1,
    name: 'CV Correction',
    color: 'blue',
    description: 'Computer vision geometry and colour correction — no AI generation.',
    does: [
      'Perspective and horizon correction',
      'Lens barrel distortion removal (Brown-Conrady model)',
      'Exposure normalisation',
      'HDR merge if bracket shots provided',
      'Grey-world white balance',
      'Auto-crop (≤15% crop limit)',
    ],
    doesNot: [
      'Add or remove any objects',
      'Change room layout or dimensions',
      'Touch preservation zones',
    ],
  },
  {
    number: 2,
    name: 'AI Enhancement',
    color: 'violet',
    description: 'Stable Diffusion ControlNet with property-calibrated LUT colour grading.',
    does: [
      'Colour grading matched to property profile',
      'Sky replacement on exterior shots only',
      'Overall lighting and warmth improvement',
    ],
    doesNot: [
      'Move furniture or decor',
      'Alter appliances, fixtures, or fittings',
      'Modify any object in a preservation zone',
    ],
  },
  {
    number: 3,
    name: 'Creative Editing',
    color: 'amber',
    description: 'Object removal and virtual staging via OpenAI gpt-image-1. NEVER runs automatically.',
    does: [
      'Object removal (requires explicit approval)',
      'Virtual furniture staging (requires explicit approval)',
      'Embeds virtually_staged=true in EXIF metadata',
      'Keeps original unmodified',
    ],
    doesNot: [
      'Run without human approval',
      'Touch preservation zones under any circumstances',
      'Replace structural elements',
    ],
  },
  {
    number: 4,
    name: 'Verification',
    color: 'emerald',
    description: 'Independent Claude Vision cross-architecture check. The checker never touched the photo.',
    does: [
      'Geometry comparison (PASS <5px, FAIL >10px)',
      'Semantic inventory diff — every object accounted for',
      'Pixel-identical check on preservation zones',
      'AI assessment score 1-10',
      'GREEN: auto-approve. YELLOW: human review. RED: reject.',
    ],
    doesNot: [
      'Auto-approve YELLOW results',
      'Pass a preservation zone violation',
    ],
  },
];

const PRESERVATION_ZONES = [
  'Smoke detectors',
  'Carbon monoxide detectors',
  'Fire extinguishers',
  'Electrical outlets and switches',
  'Circuit breaker panels',
  'Emergency lighting',
  'Safety signage',
  'Security cameras',
];

const LIMITATIONS = [
  'Browser capture is single-exposure only — use mobile app for HDR bracket mode',
  'iOS DeviceOrientation requires a user gesture to enable the level indicator',
  'Virtual staging (Stage 3) must be manually enabled per photo — never automatic',
  'GPU-dependent enhancement (Stage 2 ControlNet) falls back to LUT-only on CPU hosts',
  'Virtually staged photos are always separately stored — never replace originals',
];

export default function GuardrailsPage() {
  const [expanded, setExpanded] = useState<number | null>(null);

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Shield className="h-5 w-5 text-blue-600" />
          How AI Works
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Every photo passes through 4 stages. Each has strict rules — here's exactly what happens.
        </p>
      </div>

      {/* Pipeline stages */}
      <div className="space-y-2">
        {STAGES.map((stage, i) => (
          <div key={stage.number} className="card overflow-hidden">
            <button
              className="w-full flex items-center gap-3 p-4 text-left"
              onClick={() => setExpanded(expanded === stage.number ? null : stage.number)}
            >
              <div className={`h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0 bg-${stage.color}-100`}>
                <span className={`text-sm font-bold text-${stage.color}-700`}>{stage.number}</span>
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm text-slate-900">{stage.name}</p>
                <p className="text-xs text-slate-500">{stage.description}</p>
              </div>
              {expanded === stage.number ? (
                <ChevronUp className="h-4 w-4 text-slate-400 flex-shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-400 flex-shrink-0" />
              )}
            </button>

            {expanded === stage.number && (
              <div className="border-t border-border p-4 space-y-3">
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Will do:</p>
                  {stage.does.map((item) => (
                    <div key={item} className="flex items-start gap-2 text-sm text-slate-700 mb-1">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 mt-0.5 flex-shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Will NOT do:</p>
                  {stage.doesNot.map((item) => (
                    <div key={item} className="flex items-start gap-2 text-sm text-slate-700 mb-1">
                      <XCircle className="h-3.5 w-3.5 text-red-400 mt-0.5 flex-shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Preservation zones */}
      <section className="card p-4 space-y-3 border-red-200">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-red-500" />
          <h2 className="font-semibold text-sm text-red-700">Preservation Zones — Never Modified</h2>
        </div>
        <p className="text-xs text-slate-500">
          YOLOv8 identifies these before processing. Any difference after processing = automatic rejection.
        </p>
        <div className="flex flex-wrap gap-2">
          {PRESERVATION_ZONES.map((zone) => (
            <span key={zone} className="rounded-full bg-red-50 border border-red-200 px-2.5 py-1 text-xs text-red-700">
              {zone}
            </span>
          ))}
        </div>
      </section>

      {/* Verification result colours */}
      <section className="card p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Eye className="h-4 w-4 text-blue-600" />
          <h2 className="font-semibold text-sm text-slate-900">Verification Results</h2>
        </div>
        {[
          { label: 'GREEN', cls: 'badge-green', desc: 'All checks passed, score ≥8/10. Auto-approved.' },
          { label: 'YELLOW', cls: 'badge-yellow', desc: 'Minor concerns. Your review required before use.' },
          { label: 'RED', cls: 'badge-red', desc: 'Preservation zone violation or score <6. Rejected.' },
        ].map(({ label, cls, desc }) => (
          <div key={label} className="flex items-start gap-3">
            <span className={`${cls} flex-shrink-0 mt-0.5`}>{label}</span>
            <p className="text-sm text-slate-600">{desc}</p>
          </div>
        ))}
      </section>

      {/* Honest limitations */}
      <section className="card p-4 space-y-2">
        <h2 className="font-semibold text-sm text-slate-900 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-amber-500" />
          Honest Limitations
        </h2>
        {LIMITATIONS.map((lim) => (
          <div key={lim} className="flex items-start gap-2 text-sm text-slate-600">
            <span className="text-amber-400 mt-0.5 flex-shrink-0">•</span>
            <span>{lim}</span>
          </div>
        ))}
      </section>
    </div>
  );
}
