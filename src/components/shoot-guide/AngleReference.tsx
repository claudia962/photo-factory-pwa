'use client';

import React from 'react';

/**
 * SVG bird's-eye room diagrams showing photographer position + camera direction.
 * These are pure SVG diagrams — NOT photos.
 */
export function AngleReference({ roomType }: { roomType: string }) {
  switch (roomType) {
    case 'master_bedroom':
    case 'bedroom':
    case 'bedroom_2':
    case 'bedroom_3':
      return <BedroomDiagram />;
    case 'kitchen':
      return <KitchenDiagram />;
    case 'bathroom':
    case 'ensuite':
      return <BathroomDiagram />;
    case 'living':
    case 'dining':
      return <LivingDiagram />;
    case 'exterior':
      return <ExteriorDiagram />;
    default:
      return <GenericDiagram />;
  }
}

// ─── Shared SVG primitives ────────────────────────────────────────────────────

function DiagramWrapper({ children, viewBox = '0 0 200 160' }: { children: React.ReactNode; viewBox?: string }) {
  return (
    <svg
      viewBox={viewBox}
      className="w-full max-w-[240px] mx-auto rounded-lg border border-border bg-slate-50"
      aria-label="Room angle reference diagram"
    >
      {children}
    </svg>
  );
}

function Label({ x, y, text, small }: { x: number; y: number; text: string; small?: boolean }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontSize={small ? 7 : 9} fill="#64748b" fontFamily="system-ui">
      {text}
    </text>
  );
}

function CameraIcon({ x, y, angle = 0 }: { x: number; y: number; angle?: number }) {
  return (
    <g transform={`translate(${x},${y}) rotate(${angle})`}>
      {/* Camera body */}
      <rect x={-8} y={-5} width={16} height={10} rx={2} fill="#2563eb" />
      {/* Lens */}
      <circle cx={0} cy={0} r={3} fill="#93c5fd" />
      {/* Viewfinder bump */}
      <rect x={-3} y={-8} width={6} height={3} rx={1} fill="#1d4ed8" />
      {/* View cone */}
      <path d="M 0,-5 L -18,-22 L 18,-22 Z" fill="rgba(37,99,235,0.15)" stroke="#93c5fd" strokeWidth="0.5" />
    </g>
  );
}

// ─── Room-specific diagrams ───────────────────────────────────────────────────

function BedroomDiagram() {
  return (
    <DiagramWrapper>
      {/* Room outline */}
      <rect x={10} y={10} width={180} height={140} rx={4} fill="white" stroke="#e2e8f0" strokeWidth={1.5} />
      {/* Bed */}
      <rect x={55} y={30} width={90} height={65} rx={3} fill="#e0e7ff" stroke="#6366f1" strokeWidth={1} />
      <rect x={55} y={30} width={90} height={18} rx={2} fill="#c7d2fe" stroke="#6366f1" strokeWidth={1} />
      <Label x={100} y={70} text="BED" />
      {/* Door */}
      <path d="M 10,110 Q 30,110 30,90" fill="none" stroke="#94a3b8" strokeWidth={1} strokeDasharray="3,2" />
      <Label x={25} y={125} text="door" small />
      {/* Photographer */}
      <CameraIcon x={100} y={130} angle={0} />
      <Label x={100} y={152} text="photographer" small />
    </DiagramWrapper>
  );
}

function KitchenDiagram() {
  return (
    <DiagramWrapper>
      <rect x={10} y={10} width={180} height={140} rx={4} fill="white" stroke="#e2e8f0" strokeWidth={1.5} />
      {/* Counter along top */}
      <rect x={10} y={10} width={180} height={22} fill="#fef3c7" stroke="#fbbf24" strokeWidth={1} />
      {/* Counter along right */}
      <rect x={168} y={10} width={22} height={140} fill="#fef3c7" stroke="#fbbf24" strokeWidth={1} />
      <Label x={100} y={26} text="countertop" small />
      {/* Island */}
      <rect x={65} y={75} width={80} height={35} rx={2} fill="#fef9c3" stroke="#fbbf24" strokeWidth={1} />
      <Label x={105} y={97} text="island" small />
      {/* Camera in corner */}
      <CameraIcon x={30} y={120} angle={-45} />
      <Label x={30} y={145} text="corner" small />
    </DiagramWrapper>
  );
}

function BathroomDiagram() {
  return (
    <DiagramWrapper viewBox="0 0 160 160">
      <rect x={10} y={10} width={140} height={140} rx={4} fill="white" stroke="#e2e8f0" strokeWidth={1.5} />
      {/* Vanity */}
      <rect x={20} y={10} width={120} height={30} fill="#e0f2fe" stroke="#38bdf8" strokeWidth={1} />
      <circle cx={80} cy={25} r={8} fill="#bae6fd" stroke="#38bdf8" strokeWidth={1} />
      <Label x={80} y={28} text="mirror" small />
      {/* Toilet */}
      <ellipse cx={130} cy={100} rx={18} ry={25} fill="#f1f5f9" stroke="#94a3b8" strokeWidth={1} />
      {/* Shower/bath */}
      <rect x={20} y={80} width={70} height={60} rx={4} fill="#e0f2fe" stroke="#38bdf8" strokeWidth={1} />
      <Label x={55} y={115} text="shower" small />
      {/* Door + camera */}
      <path d="M 10,50 Q 30,50 30,70" fill="none" stroke="#94a3b8" strokeWidth={1} strokeDasharray="3,2" />
      <CameraIcon x={25} y={60} angle={90} />
      <Label x={25} y={78} text="door" small />
    </DiagramWrapper>
  );
}

function LivingDiagram() {
  return (
    <DiagramWrapper>
      <rect x={10} y={10} width={180} height={140} rx={4} fill="white" stroke="#e2e8f0" strokeWidth={1.5} />
      {/* Sofa */}
      <rect x={50} y={60} width={110} height={35} rx={4} fill="#e8f5e9" stroke="#4caf50" strokeWidth={1} />
      <Label x={105} y={82} text="sofa" small />
      {/* Coffee table */}
      <rect x={80} y={100} width={60} height={25} rx={2} fill="#fff9c4" stroke="#fbc02d" strokeWidth={1} />
      {/* TV/Feature wall */}
      <rect x={10} y={20} width={180} height={18} fill="#fce4ec" stroke="#e91e63" strokeWidth={1} />
      <Label x={100} y={32} text="feature wall / TV" small />
      {/* Camera corner */}
      <CameraIcon x={25} y={125} angle={-35} />
      <Label x={25} y={148} text="corner" small />
    </DiagramWrapper>
  );
}

function ExteriorDiagram() {
  return (
    <DiagramWrapper>
      <rect x={10} y={10} width={180} height={140} rx={4} fill="#f0fdf4" stroke="#e2e8f0" strokeWidth={1.5} />
      {/* Sky */}
      <rect x={10} y={10} width={180} height={50} rx={4} fill="#e0f2fe" />
      <Label x={100} y={40} text="sky (top third)" small />
      {/* Building façade */}
      <rect x={30} y={60} width={140} height={75} fill="#f1f5f9" stroke="#475569" strokeWidth={1.5} />
      <Label x={100} y={100} text="building façade" />
      {/* Door */}
      <rect x={80} y={100} width={40} height={35} fill="#cbd5e1" stroke="#475569" strokeWidth={1} />
      {/* Camera on street */}
      <CameraIcon x={100} y={145} angle={0} />
      <Label x={100} y={158} text="street level" small />
    </DiagramWrapper>
  );
}

function GenericDiagram() {
  return (
    <DiagramWrapper>
      <rect x={10} y={10} width={180} height={140} rx={4} fill="white" stroke="#e2e8f0" strokeWidth={1.5} />
      <rect x={40} y={40} width={120} height={60} rx={4} fill="#f1f5f9" stroke="#94a3b8" strokeWidth={1} />
      <Label x={100} y={75} text="key feature" />
      <CameraIcon x={100} y={130} angle={0} />
      <Label x={100} y={152} text="photographer" small />
    </DiagramWrapper>
  );
}
