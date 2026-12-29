import type { ReactNode } from 'react';
import type { Equipment, WorkoutGoal } from '../types/workout';

const head = (x: number, y: number) => (
  <circle cx={x} cy={y} r="2.1" fill="currentColor" stroke="none" />
);

const icons: Record<WorkoutGoal | Equipment, ReactNode> = {
  warmup: (
    <>
      {head(12, 4)}
      <path d="M12 8v6m-4 7 4-7 4 7M3 5l3 5 6-2 6 2 3-5" />
      <path d="M2 12a5 5 0 0 0 4 3m16-3a5 5 0 0 1-4 3" strokeWidth="1.5" />
    </>
  ),
  endurance: (
    <>
      {head(16, 3.5)}
      <path d="m6 11 4-4 4 1-4 6 6 2 2 5M14 8l3 4 4-2M10 14l-3 5H2" />
    </>
  ),
  strength: (
    <>
      {head(12, 7.5)}
      <path d="M3 4h18M3 2v4m18-4v4M7 4v6l5 2 5-2V4m-5 8v4l-5 5m5-5 5 5" />
    </>
  ),
  stretching: (
    <>
      {head(8.5, 7)}
      <path d="M3 4q8-5 11 4l-2 6 6 7m-6-7-6 7M14 8l5 6" />
    </>
  ),
  none: (
    <>
      {head(12, 3.5)}
      <path d="M6 13l2-5h8l2 5M12 8v6m-4 7 4-7 4 7" />
    </>
  ),
  mat: (
    <>
      <circle cx="7" cy="15.5" r="4.5" />
      <path d="m4 12 10-7a4.5 4.5 0 0 1 6 7l-10 7M7 20h8l7-5M7 16h.1" />
    </>
  ),
  dumbbells: <path d="m7 17 10-10M3 13l8 8M2 17l5 5M13 3l8 8m-4-9 5 5" strokeWidth="2.6" />,
  'resistance-band': (
    <g transform="rotate(-40 12 12)">
      <rect x="1" y="6" width="22" height="12" rx="6" />
      <rect x="4" y="9" width="16" height="6" rx="3" strokeWidth="1.6" />
    </g>
  ),
  chair: <path d="M5 21V3h3l1 9h10v3H5m13 0 1 6" />,
  'water-bottles': <path d="M10 3h4m-4 3c0 3-4 2-4 6v7a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-7c0-4-4-3-4-6ZM6 13h12M6 17h12" />,
};

export function BuilderIcon({ name, size }: { name: WorkoutGoal | Equipment; size: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size}
      fill="none" stroke="currentColor" strokeWidth="2.15" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  );
}
