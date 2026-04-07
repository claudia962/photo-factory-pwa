'use client';

import React from 'react';
import { Sparkles } from 'lucide-react';

const TIPS: Record<string, string[]> = {
  master_bedroom: [
    'Make bed hotel-style — sheet fold at top, symmetrical pillows',
    'Matching bedside lamps on and lit',
    'Open curtains to let in natural light',
    'Single decorative item on each nightstand max',
    'Remove all personal items, medication, charging cables',
  ],
  kitchen: [
    'Clear every surface — no appliances except built-ins',
    'Clean oven door and hob',
    'Simple fruit bowl as only prop (optional)',
    'Cabinet fronts wiped clean, no smudges',
    'Remove bin from visible area',
  ],
  bathroom: [
    'Toilet seat and lid closed',
    'Fresh white towels — one folded on rail, one rolled on counter',
    'Remove all personal products (shampoo, soap, razors)',
    'Clean mirror — no water marks',
    'Small plant or candle as only decor prop',
  ],
  living: [
    'Fluff all cushions and arrange symmetrically',
    'Coffee table: 1-2 design books, small plant, coasters',
    'Hide all remotes, cables, and power strips',
    'Set TV to a tasteful screen saver if included in shoot',
    'Fresh flowers or a plant adds life without clutter',
  ],
  exterior: [
    'Move all cars away from front of property',
    'Remove bins, hoses, garden tools',
    'Mow lawn, edge paths, remove leaves',
    'Wipe down front door — repaint if needed',
    'Add a potted plant by the entrance',
  ],
  pool: [
    'Backwash and vacuum pool the day before',
    'Net to remove any debris just before shoot',
    'Arrange 2-4 simple pool loungers symmetrically',
    'Remove pool cleaning equipment from sight',
    'Float 1-2 tasteful pool toys for lifestyle feel',
  ],
  dining: [
    'Set table simply — placemats, one central item',
    'Chairs evenly spaced and tucked in',
    'Remove highchairs and booster seats',
    'Fresh flowers or simple centrepiece',
  ],
};

const DEFAULT_TIPS = [
  'Clear all surfaces of clutter',
  'Open all blinds and curtains',
  'Turn on all lights',
  'Remove personal items',
];

interface Props {
  roomType: string;
}

export function StagingTips({ roomType }: Props) {
  const tips = TIPS[roomType] ?? DEFAULT_TIPS;

  return (
    <div>
      <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1">
        <Sparkles className="h-3.5 w-3.5 text-violet-500" />
        Staging Tips
      </h4>
      <ul className="space-y-1.5">
        {tips.map((tip) => (
          <li key={tip} className="flex items-start gap-2 text-xs text-slate-700">
            <span className="text-violet-400 mt-0.5 flex-shrink-0">→</span>
            <span>{tip}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
