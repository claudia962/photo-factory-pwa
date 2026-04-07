import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatScore(score: number | null | undefined): string {
  if (score == null) return '—';
  return (score * 10).toFixed(1);
}

export const ROOM_LABELS: Record<string, string> = {
  master_bedroom: 'Master Bedroom',
  bedroom: 'Bedroom',
  bedroom_2: 'Bedroom 2',
  bedroom_3: 'Bedroom 3',
  kitchen: 'Kitchen',
  bathroom: 'Bathroom',
  ensuite: 'Ensuite',
  living: 'Living Room',
  dining: 'Dining Room',
  exterior: 'Exterior',
  pool: 'Pool / Outdoor',
};

export const ROOM_TYPES = Object.keys(ROOM_LABELS);
