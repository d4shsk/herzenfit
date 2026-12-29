export type CueType = 'tick' | 'work-start' | 'rest-start' | 'finish';

interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

let sharedAudioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    if (typeof window === 'undefined') {
      return null;
    }
    const AudioCtx =
      window.AudioContext ??
      (window as WindowWithWebkitAudio).webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }
    if (!sharedAudioContext) {
      sharedAudioContext = new AudioCtx();
    }
    if (sharedAudioContext.state === 'suspended') {
      void sharedAudioContext.resume().catch(() => {
        // Autoplay restriction — safely ignore until next user gesture
      });
    }
    return sharedAudioContext;
  } catch {
    return null;
  }
}

function scheduleTone(
  ctx: AudioContext,
  frequency: number,
  startOffsetSec: number,
  durationSec: number,
  peakGain: number,
  waveType: OscillatorType,
  softMode: boolean
): void {
  const now = ctx.currentTime + startOffsetSec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = softMode ? 'sine' : waveType;
  osc.frequency.setValueAtTime(frequency, now);

  const effectiveGain = softMode ? peakGain * 0.35 : peakGain;
  const attackSec = softMode ? 0.025 : 0.012;
  const releaseEnd = now + durationSec;

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(effectiveGain, now + attackSec);
  gain.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(releaseEnd + 0.02);
}

export function playCue(
  type: CueType,
  muted: boolean,
  softMode = false
): void {
  if ((muted || softMode) && typeof navigator !== 'undefined') {
    try {
      navigator.vibrate?.(type === 'tick' ? 18 : type === 'finish' ? [55, 55, 55] : 40);
    } catch {
      // Haptics may be blocked by browser permissions.
    }
  }
  if (muted) {
    return;
  }

  const ctx = getAudioContext();
  if (!ctx) {
    return;
  }

  try {
    switch (type) {
      case 'tick': {
        scheduleTone(ctx, 660, 0, 0.065, 0.08, 'sine', softMode);
        break;
      }
      case 'work-start': {
        // Uplifting two-note cue: C5 -> G5
        scheduleTone(ctx, 523.25, 0, 0.14, 0.14, 'triangle', softMode);
        scheduleTone(ctx, 783.99, 0.11, 0.22, 0.16, 'sine', softMode);
        break;
      }
      case 'rest-start': {
        // Calm descending cue: E5 -> B4
        scheduleTone(ctx, 659.25, 0, 0.14, 0.11, 'sine', softMode);
        scheduleTone(ctx, 493.88, 0.12, 0.24, 0.11, 'sine', softMode);
        break;
      }
      case 'finish': {
        // Warm resolving triad arpeggio: C5 -> E5 -> G5 -> C6
        scheduleTone(ctx, 523.25, 0, 0.2, 0.12, 'sine', softMode);
        scheduleTone(ctx, 659.25, 0.11, 0.22, 0.12, 'sine', softMode);
        scheduleTone(ctx, 783.99, 0.22, 0.26, 0.13, 'sine', softMode);
        scheduleTone(ctx, 1046.5, 0.34, 0.48, 0.15, 'sine', softMode);
        break;
      }
    }
  } catch {
    // Gracefully ignore any Web Audio scheduling errors
  }
}
