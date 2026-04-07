'use client';

import React, { useState } from 'react';
import { CheckCircle2, Circle, ChevronDown, ChevronUp, Camera } from 'lucide-react';
import { RoomCard } from './RoomCard';
import { ROOM_LABELS, ROOM_TYPES } from '@/lib/utils';
import type { FieldNote } from '@/lib/queries/useNotes';

const ROOM_TARGETS: Record<string, number> = {
  master_bedroom: 3,
  bedroom: 3,
  bedroom_2: 3,
  bedroom_3: 3,
  kitchen: 4,
  bathroom: 2,
  ensuite: 2,
  living: 4,
  dining: 2,
  exterior: 5,
  pool: 3,
};

interface Props {
  propertyId: string;
  shotsByRoom: Record<string, number>;
  notes: FieldNote[];
}

export function ShootChecklist({ propertyId, shotsByRoom, notes }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null);

  const completedRooms = ROOM_TYPES.filter((r) => (shotsByRoom[r] ?? 0) >= (ROOM_TARGETS[r] ?? 3));
  const totalRooms = ROOM_TYPES.length;
  const pct = Math.round((completedRooms.length / totalRooms) * 100);

  return (
    <div className="space-y-4">
      {/* Progress bar */}
      <div className="card p-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="font-medium text-slate-700">Overall progress</span>
          <span className="font-semibold text-slate-900">{completedRooms.length}/{totalRooms} rooms</span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 rounded-full transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-xs text-slate-500">{pct}% complete</p>
      </div>

      {/* Room list */}
      <div className="space-y-2">
        {ROOM_TYPES.map((room) => {
          const taken = shotsByRoom[room] ?? 0;
          const target = ROOM_TARGETS[room] ?? 3;
          const done = taken >= target;
          const roomNotes = notes.filter((n) => n.room_type === room);
          const isExpanded = expanded === room;

          return (
            <div key={room} className="card overflow-hidden">
              <button
                className="w-full flex items-center gap-3 p-4 text-left"
                onClick={() => setExpanded(isExpanded ? null : room)}
              >
                {done ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 flex-shrink-0" />
                ) : (
                  <Circle className="h-5 w-5 text-slate-300 flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className={`font-medium text-sm ${done ? 'text-slate-500 line-through' : 'text-slate-900'}`}>
                    {ROOM_LABELS[room] ?? room}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {taken}/{target} shots
                    {roomNotes.length > 0 && ` · ${roomNotes.length} note${roomNotes.length !== 1 ? 's' : ''}`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {!done && (
                    <div className="flex gap-0.5">
                      {Array.from({ length: target }).map((_, i) => (
                        <div
                          key={i}
                          className={`h-1.5 w-1.5 rounded-full ${i < taken ? 'bg-blue-500' : 'bg-slate-200'}`}
                        />
                      ))}
                    </div>
                  )}
                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  )}
                </div>
              </button>

              {isExpanded && (
                <div className="border-t border-border">
                  <RoomCard roomType={room} notes={roomNotes} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
