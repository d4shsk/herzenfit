import type { ReactNode } from 'react';
import {
  C, ConnectedLimb, FloorMat, FrontHead, Limb, MotionGroup, SideHead, SideShoe,
  SideTorso, FRAMES, keyTimes, precise, radians, solveTwoBoneUpIK, unwrapAngles,
  type Motion, type Point,
} from './FigurePrimitives';

type Props = { enabled: boolean };
const wave = (t: number) => (1 + Math.cos(2 * Math.PI * t)) / 2;
const offset = ([x, y]: Point, angle: number, length: number): Point =>
  [x + length * Math.sin(radians(angle)), y - length * Math.cos(radians(angle))];
const translate = (points: Point[]) => points.map(([x, y]) => `${precise(x)} ${precise(y)}`);

// Keep both segments and the end effector in the same transform hierarchy.
// Counter-rotate a planted foot or a handheld prop against the distal bone.
function Chain({ roots, ends, motion, leg, far, bend, length, angles, children }: {
  roots: Point[];
  ends: Point[];
  motion: Motion;
  leg?: boolean;
  far?: boolean;
  bend: 1 | -1;
  length?: number;
  angles?: number[];
  children?: ReactNode;
}) {
  const upper = length ?? (leg ? 25 : 17);
  const lower = length ?? (leg ? 26 : 17);
  const bones = roots.map((root, i) => solveTwoBoneUpIK(root, ends[i], upper, lower, bend));
  const first = unwrapAngles(bones.map((b) => b.a1));
  const second = unwrapAngles(bones.map((b) => b.a2Rel));
  const counter = first.map((a, i) => precise((angles?.[i] ?? 0) - a - second[i]));
  const shorts = far ? C.shortsFar : C.shorts;
  const skin = far ? C.skinShadow : C.skin;
  return (
    <MotionGroup type="translate" values={translate(roots)} motion={motion}>
      <MotionGroup type="rotate" values={first} motion={motion}>
        <Limb len={-upper} wStart={leg ? 11 : 6.6} wEnd={leg ? 8.6 : 5}
          fill={leg ? shorts : skin} />
        {!leg && <Limb len={-7} wStart={7.4} wEnd={6.6} fill={far ? C.jerseyDark : C.jersey} />}
        <g transform={`translate(0 ${-upper})`}>
          <MotionGroup type="rotate" values={second} motion={motion}>
            <Limb len={-lower} wStart={leg ? 8.6 : 5.2} wEnd={leg ? 6.4 : 4.1}
              fill={leg ? shorts : skin} />
            <g transform={`translate(0 ${-lower})`}>
              <MotionGroup type="rotate" values={counter} motion={motion}>
                {children ?? (leg ? <SideShoe far={far} /> : <ellipse rx="3.6" ry="2.6" fill={skin} />)}
              </MotionGroup>
            </g>
          </MotionGroup>
        </g>
      </MotionGroup>
    </MotionGroup>
  );
}

interface Pose {
  hip: Point;
  tilt: number;
  ankle: Point;
  shoe?: number;
  backAnkle?: Point;
  backHand?: Point;
  hand: Point;
}

function Profile({ motion, poses, bend = 1, armLength }: {
  motion: Motion;
  poses: Pose[];
  bend?: 1 | -1;
  armLength?: number;
}) {
  const hips = poses.map((p) => p.hip);
  const shoulders = poses.map((p) => offset(p.hip, p.tilt, 29));
  return (
    <g>
      {poses[0].backHand && (
        <Chain motion={motion} roots={shoulders} ends={poses.map((p) => p.backHand!)}
          bend={bend} far length={armLength} />
      )}
      {poses[0].backAnkle && (
        <Chain motion={motion} roots={hips} ends={poses.map((p) => p.backAnkle!)} leg far bend={-1} />
      )}
      <Chain motion={motion} roots={hips} ends={poses.map((p) => p.ankle)}
        angles={poses.map((p) => p.shoe ?? 0)} leg bend={-1} />
      <MotionGroup type="translate" values={translate(hips)} motion={motion}>
        <MotionGroup type="rotate" values={poses.map((p) => precise(p.tilt))} motion={motion}>
          <SideTorso />
          <SideHead y={-32} />
        </MotionGroup>
      </MotionGroup>
      <Chain motion={motion} roots={shoulders} ends={poses.map((p) => p.hand)}
        bend={bend} length={armLength} />
    </g>
  );
}

// The feet jump out and back while the palms stay planted. Only then do the
// shoulders rise and the arms swing overhead for the vertical jump.
export function Burpees({ enabled }: Props) {
  const poses = FRAMES.map((t): Pose => {
    if (t <= 0.5) {
      const plank = Math.min(1, (1 - Math.cos(t * 4 * Math.PI)) * 0.62);
      const airborne = Math.sin(Math.PI * plank);
      return {
        hip: [75 + 9 * plank, 94 + 4 * plank - 7 * airborne],
        tilt: 79 - 5 * plank + 14 * airborne,
        ankle: [79 - 44 * plank, 120 - 8 * plank - 10 * airborne],
        shoe: 68 * plank, hand: [110, 121.4],
      };
    }
    const rise = Math.sin((t - 0.5) * 2 * Math.PI) ** 2;
    const jump = Math.max(0, (rise - 0.78) / 0.22) * 9;
    const stand = Math.min(1, rise / 0.78);
    const hip: Point = [75 + 4 * stand, 94 - 24.7 * stand - jump];
    const tilt = 79 * (1 - stand);
    const hand = offset(offset(hip, tilt, 29), 168.75 - 156 * rise, 33.56);
    return { hip, tilt, ankle: [79, 120 - jump], hand };
  });
  return (
    <g transform="translate(6 9.92) scale(.92)">
      <Profile poses={poses} motion={{ enabled, duration: 3.4 }} />
    </g>
  );
}

function Chair({ x, y = 89, reverse = false }: { x: number; y?: number; reverse?: boolean }) {
  return (
    <g data-prop="chair" transform={`translate(${x} ${y}) scale(${reverse ? -1 : 1} 1)`}
      stroke={C.hair} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M0 -36V${123 - y}M29 0V${123 - y}`} />
      <path d="M0 -28V-35M0 0H33" strokeWidth="4" />
    </g>
  );
}

export function BoxSquat({ enabled }: Props) {
  const poses = FRAMES.map((t): Pose => {
    const sit = Math.min(1, wave(t) * 1.12);
    const hip: Point = [95 - 22 * sit, 69.5 + 13.5 * sit];
    const tilt = 5 + 24 * sit;
    const hand = offset(offset(hip, tilt, 29), 146 - 58 * sit, 33.5);
    return { hip, tilt, ankle: [97, 120], hand };
  });
  return (
    <g>
      <Chair x={45} />
      <Profile poses={poses} motion={{ enabled, duration: 3.6 }} />
    </g>
  );
}

export function StepUps({ enabled }: Props) {
  const ease = (v: number) => wave(Math.max(0, Math.min(1, v)) / 2);
  const poses = FRAMES.map((t): Pose => {
    // Alternate legs at floor level. Clear the seat edge before planting a foot.
    const distance = Math.min(t, Math.abs(t - 0.5), 1 - t) * 4;
    const rise = ease(distance / 0.625);
    const step = ease((distance - 0.625) / 0.375);
    const lead: Point = [74 + 32 * step ** 2, 120 - 34 * step - 17 * Math.sin(Math.PI * step)];
    const trailing: Point = [74 + 12 * rise, 120 - 39 * rise - 4 * Math.sin(Math.PI * rise)];
    const right = t <= 0.25 || t >= 0.75;
    const hip: Point = [74 + 32 * rise, 72 - 36.5 * rise];
    const tilt = 14 * (1 - rise);
    const shoulder = offset(hip, tilt, 29);
    const swing = (right ? 1 : -1) * (19 * step - 41 * rise);
    return {
      hip, tilt, ankle: right ? lead : trailing, backAnkle: right ? trailing : lead,
      hand: offset(shoulder, 174 + swing, 29),
      backHand: offset(shoulder, 174 - swing, 29),
    };
  });
  return (
    <g transform="translate(15 27.28) scale(.78)">
      <Chair x={128} y={90} reverse />
      <Profile poses={poses} motion={{ enabled, duration: 5.2 }} />
    </g>
  );
}

export function InclinePushups({ enabled }: Props) {
  const poses = FRAMES.map((t): Pose => {
    const tilt = 44 + 19 * wave(t);
    const ankle: Point = [43, 112];
    return { hip: offset(ankle, tilt, 50.98), tilt, ankle, shoe: 68, hand: [110, 85] };
  });
  return (
    <g>
      <Chair x={139} reverse />
      <Profile poses={poses} motion={{ enabled, duration: 2.8 }} />
    </g>
  );
}

export function PikePushups({ enabled }: Props) {
  const poses = FRAMES.map((t): Pose => {
    const dip = wave(t);
    const ankle: Point = [50, 112];
    return {
      hip: offset(ankle, 29 + 10 * dip, 50.8), tilt: 133 + 10 * dip,
      ankle, shoe: 68, hand: [94, 121],
    };
  });
  return <Profile poses={poses} motion={{ enabled, duration: 2.9 }} />;
}

export function HamstringStretch({ enabled }: Props) {
  const poses = FRAMES.map((t): Pose => {
    const fold = wave(t);
    return {
      hip: [81 - 3 * fold, 76 + 2 * fold], tilt: 35 + 12 * fold,
      backAnkle: [76, 120], ankle: [108, 117.5], shoe: -25,
      hand: [89, 84 + 2 * fold],
    };
  });
  return <Profile poses={poses} motion={{ enabled, duration: 5 }} />;
}

export function ChestOpener({ enabled }: Props) {
  const poses = FRAMES.map((t): Pose => {
    const open = wave(t);
    const hip: Point = [95, 70];
    const tilt = -3 * open;
    const hand = offset(offset(hip, tilt, 29), 201 + 21 * open, 33.6);
    return {
      hip, tilt, ankle: [96, 120], backAnkle: [89, 120], hand,
      backHand: [hand[0] + 2.5, hand[1] + 0.5],
    };
  });
  return <Profile poses={poses} motion={{ enabled, duration: 4.6 }} />;
}

function FrontBody() {
  return (
    <g>
      <rect x="-10.5" y="-6" width="21" height="11" rx="4" fill={C.shorts} />
      <path d="M-12.5 -29C-13 -32 13 -32 12.5 -29L9.8 -5H-9.8Z" fill={C.jersey} />
      <path d="M-5 -30Q0 -24 5 -30" stroke={C.shoe} strokeWidth="1.3" />
      <FrontHead y={-31} />
    </g>
  );
}

function Standing() {
  return (
    <g transform="translate(90 72)">
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <ConnectedLimb from={[5, 0]} to={[9, 24]} wStart={11} wEnd={8.6} fill={C.shorts} />
          <ConnectedLimb from={[9, 24]} to={[11, 48]} wStart={8.6} wEnd={6.4} fill={C.shorts} />
          <ellipse cx="13" cy="49" rx="6" ry="3" stroke={C.hair} fill={C.shoe} />
        </g>
      ))}
      <FrontBody />
    </g>
  );
}

function Bottle() {
  return (
    <g data-prop="bottle">
      <path d="M-1.6 -7H1.6V-4L3.6 -2V7Q0 9 -3.6 7V-2L-1.6 -4Z"
        fill={C.mat} stroke={C.rest} strokeWidth="1.2" />
      <path d="M-2 -7H2M-3 4H3" stroke={C.blue} strokeWidth="2" />
      <ellipse cx="-2.5" cy="0" rx="2.8" ry="2.6" fill={C.skin} />
    </g>
  );
}

function ShoulderArms({ motion, wall }: { motion: Motion; wall?: boolean }) {
  // Mirror the same elbow path about the spine for simultaneous arm raises.
  const ends = FRAMES.map((t) => {
    const lift = Math.min(1, wave(t) * 1.08);
    const elbow = offset([101, 45], wall ? 112 - 64 * lift : 165 - 80 * lift, 17);
    return offset(elbow, wall ? 1 - 9 * lift : 176 - 81 * lift, 17);
  });
  return (
    <>
      {[1, -1].map((side) => (
        <g key={side} transform={`translate(90 0) scale(${side} 1) translate(-90 0)`}>
          <Chain roots={FRAMES.map(() => [101, 45])} ends={ends} motion={motion} bend={wall ? 1 : -1}>
            {wall ? <ellipse rx="2.6" ry="4" fill={C.skin} /> : <Bottle />}
          </Chain>
        </g>
      ))}
    </>
  );
}

export function WallAngel({ enabled }: Props) {
  return (
    <g>
      <g data-prop="wall" stroke={C.shortsFar} strokeWidth="1.5">
        <path d="M35 124V8H145V124M35 117H145" />
        <path d="M53 28V62M127 28V62" strokeDasharray="3 4" />
        <path d="M49 32L53 27L57 32M123 32L127 27L131 32" />
      </g>
      <Standing />
      <ShoulderArms motion={{ enabled, duration: 4 }} wall />
    </g>
  );
}

export function LateralRaises({ enabled }: Props) {
  return (
    <g>
      <Standing />
      <ShoulderArms motion={{ enabled, duration: 3.5 }} />
    </g>
  );
}

function MovingPath({ paths, motion, color, width, band }: {
  paths: string[]; motion: Motion; color: string; width: number; band?: boolean;
}) {
  return (
    <path d={paths[0]} stroke={color} strokeWidth={width} strokeLinecap="round"
      strokeLinejoin="round" data-prop={band ? 'band' : undefined}>
      {motion.enabled && (
        <animate attributeName="d" values={paths.join(';')} keyTimes={keyTimes}
          dur={`${motion.duration}s`} repeatCount="indefinite" />
      )}
    </path>
  );
}

export function BandPullApart({ enabled }: Props) {
  const motion = { enabled, duration: 3.5 };
  // Project straight arms swinging in the horizontal plane toward the viewer.
  // The band and the projected hand positions use the same end points.
  const frames = FRAMES.map((t) => {
    const yaw = radians(4 + 84 * wave(t));
    const dx = 33 * Math.sin(yaw);
    const dy = 6 * Math.cos(yaw);
    return { x: precise(11 + dx), y: precise(45 + dy), elbow: precise(11 + dx / 2) };
  });
  return (
    <g>
      <Standing />
      {[1, -1].map((side) => (
        <g key={side} transform={`translate(90 0) scale(${side} 1)`}>
          <MovingPath motion={motion} paths={frames.map((p) => `M11 45L${p.elbow} ${(p.y + 48) / 2}L${p.x} ${p.y}`)}
            color={C.skin} width={5.5} />
          <MovingPath motion={motion} paths={frames.map((p) => `M11 45L${11 + (p.x - 11) / 4} 46`)}
            color={C.jersey} width={7} />
        </g>
      ))}
      <MovingPath motion={motion} band color={C.rest} width={3.5}
        paths={frames.map(({ x, y }) => `M${90 - x} ${y}H${90 + x}`)} />
      {[-1, 1].map((side) => (
        <MotionGroup key={side} type="translate" motion={motion}
          values={translate(frames.map(({ x, y }) => [90 + side * x, y]))}>
          <ellipse rx="3" ry="4" fill={C.skin} />
        </MotionGroup>
      ))}
    </g>
  );
}

export function SeatedRow({ enabled }: Props) {
  const motion = { enabled, duration: 3.4 };
  const poses = FRAMES.map((t): Pose => {
    const pull = Math.min(1, wave(t) * 1.07);
    return {
      hip: [67, 115], tilt: 4 - 7 * pull, ankle: [116, 113], shoe: -68,
      hand: [98 - 23 * pull, 101 + 4 * pull],
    };
  });
  return (
    <g>
      <FloorMat />
      <Profile poses={poses} motion={motion} />
      <MovingPath motion={motion} color={C.rest} width={2.2} band
        paths={poses.map(({ hand: [x, y] }) =>
          `M${precise(x)} ${precise(y - 2)}L119 105Q124 108 121 112L${precise(x)} ${precise(y + 2)}`
        )} />
    </g>
  );
}

export function SkaterHops({ enabled }: Props) {
  const motion = { enabled, duration: 2.1 };
  const frames = FRAMES.map((t) => {
    const side = Math.cos(2 * Math.PI * t);
    const flight = 1 - side * side;
    const hip: Point = [90 + 26 * side, 80 - 11 * flight];
    return { hip, side, flight, tilt: 18 * side };
  });
  const hips = frames.map((f) => f.hip);
  return (
    <g>
      {([-1, 1] as const).map((s) => (
        <Chain key={s} motion={motion} leg far={s === -1} bend={s === 1 ? -1 : 1}
          roots={frames.map(({ hip }) => [hip[0] + 5 * s, hip[1]])}
          ends={frames.map(({ side, flight, hip }) => [
            hip[0] + s * (-4 + 11 * side * s + 17 * flight),
            120 - 9 * flight - 7 * (1 - s * side),
          ])}>
          <g transform={`scale(${s} 1)`}><SideShoe /></g>
        </Chain>
      ))}
      <MotionGroup type="translate" values={translate(hips)} motion={motion}>
        <MotionGroup type="rotate" values={frames.map((f) => precise(f.tilt))} motion={motion}>
          <FrontBody />
          {([-1, 1] as const).map((s) => (
            <Chain key={s} motion={motion} bend={s === 1 ? -1 : 1}
              roots={FRAMES.map(() => [11 * s, -27])}
              ends={frames.map(({ side }) => [s * 19 + 21 * side, -10 - 7 * s * side])} />
          ))}
        </MotionGroup>
      </MotionGroup>
    </g>
  );
}

export function Butterfly({ enabled }: Props) {
  const motion = { enabled, duration: 5.2 };
  return (
    <g>
      <FloorMat />
      <g transform="translate(90 115)">
        <FrontBody />
        {[-1, 1].map((s) => (
          <g key={s} transform={`scale(${s} 1)`}>
            <g transform="translate(4 0)">
              <MotionGroup type="rotate" motion={motion} values={FRAMES.map((t) => precise(61 + 17 * wave(t)))}>
                <Limb len={-25} wStart={11} wEnd={8.6} fill={C.shortsFar} />
                <g transform="translate(0 -25)">
                  <MotionGroup type="rotate" motion={motion} values={FRAMES.map((t) => precise(183 - 2 * wave(t)))}>
                    <Limb len={-24} wStart={8.5} wEnd={6.4} fill={C.shorts} />
                  </MotionGroup>
                </g>
              </MotionGroup>
            </g>
            <ellipse cx="4.3" cy="0" rx="4" ry="5.6" stroke={C.shoeSole} fill={C.shoe} />
            <path d="M2 -1H6" stroke={C.shoeAccent} strokeWidth="1.5" />
            <Chain roots={FRAMES.map(() => [11, -27])} ends={FRAMES.map(() => [8, -4])}
              motion={motion} bend={-1} length={14.5} />
          </g>
        ))}
      </g>
    </g>
  );
}

export function Bicycle({ enabled }: Props) {
  const motion = { enabled, duration: 2.4 };
  const hip: Point = [88, 115];
  const frames = FRAMES.map((t) => {
    const twist = Math.cos(2 * Math.PI * t);
    return { twist, tilt: -72 + 22 * twist * twist };
  });
  const leg = (side: number) => (
    <Chain motion={motion} leg bend={-1} far={side < 0} roots={FRAMES.map(() => hip)}
      ends={frames.map(({ twist }) => {
        const bend = (1 + side * twist) / 2;
        const knee = offset(hip, 42 - 70 * bend, 25);
        return offset(knee, 49 + 51 * bend, 26);
      })}
      angles={frames.map(({ twist }) => -34 + 18 * twist * side)} />
  );
  return (
    <g>
      <FloorMat />
      {leg(-1)}
      <g transform="translate(88 115)">
        <MotionGroup type="rotate" values={frames.map((f) => precise(f.tilt))} motion={motion}>
          <SideTorso />
          <SideHead y={-32} />
          {[-1, 1].map((s) => (
            <Chain key={s} motion={motion} far={s < 0} bend={1} length={16}
              roots={frames.map(({ twist }) => [s * 5 * twist, -28 + 2 * s * twist])}
              ends={FRAMES.map(() => [0, -42])} />
          ))}
        </MotionGroup>
      </g>
      {leg(1)}
    </g>
  );
}
