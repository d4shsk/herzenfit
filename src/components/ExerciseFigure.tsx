import { useSyncExternalStore, type ReactNode } from 'react';
import type { MovementPattern } from '../types/workout';
import '../styles/figures.css';

export interface ExerciseFigureProps {
  pattern: MovementPattern;
  exerciseId?: string;
  className?: string;
}

const C = {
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
function SideHead({ x = 0, y = 0, flip = false }: { x?: number; y?: number; flip?: boolean }) {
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
function FrontHead({ x = 0, y = 0 }: { x?: number; y?: number }) {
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
function SideShoe({ far = false }: { far?: boolean }) {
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
function Limb({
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
function SideTorso({ withShorts = true }: { withShorts?: boolean }) {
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
function SideArm({ far = false, bent = false }: { far?: boolean; bent?: boolean }) {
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

function FloorMat({ x = 22, width = 136 }: { x?: number; width?: number }) {
  return (
    <g>
      <rect x={x} y="121" width={width} height="4.5" rx="2" fill={C.mat} />
      <line x1={x + 2} y1="121.5" x2={x + width - 2} y2="121.5" stroke={C.matEdge} strokeWidth="1.2" opacity="0.6" />
    </g>
  );
}

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeMotionPreference(onChange: () => void) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function getReducedMotion() {
  return typeof window !== 'undefined' && !!window.matchMedia &&
    window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/* Exercise-specific figures. The catalog's movement pattern still controls
   workout selection; these variants affect only the illustration. */
type Point = readonly [number, number];
type Motion = { enabled: boolean; duration: number };
type TransformValues = Array<number | string>;

const FRAME_COUNT = 32;
const FRAMES = Array.from({ length: FRAME_COUNT + 1 }, (_, i) => i / FRAME_COUNT);
const precise = (n: number) => Number(n.toFixed(3));
const degrees = (r: number) => r * 180 / Math.PI;
const radians = (d: number) => d * Math.PI / 180;
const sampled = (fn: (t: number) => number) => FRAMES.map((t) => precise(fn(t)));
const keyTimes = FRAMES.map(precise).join(';');

function unwrapAngles(angles: number[]): number[] {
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
function solveTwoBoneUpIK(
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

function MotionGroup({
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

function ConnectedLimb({ from, to, wStart, wEnd, fill }: {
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

/* The shin uses an absolute direction; the knee and ankle are the endpoints
   of their parent limbs, so no frame can disconnect the segments. */
function AnimatedLeg({ thigh, shin, motion, far = false }: {
  thigh: number[]; shin: number[]; motion: Motion; far?: boolean;
}) {
  const color = far ? C.shortsFar : C.shorts;
  return (
    <MotionGroup type="rotate" values={thigh} motion={motion}>
      <Limb len={25} wStart={far ? 10.6 : 11.5} wEnd={8.6} fill={color} />
      <g transform="translate(0, 25)">
        <MotionGroup type="rotate" values={shin.map((angle, i) => precise(angle - thigh[i]))} motion={motion}>
          <Limb len={26} wStart={8.6} wEnd={6.4} fill={color} />
          <g transform="translate(0, 26)">
            <MotionGroup type="rotate" values={shin.map((angle) => -angle)} motion={motion}>
              <SideShoe far={far} />
            </MotionGroup>
          </g>
        </MotionGroup>
      </g>
    </MotionGroup>
  );
}

function StableForearmPlank() {
  const hip: Point = [81, 103];
  const shoulder: Point = [110, 95];
  return (
    <g>
      <FloorMat x={18} width={144} />
      <line x1="33" y1="84" x2="135" y2="79" stroke={C.blue} strokeWidth="1.5" strokeDasharray="4 4" />
      <ConnectedLimb from={hip} to={[34, 117]} wStart={10.2} wEnd={6.5} fill={C.shortsFar} />
      <g transform="translate(34, 117)"><SideShoe far /></g>
      <ConnectedLimb from={hip} to={[39, 117]} wStart={11.5} wEnd={7} fill={C.shorts} />
      <g transform="translate(39, 117)"><SideShoe /></g>
      <ConnectedLimb from={[112, 95]} to={[112, 117]} wStart={5.8} wEnd={4.6} fill={C.jerseyDark} />
      <ConnectedLimb from={[112, 117]} to={[130, 117]} wStart={4.6} wEnd={3.6} fill={C.skinShadow} />
      <g transform={`translate(${hip[0]}, ${hip[1]}) rotate(74.6)`}>
        <SideTorso />
        <SideHead x={1} y={-32} />
      </g>
      <ConnectedLimb from={shoulder} to={[110, 119]} wStart={6.4} wEnd={4.8} fill={C.jersey} />
      <ConnectedLimb from={[110, 119]} to={[130, 119]} wStart={4.8} wEnd={3.8} fill={C.skin} />
    </g>
  );
}

/* Alternate knee drives in a high plank. The knee passes under the chest and
   the ankle is explicitly kept above the floor throughout the swing. */
function MountainClimber({ enabled }: { enabled: boolean }) {
  const motion = { enabled, duration: 2.8 };
  const drive = (t: number, phase: number) => Math.max(0, Math.cos(2 * Math.PI * (t + phase))) ** 2;
  const leg = (phase: number) => {
    const thigh = sampled((t) => 62 - 132 * drive(t, phase));
    const shin = FRAMES.map((t, i) => {
      const p = drive(t, phase);
      const kneeY = 89 + 25 * Math.cos(radians(thigh[i]));
      const ankleY = 115.3 - 8 * p - 8 * Math.sin(Math.PI * p);
      return precise(degrees(Math.acos(Math.max(-1, Math.min(1, (ankleY - kneeY) / 26)))));
    });
    return { thigh, shin };
  };
  return (
    <g>
      <FloorMat x={18} width={144} />
      <path d="M75 110 Q99 120 118 101" stroke={C.work} strokeWidth="1.6" strokeDasharray="4 4" strokeLinecap="round" />
      <g transform="translate(88, 89)"><AnimatedLeg {...leg(0.5)} motion={motion} far /></g>
      <ConnectedLimb from={[121, 82]} to={[122, 102]} wStart={6} wEnd={5} fill={C.jerseyDark} />
      <ConnectedLimb from={[122, 102]} to={[123, 118]} wStart={5} wEnd={3.5} fill={C.skinShadow} />
      <ellipse cx="126" cy="119" rx="5.5" ry="2" fill={C.skinShadow} />
      <g transform="translate(90, 89)">
        <AnimatedLeg {...leg(0)} motion={motion} />
        <g transform="rotate(77)">
          <SideTorso />
          <SideHead x={1} y={-32} />
        </g>
      </g>
      <ConnectedLimb from={[119, 82]} to={[119, 100]} wStart={6.2} wEnd={5.2} fill={C.jersey} />
      <ConnectedLimb from={[119, 100]} to={[119, 119]} wStart={5.2} wEnd={3.8} fill={C.skin} />
      <ellipse cx="122" cy="119.5" rx="5.7" ry="2" fill={C.skin} />
    </g>
  );
}

/* Prone alternating diagonal lift: the left (far) arm and right (near)
   leg lift together, then the opposite pair. The trunk stays on the mat. */
function ProneSwimmers({ enabled }: { enabled: boolean }) {
  const motion = { enabled, duration: 3.2 };
  const lift = (t: number, phase: number) => Math.max(0, Math.cos(2 * Math.PI * (t + phase))) ** 2;
  const arm = (far: boolean, phase: number) => (
    <g transform={`translate(105, ${far ? 109.5 : 114.5})`}>
      <MotionGroup type="rotate" values={sampled((t) => -90 - 24 * lift(t, phase))} motion={motion}>
        <SideArm far={far} />
      </MotionGroup>
    </g>
  );
  const leg = (far: boolean, phase: number) => {
    const color = far ? C.shortsFar : C.shorts;
    return (
      <g transform={`translate(77, ${far ? 110.5 : 114})`}>
        <MotionGroup type="rotate" values={sampled((t) => 90 + 20 * lift(t, phase))} motion={motion}>
          <Limb len={25} wStart={far ? 10.2 : 11.6} wEnd={8.6} fill={color} />
          <g transform="translate(0, 25)">
            <Limb len={26} wStart={8.6} wEnd={6.4} fill={color} />
            <g transform="translate(0, 26) rotate(90)"><SideShoe far={far} /></g>
          </g>
        </MotionGroup>
      </g>
    );
  };

  return (
    <g>
      <FloorMat x={12} width={156} />
      {leg(true, 0.5)}
      {arm(true, 0)}
      <g transform="translate(77, 112.5) rotate(90)">
        <SideTorso />
      </g>
      {leg(false, 0)}
      {arm(false, 0.5)}
      {/* Rotate the side profile so the face and gaze point toward the mat. */}
      <g transform="translate(77, 112.5) rotate(90)">
        <SideHead x={1} y={-32} />
      </g>
    </g>
  );
}

/* Rise from the squat onto planted toes. The pelvis moves with the raised
   heels, and both arms reach overhead after the legs have straightened. */
function SquatToReach({ enabled }: { enabled: boolean }) {
  const motion = { enabled, duration: 3.6 };
  const squat = (t: number) => t <= 0.5 ? Math.sin(2 * Math.PI * t) ** 2 : 0;
  const raise = (t: number) => t >= 0.5 ? Math.sin(2 * Math.PI * (t - 0.5)) ** 2 : 0;
  const heels = sampled((t) => 26 * raise(t));
  const shins = sampled((t) => 2 + 23 * squat(t));
  const thighs = sampled((t) => -4 - 98 * squat(t));
  const torso = sampled((t) => 3 + 103 * squat(t));
  const arms = sampled((t) => 10 - 118 * squat(t) - 180 * raise(t));
  const skew = FRAMES.map((_, i) => precise(degrees(Math.atan(8 /
    (28 * Math.cos(radians(shins[i])) + 28 * Math.cos(radians(shins[i] + thighs[i])))))));
  const renderLeg = (far: boolean) => {
    const color = far ? C.shortsFar : C.shorts;
    const leg = (
      <MotionGroup type="rotate" values={shins} motion={motion}>
        <Limb len={-28} wStart={6.5} wEnd={8.6} fill={color} />
        <g transform="translate(0, -28)">
          <MotionGroup type="rotate" values={thighs} motion={motion}>
            <Limb len={-28} wStart={9.2} wEnd={far ? 10.4 : 12} fill={color} />
            {!far && (
              <g transform="translate(0, -28)">
                <MotionGroup type="rotate" values={torso} motion={motion}>
                  <g transform="translate(4, -27)">
                    <MotionGroup type="rotate" values={arms} motion={motion}><SideArm far /></MotionGroup>
                  </g>
                  <SideTorso />
                  <SideHead x={1} y={-32} />
                  <g transform="translate(0, -27)">
                    <MotionGroup type="rotate" values={arms} motion={motion}><SideArm /></MotionGroup>
                  </g>
                </MotionGroup>
              </g>
            )}
          </MotionGroup>
        </g>
      </MotionGroup>
    );
    return (
      <g transform={`translate(${far ? 107.5 : 99.5}, 123.8)`}>
        <MotionGroup type="rotate" values={heels} motion={motion}>
          <g transform="translate(-11.5, -3.8)">
            <SideShoe far={far} />
            <MotionGroup type="rotate" values={heels.map((angle) => -angle)} motion={motion}>
              {far ? <MotionGroup type="skewX" values={skew} motion={motion}>{leg}</MotionGroup> : leg}
            </MotionGroup>
          </g>
        </MotionGroup>
      </g>
    );
  };
  return (
    <g>
      <ellipse cx="92" cy="124" rx="22" ry="2.8" fill="#11151C" opacity="0.14" />
      <g stroke={C.work} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <line x1="42" y1="56" x2="42" y2="78" />
        <polyline points="38,73 42,78 46,73" />
        <line x1="137" y1="78" x2="137" y2="56" />
        <polyline points="133,61 137,56 141,61" />
      </g>
      {renderLeg(true)}
      {renderLeg(false)}
    </g>
  );
}

/* One continuous approximately constant-length spine curve. As the curvature
   increases, the chord shortens symmetrically and both connected support
   limbs tilt toward the center. The knee and wrist anchors do not move. */
function SpineArticulation({ enabled }: { enabled: boolean }) {
  const motion = { enabled, duration: 3.6 };
  const poses = FRAMES.map((t) => {
    const phi = 0.90 * Math.sin(2 * Math.PI * t);
    const abs = Math.abs(phi);
    const length = 54;
    const chord = abs < 1e-6 ? length : length * Math.sin(abs) / abs;
    const inward = (length - chord) / 2;
    const thighAngle = degrees(Math.asin(inward / 27));
    const armAngle = -degrees(Math.asin(inward / 29));
    const hx = 64 + inward, hy = 118 - Math.sqrt(27 ** 2 - inward ** 2);
    const sx = 118 - inward, sy = 120 - Math.sqrt(29 ** 2 - inward ** 2);
    const k = abs < 1e-6 ? length / 3 : (2 * length / (3 * abs)) * Math.tan(abs / 2);
    const dx = k * Math.cos(phi);
    const dy = k * Math.sin(phi);
    const point = (x: number, y: number) => `${precise(x)} ${precise(y)}`;
    const path = `M${point(hx, hy)} C${point(hx + dx, hy + dy)} ${point(sx - dx, sy + dy)} ${point(sx, sy)}`;
    return { thighAngle, armAngle, shoulder: point(sx, sy), path, headAngle: 75 - 18 * Math.sin(2 * Math.PI * t) };
  });
  const paths = poses.map((pose) => pose.path);
  return (
    <g>
      <FloorMat x={20} width={140} />
      <g className="hf-fig-guide" stroke={C.blue} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <line x1="90" y1="54" x2="90" y2="70" />
        <polyline points="86,58 90,54 94,58" />
        <polyline points="86,66 90,70 94,66" />
      </g>
      <g transform="translate(64, 118)">
        <g transform="rotate(-90)"><Limb len={-24} wStart={7.2} wEnd={5.6} fill={C.shorts} /></g>
        <MotionGroup type="rotate" values={poses.map((p) => precise(p.thighAngle))} motion={motion}>
          <Limb len={-27} wStart={8.6} wEnd={11.2} fill={C.shorts} />
          <circle cx="0" cy="-27" r="6.8" fill={C.shorts} />
        </MotionGroup>
      </g>
      <g transform="translate(118, 120)">
        <ellipse cx="2" cy="0.5" rx="5.5" ry="2.2" fill={C.skin} />
        <MotionGroup type="rotate" values={poses.map((p) => precise(p.armAngle))} motion={motion}>
          <Limb len={-16} wStart={4.6} wEnd={5.2} fill={C.skin} />
          <g transform="translate(0, -16)"><Limb len={-13} wStart={5.5} wEnd={6.4} fill={C.jersey} /></g>
        </MotionGroup>
      </g>
      <path d={paths[0]} stroke={C.jersey} strokeWidth="13" strokeLinecap="round" fill="none">
        {enabled && (
          <animate attributeName="d" values={paths.join(';')} keyTimes={keyTimes}
            calcMode="linear" dur={`${motion.duration}s`} repeatCount="indefinite" />
        )}
      </path>
      <MotionGroup type="translate" values={poses.map((p) => p.shoulder)} motion={motion}>
        <MotionGroup type="rotate" values={poses.map((p) => precise(p.headAngle))} motion={motion}>
          <SideHead x={0} y={0} />
        </MotionGroup>
      </MotionGroup>
    </g>
  );
}

/* Side-on running gait: alternate high knees and opposite bent-arm swings;
   a small vertical bounce distinguishes the run from a march. */
function HighKneesRun({ enabled }: { enabled: boolean }) {
  const motion = { enabled, duration: 1.2 };
  const lift = (t: number, phase: number) => Math.max(0, Math.cos(2 * Math.PI * (t + phase))) ** 2;
  const leg = (phase: number) => ({
    thigh: sampled((t) => 6 - 100 * lift(t, phase)),
    shin: sampled((t) => 8 + 23 * lift(t, phase)),
  });
  return (
    <g>
      <ellipse cx="90" cy="124" rx="22" ry="2.5" fill="#11151C" opacity="0.12" />
      <path d="M118 91 Q129 76 117 64" stroke={C.work} strokeWidth="1.7" strokeDasharray="4 4" strokeLinecap="round" />
      <g transform="translate(90, 68.4)">
        <MotionGroup type="translate" values={FRAMES.map((t) => `0 ${precise(-2.8 * Math.sin(2 * Math.PI * t) ** 2)}`)} motion={motion}>
          <g transform="translate(2, 0)"><AnimatedLeg {...leg(0.5)} motion={motion} far /></g>
          <g transform="translate(4, -27)">
            <MotionGroup type="rotate" values={sampled((t) => -10 + 48 * (lift(t, 0.5) - lift(t, 0)))} motion={motion}>
              <SideArm far bent />
            </MotionGroup>
          </g>
          <g transform="rotate(5)">
            <SideTorso />
            <SideHead x={1} y={-32} />
          </g>
          <AnimatedLeg {...leg(0)} motion={motion} />
          <g transform="translate(1, -27)">
            <MotionGroup type="rotate" values={sampled((t) => -10 + 48 * (lift(t, 0) - lift(t, 0.5)))} motion={motion}>
              <SideArm bent />
            </MotionGroup>
          </g>
        </MotionGroup>
      </g>
    </g>
  );
}

/* Rigid-limb runner's hip opener: rear knee and front foot remain planted
   while the pelvis glides along the true circular arc of the rear thigh. */
function MobilityHips({ enabled }: { enabled: boolean }) {
  const motion = { enabled, duration: 3.2 };
  const ease = (t: number) => Math.sin(Math.PI * t) ** 2;
  const rearKnee: Point = [56, 118];
  const frontAnkle: Point = [118, 120];
  const rearThighLen = 38.4;

  const frames = FRAMES.map((t) => {
    const p = ease(t);
    const rearAngle = 46 + 20 * p;
    const rad = radians(rearAngle);
    const hip: Point = [
      rearKnee[0] + rearThighLen * Math.sin(rad),
      rearKnee[1] - rearThighLen * Math.cos(rad),
    ];
    const front = solveTwoBoneUpIK(frontAnkle, hip, 28, 28, 1);
    return {
      rearAngle: precise(rearAngle),
      hipStr: `${precise(hip[0])} ${precise(hip[1])}`,
      frontShin: front.a1,
      frontThigh: front.a2Rel,
      torso: precise(14 - 12 * p),
      arm: precise(-18 - 114 * p),
    };
  });

  const frontShinVals = unwrapAngles(frames.map((f) => f.frontShin));
  const frontThighVals = unwrapAngles(frames.map((f) => f.frontThigh));

  return (
    <g>
      <FloorMat x={18} width={144} />
      <path
        className="hf-fig-guide"
        d="M84 44 C94 34 112 34 122 44"
        stroke={C.blue}
        strokeWidth="1.6"
        strokeDasharray="3 3"
        strokeLinecap="round"
      />
      {/* Rear grounded knee and constant-length rear thigh */}
      <g transform="translate(56, 118)">
        <g transform="rotate(-90)">
          <Limb len={-24} wStart={7.2} wEnd={5.6} fill={C.shortsFar} />
        </g>
        <MotionGroup type="rotate" values={frames.map((f) => f.rearAngle)} motion={motion}>
          <Limb len={-rearThighLen} wStart={7.4} wEnd={11} fill={C.shortsFar} />
        </MotionGroup>
      </g>
      {/* Front planted foot with exact 2-bone IK to the gliding hip */}
      <g transform="translate(118, 120)">
        <SideShoe />
        <MotionGroup type="rotate" values={frontShinVals} motion={motion}>
          <Limb len={-28} wStart={6.4} wEnd={8.6} fill={C.shorts} />
          <g transform="translate(0, -28)">
            <MotionGroup type="rotate" values={frontThighVals} motion={motion}>
              <Limb len={-28} wStart={8.6} wEnd={11.5} fill={C.shorts} />
            </MotionGroup>
          </g>
        </MotionGroup>
      </g>
      {/* Gliding pelvis, opening torso, and overhead reaching arm */}
      <MotionGroup type="translate" values={frames.map((f) => f.hipStr)} motion={motion}>
        <MotionGroup type="rotate" values={frames.map((f) => f.torso)} motion={motion}>
          <SideTorso />
          <SideHead x={1} y={-32} />
          <g transform="translate(0, -27)">
            <MotionGroup type="rotate" values={frames.map((f) => f.arm)} motion={motion}>
              <SideArm />
            </MotionGroup>
          </g>
        </MotionGroup>
      </MotionGroup>
    </g>
  );
}

/* Prone Superman back extension ("Лодочка"): synchronized chest, arm, and leg lift on mat. */
function ProneSuperman({ enabled }: { enabled: boolean }) {
  const motion = { enabled, duration: 3.0 };
  const lift = (t: number) => Math.sin(Math.PI * t) ** 2;
  const torso = sampled((t) => 88 - 22 * lift(t));
  const armRel = sampled((t) => -168 - 10 * lift(t));
  const leg = sampled((t) => 92 + 20 * lift(t));

  return (
    <g>
      <FloorMat x={12} width={156} />
      <g className="hf-fig-guide" stroke={C.work} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <line x1="40" y1="96" x2="40" y2="80" />
        <polyline points="36,84 40,80 44,84" />
        <line x1="142" y1="94" x2="142" y2="78" />
        <polyline points="138,82 142,78 146,82" />
      </g>
      {/* Far leg */}
      <g transform="translate(82, 111.5)">
        <MotionGroup type="rotate" values={leg} motion={motion}>
          <Limb len={25} wStart={10.2} wEnd={8.4} fill={C.shortsFar} />
          <g transform="translate(0, 25)">
            <Limb len={25} wStart={8.2} wEnd={6.2} fill={C.shortsFar} />
            <g transform="translate(0, 25) rotate(90)"><SideShoe far /></g>
          </g>
        </MotionGroup>
      </g>
      {/* Lifting torso + synchronized arms */}
      <g transform="translate(82, 113)">
        <MotionGroup type="rotate" values={torso} motion={motion}>
          <g transform="translate(3, -27)">
            <MotionGroup type="rotate" values={armRel} motion={motion}><SideArm far /></MotionGroup>
          </g>
          <SideTorso />
          <SideHead x={1} y={-32} />
          <g transform="translate(0, -27)">
            <MotionGroup type="rotate" values={armRel} motion={motion}><SideArm /></MotionGroup>
          </g>
        </MotionGroup>
      </g>
      {/* Near leg */}
      <g transform="translate(82, 114)">
        <MotionGroup type="rotate" values={leg} motion={motion}>
          <Limb len={25} wStart={11.4} wEnd={8.6} fill={C.shorts} />
          <g transform="translate(0, 25)">
            <Limb len={25} wStart={8.6} wEnd={6.4} fill={C.shorts} />
            <g transform="translate(0, 25) rotate(90)"><SideShoe /></g>
          </g>
        </MotionGroup>
      </g>
    </g>
  );
}

/* Supine glute bridge: shoulders & feet stay grounded while pelvis rises cleanly. */
function GluteBridge({ enabled, singleLeg = false }: { enabled: boolean; singleLeg?: boolean }) {
  const motion = { enabled, duration: 2.8 };
  const lift = (t: number) => Math.sin(Math.PI * t) ** 2;
  const shoulder: Point = [58, 114];
  const ankle: Point = [118, 120];
  const torsoLen = 30;

  const frames = FRAMES.map((t) => {
    const p = lift(t);
    const theta = radians(30 * p);
    const hip: Point = [
      shoulder[0] + torsoLen * Math.cos(theta),
      shoulder[1] - torsoLen * Math.sin(theta),
    ];
    const legIK = solveTwoBoneUpIK(ankle, hip, 27, 28, 1);
    return {
      hipStr: `${precise(hip[0])} ${precise(hip[1])}`,
      torsoAngle: precise(-90 - 30 * p),
      shin: legIK.a1,
      thigh: legIK.a2Rel,
      extLeg: precise(-58 - 18 * p),
    };
  });

  const shinVals = unwrapAngles(frames.map((f) => f.shin));
  const thighVals = unwrapAngles(frames.map((f) => f.thigh));

  return (
    <g>
      <FloorMat x={14} width={152} />
      <g className="hf-fig-guide" stroke={C.work} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <line x1="88" y1="86" x2="88" y2="68" />
        <polyline points="84,73 88,68 92,73" />
      </g>
      {/* Far planted leg */}
      <g transform="translate(122, 119)">
        <SideShoe far />
        <MotionGroup type="rotate" values={shinVals} motion={motion}>
          <Limb len={-27} wStart={6.2} wEnd={8.2} fill={C.shortsFar} />
          <g transform="translate(0, -27)">
            <MotionGroup type="rotate" values={thighVals} motion={motion}>
              <Limb len={-28} wStart={8.2} wEnd={10.8} fill={C.shortsFar} />
            </MotionGroup>
          </g>
        </MotionGroup>
      </g>
      {/* Grounded head & shoulders */}
      <g transform="translate(56, 114) rotate(-88)">
        <SideHead x={0} y={0} />
      </g>
      {/* Rising torso pivoting at shoulder */}
      <MotionGroup type="translate" values={frames.map((f) => f.hipStr)} motion={motion}>
        <MotionGroup type="rotate" values={frames.map((f) => f.torsoAngle)} motion={motion}>
          <SideTorso />
        </MotionGroup>
        {singleLeg && (
          <MotionGroup type="rotate" values={frames.map((f) => f.extLeg)} motion={motion}>
            <Limb len={25} wStart={11.2} wEnd={8.4} fill={C.shorts} />
            <g transform="translate(0, 25)">
              <Limb len={25} wStart={8.4} wEnd={6.2} fill={C.shorts} />
              <g transform="translate(0, 25) rotate(-80)"><SideShoe /></g>
            </g>
          </MotionGroup>
        )}
      </MotionGroup>
      {/* Grounded supporting arm */}
      <ConnectedLimb from={[59, 116]} to={[86, 119]} wStart={5.6} wEnd={3.8} fill={C.skin} />
      {/* Near planted leg (for standard bilateral bridge) */}
      {!singleLeg && (
        <g transform="translate(118, 120)">
          <SideShoe />
          <MotionGroup type="rotate" values={shinVals} motion={motion}>
            <Limb len={-27} wStart={6.4} wEnd={8.6} fill={C.shorts} />
            <g transform="translate(0, -27)">
              <MotionGroup type="rotate" values={thighVals} motion={motion}>
                <Limb len={-28} wStart={8.6} wEnd={11.4} fill={C.shorts} />
              </MotionGroup>
            </g>
          </MotionGroup>
        </g>
      )}
    </g>
  );
}

/* Isometric side forearm plank with raised top arm for clear lateral alignment. */
function SidePlank() {
  const hip: Point = [82, 102];
  const shoulder: Point = [110, 91];
  return (
    <g>
      <FloorMat x={18} width={144} />
      <line x1="34" y1="84" x2="132" y2="76" stroke={C.blue} strokeWidth="1.5" strokeDasharray="4 4" />
      <ConnectedLimb from={hip} to={[36, 118]} wStart={10.4} wEnd={6.4} fill={C.shortsFar} />
      <g transform="translate(36, 118)"><SideShoe far /></g>
      <ConnectedLimb from={[82, 100]} to={[40, 116]} wStart={11.2} wEnd={6.8} fill={C.shorts} />
      <g transform="translate(40, 116)"><SideShoe /></g>
      {/* Supporting forearm on mat */}
      <ConnectedLimb from={shoulder} to={[112, 118]} wStart={6.4} wEnd={4.8} fill={C.jerseyDark} />
      <ConnectedLimb from={[112, 118]} to={[130, 118]} wStart={4.8} wEnd={3.8} fill={C.skin} />
      {/* Lateral torso facing viewer */}
      <g transform={`translate(${hip[0]}, ${hip[1]}) rotate(69)`}>
        <rect x="-8" y="-6" width="16" height="10" rx="4" fill={C.shorts} />
        <path d="M-9.5 -29 C-10 -32 10 -32 9.5 -29 L7.6 -5 L-7.6 -5 Z" fill={C.jersey} />
        <FrontHead x={0} y={-31} />
      </g>
      {/* Raised top arm toward ceiling */}
      <ConnectedLimb from={[108, 88]} to={[108, 60]} wStart={5.8} wEnd={3.8} fill={C.skin} />
      <ConnectedLimb from={[108, 88]} to={[108, 76]} wStart={6.4} wEnd={5.2} fill={C.jersey} />
      <circle cx="108" cy="59" r="2.6" fill={C.skin} />
    </g>
  );
}

/* Front-facing standing thoracic chest opener: arms open wide horizontally and close. */
function StandingChestOpener({ enabled }: { enabled: boolean }) {
  const motion = { enabled, duration: 3.0 };
  const open = (t: number) => Math.sin(Math.PI * t) ** 2;
  const lArm = sampled((t) => 18 + 76 * open(t));
  const rArm = sampled((t) => -18 - 76 * open(t));

  return (
    <g>
      <ellipse cx="90" cy="124" rx="22" ry="2.8" fill="#11151C" opacity="0.13" />
      <g className="hf-fig-guide" stroke={C.blue} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <line x1="68" y1="36" x2="46" y2="36" />
        <polyline points="51,32 46,36 51,40" />
        <line x1="112" y1="36" x2="134" y2="36" />
        <polyline points="129,32 134,36 129,40" />
      </g>
      <g transform="translate(90, 74)">
        <g transform="translate(-6, 0) rotate(5)">
          <Limb len={47} wStart={10} wEnd={6.6} fill={C.shorts} />
          <ellipse cx="-2" cy="48.5" rx="6" ry="3.2" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
        </g>
        <g transform="translate(6, 0) rotate(-5)">
          <Limb len={47} wStart={10} wEnd={6.6} fill={C.shorts} />
          <ellipse cx="2" cy="48.5" rx="6" ry="3.2" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
        </g>
        <rect x="-10.5" y="-6" width="21" height="11" rx="4" fill={C.shorts} />
        <path d="M-12.5 -29 C-13 -32 13 -32 12.5 -29 L9.8 -5 L-9.8 -5 Z" fill={C.jersey} />
        <FrontHead x={0} y={-31} />
        <g transform="translate(-12, -26)">
          <MotionGroup type="rotate" values={lArm} motion={motion}>
            <Limb len={10} wStart={6} wEnd={5} fill={C.jersey} />
            <g transform="translate(0, 9)">
              <Limb len={17} wStart={4.8} wEnd={3.6} fill={C.skin} />
              <circle cx="0" cy="18" r="2.5" fill={C.skin} />
            </g>
          </MotionGroup>
        </g>
        <g transform="translate(12, -26)">
          <MotionGroup type="rotate" values={rArm} motion={motion}>
            <Limb len={10} wStart={6} wEnd={5} fill={C.jersey} />
            <g transform="translate(0, 9)">
              <Limb len={17} wStart={4.8} wEnd={3.6} fill={C.skin} />
              <circle cx="0" cy="18" r="2.5" fill={C.skin} />
            </g>
          </MotionGroup>
        </g>
      </g>
    </g>
  );
}

/* Standing cat-cow with hands braced above knees and smooth spinal wave. */
function StandingCatCow({ enabled }: { enabled: boolean }) {
  const motion = { enabled, duration: 3.4 };
  const hip: Point = [68, 76];
  const knee: Point = [92, 92];
  const poses = FRAMES.map((t) => {
    const wave = Math.sin(2 * Math.PI * t);
    const sx = 104 - 2 * Math.abs(wave);
    const sy = 58 + 3 * wave;
    const mx = 85 - 5 * wave;
    const my = 65 + 10 * wave;
    const path = `M${hip[0]} ${hip[1]} Q${precise(mx)} ${precise(my)} ${precise(sx)} ${precise(sy)}`;
    return {
      path,
      shoulderStr: `${precise(sx)} ${precise(sy)}`,
      headAngle: precise(52 - 18 * wave),
      armAngle: precise(degrees(Math.atan2(-(knee[0] - sx), knee[1] - sy))),
    };
  });

  return (
    <g>
      <ellipse cx="86" cy="124" rx="22" ry="2.8" fill="#11151C" opacity="0.14" />
      <g className="hf-fig-guide" stroke={C.blue} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <line x1="78" y1="36" x2="78" y2="52" />
        <polyline points="74,40 78,36 82,40" />
        <polyline points="74,48 78,52 82,48" />
      </g>
      {/* Far leg */}
      <g transform="translate(94, 120)"><SideShoe far /></g>
      <ConnectedLimb from={[94, 120]} to={[96, 92]} wStart={6.4} wEnd={8.4} fill={C.shortsFar} />
      <ConnectedLimb from={[96, 92]} to={hip} wStart={8.8} wEnd={10.8} fill={C.shortsFar} />
      {/* Near leg */}
      <g transform="translate(86, 120)"><SideShoe /></g>
      <ConnectedLimb from={[86, 120]} to={knee} wStart={6.6} wEnd={8.8} fill={C.shorts} />
      <ConnectedLimb from={knee} to={hip} wStart={9.2} wEnd={11.8} fill={C.shorts} />
      <circle cx={hip[0]} cy={hip[1]} r="6.8" fill={C.shorts} />
      {/* Articulating standing spine */}
      <path d={poses[0].path} stroke={C.jersey} strokeWidth="13.5" strokeLinecap="round" fill="none">
        {enabled && (
          <animate attributeName="d" values={poses.map((p) => p.path).join(';')} keyTimes={keyTimes}
            calcMode="linear" dur={`${motion.duration}s`} repeatCount="indefinite" />
        )}
      </path>
      {/* Head & supporting arm braced on thigh */}
      <MotionGroup type="translate" values={poses.map((p) => p.shoulderStr)} motion={motion}>
        <MotionGroup type="rotate" values={poses.map((p) => p.headAngle)} motion={motion}>
          <SideHead x={0} y={0} />
        </MotionGroup>
        <MotionGroup type="rotate" values={poses.map((p) => p.armAngle)} motion={motion}>
          <Limb len={15} wStart={6} wEnd={4.8} fill={C.jersey} />
          <g transform="translate(0, 14)">
            <Limb len={20} wStart={4.6} wEnd={3.6} fill={C.skin} />
          </g>
        </MotionGroup>
      </MotionGroup>
    </g>
  );
}

/* Front-facing standing torso rotation with alternating diagonal reaches. */
function StandingTorsoRotation({ enabled }: { enabled: boolean }) {
  const motion = { enabled, duration: 2.6 };
  const sway = (t: number) => Math.sin(2 * Math.PI * t);
  const torsoRot = sampled((t) => 12 * sway(t));
  const lArm = sampled((t) => 36 + 88 * Math.max(0, sway(t)));
  const rArm = sampled((t) => -36 - 88 * Math.max(0, -sway(t)));

  return (
    <g>
      <ellipse cx="90" cy="124" rx="26" ry="2.8" fill="#11151C" opacity="0.13" />
      <path
        className="hf-fig-guide"
        d="M54 34 C72 22 108 22 126 34"
        stroke={C.blue}
        strokeWidth="1.7"
        strokeDasharray="3 3"
        strokeLinecap="round"
      />
      <g transform="translate(90, 74)">
        <g transform="translate(-8, 0) rotate(10)">
          <Limb len={47} wStart={10} wEnd={6.6} fill={C.shorts} />
          <ellipse cx="-2" cy="48.5" rx="6" ry="3.2" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
        </g>
        <g transform="translate(8, 0) rotate(-10)">
          <Limb len={47} wStart={10} wEnd={6.6} fill={C.shorts} />
          <ellipse cx="2" cy="48.5" rx="6" ry="3.2" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
        </g>
        <rect x="-11" y="-6" width="22" height="11" rx="4" fill={C.shorts} />
        <g transform="translate(0, -4)">
          <MotionGroup type="rotate" values={torsoRot} motion={motion}>
            <path d="M-12.5 -26 C-13 -29 13 -29 12.5 -26 L9.8 -2 L-9.8 -2 Z" fill={C.jersey} />
            <FrontHead x={0} y={-28} />
            <g transform="translate(-12, -24)">
              <MotionGroup type="rotate" values={lArm} motion={motion}>
                <Limb len={10} wStart={6} wEnd={5} fill={C.jersey} />
                <g transform="translate(0, 9)">
                  <Limb len={17} wStart={4.8} wEnd={3.6} fill={C.skin} />
                  <circle cx="0" cy="18" r="2.5" fill={C.skin} />
                </g>
              </MotionGroup>
            </g>
            <g transform="translate(12, -24)">
              <MotionGroup type="rotate" values={rArm} motion={motion}>
                <Limb len={10} wStart={6} wEnd={5} fill={C.jersey} />
                <g transform="translate(0, 9)">
                  <Limb len={17} wStart={4.8} wEnd={3.6} fill={C.skin} />
                  <circle cx="0" cy="18" r="2.5" fill={C.skin} />
                </g>
              </MotionGroup>
            </g>
          </MotionGroup>
        </g>
      </g>
    </g>
  );
}

/* Front-facing standing hip circles with planted feet and hands on waist. */
function StandingHipCircles({ enabled }: { enabled: boolean }) {
  const motion = { enabled, duration: 2.8 };
  const lAnkle: Point = [76, 121];
  const rAnkle: Point = [104, 121];
  const frames = FRAMES.map((t) => {
    const a = 2 * Math.PI * t;
    const dx = 9 * Math.sin(a);
    const dy = 2.5 * Math.cos(a);
    const lHip: Point = [84 + dx, 74 + dy];
    const rHip: Point = [96 + dx, 74 + dy];
    return {
      hipStr: `${precise(90 + dx)} ${precise(74 + dy)}`,
      torsoCounter: precise(-dx * 1.15),
      lAngle: precise(degrees(Math.atan2(lHip[0] - lAnkle[0], -(lHip[1] - lAnkle[1])))),
      rAngle: precise(degrees(Math.atan2(rHip[0] - rAnkle[0], -(rHip[1] - rAnkle[1])))),
    };
  });

  return (
    <g>
      <ellipse cx="90" cy="124" rx="26" ry="2.8" fill="#11151C" opacity="0.13" />
      <ellipse
        className="hf-fig-guide"
        cx="90"
        cy="75"
        rx="24"
        ry="6.5"
        stroke={C.blue}
        strokeWidth="1.6"
        strokeDasharray="4 3"
      />
      {/* Planted left leg tracking moving hip */}
      <g transform={`translate(${lAnkle[0]}, ${lAnkle[1]})`}>
        <ellipse cx="-2" cy="1.5" rx="6" ry="3.2" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
        <MotionGroup type="rotate" values={frames.map((f) => f.lAngle)} motion={motion}>
          <Limb len={-48} wStart={6.6} wEnd={10.2} fill={C.shorts} />
        </MotionGroup>
      </g>
      {/* Planted right leg tracking moving hip */}
      <g transform={`translate(${rAnkle[0]}, ${rAnkle[1]})`}>
        <ellipse cx="2" cy="1.5" rx="6" ry="3.2" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
        <MotionGroup type="rotate" values={frames.map((f) => f.rAngle)} motion={motion}>
          <Limb len={-48} wStart={6.6} wEnd={10.2} fill={C.shorts} />
        </MotionGroup>
      </g>
      {/* Circling pelvis + steady shoulders + hands on hips */}
      <MotionGroup type="translate" values={frames.map((f) => f.hipStr)} motion={motion}>
        <rect x="-11" y="-6" width="22" height="11" rx="4" fill={C.shorts} />
        <MotionGroup type="rotate" values={frames.map((f) => f.torsoCounter)} motion={motion}>
          <path d="M-12.5 -29 C-13 -32 13 -32 12.5 -29 L9.8 -5 L-9.8 -5 Z" fill={C.jersey} />
          <FrontHead x={0} y={-31} />
          {/* Left arm on hip */}
          <g transform="translate(-12, -26) rotate(32)">
            <Limb len={12} wStart={5.8} wEnd={4.6} fill={C.jersey} />
            <g transform="translate(0, 12) rotate(-56)">
              <Limb len={12} wStart={4.4} wEnd={3.5} fill={C.skin} />
            </g>
          </g>
          {/* Right arm on hip */}
          <g transform="translate(12, -26) rotate(-32)">
            <Limb len={12} wStart={5.8} wEnd={4.6} fill={C.jersey} />
            <g transform="translate(0, 12) rotate(56)">
              <Limb len={12} wStart={4.4} wEnd={3.5} fill={C.skin} />
            </g>
          </g>
        </MotionGroup>
      </MotionGroup>
    </g>
  );
}

/* Side-profile standing ankle/calf pumps: rise onto toes, roll back onto heels. */
function AnkleCalfPumps({ enabled }: { enabled: boolean }) {
  const motion = { enabled, duration: 2.6 };
  const toeRise = (t: number) => t <= 0.5 ? Math.sin(2 * Math.PI * t) ** 2 : 0;
  const heelRoll = (t: number) => t >= 0.5 ? Math.sin(2 * Math.PI * (t - 0.5)) ** 2 : 0;
  const footAngle = sampled((t) => 24 * toeRise(t) - 16 * heelRoll(t));
  const counterAngle = footAngle.map((a) => precise(-a));

  return (
    <g>
      <ellipse cx="90" cy="124" rx="22" ry="2.8" fill="#11151C" opacity="0.14" />
      <g className="hf-fig-guide" stroke={C.blue} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <line x1="126" y1="98" x2="126" y2="118" />
        <polyline points="122,103 126,98 130,103" />
        <polyline points="122,113 126,118 130,113" />
      </g>
      <g transform="translate(101, 123.8)">
        <MotionGroup type="rotate" values={footAngle} motion={motion}>
          <g transform="translate(-11.5, -3.8)">
            <SideShoe far />
            <g transform="translate(-3, 0)"><SideShoe /></g>
            <MotionGroup type="rotate" values={counterAngle} motion={motion}>
              <g transform="translate(2, 0)">
                <Limb len={-28} wStart={6.4} wEnd={8.4} fill={C.shortsFar} />
                <g transform="translate(0, -28)">
                  <Limb len={-28} wStart={8.8} wEnd={10.4} fill={C.shortsFar} />
                </g>
              </g>
              <g transform="translate(-3, 0)">
                <Limb len={-28} wStart={6.6} wEnd={8.8} fill={C.shorts} />
                <g transform="translate(0, -28)">
                  <Limb len={-28} wStart={9.2} wEnd={11.8} fill={C.shorts} />
                  <g transform="translate(0, -28)">
                    <SideTorso />
                    <SideHead x={1} y={-32} />
                    <g transform="translate(0, -26) rotate(12)">
                      <Limb len={12} wStart={6} wEnd={4.8} fill={C.jersey} />
                      <g transform="translate(0, 12) rotate(-32)">
                        <Limb len={11} wStart={4.6} wEnd={3.6} fill={C.skin} />
                      </g>
                    </g>
                  </g>
                </g>
              </g>
            </MotionGroup>
          </g>
        </MotionGroup>
      </g>
    </g>
  );
}

/* Side-profile shadow boxing: athletic guard with crisp alternating straight jabs. */
function ShadowBoxing({ enabled }: { enabled: boolean }) {
  const motion = { enabled, duration: 1.35 };
  const punch = (t: number, phase: number) => Math.max(0, Math.cos(2 * Math.PI * (t + phase))) ** 2;
  const nearUpper = sampled((t) => 12 - 96 * punch(t, 0));
  const nearFore = sampled((t) => -118 + 114 * punch(t, 0));
  const farUpper = sampled((t) => 10 - 94 * punch(t, 0.5));
  const farFore = sampled((t) => -116 + 112 * punch(t, 0.5));
  const bob = FRAMES.map((t) => `0 ${precise(-2 * Math.sin(4 * Math.PI * t) ** 2)}`);

  return (
    <g>
      <line x1="62" y1="124" x2="116" y2="124" stroke={C.rest} strokeWidth="2.8" strokeLinecap="round" />
      <g className="hf-fig-guide" stroke={C.work} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <line x1="124" y1="45" x2="146" y2="45" />
        <polyline points="141,41 146,45 141,49" />
      </g>
      {/* Athletic staggered guard legs */}
      <g transform="translate(102, 120)"><SideShoe far /></g>
      <ConnectedLimb from={[102, 120]} to={[98, 95]} wStart={6.4} wEnd={8.4} fill={C.shortsFar} />
      <ConnectedLimb from={[98, 95]} to={[84, 71]} wStart={8.8} wEnd={11} fill={C.shortsFar} />
      <g transform="translate(72, 120)"><SideShoe /></g>
      <ConnectedLimb from={[72, 120]} to={[80, 95]} wStart={6.6} wEnd={8.8} fill={C.shorts} />
      <ConnectedLimb from={[80, 95]} to={[84, 71]} wStart={9.2} wEnd={11.8} fill={C.shorts} />
      {/* Torso + alternating punching arms */}
      <g transform="translate(84, 71)">
        <MotionGroup type="translate" values={bob} motion={motion}>
          <g transform="rotate(8)">
            {/* Far punching arm */}
            <g transform="translate(4, -27)">
              <MotionGroup type="rotate" values={farUpper} motion={motion}>
                <Limb len={13} wStart={6} wEnd={4.8} fill={C.jerseyDark} />
                <g transform="translate(0, 13)">
                  <MotionGroup type="rotate" values={farFore} motion={motion}>
                    <Limb len={14} wStart={4.6} wEnd={3.8} fill={C.skinShadow} />
                    <circle cx="0" cy="15" r="3.2" fill={C.work} />
                  </MotionGroup>
                </g>
              </MotionGroup>
            </g>
            <SideTorso />
            <SideHead x={1} y={-32} />
            {/* Near punching arm */}
            <g transform="translate(0, -27)">
              <MotionGroup type="rotate" values={nearUpper} motion={motion}>
                <Limb len={13} wStart={6.4} wEnd={5.2} fill={C.jersey} />
                <g transform="translate(0, 13)">
                  <MotionGroup type="rotate" values={nearFore} motion={motion}>
                    <Limb len={14} wStart={4.8} wEnd={3.8} fill={C.skin} />
                    <circle cx="0" cy="15" r="3.4" fill={C.work} />
                  </MotionGroup>
                </g>
              </MotionGroup>
            </g>
          </g>
        </MotionGroup>
      </g>
    </g>
  );
}

/* Low-impact step jacks: alternating side step with one grounded foot and overhead arm sweep. */
function StepJacks({ enabled }: { enabled: boolean }) {
  const motion = { enabled, duration: 2.0 };
  const stepL = (t: number) => t <= 0.5 ? Math.sin(2 * Math.PI * t) ** 2 : 0;
  const stepR = (t: number) => t >= 0.5 ? Math.sin(2 * Math.PI * (t - 0.5)) ** 2 : 0;
  const armWave = (t: number) => Math.max(stepL(t), stepR(t));

  return (
    <g>
      <line x1="60" y1="124" x2="120" y2="124" stroke={C.rest} strokeWidth="2.8" strokeLinecap="round" />
      <path className="hf-fig-guide" d="M48 56 C42 42 48 26 62 18" stroke={C.blue} strokeWidth="1.6" strokeDasharray="3 3" strokeLinecap="round" />
      <path className="hf-fig-guide" d="M132 56 C138 42 132 26 118 18" stroke={C.blue} strokeWidth="1.6" strokeDasharray="3 3" strokeLinecap="round" />
      <g transform="translate(90, 74)">
        <g transform="translate(-5.5, 0)">
          <MotionGroup type="rotate" values={sampled((t) => 4 + 22 * stepL(t))} motion={motion}>
            <Limb len={47} wStart={9.8} wEnd={6.4} fill={C.shorts} />
            <ellipse cx="-2" cy="48.5" rx="6" ry="3.2" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
          </MotionGroup>
        </g>
        <g transform="translate(5.5, 0)">
          <MotionGroup type="rotate" values={sampled((t) => -4 - 22 * stepR(t))} motion={motion}>
            <Limb len={47} wStart={9.8} wEnd={6.4} fill={C.shorts} />
            <ellipse cx="2" cy="48.5" rx="6" ry="3.2" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
          </MotionGroup>
        </g>
        <rect x="-10.5" y="-6" width="21" height="11" rx="4" fill={C.shorts} />
        <path d="M-12.5 -29 C-13 -32 13 -32 12.5 -29 L9.8 -5 L-9.8 -5 Z" fill={C.jersey} />
        <FrontHead x={0} y={-31} />
        <g transform="translate(-12, -27)">
          <MotionGroup type="rotate" values={sampled((t) => 10 + 138 * armWave(t))} motion={motion}>
            <Limb len={10} wStart={6} wEnd={5} fill={C.jersey} />
            <g transform="translate(0, 9)">
              <Limb len={17} wStart={4.8} wEnd={3.6} fill={C.skin} />
              <circle cx="0" cy="18" r="2.5" fill={C.skin} />
            </g>
          </MotionGroup>
        </g>
        <g transform="translate(12, -27)">
          <MotionGroup type="rotate" values={sampled((t) => -10 - 138 * armWave(t))} motion={motion}>
            <Limb len={10} wStart={6} wEnd={5} fill={C.jersey} />
            <g transform="translate(0, 9)">
              <Limb len={17} wStart={4.8} wEnd={3.6} fill={C.skin} />
              <circle cx="0" cy="18" r="2.5" fill={C.skin} />
            </g>
          </MotionGroup>
        </g>
      </g>
    </g>
  );
}

/* Front-facing standing knee-to-opposite-elbow diagonal crunch. */
function StandingKneeToElbow({ enabled }: { enabled: boolean }) {
  const motion = { enabled, duration: 2.2 };
  const liftL = (t: number) => t <= 0.5 ? Math.sin(2 * Math.PI * t) ** 2 : 0;
  const liftR = (t: number) => t >= 0.5 ? Math.sin(2 * Math.PI * (t - 0.5)) ** 2 : 0;
  const torsoRot = sampled((t) => -16 * liftL(t) + 16 * liftR(t));

  return (
    <g>
      <line x1="66" y1="124" x2="114" y2="124" stroke={C.rest} strokeWidth="2.8" strokeLinecap="round" />
      <g transform="translate(90, 74)">
        {/* Left leg lifting high diagonally toward right elbow */}
        <g transform="translate(-6, 0)">
          <MotionGroup type="translate" values={FRAMES.map((t) => `${precise(4 * liftL(t))} ${precise(-11 * liftL(t))}`)} motion={motion}>
            <MotionGroup type="rotate" values={sampled((t) => 5 - 56 * liftL(t))} motion={motion}>
              <Limb len={24} wStart={10} wEnd={8.2} fill={C.shorts} />
              <g transform="translate(0, 24)">
                <MotionGroup type="rotate" values={sampled((t) => 54 * liftL(t))} motion={motion}>
                  <Limb len={23} wStart={8} wEnd={6.2} fill={C.shorts} />
                  <ellipse cx="-1" cy="24.5" rx="5.5" ry="3" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
                </MotionGroup>
              </g>
            </MotionGroup>
          </MotionGroup>
        </g>
        {/* Right leg lifting high diagonally toward left elbow */}
        <g transform="translate(6, 0)">
          <MotionGroup type="translate" values={FRAMES.map((t) => `${precise(-4 * liftR(t))} ${precise(-11 * liftR(t))}`)} motion={motion}>
            <MotionGroup type="rotate" values={sampled((t) => -5 + 56 * liftR(t))} motion={motion}>
              <Limb len={24} wStart={10} wEnd={8.2} fill={C.shorts} />
              <g transform="translate(0, 24)">
                <MotionGroup type="rotate" values={sampled((t) => -54 * liftR(t))} motion={motion}>
                  <Limb len={23} wStart={8} wEnd={6.2} fill={C.shorts} />
                  <ellipse cx="1" cy="24.5" rx="5.5" ry="3" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
                </MotionGroup>
              </g>
            </MotionGroup>
          </MotionGroup>
        </g>
        <rect x="-10.5" y="-6" width="21" height="11" rx="4" fill={C.shorts} />
        {/* Upper torso crunching toward lifted knee, elbows wide with hands by temples */}
        <g transform="translate(0, -4)">
          <MotionGroup type="rotate" values={torsoRot} motion={motion}>
            <path d="M-12.5 -26 C-13 -29 13 -29 12.5 -26 L9.8 -2 L-9.8 -2 Z" fill={C.jersey} />
            <FrontHead x={0} y={-28} />
            <g transform="translate(-12, -23) rotate(112)">
              <Limb len={12} wStart={5.8} wEnd={4.6} fill={C.jersey} />
              <g transform="translate(0, 12) rotate(115)">
                <Limb len={11} wStart={4.4} wEnd={3.5} fill={C.skin} />
              </g>
            </g>
            <g transform="translate(12, -23) rotate(-112)">
              <Limb len={12} wStart={5.8} wEnd={4.6} fill={C.jersey} />
              <g transform="translate(0, 12) rotate(-115)">
                <Limb len={11} wStart={4.4} wEnd={3.5} fill={C.skin} />
              </g>
            </g>
          </MotionGroup>
        </g>
      </g>
    </g>
  );
}

/* Dynamic split-stance jumping lunges with vertical spring hop and alternating legs. */
function JumpLunges({ enabled }: { enabled: boolean }) {
  const motion = { enabled, duration: 1.6 };
  const s = (t: number) => Math.tanh(2.2 * Math.cos(2 * Math.PI * t)) / Math.tanh(2.2);
  const hop = (t: number) => Math.sin(2 * Math.PI * t) ** 4;
  const hipY = FRAMES.map((t) => `0 ${precise(15 * (1 - hop(t)) - 11 * hop(t))}`);
  const leg = (sign: 1 | -1) => ({
    thigh: sampled((t) => -22 - 48 * sign * s(t) * (1 - 0.35 * hop(t))),
    shin: sampled((t) => 16 - 26 * sign * s(t) + 34 * Math.max(0, -sign * s(t))),
  });

  return (
    <g>
      <ellipse cx="90" cy="124" rx="30" ry="2.8" fill="#11151C" opacity="0.14" />
      <g className="hf-fig-guide" stroke={C.work} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <line x1="142" y1="68" x2="142" y2="46" />
        <polyline points="138,51 142,46 146,51" />
      </g>
      <g transform="translate(90, 72)">
        <MotionGroup type="translate" values={hipY} motion={motion}>
          <g transform="translate(2, 0)"><AnimatedLeg {...leg(-1)} motion={motion} far /></g>
          <g transform="translate(3, -27)">
            <MotionGroup type="rotate" values={sampled((t) => -8 + 42 * s(t))} motion={motion}>
              <SideArm far bent />
            </MotionGroup>
          </g>
          <g transform="rotate(6)">
            <SideTorso />
            <SideHead x={1} y={-32} />
          </g>
          <AnimatedLeg {...leg(1)} motion={motion} />
          <g transform="translate(0, -27)">
            <MotionGroup type="rotate" values={sampled((t) => -8 - 42 * s(t))} motion={motion}>
              <SideArm bent />
            </MotionGroup>
          </g>
        </MotionGroup>
      </g>
    </g>
  );
}

/* Squat jumps: deep squat exploding upward off floor and landing cleanly. */
function SquatJumps({ enabled }: { enabled: boolean }) {
  const motion = { enabled, duration: 1.7 };
  const down = (t: number) => t <= 0.5 ? Math.sin(2 * Math.PI * t) ** 2 : 0;
  const air = (t: number) => t >= 0.5 ? Math.sin(2 * Math.PI * (t - 0.5)) ** 2 : 0;
  const liftY = FRAMES.map((t) => `0 ${precise(-15 * air(t))}`);
  const shins = sampled((t) => 2 + 24 * down(t) - 6 * air(t));
  const thighs = sampled((t) => -4 - 96 * down(t) + 4 * air(t));
  const torso = sampled((t) => 3 + 100 * down(t));
  const arms = sampled((t) => 12 - 92 * down(t) - 165 * air(t));

  return (
    <g>
      <ellipse cx="90" cy="124" rx="22" ry="2.8" fill="#11151C" opacity="0.14" />
      <g className="hf-fig-guide" stroke={C.work} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <line x1="136" y1="68" x2="136" y2="42" />
        <polyline points="132,47 136,42 140,47" />
      </g>
      <MotionGroup type="translate" values={liftY} motion={motion}>
        <g transform="translate(94, 120)">
          <SideShoe far />
          <MotionGroup type="rotate" values={shins} motion={motion}>
            <Limb len={-28} wStart={6.4} wEnd={8.4} fill={C.shortsFar} />
            <g transform="translate(0, -28)">
              <MotionGroup type="rotate" values={thighs} motion={motion}>
                <Limb len={-28} wStart={9} wEnd={10.4} fill={C.shortsFar} />
              </MotionGroup>
            </g>
          </MotionGroup>
        </g>
        <g transform="translate(86, 120)">
          <SideShoe />
          <MotionGroup type="rotate" values={shins} motion={motion}>
            <Limb len={-28} wStart={6.6} wEnd={8.8} fill={C.shorts} />
            <g transform="translate(0, -28)">
              <MotionGroup type="rotate" values={thighs} motion={motion}>
                <Limb len={-28} wStart={9.2} wEnd={12} fill={C.shorts} />
                <g transform="translate(0, -28)">
                  <MotionGroup type="rotate" values={torso} motion={motion}>
                    <g transform="translate(4, -27)">
                      <MotionGroup type="rotate" values={arms} motion={motion}><SideArm far /></MotionGroup>
                    </g>
                    <SideTorso />
                    <SideHead x={1} y={-32} />
                    <g transform="translate(0, -27)">
                      <MotionGroup type="rotate" values={arms} motion={motion}><SideArm /></MotionGroup>
                    </g>
                  </MotionGroup>
                </g>
              </MotionGroup>
            </g>
          </MotionGroup>
        </g>
      </MotionGroup>
    </g>
  );
}

/* Standing wall calf stretch: hands braced on vertical wall, rear heel planted flat. */
function WallCalfStretch({ enabled }: { enabled: boolean }) {
  const motion = { enabled, duration: 3.2 };
  const press = (t: number) => Math.sin(Math.PI * t) ** 2;
  const rearAnkle: Point = [56, 120];
  const frontAnkle: Point = [98, 120];
  const wallHand: Point = [136, 56];

  const frames = FRAMES.map((t) => {
    const p = press(t);
    const lean = 20 + 8 * p;
    const rad = radians(lean);
    const hip: Point = [rearAnkle[0] + 54 * Math.sin(rad), rearAnkle[1] - 54 * Math.cos(rad)];
    const shoulder: Point = [hip[0] + 28 * Math.sin(rad), hip[1] - 28 * Math.cos(rad)];
    const frontLeg = solveTwoBoneUpIK(frontAnkle, hip, 27, 27, 1);
    const arm = solveTwoBoneUpIK(wallHand, shoulder, 18, 18, 1);
    return {
      lean: precise(lean),
      hipStr: `${precise(hip[0])} ${precise(hip[1])}`,
      frontShin: frontLeg.a1,
      frontThigh: frontLeg.a2Rel,
      arm1: arm.a1,
      arm2: arm.a2Rel,
    };
  });

  const fShin = unwrapAngles(frames.map((f) => f.frontShin));
  const fThigh = unwrapAngles(frames.map((f) => f.frontThigh));
  const arm1 = unwrapAngles(frames.map((f) => f.arm1));
  const arm2 = unwrapAngles(frames.map((f) => f.arm2));

  return (
    <g>
      {/* Crisp architectural wall on the right */}
      <line x1="138" y1="18" x2="138" y2="124" stroke={C.hair} strokeWidth="2.4" strokeLinecap="round" />
      <g stroke={C.hair} strokeOpacity="0.25" strokeWidth="1">
        <line x1="138" y1="30" x2="144" y2="24" />
        <line x1="138" y1="50" x2="144" y2="44" />
        <line x1="138" y1="70" x2="144" y2="64" />
        <line x1="138" y1="90" x2="144" y2="84" />
        <line x1="138" y1="110" x2="144" y2="104" />
      </g>
      <g className="hf-fig-guide" stroke={C.rest} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <line x1="42" y1="102" x2="42" y2="118" />
        <polyline points="38,113 42,118 46,113" />
      </g>
      {/* Straight rear stretching leg anchored at heel */}
      <g transform="translate(56, 120)">
        <SideShoe far />
        <MotionGroup type="rotate" values={frames.map((f) => f.lean)} motion={motion}>
          <Limb len={-54} wStart={6.4} wEnd={11} fill={C.shortsFar} />
        </MotionGroup>
      </g>
      {/* Front bent leg anchored on floor */}
      <g transform="translate(98, 120)">
        <SideShoe />
        <MotionGroup type="rotate" values={fShin} motion={motion}>
          <Limb len={-27} wStart={6.6} wEnd={8.8} fill={C.shorts} />
          <g transform="translate(0, -27)">
            <MotionGroup type="rotate" values={fThigh} motion={motion}>
              <Limb len={-27} wStart={9} wEnd={11.8} fill={C.shorts} />
            </MotionGroup>
          </g>
        </MotionGroup>
      </g>
      {/* Leaning torso */}
      <MotionGroup type="translate" values={frames.map((f) => f.hipStr)} motion={motion}>
        <MotionGroup type="rotate" values={frames.map((f) => f.lean)} motion={motion}>
          <SideTorso />
          <SideHead x={1} y={-32} />
        </MotionGroup>
      </MotionGroup>
      {/* Braced arms against wall */}
      <g transform="translate(136, 56)">
        <ellipse cx="1" cy="0" rx="2.4" ry="4.5" fill={C.skin} />
        <MotionGroup type="rotate" values={arm1} motion={motion}>
          <Limb len={-18} wStart={4.2} wEnd={5} fill={C.skin} />
          <g transform="translate(0, -18)">
            <MotionGroup type="rotate" values={arm2} motion={motion}>
              <Limb len={-18} wStart={5.2} wEnd={6.4} fill={C.jersey} />
            </MotionGroup>
          </g>
        </MotionGroup>
      </g>
    </g>
  );
}

/* Supine knees-to-chest decompression stretch on mat. */
function SupineKneesToChest({ enabled }: { enabled: boolean }) {
  const motion = { enabled, duration: 3.4 };
  const hug = (t: number) => Math.sin(Math.PI * t) ** 2;
  const thigh = sampled((t) => -16 - 30 * hug(t));
  const shin = sampled((t) => 104 + 14 * hug(t));
  const arm = sampled((t) => 46 - 20 * hug(t));

  return (
    <g>
      <FloorMat x={16} width={148} />
      <path
        className="hf-fig-guide"
        d="M114 70 C102 64 88 64 78 72"
        stroke={C.rest}
        strokeWidth="1.8"
        strokeDasharray="3 3"
        strokeLinecap="round"
      />
      {/* Far hugged leg */}
      <g transform="translate(96, 113)">
        <MotionGroup type="rotate" values={thigh} motion={motion}>
          <Limb len={-24} wStart={10.4} wEnd={8.2} fill={C.shortsFar} />
          <g transform="translate(0, -24)">
            <MotionGroup type="rotate" values={shin} motion={motion}>
              <Limb len={-23} wStart={7.8} wEnd={5.8} fill={C.shortsFar} />
            </MotionGroup>
          </g>
        </MotionGroup>
      </g>
      {/* Supine torso & head resting on mat */}
      <g transform="translate(94, 114) rotate(-88)">
        <SideTorso />
        <SideHead x={-2} y={-32} />
      </g>
      {/* Near hugged leg */}
      <g transform="translate(94, 113)">
        <MotionGroup type="rotate" values={thigh} motion={motion}>
          <Limb len={-24} wStart={11.4} wEnd={8.6} fill={C.shorts} />
          <g transform="translate(0, -24)">
            <MotionGroup type="rotate" values={shin} motion={motion}>
              <Limb len={-23} wStart={8.2} wEnd={6.2} fill={C.shorts} />
              <g transform="translate(0, -23) rotate(-95)"><SideShoe /></g>
            </MotionGroup>
          </g>
        </MotionGroup>
      </g>
      {/* Arms wrapping gently toward shins */}
      <g transform="translate(65, 110)">
        <MotionGroup type="rotate" values={arm} motion={motion}>
          <Limb len={-13} wStart={6.2} wEnd={5} fill={C.jersey} />
          <g transform="translate(0, -13) rotate(22)">
            <Limb len={-17} wStart={4.6} wEnd={3.6} fill={C.skin} />
            <circle cx="0" cy="-18" r="2.5" fill={C.skin} />
          </g>
        </MotionGroup>
      </g>
    </g>
  );
}

/* Front-facing standing neck & upper trapezius lateral stretch. */
function NeckStretch({ enabled }: { enabled: boolean }) {
  const motion = { enabled, duration: 3.8 };
  const tilt = (t: number) => Math.sin(2 * Math.PI * t);
  const headAngle = sampled((t) => 22 * tilt(t));

  return (
    <g>
      <ellipse cx="90" cy="124" rx="22" ry="2.8" fill="#11151C" opacity="0.13" />
      <path
        className="hf-fig-guide"
        d="M72 20 C82 14 98 14 108 20"
        stroke={C.rest}
        strokeWidth="1.8"
        strokeDasharray="3 3"
        strokeLinecap="round"
      />
      <g transform="translate(90, 74)">
        <g transform="translate(-6, 0) rotate(5)">
          <Limb len={47} wStart={10} wEnd={6.6} fill={C.shorts} />
          <ellipse cx="-2" cy="48.5" rx="6" ry="3.2" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
        </g>
        <g transform="translate(6, 0) rotate(-5)">
          <Limb len={47} wStart={10} wEnd={6.6} fill={C.shorts} />
          <ellipse cx="2" cy="48.5" rx="6" ry="3.2" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
        </g>
        <rect x="-10.5" y="-6" width="21" height="11" rx="4" fill={C.shorts} />
        <path d="M-12.5 -29 C-13 -32 13 -32 12.5 -29 L9.8 -5 L-9.8 -5 Z" fill={C.jersey} />
        {/* Relaxed arms down along body */}
        <g transform="translate(-12, -27) rotate(8)">
          <Limb len={10} wStart={6} wEnd={5} fill={C.jersey} />
          <g transform="translate(0, 9)">
            <Limb len={17} wStart={4.8} wEnd={3.6} fill={C.skin} />
            <circle cx="0" cy="18" r="2.5" fill={C.skin} />
          </g>
        </g>
        <g transform="translate(12, -27) rotate(-8)">
          <Limb len={10} wStart={6} wEnd={5} fill={C.jersey} />
          <g transform="translate(0, 9)">
            <Limb len={17} wStart={4.8} wEnd={3.6} fill={C.skin} />
            <circle cx="0" cy="18" r="2.5" fill={C.skin} />
          </g>
        </g>
        {/* Gently tilting head */}
        <g transform="translate(0, -31)">
          <MotionGroup type="rotate" values={headAngle} motion={motion}>
            <FrontHead x={0} y={0} />
          </MotionGroup>
        </g>
      </g>
    </g>
  );
}

/* Calm seated box-breathing (4-4-4-4) with pulsing concentric breath rings. */
function BoxBreathing({ enabled }: { enabled: boolean }) {
  const dur = '6.4s';
  return (
    <g>
      <FloorMat x={22} width={136} />
      {/* Expanding & holding breath halo */}
      <circle cx="90" cy="72" r="20" stroke={C.rest} strokeWidth="1.6" strokeDasharray="3 3" opacity="0.55">
        {enabled && (
          <animate attributeName="r" values="18;30;30;18;18" keyTimes="0;0.25;0.5;0.75;1" dur={dur} repeatCount="indefinite" />
        )}
      </circle>
      <circle cx="90" cy="72" r="14" fill={C.rest} opacity="0.12">
        {enabled && (
          <animate attributeName="r" values="12;23;23;12;12" keyTimes="0;0.25;0.5;0.75;1" dur={dur} repeatCount="indefinite" />
        )}
      </circle>
      {/* Cross-legged seated posture */}
      <g transform="translate(90, 106)">
        <g transform="translate(-8, 6) rotate(72)">
          <Limb len={24} wStart={9.8} wEnd={6.8} fill={C.shortsFar} />
        </g>
        <g transform="translate(8, 6) rotate(-72)">
          <Limb len={24} wStart={9.8} wEnd={6.8} fill={C.shorts} />
        </g>
        <rect x="-12" y="2" width="24" height="10" rx="5" fill={C.shorts} />
        <path d="M-12.5 -28 C-13 -31 13 -31 12.5 -28 L10 3 L-10 3 Z" fill={C.jersey} />
        <FrontHead x={0} y={-30} />
        {/* Relaxed arms resting on knees */}
        <g transform="translate(-12, -25) rotate(22)">
          <Limb len={13} wStart={5.8} wEnd={4.6} fill={C.jersey} />
          <g transform="translate(0, 13) rotate(-14)">
            <Limb len={16} wStart={4.4} wEnd={3.5} fill={C.skin} />
            <circle cx="0" cy="17" r="2.5" fill={C.skin} />
          </g>
        </g>
        <g transform="translate(12, -25) rotate(-22)">
          <Limb len={13} wStart={5.8} wEnd={4.6} fill={C.jersey} />
          <g transform="translate(0, 13) rotate(14)">
            <Limb len={16} wStart={4.4} wEnd={3.5} fill={C.skin} />
            <circle cx="0" cy="17" r="2.5" fill={C.skin} />
          </g>
        </g>
      </g>
    </g>
  );
}

/* Isometric supine hollow-body hold: lower back anchored, arms & legs elevated. */
function HollowHold() {
  return (
    <g>
      <FloorMat x={14} width={152} />
      <path d="M40 94 Q90 112 142 94" stroke={C.blue} strokeWidth="1.5" strokeDasharray="4 4" strokeLinecap="round" />
      <g transform="translate(90, 115)">
        {/* Elevated straight far & near legs */}
        <g transform="rotate(-70)">
          <Limb len={48} wStart={10.4} wEnd={6.2} fill={C.shortsFar} />
        </g>
        <g transform="rotate(-67)">
          <Limb len={49} wStart={11.2} wEnd={6.6} fill={C.shorts} />
          <g transform="translate(0, 49) rotate(-90)"><SideShoe /></g>
        </g>
        {/* Slightly curled supine torso & extended overhead arms */}
        <g transform="rotate(-72)">
          <g transform="translate(2, -28) rotate(172)"><SideArm far /></g>
          <SideTorso />
          <SideHead x={0} y={-32} />
          <g transform="translate(-1, -28) rotate(174)"><SideArm /></g>
        </g>
      </g>
    </g>
  );
}

/* Front-facing standing dumbbell overhead press. */
function OverheadPress({ enabled }: { enabled: boolean }) {
  const motion = { enabled, duration: 2.6 };
  const press = (t: number) => Math.sin(Math.PI * t) ** 2;
  const lUpper = sampled((t) => 96 + 68 * press(t));
  const lFore = sampled((t) => 84 - 74 * press(t));
  const rUpper = sampled((t) => -96 - 68 * press(t));
  const rFore = sampled((t) => -84 + 74 * press(t));

  return (
    <g>
      <ellipse cx="90" cy="124" rx="22" ry="2.8" fill="#11151C" opacity="0.13" />
      <g className="hf-fig-guide" stroke={C.work} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <line x1="48" y1="36" x2="48" y2="18" />
        <polyline points="44,23 48,18 52,23" />
        <line x1="132" y1="36" x2="132" y2="18" />
        <polyline points="128,23 132,18 136,23" />
      </g>
      <g transform="translate(90, 74)">
        <g transform="translate(-6, 0) rotate(5)">
          <Limb len={47} wStart={10} wEnd={6.6} fill={C.shorts} />
          <ellipse cx="-2" cy="48.5" rx="6" ry="3.2" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
        </g>
        <g transform="translate(6, 0) rotate(-5)">
          <Limb len={47} wStart={10} wEnd={6.6} fill={C.shorts} />
          <ellipse cx="2" cy="48.5" rx="6" ry="3.2" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
        </g>
        <rect x="-10.5" y="-6" width="21" height="11" rx="4" fill={C.shorts} />
        <path d="M-12.5 -29 C-13 -32 13 -32 12.5 -29 L9.8 -5 L-9.8 -5 Z" fill={C.jersey} />
        <FrontHead x={0} y={-31} />
        {/* Left pressing arm + dumbbell */}
        <g transform="translate(-12, -26)">
          <MotionGroup type="rotate" values={lUpper} motion={motion}>
            <Limb len={12} wStart={6} wEnd={5} fill={C.jersey} />
            <g transform="translate(0, 12)">
              <MotionGroup type="rotate" values={lFore} motion={motion}>
                <Limb len={13} wStart={4.8} wEnd={3.8} fill={C.skin} />
                <rect x="-6" y="11" width="12" height="4.4" rx="1.6" fill={C.hair} />
              </MotionGroup>
            </g>
          </MotionGroup>
        </g>
        {/* Right pressing arm + dumbbell */}
        <g transform="translate(12, -26)">
          <MotionGroup type="rotate" values={rUpper} motion={motion}>
            <Limb len={12} wStart={6} wEnd={5} fill={C.jersey} />
            <g transform="translate(0, 12)">
              <MotionGroup type="rotate" values={rFore} motion={motion}>
                <Limb len={13} wStart={4.8} wEnd={3.8} fill={C.skin} />
                <rect x="-6" y="11" width="12" height="4.4" rx="1.6" fill={C.hair} />
              </MotionGroup>
            </g>
          </MotionGroup>
        </g>
      </g>
    </g>
  );
}

/* Side-profile chair triceps dips with exact arm & leg IK. */
function ChairDips({ enabled }: { enabled: boolean }) {
  const motion = { enabled, duration: 2.6 };
  const dip = (t: number) => Math.sin(Math.PI * t) ** 2;
  const wrist: Point = [62, 87];
  const ankle: Point = [132, 120];

  const frames = FRAMES.map((t) => {
    const p = dip(t);
    const shoulder: Point = [74 + 2 * p, 62 + 14 * p];
    const hip: Point = [shoulder[0], shoulder[1] + 29];
    const arm = solveTwoBoneUpIK(wrist, shoulder, 15, 15, -1);
    const leg = solveTwoBoneUpIK(ankle, hip, 32, 33, 1);
    return {
      hipStr: `${precise(hip[0])} ${precise(hip[1])}`,
      arm1: arm.a1,
      arm2: arm.a2Rel,
      shin: leg.a1,
      thigh: leg.a2Rel,
    };
  });

  const arm1Vals = unwrapAngles(frames.map((f) => f.arm1));
  const arm2Vals = unwrapAngles(frames.map((f) => f.arm2));
  const shinVals = unwrapAngles(frames.map((f) => f.shin));
  const thighVals = unwrapAngles(frames.map((f) => f.thigh));

  return (
    <g>
      {/* Architectural chair silhouette */}
      <g stroke={C.hair} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <line x1="34" y1="50" x2="34" y2="123" />
        <line x1="34" y1="88" x2="64" y2="88" />
        <line x1="60" y1="88" x2="60" y2="123" />
      </g>
      <g className="hf-fig-guide" stroke={C.work} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <line x1="94" y1="42" x2="94" y2="60" />
        <polyline points="90,55 94,60 98,55" />
      </g>
      {/* Extended legs anchored at floor heels */}
      <g transform="translate(132, 120)">
        <SideShoe />
        <MotionGroup type="rotate" values={shinVals} motion={motion}>
          <Limb len={-32} wStart={6.4} wEnd={8.6} fill={C.shorts} />
          <g transform="translate(0, -32)">
            <MotionGroup type="rotate" values={thighVals} motion={motion}>
              <Limb len={-33} wStart={8.8} wEnd={11.5} fill={C.shorts} />
            </MotionGroup>
          </g>
        </MotionGroup>
      </g>
      {/* Upright dipping torso */}
      <MotionGroup type="translate" values={frames.map((f) => f.hipStr)} motion={motion}>
        <SideTorso />
        <SideHead x={1} y={-32} />
      </MotionGroup>
      {/* Triceps-dipping arm anchored on chair edge */}
      <g transform="translate(62, 87)">
        <ellipse cx="0" cy="0" rx="4.5" ry="2" fill={C.skin} />
        <MotionGroup type="rotate" values={arm1Vals} motion={motion}>
          <Limb len={-15} wStart={4.4} wEnd={5} fill={C.skin} />
          <g transform="translate(0, -15)">
            <MotionGroup type="rotate" values={arm2Vals} motion={motion}>
              <Limb len={-15} wStart={5.4} wEnd={6.4} fill={C.jersey} />
            </MotionGroup>
          </g>
        </MotionGroup>
      </g>
    </g>
  );
}

function renderExerciseVariant(exerciseId: string | undefined, enabled: boolean) {
  switch (exerciseId) {
    case 'forearm-plank': return <StableForearmPlank />;
    case 'side-plank-forearm': return <SidePlank />;
    case 'mountain-climbers-slow': return <MountainClimber enabled={enabled} />;
    case 'prone-swimmers': return <ProneSwimmers enabled={enabled} />;
    case 'superman-back-extension': return <ProneSuperman enabled={enabled} />;
    case 'quiet-squat-to-reach': return <SquatToReach enabled={enabled} />;
    case 'high-knees-jog': return <HighKneesRun enabled={enabled} />;
    case 'glute-bridge':
    case 'band-glute-bridge-abduction':
      return <GluteBridge enabled={enabled} />;
    case 'single-leg-glute-bridge':
      return <GluteBridge enabled={enabled} singleLeg />;
    case 'thoracic-openers': return <StandingChestOpener enabled={enabled} />;
    case 'cat-cow-standing': return <StandingCatCow enabled={enabled} />;
    case 'torso-rotations-reach': return <StandingTorsoRotation enabled={enabled} />;
    case 'hip-circles-mobility': return <StandingHipCircles enabled={enabled} />;
    case 'ankle-calf-pumps': return <AnkleCalfPumps enabled={enabled} />;
    case 'shadow-boxing':
    case 'fast-punches-uppercut':
      return <ShadowBoxing enabled={enabled} />;
    case 'step-jacks': return <StepJacks enabled={enabled} />;
    case 'standing-knee-to-elbow': return <StandingKneeToElbow enabled={enabled} />;
    case 'jump-lunges': return <JumpLunges enabled={enabled} />;
    case 'squat-jumps': return <SquatJumps enabled={enabled} />;
    case 'calf-wall-stretch': return <WallCalfStretch enabled={enabled} />;
    case 'knees-to-chest-release':
    case 'supine-spinal-twist':
    case 'figure-four-supine':
      return <SupineKneesToChest enabled={enabled} />;
    case 'neck-trapezius-stretch': return <NeckStretch enabled={enabled} />;
    case 'diaphragmatic-box-breathing': return <BoxBreathing enabled={enabled} />;
    case 'mat-hollow-hold': return <HollowHold />;
    case 'dumbbell-overhead-press': return <OverheadPress enabled={enabled} />;
    case 'chair-triceps-dips': return <ChairDips enabled={enabled} />;
    default: return null;
  }
}

/**
 * Smoothly animated, anatomically proportioned human athlete SVG illustrations
 * covering all 15 MovementPattern values.
 */
export function ExerciseFigure({ pattern, exerciseId, className }: ExerciseFigureProps) {
  const reducedMotion = useSyncExternalStore(subscribeMotionPreference, getReducedMotion, () => false);
  const motionEnabled = !reducedMotion;
  return (
    <svg
      viewBox="0 0 180 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`hf-figure-svg ${className ?? ''}`}
      aria-hidden="true"
    >
      {/* Subtle architectural reference studio grid */}
      <g stroke="currentColor" opacity="0.12" strokeWidth="0.8">
        <line x1="30" y1="12" x2="30" y2="124" />
        <line x1="90" y1="12" x2="90" y2="124" strokeDasharray="3 4" />
        <line x1="150" y1="12" x2="150" y2="124" />
        <line x1="14" y1="44" x2="166" y2="44" />
        <line x1="14" y1="84" x2="166" y2="84" />
      </g>

      {/* Crisp floor studio baseline */}
      <line x1="14" y1="124" x2="166" y2="124" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1.2" />

      {renderExerciseVariant(exerciseId, motionEnabled) ?? renderHumanPattern(pattern, motionEnabled)}
    </svg>
  );
}

function renderHumanPattern(pattern: MovementPattern, motionEnabled: boolean) {
  switch (pattern) {
    /* ========================================================================
       1. SQUAT
       ======================================================================== */
    case 'squat':
      return (
        <g>
          {/* Motion guide arrow */}
          <g className="hf-fig-guide" stroke={C.work} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <line x1="42" y1="56" x2="42" y2="78" />
            <polyline points="38,73 42,78 46,73" />
          </g>

          {/* Ground shadow */}
          <ellipse cx="92" cy="124" rx="22" ry="2.8" fill="#11151C" opacity="0.14" />

          {/* Far anchored leg */}
          <g transform="translate(96, 120)">
            <SideShoe far />
            {/* Keep the rear ankle offset, but converge both thighs at the pelvis. */}
            <g className="hf-fig-joint hf-squat-far-leg">
              <g className="hf-fig-joint hf-squat-shin">
                <Limb len={-28} wStart={6.4} wEnd={8.4} fill={C.shortsFar} />
                <g transform="translate(0, -28)">
                  <g className="hf-fig-joint hf-squat-thigh">
                    <Limb len={-28} wStart={9} wEnd={10.4} fill={C.shortsFar} />
                  </g>
                </g>
              </g>
            </g>
          </g>

          {/* Near anchored leg + full torso + arms */}
          <g transform="translate(88, 120)">
            <SideShoe />
            <g className="hf-fig-joint hf-squat-shin">
              <Limb len={-28} wStart={6.6} wEnd={8.8} fill={C.shorts} />
              <g transform="translate(0, -28)">
                <g className="hf-fig-joint hf-squat-thigh">
                  <Limb len={-28} wStart={9.4} wEnd={12} fill={C.shorts} />
                  <g transform="translate(0, -28)">
                    <g className="hf-fig-joint hf-squat-torso">
                      {/* Far arm behind torso */}
                      <g transform="translate(4, -27)">
                        <g className="hf-fig-joint hf-squat-arm">
                          <SideArm far />
                        </g>
                      </g>
                      <SideTorso />
                      <SideHead x={1} y={-32} />
                      {/* Near arm */}
                      <g transform="translate(0, -27)">
                        <g className="hf-fig-joint hf-squat-arm">
                          <SideArm />
                        </g>
                      </g>
                    </g>
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      );

    /* ========================================================================
       2. PUSH — Full push-up anchored at toes and hands
       ======================================================================== */
    case 'push':
      return (
        <g>
          <FloorMat x={18} width={144} />
          {/* Vertical press guide */}
          <g className="hf-fig-guide" stroke={C.work} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <line x1="126" y1="54" x2="126" y2="74" />
            <polyline points="122,59 126,54 130,59" />
            <polyline points="122,69 126,74 130,69" />
          </g>

          {/* Far arm anchored at hand */}
          <g transform="translate(117, 121)">
            <g className="hf-fig-joint hf-push-forearm">
              <Limb len={-13.5} wStart={4.4} wEnd={5.2} fill={C.skinShadow} />
              <g transform="translate(0, -13.5)">
                <g className="hf-fig-joint hf-push-upperarm">
                  <Limb len={-13.5} wStart={5.4} wEnd={6.4} fill={C.jerseyDark} />
                </g>
              </g>
            </g>
          </g>

          {/* Straight athletic body pivoting at toes (40, 120) */}
          <g transform="translate(40, 120)">
            {/* Planted toes sneaker */}
            <ellipse cx="0" cy="0" rx="5" ry="3.5" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
            <g className="hf-fig-joint hf-push-body">
              {/* Far leg */}
              <g transform="translate(0, -2) rotate(90)">
                <Limb len={-46} wStart={6.5} wEnd={10.5} fill={C.shortsFar} />
              </g>
              {/* Near leg */}
              <g transform="translate(0, 0) rotate(90)">
                <Limb len={-48} wStart={7} wEnd={11.5} fill={C.shorts} />
              </g>
              {/* Torso horizontal along +X */}
              <g transform="translate(46, 0) rotate(90)">
                <SideTorso />
                <SideHead x={-1} y={-32} />
              </g>
            </g>
          </g>

          {/* Near arm anchored at hand (112, 121) */}
          <g transform="translate(112, 121)">
            <ellipse cx="3" cy="1" rx="5.5" ry="2.2" fill={C.skin} />
            <g className="hf-fig-joint hf-push-forearm">
              <Limb len={-13.5} wStart={4.6} wEnd={5.5} fill={C.skin} />
              <g transform="translate(0, -13.5)">
                <g className="hf-fig-joint hf-push-upperarm">
                  <Limb len={-13.5} wStart={5.6} wEnd={6.8} fill={C.jersey} />
                </g>
              </g>
            </g>
          </g>
        </g>
      );

    /* ========================================================================
       3. LUNGE — Split-stance 90/90 lunge
       ======================================================================== */
    case 'lunge':
      return (
        <g>
          <ellipse cx="88" cy="124" rx="38" ry="2.8" fill="#11151C" opacity="0.13" />
          {/* Vertical drop guide */}
          <g className="hf-fig-guide" stroke={C.work} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <line x1="142" y1="54" x2="142" y2="76" />
            <polyline points="138,71 142,76 146,71" />
          </g>

          {/* Rear ankle stays fixed; both segments articulate upward to the moving hip. */}
          <g transform="translate(57, 111.3)">
            <g transform="rotate(40)">
              <SideShoe far />
            </g>
            <g className="hf-fig-joint hf-lunge-bshin">
              <Limb len={-25} wStart={6.2} wEnd={8.2} fill={C.shortsFar} />
              <g transform="translate(0, -25)">
                <g className="hf-fig-joint hf-lunge-bthigh">
                  <Limb len={-27} wStart={8.6} wEnd={11} fill={C.shortsFar} />
                </g>
              </g>
            </g>
          </g>

          {/* Anchored at front ankle (116, 120) */}
          <g transform="translate(116, 120)">
            <SideShoe />
            <g className="hf-fig-joint hf-lunge-fshin">
              <Limb len={-26} wStart={6.4} wEnd={8.6} fill={C.shorts} />
              <g transform="translate(0, -26)">
                <g className="hf-fig-joint hf-lunge-fthigh">
                  <Limb len={-27} wStart={9.2} wEnd={11.8} fill={C.shorts} />
                  {/* Hip joint */}
                  <g transform="translate(0, -27)">
                    <g className="hf-fig-joint hf-lunge-torso">
                      {/* Upright athletic torso */}
                      <SideTorso />
                      <SideHead x={1} y={-32} />

                      {/* Hand on hip for balance */}
                      <g transform="translate(-1, -26) rotate(24)">
                        <Limb len={12} wStart={6} wEnd={4.8} fill={C.jersey} />
                        <g transform="translate(0, 12) rotate(-62)">
                          <Limb len={11} wStart={4.6} wEnd={3.6} fill={C.skin} />
                        </g>
                      </g>
                    </g>
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      );

    /* ========================================================================
       4. HINGE — Hip hinge / Romanian deadlift
       ======================================================================== */
    case 'hinge':
      return (
        <g>
          <ellipse cx="86" cy="124" rx="20" ry="2.8" fill="#11151C" opacity="0.14" />
          {/* Hip hinge arc guide */}
          <path
            className="hf-fig-guide"
            d="M66 56 C55 58 48 66 47 76"
            stroke={C.work}
            strokeWidth="1.8"
            strokeDasharray="3 3"
            strokeLinecap="round"
          />

          {/* Far foot stays offset while both thighs converge at the same pelvis. */}
          <g transform="translate(92, 120)">
            <SideShoe far />
            <g transform="skewX(8)">
              <g className="hf-fig-joint hf-hinge-shin">
                <Limb len={-28} wStart={6.4} wEnd={8.4} fill={C.shortsFar} />
                <g transform="translate(0, -28)">
                  <g className="hf-fig-joint hf-hinge-thigh">
                    <Limb len={-28} wStart={9} wEnd={10.4} fill={C.shortsFar} />
                  </g>
                </g>
              </g>
            </g>
          </g>

          {/* Near leg + hinged torso + plumb vertical arms */}
          <g transform="translate(84, 120)">
            <SideShoe />
            <g className="hf-fig-joint hf-hinge-shin">
              <Limb len={-28} wStart={6.6} wEnd={8.8} fill={C.shorts} />
              <g transform="translate(0, -28)">
                <g className="hf-fig-joint hf-hinge-thigh">
                  <Limb len={-28} wStart={9.4} wEnd={12} fill={C.shorts} />
                  <g transform="translate(0, -28)">
                    <g className="hf-fig-joint hf-hinge-torso">
                      <g transform="translate(3, -27)">
                        <g className="hf-fig-joint hf-hinge-arm">
                          <SideArm far />
                        </g>
                      </g>
                      <SideTorso />
                      <SideHead x={1} y={-32} />
                      <g transform="translate(0, -27)">
                        <g className="hf-fig-joint hf-hinge-arm">
                          <SideArm />
                        </g>
                      </g>
                    </g>
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      );

    /* ========================================================================
       5. PULL — Bent-over athletic row
       ======================================================================== */
    case 'pull':
      return (
        <g>
          <ellipse cx="84" cy="124" rx="24" ry="2.8" fill="#11151C" opacity="0.14" />
          {/* Pull vector arrow */}
          <g className="hf-fig-guide" stroke={C.work} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <line x1="106" y1="84" x2="94" y2="66" />
            <polyline points="92,72 94,66 100,68" />
          </g>

          {/* The offset rear ankle shares the near leg's pelvis anchor.
              Both segments retain their 27-unit length. */}
          <g transform="translate(92, 120)">
            <SideShoe far />
            <g transform="rotate(-8.703)">
              <Limb len={-27} wStart={6.4} wEnd={8.4} fill={C.shortsFar} />
              <g transform="translate(0, -27) rotate(-12.410)">
                <Limb len={-27} wStart={9} wEnd={11.5} fill={C.shortsFar} />
              </g>
            </g>
          </g>

          <g transform="translate(80, 120)">
            <SideShoe />
            <g transform="rotate(14)">
              <Limb len={-27} wStart={6.6} wEnd={8.8} fill={C.shorts} />
              <g transform="translate(0, -27) rotate(-32)">
                <Limb len={-27} wStart={9.4} wEnd={12} fill={C.shorts} />
                <g transform="translate(0, -27)">
                  <g className="hf-fig-joint hf-pull-torso-breath">
                    {/* Far rowing arm */}
                    <g transform="translate(3, -27)">
                      <g className="hf-fig-joint hf-pull-uarm">
                        <Limb len={15} wStart={6} wEnd={5} fill={C.jerseyDark} />
                        <g transform="translate(0, 15)">
                          <g className="hf-fig-joint hf-pull-farm">
                            <Limb len={14} wStart={4.6} wEnd={3.6} fill={C.skinShadow} />
                            <rect x="-4" y="13" width="8" height="4.5" rx="1.5" fill={C.hair} />
                          </g>
                        </g>
                      </g>
                    </g>

                    <SideTorso />
                    <SideHead x={1} y={-32} />

                    {/* Near rowing arm + compact dumbbell/load */}
                    <g transform="translate(0, -27)">
                      <g className="hf-fig-joint hf-pull-uarm">
                        <Limb len={15} wStart={6.4} wEnd={5.2} fill={C.jersey} />
                        <g transform="translate(0, 15)">
                          <g className="hf-fig-joint hf-pull-farm">
                            <Limb len={14} wStart={4.8} wEnd={3.8} fill={C.skin} />
                            <rect x="-4.5" y="13" width="9" height="4.8" rx="1.5" fill={C.hair} />
                          </g>
                        </g>
                      </g>
                    </g>
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      );

    /* ========================================================================
       6. CORE-PLANK — Forearm plank with controlled knee drive
       ======================================================================== */
    case 'core-plank':
      return (
        <g>
          <FloorMat x={18} width={144} />
          {/* Core alignment guide */}
          <line
            className="hf-fig-guide"
            x1="34"
            y1="82"
            x2="132"
            y2="78"
            stroke={C.blue}
            strokeWidth="1.4"
            strokeDasharray="4 4"
          />

          <g className="hf-fig-joint hf-plank-body">
            {/* Far planted leg */}
            <g transform="translate(36, 118)">
              <ellipse cx="0" cy="0" rx="4.8" ry="3.2" fill="#DCE0E5" stroke={C.shoeSole} strokeWidth="1.1" />
              <g transform="rotate(78)">
                <Limb len={-48} wStart={6.5} wEnd={10.5} fill={C.shortsFar} />
              </g>
            </g>

            {/* Body & torso */}
            <g transform="translate(83, 107)">
              {/* Near animated driving leg from hip */}
              <g className="hf-fig-joint hf-plank-near-thigh">
                <g transform="rotate(79.5)">
                  <Limb len={25} wStart={11.5} wEnd={8.8} fill={C.shorts} />
                  <g transform="translate(0, 25)">
                    <g className="hf-fig-joint hf-plank-near-shin">
                      <Limb len={24} wStart={8.2} wEnd={6.4} fill={C.shorts} />
                      <g transform="translate(0, 24) rotate(-79.5)">
                        <SideShoe />
                      </g>
                    </g>
                  </g>
                </g>
              </g>

              {/* Straight torso in plank */}
              <g transform="rotate(83)">
                <SideTorso />
                <SideHead x={-1} y={-32} />
              </g>

              {/* Forearm support on mat */}
              <g transform="translate(31, -4)">
                <Limb len={16} wStart={6.4} wEnd={5.2} fill={C.jersey} />
                <g transform="translate(0, 16) rotate(-88)">
                  <Limb len={15} wStart={4.8} wEnd={3.8} fill={C.skin} />
                </g>
              </g>
            </g>
          </g>
        </g>
      );

    /* ========================================================================
       7. CORE-FLOOR — Supine Dead-Bug on mat
       ======================================================================== */
    case 'core-floor':
      return (
        <g>
          <FloorMat x={16} width={148} />

          {/* Far arm behind torso */}
          <g transform="translate(65, 111)">
            <g className="hf-fig-joint hf-core-farm">
              <Limb len={-26} wStart={5.6} wEnd={4.2} fill={C.skinShadow} />
            </g>
          </g>

          {/* Far leg */}
          <g transform="translate(94, 113)">
            <g className="hf-fig-joint hf-core-fthigh">
              <Limb len={-25} wStart={10.5} wEnd={8.2} fill={C.shortsFar} />
              <g transform="translate(0, -25)">
                <g className="hf-fig-joint hf-core-fshin">
                  <Limb len={-24} wStart={7.8} wEnd={5.8} fill={C.shortsFar} />
                </g>
              </g>
            </g>
          </g>

          {/* Supine athlete back on mat */}
          <g transform="translate(94, 114) rotate(-88)">
            <SideTorso />
            <SideHead x={-2} y={-32} />
          </g>

          {/* Near arm */}
          <g transform="translate(65, 111)">
            <g className="hf-fig-joint hf-core-narm">
              <Limb len={-11} wStart={6.2} wEnd={5.2} fill={C.jersey} />
              <g transform="translate(0, -11)">
                <Limb len={-16} wStart={4.8} wEnd={3.6} fill={C.skin} />
                <circle cx="0" cy="-17" r="2.5" fill={C.skin} />
              </g>
            </g>
          </g>

          {/* Near leg */}
          <g transform="translate(94, 113)">
            <g className="hf-fig-joint hf-core-nthigh">
              <Limb len={-25} wStart={11.2} wEnd={8.6} fill={C.shorts} />
              <g transform="translate(0, -25)">
                <g className="hf-fig-joint hf-core-nshin">
                  <Limb len={-24} wStart={8.2} wEnd={6.2} fill={C.shorts} />
                  <g transform="translate(0, -24) rotate(-90)">
                    <SideShoe />
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      );

    /* ========================================================================
       8. CARDIO-LOW-IMPACT — Rhythmic quiet high-knee march
       ======================================================================== */
    case 'cardio-low-impact':
      return (
        <g>
          {/* Quiet grounded indicator under feet */}
          <line x1="68" y1="124" x2="112" y2="124" stroke={C.rest} strokeWidth="2.8" strokeLinecap="round" />
          {/* Knee drive arc */}
          <path
            className="hf-fig-guide"
            d="M116 96 C122 88 122 76 114 68"
            stroke={C.work}
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          <g transform="translate(88, 70)">
            <g className="hf-fig-joint hf-march-hip">
              {/* Far leg */}
              <g transform="translate(2, 0)">
                <g className="hf-fig-joint hf-march-fthigh">
                  <Limb len={26} wStart={10.8} wEnd={8.4} fill={C.shortsFar} />
                  <g transform="translate(0, 26)">
                    <g className="hf-fig-joint hf-march-fshin">
                      <Limb len={25} wStart={8} wEnd={6.2} fill={C.shortsFar} />
                      <g transform="translate(0, 25)">
                        <SideShoe far />
                      </g>
                    </g>
                  </g>
                </g>
              </g>

              {/* Far arm */}
              <g transform="translate(3, -27)">
                <g className="hf-fig-joint hf-march-farm">
                  <SideArm far bent />
                </g>
              </g>

              {/* Upright torso + head */}
              <g transform="rotate(4)">
                <SideTorso />
                <SideHead x={1} y={-32} />
              </g>

              {/* Near leg */}
              <g transform="translate(-1, 0)">
                <g className="hf-fig-joint hf-march-nthigh">
                  <Limb len={26} wStart={11.4} wEnd={8.8} fill={C.shorts} />
                  <g transform="translate(0, 26)">
                    <g className="hf-fig-joint hf-march-nshin">
                      <Limb len={25} wStart={8.2} wEnd={6.4} fill={C.shorts} />
                      <g transform="translate(0, 25)">
                        <SideShoe />
                      </g>
                    </g>
                  </g>
                </g>
              </g>

              {/* Near bent swinging arm */}
              <g transform="translate(-1, -27)">
                <g className="hf-fig-joint hf-march-narm">
                  <SideArm bent />
                </g>
              </g>
            </g>
          </g>
        </g>
      );

    /* ========================================================================
       9. CARDIO-HIGH-IMPACT — Front-facing dynamic Jumping Jack
       ======================================================================== */
    case 'cardio-high-impact':
      return (
        <g>
          {/* Dynamic floor shadow */}
          <g transform="translate(90, 124)">
            <ellipse className="hf-fig-joint hf-jack-shadow" cx="0" cy="0" rx="22" ry="3" fill="#11151C" />
          </g>

          {/* Starburst arc guides */}
          <path
            className="hf-fig-guide"
            d="M46 56 C40 42 46 26 60 18"
            stroke={C.work}
            strokeWidth="1.6"
            strokeDasharray="3 3"
            strokeLinecap="round"
          />
          <path
            className="hf-fig-guide"
            d="M134 56 C140 42 134 26 120 18"
            stroke={C.work}
            strokeWidth="1.6"
            strokeDasharray="3 3"
            strokeLinecap="round"
          />

          <g transform="translate(90, 72)">
            <g className="hf-fig-joint hf-jack-body">
              {/* Left leg */}
              <g transform="translate(-5.5, 0)">
                <g className="hf-fig-joint hf-jack-lleg">
                  <Limb len={47} wStart={9.8} wEnd={6.4} fill={C.shorts} />
                  <ellipse cx="-2" cy="49" rx="6" ry="3.2" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
                </g>
              </g>
              {/* Right leg */}
              <g transform="translate(5.5, 0)">
                <g className="hf-fig-joint hf-jack-rleg">
                  <Limb len={47} wStart={9.8} wEnd={6.4} fill={C.shorts} />
                  <ellipse cx="2" cy="49" rx="6" ry="3.2" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
                </g>
              </g>

              {/* Pelvis shorts */}
              <rect x="-10.5" y="-6" width="21" height="11" rx="4" fill={C.shorts} />

              {/* Athletic front torso tee */}
              <path
                d="M-12.5 -29 C-13 -32 13 -32 12.5 -29 L9.8 -5 L-9.8 -5 Z"
                fill={C.jersey}
              />

              {/* Left arm */}
              <g transform="translate(-12, -27)">
                <g className="hf-fig-joint hf-jack-larm">
                  <Limb len={10} wStart={6} wEnd={5} fill={C.jersey} />
                  <g transform="translate(0, 9)">
                    <Limb len={17} wStart={4.8} wEnd={3.6} fill={C.skin} />
                    <circle cx="0" cy="18" r="2.5" fill={C.skin} />
                  </g>
                </g>
              </g>

              {/* Right arm */}
              <g transform="translate(12, -27)">
                <g className="hf-fig-joint hf-jack-rarm">
                  <Limb len={10} wStart={6} wEnd={5} fill={C.jersey} />
                  <g transform="translate(0, 9)">
                    <Limb len={17} wStart={4.8} wEnd={3.6} fill={C.skin} />
                    <circle cx="0" cy="18" r="2.5" fill={C.skin} />
                  </g>
                </g>
              </g>

              <FrontHead x={0} y={-31} />
            </g>
          </g>
        </g>
      );

    /* ========================================================================
       10. MOBILITY-NECK-SHOULDERS — Front-facing overhead arm sweep & neck release
       ======================================================================== */
    case 'mobility-neck-shoulders':
      return (
        <g>
          <ellipse cx="90" cy="124" rx="22" ry="2.8" fill="#11151C" opacity="0.13" />
          {/* Mobility sweep arcs */}
          <path
            className="hf-fig-guide"
            d="M48 64 C42 46 48 28 64 20"
            stroke={C.blue}
            strokeWidth="1.6"
            strokeDasharray="3 3"
            strokeLinecap="round"
          />
          <path
            className="hf-fig-guide"
            d="M132 64 C138 46 132 28 116 20"
            stroke={C.blue}
            strokeWidth="1.6"
            strokeDasharray="3 3"
            strokeLinecap="round"
          />

          <g transform="translate(90, 74)">
            {/* Grounded front legs */}
            <g transform="translate(-6, 0) rotate(5)">
              <Limb len={47} wStart={10} wEnd={6.6} fill={C.shorts} />
              <ellipse cx="-2" cy="48.5" rx="6" ry="3.2" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
            </g>
            <g transform="translate(6, 0) rotate(-5)">
              <Limb len={47} wStart={10} wEnd={6.6} fill={C.shorts} />
              <ellipse cx="2" cy="48.5" rx="6" ry="3.2" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
            </g>

            {/* Shorts & torso */}
            <rect x="-10.5" y="-6" width="21" height="11" rx="4" fill={C.shorts} />
            <path d="M-12.5 -29 C-13 -32 13 -32 12.5 -29 L9.8 -5 L-9.8 -5 Z" fill={C.jersey} />

            {/* Left sweeping arm */}
            <g transform="translate(-12, -27)">
              <g className="hf-fig-joint hf-mobsh-larm">
                <Limb len={10} wStart={6} wEnd={5} fill={C.jersey} />
                <g transform="translate(0, 9)">
                  <Limb len={17} wStart={4.8} wEnd={3.6} fill={C.skin} />
                  <circle cx="0" cy="18" r="2.5" fill={C.skin} />
                </g>
              </g>
            </g>

            {/* Right sweeping arm */}
            <g transform="translate(12, -27)">
              <g className="hf-fig-joint hf-mobsh-rarm">
                <Limb len={10} wStart={6} wEnd={5} fill={C.jersey} />
                <g transform="translate(0, 9)">
                  <Limb len={17} wStart={4.8} wEnd={3.6} fill={C.skin} />
                  <circle cx="0" cy="18" r="2.5" fill={C.skin} />
                </g>
              </g>
            </g>

            {/* Gently tilting head */}
            <g transform="translate(0, -31)">
              <g className="hf-fig-joint hf-mobsh-head">
                <FrontHead x={0} y={0} />
              </g>
            </g>
          </g>
        </g>
      );

    /* ========================================================================
       11. MOBILITY-SPINE — Quadruped Cat-Cow spinal articulation on mat
       ======================================================================== */
    case 'mobility-spine':
      return <SpineArticulation enabled={motionEnabled} />;

    /* ========================================================================
       12. MOBILITY-HIPS — Deep runner's hip opener & overhead reach
       ======================================================================== */
    case 'mobility-hips':
      return <MobilityHips enabled={motionEnabled} />;

    /* ========================================================================
       13. STRETCH-UPPER — Standing overhead side-bend stretch
       ======================================================================== */
    case 'stretch-upper':
      return (
        <g>
          <ellipse cx="90" cy="124" rx="22" ry="2.8" fill="#11151C" opacity="0.13" />
          {/* Gentle sage-teal stretch arc */}
          <path
            className="hf-fig-guide"
            d="M114 26 C96 16 74 18 58 32"
            stroke={C.rest}
            strokeWidth="1.8"
            strokeDasharray="3 3"
            strokeLinecap="round"
          />

          <g transform="translate(90, 74)">
            {/* Grounded wide-stance legs */}
            <g transform="translate(-7, 0) rotate(8)">
              <Limb len={47} wStart={10} wEnd={6.6} fill={C.shorts} />
              <ellipse cx="-2" cy="48.5" rx="6" ry="3.2" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
            </g>
            <g transform="translate(7, 0) rotate(-8)">
              <Limb len={47} wStart={10} wEnd={6.6} fill={C.shorts} />
              <ellipse cx="2" cy="48.5" rx="6" ry="3.2" fill={C.shoe} stroke={C.shoeSole} strokeWidth="1.2" />
            </g>

            {/* Pelvis shorts */}
            <rect x="-11" y="-6" width="22" height="11" rx="4" fill={C.shorts} />

            {/* Side-bending upper torso */}
            <g transform="translate(0, -4)">
              <g className="hf-fig-joint hf-strup-torso">
                <path d="M-12.5 -26 C-13 -29 13 -29 12.5 -26 L9.8 -2 L-9.8 -2 Z" fill={C.jersey} />
                <FrontHead x={0} y={-28} />

                {/* Left hand resting on hip */}
                <g transform="translate(-12, -24) rotate(28)">
                  <Limb len={12} wStart={5.8} wEnd={4.6} fill={C.jersey} />
                  <g transform="translate(0, 12) rotate(-52)">
                    <Limb len={12} wStart={4.4} wEnd={3.5} fill={C.skin} />
                  </g>
                </g>

                {/* Right arm arcing gracefully overhead */}
                <g transform="translate(12, -24)">
                  <g className="hf-fig-joint hf-strup-rarm">
                    <Limb len={11} wStart={6} wEnd={5} fill={C.jersey} />
                    <g transform="translate(0, 10)">
                      <Limb len={17} wStart={4.8} wEnd={3.6} fill={C.skin} />
                      <circle cx="0" cy="18" r="2.5" fill={C.skin} />
                    </g>
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      );

    /* ========================================================================
       14. STRETCH-LOWER — Seated hamstring forward fold on mat
       ======================================================================== */
    case 'stretch-lower':
      return (
        <g>
          <FloorMat x={18} width={144} />
          {/* Gentle fold arc */}
          <path
            className="hf-fig-guide"
            d="M84 58 C102 60 116 70 124 84"
            stroke={C.rest}
            strokeWidth="1.8"
            strokeDasharray="3 3"
            strokeLinecap="round"
          />

          <g transform="translate(64, 115)">
            {/* Extended flat legs along mat */}
            <g transform="rotate(-88)">
              <Limb len={58} wStart={11.2} wEnd={6.6} fill={C.shorts} />
            </g>
            {/* Flexed foot at end */}
            <g transform="translate(61, -2) rotate(-85)">
              <SideShoe />
            </g>

            {/* Seated pelvis & hinging torso */}
            <g className="hf-fig-joint hf-strlow-torso">
              <SideTorso />
              <SideHead x={1} y={-32} />
              {/* Reaching arms */}
              <g transform="translate(2, -26)">
                <g className="hf-fig-joint hf-strlow-arm">
                  <SideArm />
                </g>
              </g>
            </g>
          </g>
        </g>
      );

    /* ========================================================================
       15. STRETCH-FULL — Child's Pose spinal decompression on mat
       ======================================================================== */
    case 'stretch-full':
    default:
      return (
        <g>
          <FloorMat x={16} width={148} />
          {/* Calm decompression breathing arc */}
          <path
            className="hf-fig-guide"
            d="M62 72 C82 64 106 64 126 74"
            stroke={C.rest}
            strokeWidth="1.8"
            strokeDasharray="3 3"
            strokeLinecap="round"
          />

          {/* Folded lower legs on mat */}
          <g transform="translate(62, 118)">
            <g transform="rotate(-90)">
              <Limb len={-26} wStart={7.6} wEnd={5.6} fill={C.shorts} />
            </g>
            {/* Folded thighs back toward heels */}
            <g transform="translate(10, -2) rotate(-68)">
              <Limb len={-24} wStart={9.2} wEnd={11.5} fill={C.shorts} />
            </g>
          </g>

          {/* Long folded torso & outstretched arms decompressing */}
          <g transform="translate(56, 108)">
            <g className="hf-fig-joint hf-strfull-torso">
              <SideTorso />
              <SideHead x={-2} y={-31} />
              <g transform="translate(0, -27)">
                <g className="hf-fig-joint hf-strfull-arm">
                  <SideArm />
                </g>
              </g>
            </g>
          </g>
        </g>
      );
  }
}
