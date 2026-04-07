'use client';

import React from 'react';
import { MapPin, Eye, AlertTriangle, Lightbulb, FileText } from 'lucide-react';
import { StagingTips } from './StagingTips';
import { AngleReference } from './AngleReference';
import type { FieldNote } from '@/lib/queries/useNotes';

const COMPOSITION: Record<string, {
  standPosition: string;
  cameraDirection: string;
  height: string;
  tips: string[];
  avoidList: string[];
}> = {
  master_bedroom: {
    standPosition: 'Stand in the doorway or just inside, opposite the bed',
    cameraDirection: 'Frame the bed as the centrepiece; headboard centred',
    height: 'Chest height, slightly downward (shows bedding)',
    tips: ['Make bed with hotel-style fold', 'Open curtains fully', 'Both bedside lamps on'],
    avoidList: ['Personal items on nightstands', 'Charging cables', 'Open wardrobes'],
  },
  kitchen: {
    standPosition: 'Corner of the kitchen for maximum counter spread',
    cameraDirection: 'Angle to show appliances + countertops diagonally',
    height: 'Counter height (~90cm) looking slightly down',
    tips: ['Clear counters completely', 'Remove dish rack and drying cloths', 'Fruit bowl as only prop'],
    avoidList: ['Dishes in sink', 'Open cabinets', 'Fridge magnets and notes'],
  },
  bathroom: {
    standPosition: 'Doorway, with door open flat against wall',
    cameraDirection: 'Mirror centred in frame, showing depth',
    height: 'Eye-level for vanity, slightly lower for bath/shower',
    tips: ['Toilet lid closed', 'Fresh white towels folded', 'Remove personal products'],
    avoidList: ['Toilet brush visible', 'Shampoo bottles', 'Wet towels'],
  },
  living: {
    standPosition: 'Far corner, diagonal to sofa grouping',
    cameraDirection: 'Maximize depth — include ceiling and floor',
    height: 'Standing height (shows sofa backs well)',
    tips: ['Fluff all cushions', 'Set coffee table simply (1-2 books, plant)', 'Hide TV remotes and cables'],
    avoidList: ['Visible power strips', 'Personal photos', 'Children\'s toys'],
  },
  exterior: {
    standPosition: 'Street or path level, perpendicular to building face',
    cameraDirection: 'Sky in top third, building straight (no converging verticals)',
    height: 'Eye level or slightly above',
    tips: ['Clear driveway', 'Remove bins, hoses, garden tools', 'Best in morning golden hour'],
    avoidList: ['Parked cars blocking façade', 'Moving shadows across entrance', 'Overcast flat skies (use bracket for HDR)'],
  },
  pool: {
    standPosition: 'Wide end of pool, looking along the length',
    cameraDirection: 'Include sky above and house/garden behind pool',
    height: 'Ground level or just above water line',
    tips: ['Pool must be crystal clear', 'Float a few simple floaties for lifestyle feel', 'Shoot near sunset for best light'],
    avoidList: ['Pool cleaning equipment visible', 'Cloudy water', 'Cluttered surround'],
  },
};

const DEFAULT_COMPOSITION = {
  standPosition: 'Stand in the doorway for maximum room depth',
  cameraDirection: 'Centre the key feature of the room',
  height: 'Eye level, slightly downward tilt',
  tips: ['Open all curtains/blinds', 'Turn on all lights', 'Clear surfaces'],
  avoidList: ['Personal items', 'Clutter on surfaces'],
};

interface Props {
  roomType: string;
  notes: FieldNote[];
}

export function RoomCard({ roomType, notes }: Props) {
  const comp = COMPOSITION[roomType] ?? DEFAULT_COMPOSITION;

  return (
    <div className="p-4 space-y-4">
      {/* Composition guide */}
      <div className="space-y-2">
        <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Composition</h4>
        <div className="space-y-1.5">
          <Row icon={MapPin} text={comp.standPosition} />
          <Row icon={Eye} text={comp.cameraDirection} />
          <Row icon={Lightbulb} text={comp.height} iconColor="text-amber-500" />
        </div>

        {comp.tips.length > 0 && (
          <div className="mt-2 space-y-1">
            {comp.tips.map((tip) => (
              <div key={tip} className="flex items-start gap-2 text-xs text-slate-600">
                <span className="text-emerald-500 mt-0.5">✓</span>
                <span>{tip}</span>
              </div>
            ))}
          </div>
        )}

        {comp.avoidList.length > 0 && (
          <div className="mt-1 space-y-1">
            {comp.avoidList.map((avoid) => (
              <div key={avoid} className="flex items-start gap-2 text-xs text-slate-500">
                <AlertTriangle className="h-3 w-3 text-amber-400 mt-0.5 flex-shrink-0" />
                <span>{avoid}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Angle reference SVG diagram */}
      <div>
        <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Angle Reference</h4>
        <AngleReference roomType={roomType} />
      </div>

      {/* Staging tips */}
      <StagingTips roomType={roomType} />

      {/* Field notes for this room */}
      {notes.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1">
            <FileText className="h-3.5 w-3.5" />
            Field Notes
          </h4>
          <div className="space-y-2">
            {notes.map((note) => (
              <div key={note.id} className="rounded-lg bg-amber-50 border border-amber-200 p-3">
                <p className="text-xs text-amber-900">{note.note_text}</p>
                {note.priority === 'high' && (
                  <span className="badge-yellow mt-1 inline-flex">High priority</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Row({
  icon: Icon,
  text,
  iconColor = 'text-blue-500',
}: {
  icon: React.ElementType;
  text: string;
  iconColor?: string;
}) {
  return (
    <div className="flex items-start gap-2 text-xs text-slate-700">
      <Icon className={`h-3.5 w-3.5 mt-0.5 flex-shrink-0 ${iconColor}`} />
      <span>{text}</span>
    </div>
  );
}
