import { useMemo } from 'react';

export type TimerPhase = 'ready' | 'work' | 'rest';

export interface TimerRingProps {
  phase: TimerPhase;
  remainingSec: number;
  totalSec: number;
  isPaused: boolean;
  phaseLabel: string;
  subLabel?: string;
  counterLabel?: string;
  isDormMode?: boolean;
}

const SIZE = 320;
const CENTER = SIZE / 2;
const TRACK_RADIUS = 128;
const TICK_OUTER_RADIUS = 152;
const TICK_MAJOR_INNER = 141;
const TICK_MINOR_INNER = 146;
const CIRCUMFERENCE = 2 * Math.PI * TRACK_RADIUS;

function formatClock(sec: number): string {
  const clamped = Math.max(0, Math.ceil(sec));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function TimerRing({
  phase,
  remainingSec,
  totalSec,
  isPaused,
  phaseLabel,
  subLabel,
  counterLabel,
  isDormMode = false,
}: TimerRingProps) {
  const safeTotal = Math.max(0.001, totalSec);
  const progress =
    phase === 'ready'
      ? 1
      : Math.max(0, Math.min(1, remainingSec / safeTotal));
  const dashOffset = CIRCUMFERENCE * (1 - progress);

  // Leading marker dot position on the arc (starting at -90 deg / 12 o'clock)
  const angleRad = -Math.PI / 2 + progress * 2 * Math.PI;
  const markerX = CENTER + TRACK_RADIUS * Math.cos(angleRad);
  const markerY = CENTER + TRACK_RADIUS * Math.sin(angleRad);

  const displaySeconds = Math.max(0, Math.ceil(remainingSec));
  const isFinalCountdown =
    phase !== 'ready' && !isPaused && remainingSec > 0 && remainingSec <= 3;

  const ticks = useMemo(() => {
    const items: {
      index: number;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      isMajor: boolean;
    }[] = [];

    for (let i = 0; i < 60; i++) {
      const deg = i * 6 - 90;
      const rad = (deg * Math.PI) / 180;
      const isMajor = i % 5 === 0;
      const inner = isMajor ? TICK_MAJOR_INNER : TICK_MINOR_INNER;
      items.push({
        index: i,
        x1: CENTER + inner * Math.cos(rad),
        y1: CENTER + inner * Math.sin(rad),
        x2: CENTER + TICK_OUTER_RADIUS * Math.cos(rad),
        y2: CENTER + TICK_OUTER_RADIUS * Math.sin(rad),
        isMajor,
      });
    }
    return items;
  }, []);

  const ringClassName = [
    'hf-timer-ring',
    `hf-timer-ring--${phase}`,
    isPaused ? 'hf-timer-ring--paused' : '',
    isFinalCountdown ? 'hf-timer-ring--countdown' : '',
    isDormMode ? 'hf-timer-ring--dorm' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={ringClassName}
      role="timer"
      aria-live="off"
      aria-label={`${phaseLabel}: ${displaySeconds} сек`}
    >
      <svg
        className="hf-timer-ring__svg"
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        aria-hidden="true"
      >
        {/* Outer architectural reference ring */}
        <circle
          className="hf-timer-ring__outer-hairline"
          cx={CENTER}
          cy={CENTER}
          r={156}
          fill="none"
        />

        {/* 60 Swiss chronograph tick marks */}
        <g className="hf-timer-ring__ticks">
          {ticks.map((tick) => (
            <line
              key={tick.index}
              x1={tick.x1}
              y1={tick.y1}
              x2={tick.x2}
              y2={tick.y2}
              className={
                tick.isMajor
                  ? 'hf-timer-ring__tick hf-timer-ring__tick--major'
                  : 'hf-timer-ring__tick'
              }
            />
          ))}
        </g>

        {/* Subtle inner drafting ring */}
        <circle
          className="hf-timer-ring__inner-hairline"
          cx={CENTER}
          cy={CENTER}
          r={114}
          fill="none"
        />

        {/* Base progress track */}
        <circle
          className="hf-timer-ring__track"
          cx={CENTER}
          cy={CENTER}
          r={TRACK_RADIUS}
          fill="none"
        />

        {/* Active phase progress arc */}
        <circle
          className="hf-timer-ring__progress"
          cx={CENTER}
          cy={CENTER}
          r={TRACK_RADIUS}
          fill="none"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${CENTER} ${CENTER})`}
        />

        {/* Precision arc tip indicator */}
        {progress > 0.005 && (
          <circle
            className="hf-timer-ring__tip"
            cx={markerX}
            cy={markerY}
            r={4.5}
          />
        )}
      </svg>

      {/* Center typographic instrument readout */}
      <div className="hf-timer-ring__center">
        <div className="hf-timer-ring__phase-pill">
          <span className="hf-timer-ring__phase-dot" aria-hidden="true" />
          <span className="hf-timer-ring__phase-text">{phaseLabel}</span>
        </div>

        <div className="hf-timer-ring__digits" data-testid="timer-digits">
          {formatClock(remainingSec)}
        </div>

        <div className="hf-timer-ring__sublabel">
          {isPaused ? (
            <span className="hf-timer-ring__paused-tag">ПАУЗА</span>
          ) : isFinalCountdown ? (
            <span className="hf-timer-ring__countdown-tag">
              {displaySeconds === 1 ? 'СМЕНА' : `ФИНИШ ${displaySeconds}`}
            </span>
          ) : (
            <span className="hf-timer-ring__sublabel-row">
              {subLabel && <span>{subLabel}</span>}
              {subLabel && counterLabel && (
                <span className="hf-timer-ring__sub-divider" aria-hidden="true" />
              )}
              {counterLabel && <span>{counterLabel}</span>}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
