import type { ReactNode } from 'react';

export const C = {
  skin: '#E6B99D',
  skinShadow: '#D4A183',
  hair: '#17263E',
  jersey: '#254BA5',
  jerseyDark: '#193678',
  shorts: '#17263E',
  shortsFar: '#4B6386',
  shoe: '#FFFFFF',
  shoeSole: '#17263E',
  shoeAccent: '#C24119',
  mat: '#9ED3C3',
  matEdge: '#0A7860',
  work: '#C24119',
  blue: '#254BA5',
  rest: '#0A7860',
};

/**
 * Side-profile sculpted human head facing right, anchored at neck base (0, 0).
 */
export function SideHead({ x = 0, y = 0, flip = false }: { x?: number; y?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x}, ${y})${flip ? ' scale(-1, 1)' : ''}`}>
      {/* Neck */}
      <rect x="-2.8" y="-5" width="5.6" height="7" rx="2.5" fill={C.skin} />
      {/* Head + slight chin profile */}
      <circle cx="0.6" cy="-10.5" r="6.8" fill={C.skin} />
      <path d="M5.8 -10.5 L8.2 -8.2 L5.8 -6.6 Z" fill={C.skin} />
      {/* Editorial athletic hair contour */}
      <path
        d="M-6.3 -10.5 C-6.6 -15.5 -2.8 -18.2 2.4 -17.6 C5.2 -17.3 7.2 -15.2 7.2 -12.6 C4.4 -13.6 1.2 -13.2 -1.2 -11.5 C-2.4 -10.6 -2.6 -8.4 -3.8 -7.8 C-5.4 -7.8 -6.2 -9 -6.3 -10.5 Z"
        fill={C.hair}
      />
    </g>
  );
}

/**
 * Front-facing sculpted human head anchored at neck base (0, 0).
 */
export function FrontHead({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x="-3" y="-5" width="6" height="7" rx="2.5" fill={C.skin} />
      <ellipse cx="0" cy="-11" rx="6.5" ry="7.2" fill={C.skin} />
      <path
        d="M-6.6 -11.4 C-6.8 -16.4 -3.6 -19 0 -19 C3.6 -19 6.8 -16.4 6.6 -11.4 C4.6 -13.4 2.2 -14.1 0 -14.1 C-2.2 -14.1 -4.6 -13.4 -6.6 -11.4 Z"
        fill={C.hair}
      />
    </g>
  );
}

/**
 * Sculpted side-profile sneaker anchored at ankle (0, 0), sole sitting at y=+4.
 */
export function SideShoe({ far = false }: { far?: boolean }) {
  return (
    <g opacity={far ? 0.85 : 1}>
      <path
        d="M-5.5 -1 C-5.5 2.5 -4.5 4 -2 4 L10.5 4 C12.5 4 13 2.3 11.4 1.1 L5.4 -2 L-3.5 -2 Z"
        fill={far ? '#DCE0E5' : C.shoe}
        stroke={C.shoeSole}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <line x1="-4.5" y1="3.8" x2="11.5" y2="3.8" stroke={C.shoeSole} strokeWidth="1.8" strokeLinecap="round" />
      {!far && <path d="M-2 1.8 L3.5 1.8" stroke={C.shoeAccent} strokeWidth="2" strokeLinecap="round" />}
    </g>
  );
}

/**
 * Anatomically tapered limb capsule drawn from (0, 0) to (0, len) (negative len goes upward).
 */
export function Limb({
  len,
  wStart,
  wEnd,
  fill,
}: {
  len: number;
  wStart: number;
  wEnd: number;
  fill: string;
}) {
  const r0 = wStart / 2;
  const r1 = wEnd / 2;
  const dir = len >= 0 ? 1 : -1;
  return (
    <g>
      <path
        d={`M ${-r0} 0 L ${-r1} ${len} A ${r1} ${r1} 0 0 ${dir > 0 ? 0 : 1} ${r1} ${len} L ${r0} 0 A ${r0} ${r0} 0 0 ${dir > 0 ? 0 : 1} ${-r0} 0 Z`}
        fill={fill}
      />
      <circle cx="0" cy="0" r={r0} fill={fill} />
      <circle cx="0" cy={len} r={r1} fill={fill} />
    </g>
  );
}

/**
 * Sculpted side-profile athletic torso drawn upward from hip (0, 0) to shoulder (0, -30).
 */
export function SideTorso({ withShorts = true }: { withShorts?: boolean }) {
  return (
    <g>
      {/* Pelvis / Shorts hip cup */}
      {withShorts && (
        <path
          d="M-6.8 2 C-7.5 -3 -6.5 -7 -4.5 -8.5 L5.5 -8.5 C7.5 -6.5 7.2 -1 5.5 2.5 C2.5 4.8 -4.2 4.8 -6.8 2 Z"
          fill={C.shorts}
        />
      )}
      {/* Athletic Herzen-blue jersey torso */}
      <path
        d="M-6.5 -6.5 C-7.5 -14 -8.2 -23 -6.2 -29.5 C-4.2 -33.2 4.4 -33.2 6.8 -29.2 C8.5 -24.2 7.8 -14 6.2 -6.5 Z"
        fill={C.jersey}
      />
      {/* Subtle jersey side seam / chest line */}
      <path d="M-1.5 -28 L-2.2 -8" stroke="rgba(255,255,255,0.62)" strokeWidth="1.2" strokeLinecap="round" />
    </g>
  );
}

/**
 * Full side-profile arm hanging downward from shoulder (0, 0) to hand (0, 27).
 */
export function SideArm({ far = false, bent = false }: { far?: boolean; bent?: boolean }) {
  const sleeveFill = far ? C.jerseyDark : C.jersey;
  const skinFill = far ? C.skinShadow : C.skin;
  if (bent) {
    return (
      <g>
        <Limb len={13} wStart={6.2} wEnd={5} fill={sleeveFill} />
        <g transform="translate(0, 13) rotate(-82)">
          <Limb len={12} wStart={4.8} wEnd={3.8} fill={skinFill} />
          <circle cx="0" cy="13" r="2.6" fill={skinFill} />
        </g>
      </g>
    );
  }
  return (
    <g>
      <Limb len={11} wStart={6.4} wEnd={5.2} fill={sleeveFill} />
      <g transform="translate(0, 10)">
        <Limb len={16} wStart={4.8} wEnd={3.6} fill={skinFill} />
        <circle cx="0" cy="17.2" r="2.6" fill={skinFill} />
      </g>
    </g>
  );
}

export function FloorMat({ x = 22, width = 136 }: { x?: number; width?: number }) {
  return (
    <g>
      <rect x={x} y="121" width={width} height="4.5" rx="2" fill={C.mat} />
      <line x1={x + 2} y1="121.5" x2={x + width - 2} y2="121.5" stroke={C.matEdge} strokeWidth="1.2" opacity="0.6" />
    </g>
  );
}

export type Point = readonly [number, number];
export type Motion = { enabled: boolean; duration: number };
type TransformValues = Array<number | string>;

const FRAME_COUNT = 32;
export const FRAMES = Array.from({ length: FRAME_COUNT + 1 }, (_, i) => i / FRAME_COUNT);
export const precise = (n: number) => Number(n.toFixed(3));
export const degrees = (r: number) => r * 180 / Math.PI;
export const radians = (d: number) => d * Math.PI / 180;
export const sampled = (fn: (t: number) => number) => FRAMES.map((t) => precise(fn(t)));
export const keyTimes = FRAMES.map(precise).join(';');

export function unwrapAngles(angles: number[]): number[] {
  const out = [angles[0]];
  for (let i = 1; i < angles.length; i++) {
    let delta = angles[i] - out[i - 1];
    while (delta > 180) delta -= 360;
    while (delta < -180) delta += 360;
    out.push(precise(out[i - 1] + delta));
  }
  return out;
}

/**
 * Exact planar 2-bone inverse kinematics for limbs drawn upward (len < 0).
 * Returns world angle for limb 1 and relative angle for limb 2, plus joint point.
 */
export function solveTwoBoneUpIK(
  root: Point,
  target: Point,
  l1: number,
  l2: number,
  bendSign: 1 | -1
) {
  const dx = target[0] - root[0];
  const dy = target[1] - root[1];
  const rawDist = Math.hypot(dx, dy);
  const dist = Math.min(l1 + l2 - 0.01, Math.max(Math.abs(l1 - l2) + 0.01, rawDist));
  const base = Math.atan2(dy, dx);
  const cosA = (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist);
  const alpha = Math.acos(Math.max(-1, Math.min(1, cosA)));
  const phi = base + bendSign * alpha;
  const jx = root[0] + l1 * Math.cos(phi);
  const jy = root[1] + l1 * Math.sin(phi);
  const a1 = degrees(Math.atan2(jx - root[0], -(jy - root[1])));
  const a2World = degrees(Math.atan2(target[0] - jx, -(target[1] - jy)));
  return { a1, a2Rel: a2World - a1, joint: [jx, jy] as Point };
}

export function MotionGroup({
  type, values, motion, children,
}: {
  type: 'rotate' | 'translate' | 'skewX';
  values: TransformValues;
  motion: Motion;
  children: ReactNode;
}) {
  return (
    <g transform={`${type}(${values[0]})`}>
      {motion.enabled && (
        <animateTransform attributeName="transform" type={type}
          values={values.join(';')} keyTimes={keyTimes} calcMode="linear"
          dur={`${motion.duration}s`} repeatCount="indefinite" />
      )}
      {children}
    </g>
  );
}

export function ConnectedLimb({ from, to, wStart, wEnd, fill }: {
  from: Point; to: Point; wStart: number; wEnd: number; fill: string;
}) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  return (
    <g transform={`translate(${from[0]}, ${from[1]}) rotate(${degrees(Math.atan2(-dx, dy))})`}>
      <Limb len={Math.hypot(dx, dy)} wStart={wStart} wEnd={wEnd} fill={fill} />
    </g>
  );
}
