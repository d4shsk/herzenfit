import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type SyntheticEvent } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Home,
  Pause,
  Play,
  Plus,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
  Wind,
  Wrench,
  X,
} from 'lucide-react';
import type {
  CompletedSession,
  GeneratedWorkout,
  WorkoutItem,
  WorkoutPhase,
} from '../types/workout';
import { playCue } from '../utils/sound';
import { ExerciseFigure } from './ExerciseFigure';
import { PelicanMark } from './PelicanMark';
import { SessionSummary } from './SessionSummary';
import { TimerRing } from './TimerRing';
import '../styles/player.css';

export interface WorkoutPlayerProps {
  workout: GeneratedWorkout;
  onExit: () => void;
  onComplete: (session: CompletedSession) => void;
}

type PlayerPhase = 'ready' | 'work' | 'rest' | 'finished';

interface PlayerState {
  phase: PlayerPhase;
  currentIndex: number;
  remainingMs: number;
  phaseDurationSec: number;
}

const WORKOUT_PHASE_LABELS: Record<WorkoutPhase, string> = {
  warmup: 'Подготовительная часть',
  main: 'Основная часть',
  cooldown: 'Заключительная часть',
};

const WORKOUT_PHASE_SHORT_LABELS: Record<WorkoutPhase, string> = {
  warmup: 'Подготовительная',
  main: 'Основная',
  cooldown: 'Заключительная',
};

const TIMER_PHASE_LABELS: Record<Exclude<PlayerPhase, 'finished'>, string> = {
  ready: 'ГОТОВ К СТАРТУ',
  work: 'РАБОТА',
  rest: 'ОТДЫХ',
};

function createInitialState(items: WorkoutItem[]): PlayerState {
  if (items.length === 0) {
    return {
      phase: 'finished',
      currentIndex: 0,
      remainingMs: 0,
      phaseDurationSec: 1,
    };
  }
  const firstWorkSec = items[0].workSec;
  return {
    phase: 'ready',
    currentIndex: 0,
    remainingMs: firstWorkSec * 1000,
    phaseDurationSec: firstWorkSec,
  };
}

export function WorkoutPlayer({
  workout,
  onExit,
  onComplete,
}: WorkoutPlayerProps) {
  const items = workout.items;
  const totalExercises = items.length;
  const isDormMode = workout.config.dormMode;
  const playerRef = useRef<HTMLDialogElement>(null);

  const [state, setState] = useState<PlayerState>(() =>
    createInitialState(items)
  );
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [pauseBeforeEach, setPauseBeforeEach] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [showMobileTechnique, setShowMobileTechnique] = useState(true);
  const [completedSession, setCompletedSession] =
    useState<CompletedSession | null>(null);
  const [completedIndices, setCompletedIndices] = useState<number[]>([]);

  // Authoritative refs to avoid stale closures and StrictMode updater side-effects
  const stateRef = useRef<PlayerState>(state);
  const isPausedRef = useRef(isPaused);
  const isMutedRef = useRef(isMuted);
  const isDormRef = useRef(isDormMode);
  const pauseBeforeEachRef = useRef(pauseBeforeEach);
  const elapsedActiveMsRef = useRef(0);
  const completedSetRef = useRef<Set<number>>(new Set());
  const hasCompletedRef = useRef(false);
  const lastBeepSecRef = useRef<number | null>(null);
  const lastTickTimeRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);

  stateRef.current = state;
  isPausedRef.current = isPaused;
  isMutedRef.current = isMuted;
  isDormRef.current = isDormMode;
  pauseBeforeEachRef.current = pauseBeforeEach;
  onCompleteRef.current = onComplete;

  const timerRunning = !isPaused && !showExitConfirm &&
    (state.phase === 'work' || state.phase === 'rest');
  useEffect(() => {
    if (!timerRunning || !navigator.wakeLock) return;
    let lock: WakeLockSentinel | undefined;
    let requestId = 0;
    const release = () => {
      requestId++;
      void lock?.release().catch(() => {});
      lock = undefined;
    };
    const update = async () => {
      if (document.visibilityState !== 'visible') {
        release();
        return;
      }
      if (lock && !lock.released) return;
      const id = ++requestId;
      try {
        const acquired = await navigator.wakeLock.request('screen');
        // A pause, exit or visibility change can win the race with request().
        if (id !== requestId) await acquired.release();
        else lock = acquired;
      } catch {
        // Optional capability, e.g. unavailable in power-saving mode.
      }
    };
    void update();
    document.addEventListener('visibilitychange', update);
    return () => {
      document.removeEventListener('visibilitychange', update);
      release();
    };
  }, [timerRunning]);

  // Keep the builder out of the tab order while the workout is running.
  useLayoutEffect(() => {
    const dialog = playerRef.current!;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    dialog.querySelector<HTMLButtonElement>('.hf-player__ctrl-btn--primary')?.focus({ preventScroll: true });
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useLayoutEffect(() => {
    if (!showExitConfirm) return;
    const dialog = playerRef.current!;
    const previous = document.activeElement;
    const panels = dialog.querySelectorAll<HTMLElement>(':scope > header, :scope > main');
    panels.forEach((panel) => { panel.inert = true; });
    dialog.scrollTop = 0;
    dialog.querySelector<HTMLButtonElement>('[role="alertdialog"] button')?.focus();
    return () => {
      panels.forEach((panel) => { panel.inert = false; });
      if (previous instanceof HTMLElement && dialog.open) previous.focus({ preventScroll: true });
    };
  }, [showExitConfirm]);

  const commitState = useCallback((next: PlayerState) => {
    stateRef.current = next;
    lastBeepSecRef.current = null;
    setState(next);
  }, []);

  const finishWorkout = useCallback(() => {
    if (hasCompletedRef.current) {
      return;
    }
    hasCompletedRef.current = true;
    playCue('finish', isMutedRef.current, isDormRef.current);

    const session: CompletedSession = {
      id: `hf-session-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      completedAt: new Date().toISOString(),
      title: workout.title,
      code: workout.code,
      goal: workout.config.goal,
      level: workout.config.level,
      dormMode: workout.config.dormMode,
      config: workout.config,
      durationSec: Math.max(1, Math.round(elapsedActiveMsRef.current / 1000)),
      completedExercises: Math.max(
        1,
        Math.min(totalExercises, completedSetRef.current.size)
      ),
      totalExercises,
    };

    setCompletedSession(session);
    setShowExitConfirm(false);
    setIsPaused(false);
    commitState({
      phase: 'finished',
      currentIndex: Math.max(0, totalExercises - 1),
      remainingMs: 0,
      phaseDurationSec: 1,
    });

    onCompleteRef.current(session);
  }, [commitState, totalExercises, workout]);

  const markExerciseCompleted = useCallback((index: number) => {
    if (!completedSetRef.current.has(index)) {
      completedSetRef.current.add(index);
      setCompletedIndices(Array.from(completedSetRef.current));
    }
  }, []);

  // Explicitly start the current exercise from 'ready' state
  const startCurrentExercise = useCallback(() => {
    const current = stateRef.current;
    if (current.phase !== 'ready' || totalExercises === 0) {
      return;
    }
    const item = items[current.currentIndex];
    if (!item) {
      return;
    }
    playCue('work-start', isMutedRef.current, isDormRef.current);
    setIsPaused(false);
    commitState({
      phase: 'work',
      currentIndex: current.currentIndex,
      remainingMs: item.workSec * 1000,
      phaseDurationSec: item.workSec,
    });
  }, [commitState, items, totalExercises]);

  // Jump straight from 'rest' into active 'work' for the next exercise
  const startNextExerciseFromRest = useCallback(() => {
    const current = stateRef.current;
    if (current.phase !== 'rest') {
      return;
    }
    const nextIndex = current.currentIndex + 1;
    if (nextIndex >= totalExercises) {
      finishWorkout();
      return;
    }
    const nextItem = items[nextIndex];
    playCue('work-start', isMutedRef.current, isDormRef.current);
    setIsPaused(false);
    commitState({
      phase: 'work',
      currentIndex: nextIndex,
      remainingMs: nextItem.workSec * 1000,
      phaseDurationSec: nextItem.workSec,
    });
  }, [commitState, finishWorkout, items, totalExercises]);

  const advancePhase = useCallback(
    (triggeredManually = false) => {
      const current = stateRef.current;
      if (current.phase === 'finished' || totalExercises === 0) {
        return;
      }

      // Navigating forward while in 'ready': move to next exercise and STAY in 'ready'
      if (current.phase === 'ready') {
        const nextIndex = current.currentIndex + 1;
        if (nextIndex >= totalExercises) {
          finishWorkout();
          return;
        }
        const nextItem = items[nextIndex];
        setIsPaused(false);
        commitState({
          phase: 'ready',
          currentIndex: nextIndex,
          remainingMs: nextItem.workSec * 1000,
          phaseDurationSec: nextItem.workSec,
        });
        return;
      }

      if (current.phase === 'work') {
        markExerciseCompleted(current.currentIndex);
        const item = items[current.currentIndex];
        const isLast = current.currentIndex >= totalExercises - 1;

        if (isLast) {
          finishWorkout();
          return;
        }

        // If user manually skips while paused, land in 'ready' on the next exercise so they can read it
        if (triggeredManually && isPausedRef.current) {
          const nextIndex = current.currentIndex + 1;
          const nextItem = items[nextIndex];
          setIsPaused(false);
          commitState({
            phase: 'ready',
            currentIndex: nextIndex,
            remainingMs: nextItem.workSec * 1000,
            phaseDurationSec: nextItem.workSec,
          });
          return;
        }

        if (item && item.restSec > 0) {
          playCue('rest-start', isMutedRef.current, isDormRef.current);
          commitState({
            phase: 'rest',
            currentIndex: current.currentIndex,
            remainingMs: item.restSec * 1000,
            phaseDurationSec: item.restSec,
          });
        } else {
          const nextIndex = current.currentIndex + 1;
          const nextItem = items[nextIndex];
          if (pauseBeforeEachRef.current) {
            setIsPaused(false);
            commitState({
              phase: 'ready',
              currentIndex: nextIndex,
              remainingMs: nextItem.workSec * 1000,
              phaseDurationSec: nextItem.workSec,
            });
          } else {
            playCue('work-start', isMutedRef.current, isDormRef.current);
            commitState({
              phase: 'work',
              currentIndex: nextIndex,
              remainingMs: nextItem.workSec * 1000,
              phaseDurationSec: nextItem.workSec,
            });
          }
        }
        return;
      }

      if (current.phase === 'rest') {
        const nextIndex = current.currentIndex + 1;
        if (nextIndex >= totalExercises) {
          finishWorkout();
          return;
        }
        const nextItem = items[nextIndex];
        if (
          (triggeredManually && isPausedRef.current) ||
          pauseBeforeEachRef.current
        ) {
          setIsPaused(false);
          commitState({
            phase: 'ready',
            currentIndex: nextIndex,
            remainingMs: nextItem.workSec * 1000,
            phaseDurationSec: nextItem.workSec,
          });
        } else {
          playCue('work-start', isMutedRef.current, isDormRef.current);
          commitState({
            phase: 'work',
            currentIndex: nextIndex,
            remainingMs: nextItem.workSec * 1000,
            phaseDurationSec: nextItem.workSec,
          });
        }
      }
    },
    [commitState, finishWorkout, items, markExerciseCompleted, totalExercises]
  );

  const handlePrevious = useCallback(() => {
    const current = stateRef.current;
    if (current.phase === 'finished' || totalExercises === 0) {
      return;
    }

    // While in 'ready' or paused, step back and keep timer stopped in 'ready'
    if (current.phase === 'ready' || isPausedRef.current) {
      const targetIndex =
        current.phase === 'rest'
          ? current.currentIndex
          : Math.max(0, current.currentIndex - 1);
      const targetItem = items[targetIndex];
      setIsPaused(false);
      commitState({
        phase: 'ready',
        currentIndex: targetIndex,
        remainingMs: targetItem.workSec * 1000,
        phaseDurationSec: targetItem.workSec,
      });
      return;
    }

    if (current.phase === 'rest') {
      const item = items[current.currentIndex];
      playCue('work-start', isMutedRef.current, isDormRef.current);
      commitState({
        phase: 'work',
        currentIndex: current.currentIndex,
        remainingMs: item.workSec * 1000,
        phaseDurationSec: item.workSec,
      });
      return;
    }

    // Running in 'work': restart current if > 3s elapsed, otherwise step back
    const currentItem = items[current.currentIndex];
    const elapsedInCurrentMs =
      current.phaseDurationSec * 1000 - current.remainingMs;

    if (elapsedInCurrentMs > 3000) {
      commitState({
        phase: 'work',
        currentIndex: current.currentIndex,
        remainingMs: currentItem.workSec * 1000,
        phaseDurationSec: currentItem.workSec,
      });
      return;
    }

    if (current.currentIndex > 0) {
      const prevIndex = current.currentIndex - 1;
      const prevItem = items[prevIndex];
      if (pauseBeforeEachRef.current) {
        commitState({
          phase: 'ready',
          currentIndex: prevIndex,
          remainingMs: prevItem.workSec * 1000,
          phaseDurationSec: prevItem.workSec,
        });
      } else {
        playCue('work-start', isMutedRef.current, isDormRef.current);
        commitState({
          phase: 'work',
          currentIndex: prevIndex,
          remainingMs: prevItem.workSec * 1000,
          phaseDurationSec: prevItem.workSec,
        });
      }
      return;
    }

    // On exercise 1 with < 3s elapsed: return to 'ready' on exercise 1
    commitState({
      phase: 'ready',
      currentIndex: 0,
      remainingMs: currentItem.workSec * 1000,
      phaseDurationSec: currentItem.workSec,
    });
  }, [commitState, items, totalExercises]);

  const handleExtendRest = useCallback(() => {
    const current = stateRef.current;
    if (current.phase !== 'rest') {
      return;
    }
    const next: PlayerState = {
      ...current,
      remainingMs: current.remainingMs + 15000,
      phaseDurationSec: current.phaseDurationSec + 15,
    };
    stateRef.current = next;
    lastBeepSecRef.current = null;
    setState(next);
  }, []);

  const handleJumpToExercise = useCallback(
    (index: number) => {
      if (index < 0 || index >= totalExercises) {
        return;
      }
      const target = items[index];
      const shouldStayReady =
        stateRef.current.phase === 'ready' ||
        isPausedRef.current ||
        pauseBeforeEachRef.current;

      setIsPaused(false);
      if (shouldStayReady) {
        commitState({
          phase: 'ready',
          currentIndex: index,
          remainingMs: target.workSec * 1000,
          phaseDurationSec: target.workSec,
        });
      } else {
        playCue('work-start', isMutedRef.current, isDormRef.current);
        commitState({
          phase: 'work',
          currentIndex: index,
          remainingMs: target.workSec * 1000,
          phaseDurationSec: target.workSec,
        });
      }
    },
    [commitState, items, totalExercises]
  );

  const handleRepeat = useCallback(() => {
    elapsedActiveMsRef.current = 0;
    completedSetRef.current = new Set();
    hasCompletedRef.current = false;
    lastBeepSecRef.current = null;
    setCompletedIndices([]);
    setCompletedSession(null);
    setShowExitConfirm(false);
    setIsPaused(false);
    commitState(createInitialState(items));
  }, [commitState, items]);

  const handlePrimaryAction = useCallback(() => {
    const current = stateRef.current;
    if (current.phase === 'finished') {
      return;
    }
    if (current.phase === 'ready') {
      startCurrentExercise();
      return;
    }
    setIsPaused((prev) => !prev);
  }, [startCurrentExercise]);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const handleRequestExit = useCallback(() => {
    if (stateRef.current.phase === 'finished') {
      onExit();
      return;
    }
    if (stateRef.current.phase !== 'ready') {
      setIsPaused(true);
    }
    setShowExitConfirm(true);
  }, [onExit]);

  // Escape and the mobile back action both request cancellation of the dialog.
  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    if (showExitConfirm) setShowExitConfirm(false);
    else handleRequestExit();
  };

  // Drift-free timestamp-delta timer loop (NEVER ticks during 'ready')
  useEffect(() => {
    if (
      isPaused ||
      state.phase === 'ready' ||
      state.phase === 'finished' ||
      showExitConfirm
    ) {
      lastTickTimeRef.current = null;
      return;
    }

    lastTickTimeRef.current = performance.now();

    const intervalId = window.setInterval(() => {
      const now = performance.now();
      const prevTime = lastTickTimeRef.current ?? now;
      const deltaMs = Math.max(0, now - prevTime);
      lastTickTimeRef.current = now;

      const current = stateRef.current;
      if (current.phase === 'ready' || current.phase === 'finished') {
        return;
      }

      elapsedActiveMsRef.current += deltaMs;

      const nextRemainingMs = current.remainingMs - deltaMs;

      if (nextRemainingMs <= 0) {
        advancePhase(false);
        return;
      }

      // 3-2-1 countdown audio ticks
      const nextSecCeil = Math.ceil(nextRemainingMs / 1000);
      if (
        nextSecCeil <= 3 &&
        nextSecCeil >= 1 &&
        lastBeepSecRef.current !== nextSecCeil
      ) {
        lastBeepSecRef.current = nextSecCeil;
        playCue('tick', isMutedRef.current, isDormRef.current);
      }

      const updated: PlayerState = {
        ...current,
        remainingMs: nextRemainingMs,
      };
      stateRef.current = updated;
      setState(updated);
    }, 50);

    return () => {
      window.clearInterval(intervalId);
      lastTickTimeRef.current = null;
    };
  }, [isPaused, state.phase, showExitConfirm, advancePhase]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        return;
      }

      if (stateRef.current.phase === 'finished' || showExitConfirm) {
        return;
      }

      if (event.code === 'Space') {
        event.preventDefault();
        handlePrimaryAction();
      } else if (event.code === 'ArrowRight') {
        event.preventDefault();
        advancePhase(true);
      } else if (event.code === 'ArrowLeft') {
        event.preventDefault();
        handlePrevious();
      } else if (event.code === 'KeyM') {
        event.preventDefault();
        handleToggleMute();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    advancePhase,
    handlePrevious,
    handlePrimaryAction,
    handleToggleMute,
    showExitConfirm,
  ]);

  const currentItem: WorkoutItem | undefined = items[state.currentIndex];
  const nextItem: WorkoutItem | undefined =
    state.currentIndex + 1 < totalExercises
      ? items[state.currentIndex + 1]
      : undefined;

  const overallProgressPercent = useMemo(() => {
    if (totalExercises === 0 || state.phase === 'finished') {
      return 100;
    }
    const base = state.currentIndex / totalExercises;
    if (state.phase === 'ready') {
      return Math.min(100, Math.max(0, base * 100));
    }
    const withinItem =
      state.phase === 'work'
        ? (1 - state.remainingMs / Math.max(1000, state.phaseDurationSec * 1000)) *
          0.8
        : 0.8 +
          (1 - state.remainingMs / Math.max(1000, state.phaseDurationSec * 1000)) *
            0.2;
    return Math.min(100, Math.max(0, (base + withinItem / totalExercises) * 100));
  }, [
    state.currentIndex,
    state.phase,
    state.phaseDurationSec,
    state.remainingMs,
    totalExercises,
  ]);

  const completedSetForRender = useMemo(
    () => new Set(completedIndices),
    [completedIndices]
  );

  // Fallback for empty workout
  if (totalExercises === 0) {
    return (
      <dialog
        ref={playerRef}
        onCancel={handleCancel}
        className="hf-player"
        aria-label="Плеер тренировки"
      >
        <div className="hf-player__empty">
          <PelicanMark size={40} />
          <h2>В этом комплексе нет упражнений</h2>
          <p>Измените параметры в конструкторе и попробуйте снова.</p>
          <button
            type="button"
            className="hf-player-btn hf-player-btn--primary"
            onClick={onExit}
          >
            Вернуться к конструктору
          </button>
        </div>
      </dialog>
    );
  }

  // Finished view
  if (state.phase === 'finished' && completedSession) {
    return (
      <dialog
        ref={playerRef}
        onCancel={handleCancel}
        className="hf-player hf-player--finished"
        aria-label="Тренировка завершена"
      >
        <div className="hf-player__phase-rail hf-player__phase-rail--finished" />
        <SessionSummary
          workout={workout}
          session={completedSession}
          onRepeat={handleRepeat}
          onExit={onExit}
        />
      </dialog>
    );
  }

  const activePhase = state.phase as Exclude<PlayerPhase, 'finished'>;
  const activeExercise =
    activePhase === 'rest' && nextItem
      ? nextItem.exercise
      : currentItem?.exercise;
  const displayedItem =
    activePhase === 'rest' && nextItem ? nextItem : currentItem;

  const soundLabel = isMuted
    ? 'Без звука'
    : isDormMode
      ? 'Тихий звук'
      : 'Звук';

  const exerciseCounterText = `${String(state.currentIndex + 1).padStart(
    2,
    '0'
  )} / ${String(totalExercises).padStart(2, '0')}`;

  const ringSubLabel =
    activePhase === 'ready'
      ? WORKOUT_PHASE_SHORT_LABELS[currentItem?.phase ?? 'main'].toUpperCase()
      : activePhase === 'rest'
        ? nextItem
          ? 'ДАЛЕЕ'
          : 'ЗАВЕРШЕНИЕ'
        : currentItem && currentItem.totalRounds > 1
          ? `КРУГ ${currentItem.roundIndex}/${currentItem.totalRounds}`
          : WORKOUT_PHASE_SHORT_LABELS[currentItem?.phase ?? 'main'].toUpperCase();

  const ringCounterLabel =
    activePhase === 'rest' && nextItem
      ? `${String(state.currentIndex + 2).padStart(2, '0')} / ${String(
          totalExercises
        ).padStart(2, '0')}`
      : exerciseCounterText;

  return (
    <dialog
      ref={playerRef}
      onCancel={handleCancel}
      className={`hf-player hf-player--${activePhase}`}
      aria-label={`Тренировка: ${workout.title}`}
    >
      {/* Top 3px architectural phase signal bar */}
      <div
        className={`hf-player__phase-rail hf-player__phase-rail--${activePhase}`}
        aria-hidden="true"
      />

      {/* Protocol Top Bar */}
      <header className="hf-player__topbar">
        <div className="hf-player__topbar-left">
          <PelicanMark size={28} className="hf-player__pelican" />
          <div className="hf-player__protocol-meta">
            <span className="hf-player__code">{workout.code}</span>
            <span className="hf-player__workout-title">{workout.title}</span>
          </div>
        </div>

        <div className="hf-player__topbar-center">
          <div className="hf-player__progress-meta">
            <span className="hf-player__counter" data-testid="exercise-counter">
              {exerciseCounterText}
            </span>
            {currentItem && (
              <span className={`hf-player__block-tag phase-${currentItem.phase}`}>
                <span className="hf-player__block-dot" aria-hidden="true" />
                {WORKOUT_PHASE_LABELS[currentItem.phase]}
              </span>
            )}
          </div>
          <div
            className="hf-player__progress-track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(overallProgressPercent)}
            aria-label="Общий прогресс тренировки"
          >
            <div
              className="hf-player__progress-fill"
              style={{ width: `${overallProgressPercent}%` }}
            />
          </div>
        </div>

        <div className="hf-player__topbar-right">
          {isDormMode && (
            <span
              className="hf-player__dorm-pill"
              title="Режим общежития: без прыжков, тихие сигналы, зона 2×2 м"
            >
              <Home size={13} aria-hidden="true" />
              <span className="hf-player__dorm-pill-full">Тихий режим</span>
              <span className="hf-player__dorm-pill-short">2×2</span>
            </span>
          )}

          <button
            type="button"
            className={`hf-player__icon-btn ${
              isMuted ? 'hf-player__icon-btn--muted' : ''
            }`}
            onClick={handleToggleMute}
            aria-pressed={isMuted}
            aria-label={isMuted ? 'Включить звук' : 'Выключить звук'}
          >
            {isMuted ? (
              <VolumeX size={16} aria-hidden="true" />
            ) : isDormMode ? (
              <Volume1 size={16} aria-hidden="true" />
            ) : (
              <Volume2 size={16} aria-hidden="true" />
            )}
            <span className="hf-player__icon-btn-label">{soundLabel}</span>
          </button>

          <button
            type="button"
            className="hf-player__icon-btn hf-player__icon-btn--exit"
            onClick={handleRequestExit}
            aria-label="Выйти из тренировки"
          >
            <X size={16} aria-hidden="true" />
            <span className="hf-player__icon-btn-label">Выйти</span>
          </button>
        </div>
      </header>

      {/* Exit confirmation inline architectural banner */}
      {showExitConfirm && (
        <div
          className="hf-player__exit-banner"
          role="alertdialog"
          aria-label="Подтверждение выхода"
        >
          <div className="hf-player__exit-banner-inner">
            <div className="hf-player__exit-text">
              <strong>Завершить тренировку досрочно?</strong>
              <span>Текущий прогресс не попадёт в журнал.</span>
            </div>
            <div className="hf-player__exit-actions">
              <button
                type="button"
                className="hf-player-btn hf-player-btn--secondary hf-player-btn--sm"
                onClick={() => {
                  setShowExitConfirm(false);
                  if (stateRef.current.phase !== 'ready') {
                    setIsPaused(false);
                  }
                }}
              >
                Продолжить тренировку
              </button>
              <button
                type="button"
                className="hf-player-btn hf-player-btn--danger hf-player-btn--sm"
                onClick={onExit}
              >
                Выйти в конструктор
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main 2-column Precision Instrument Workspace */}
      <main className="hf-player__main">
        {/* LEFT COLUMN: Chronograph + Transport Controls */}
        <section
          className="hf-player__instrument-col"
          aria-label="Хронометр и управление"
        >
          <div className="hf-player__dial-card">
            <TimerRing
              phase={activePhase}
              remainingSec={state.remainingMs / 1000}
              totalSec={state.phaseDurationSec}
              isPaused={isPaused}
              phaseLabel={TIMER_PHASE_LABELS[activePhase]}
              subLabel={ringSubLabel}
              counterLabel={ringCounterLabel}
              isDormMode={isDormMode}
            />

            {/* Contextual strip right below the dial */}
            <div className="hf-player__dial-context">
              {activePhase === 'ready' && (
                <p className="hf-player__ready-hint">
                  Изучите технику и нажмите старт, когда будете готовы
                </p>
              )}

              {activePhase === 'rest' && (
                <div className="hf-player__rest-actions">
                  <button
                    type="button"
                    className="hf-player__pill-action hf-player__pill-action--start"
                    onClick={startNextExerciseFromRest}
                  >
                    <Play size={14} aria-hidden="true" />
                    <span>Начать упражнение</span>
                  </button>
                  <button
                    type="button"
                    className="hf-player__pill-action hf-player__pill-action--rest"
                    onClick={handleExtendRest}
                  >
                    <Plus size={14} aria-hidden="true" />
                    <span>+15 сек</span>
                  </button>
                </div>
              )}

              {activePhase === 'work' && currentItem && (
                <div className="hf-player__live-specs">
                  {currentItem.repsHint && (
                    <span className="hf-player__spec-chip">
                      Ориентир: <strong>{currentItem.repsHint}</strong>
                    </span>
                  )}
                  {currentItem.exercise.tempo && (
                    <span className="hf-player__spec-chip">
                      Темп: <strong>{currentItem.exercise.tempo}</strong>
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Primary Transport Controls */}
            <div className="hf-player__controls">
              <button
                type="button"
                className="hf-player__ctrl-btn hf-player__ctrl-btn--nav"
                onClick={handlePrevious}
                aria-label="Предыдущее упражнение"
                title="Назад (←)"
              >
                <SkipBack size={18} aria-hidden="true" />
                <span>Назад</span>
              </button>

              <button
                type="button"
                className={`hf-player__ctrl-btn hf-player__ctrl-btn--primary ${
                  activePhase === 'ready' ? 'hf-player__ctrl-btn--start' : ''
                }`}
                onClick={handlePrimaryAction}
                aria-label={
                  activePhase === 'ready'
                    ? 'Запустить таймер'
                    : isPaused
                      ? 'Продолжить тренировку'
                      : 'Поставить на паузу'
                }
                title="Старт / Пауза (Пробел)"
              >
                {activePhase === 'ready' ? (
                  <>
                    <Play size={20} aria-hidden="true" />
                    <span>Запустить таймер</span>
                  </>
                ) : isPaused ? (
                  <>
                    <Play size={20} aria-hidden="true" />
                    <span>Продолжить</span>
                  </>
                ) : (
                  <>
                    <Pause size={20} aria-hidden="true" />
                    <span>Пауза</span>
                  </>
                )}
              </button>

              <button
                type="button"
                className="hf-player__ctrl-btn hf-player__ctrl-btn--nav"
                onClick={() => advancePhase(true)}
                aria-label="Следующий этап"
                title="Далее (→)"
              >
                <span>
                  {state.currentIndex === totalExercises - 1 &&
                  activePhase !== 'rest'
                    ? 'Финиш'
                    : 'Далее'}
                </span>
                <SkipForward size={18} aria-hidden="true" />
              </button>
            </div>

            {/* Subtle toggle: pause before each new exercise */}
            <label className="hf-player__pause-toggle">
              <input
                type="checkbox"
                checked={pauseBeforeEach}
                onChange={(event) => setPauseBeforeEach(event.target.checked)}
              />
              <span className="hf-player__pause-toggle-box" aria-hidden="true" />
              <span>Пауза перед упражнением</span>
            </label>

            <div className="hf-player__shortcuts" aria-hidden="true">
              <span>
                <kbd>Пробел</kbd> {activePhase === 'ready' ? 'старт' : 'пауза'}
              </span>
              <span>
                <kbd>←</kbd> <kbd>→</kbd> переход
              </span>
              <span>
                <kbd>M</kbd> звук
              </span>
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: Active Exercise / Next Preview + Live Technique + Queue */}
        <section
          className="hf-player__context-col"
          aria-label="Текущее упражнение и очередь"
        >
          {activeExercise && displayedItem && (
            <article
              className={`hf-player__exercise-card hf-player__exercise-card--${activePhase} phase-${displayedItem.phase}`}
            >
              <div className="hf-player__exercise-head">
                <div className="hf-player__exercise-copy">
                  <div className="hf-player__exercise-eyebrow">
                    {activePhase === 'ready' && (
                      <span className="hf-player__eyebrow-row">
                        <span className="hf-player__ready-badge">
                          УПРАЖНЕНИЕ{' '}
                          {String(state.currentIndex + 1).padStart(2, '0')}
                        </span>
                        <span className="hf-inline-divider" aria-hidden="true" />
                        <span>
                          {WORKOUT_PHASE_LABELS[displayedItem.phase].toUpperCase()}
                        </span>
                      </span>
                    )}
                    {activePhase === 'work' && (
                      <span className="hf-player__eyebrow-row">
                        <span>
                          {WORKOUT_PHASE_LABELS[displayedItem.phase].toUpperCase()}
                        </span>
                        {displayedItem.totalRounds > 1 && (
                          <>
                            <span
                              className="hf-inline-divider"
                              aria-hidden="true"
                            />
                            <span>
                              КРУГ {displayedItem.roundIndex} ИЗ{' '}
                              {displayedItem.totalRounds}
                            </span>
                          </>
                        )}
                      </span>
                    )}
                    {activePhase === 'rest' && (
                      <span className="hf-player__next-badge">
                        ДАЛЕЕ: УПРАЖНЕНИЕ{' '}
                        {String(state.currentIndex + 2).padStart(2, '0')}
                      </span>
                    )}
                  </div>

                  <h1 className="hf-player__exercise-name">
                    {activeExercise.name}
                  </h1>
                  <p className="hf-player__exercise-subtitle">
                    {activeExercise.subtitle}
                  </p>

                  {/* Muscle tags & timing specs */}
                  <div className="hf-player__tags">
                    {activeExercise.targetMuscles.slice(0, 4).map((muscle) => (
                      <span key={muscle} className="hf-player__tag">
                        {muscle}
                      </span>
                    ))}
                    <span className="hf-player__tag hf-player__tag--mono">
                      {displayedItem.workSec}с работа
                      {displayedItem.restSec > 0
                        ? ` / ${displayedItem.restSec}с отдых`
                        : ''}
                    </span>
                    {displayedItem.repsHint && (
                      <span className="hf-player__tag hf-player__tag--mono">
                        {displayedItem.repsHint}
                      </span>
                    )}
                  </div>
                </div>

                <div className="hf-player__figure-frame">
                  <ExerciseFigure
                    pattern={activeExercise.pattern}
                    exerciseId={activeExercise.id}
                    className="hf-player__figure-svg"
                  />
                </div>
              </div>

              {/* Rest recovery banner */}
              {activePhase === 'rest' && (
                <div className="hf-player__rest-notice">
                  <Wind size={16} aria-hidden="true" />
                  <div>
                    <strong>Восстановите дыхание</strong> — подготовьтесь к
                    следующему движению:{' '}
                    {activeExercise.technique[0] ?? activeExercise.breathing}
                  </div>
                </div>
              )}

              {/* Mobile technique toggle */}
              <button
                type="button"
                className="hf-player__technique-toggle"
                onClick={() => setShowMobileTechnique((v) => !v)}
                aria-expanded={showMobileTechnique}
              >
                <span>
                  {activePhase === 'rest'
                    ? 'Подготовка и техника следующего упражнения'
                    : 'Техника выполнения и дыхание'}
                </span>
                {showMobileTechnique ? (
                  <ChevronUp size={16} aria-hidden="true" />
                ) : (
                  <ChevronDown size={16} aria-hidden="true" />
                )}
              </button>

              {/* Technique & Breathing Details */}
              <div
                className={`hf-player__technique-body ${
                  showMobileTechnique ? 'hf-player__technique-body--open' : ''
                }`}
              >
                <div className="hf-player__technique-section">
                  <h2 className="hf-player__section-label">Техника</h2>
                  <ol className="hf-player__steps">
                    {activeExercise.technique.map((step, idx) => (
                      <li key={idx} className="hf-player__step">
                        <span className="hf-player__step-num">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="hf-player__cues-grid">
                  <div className="hf-player__cue-box">
                    <span className="hf-player__cue-label">
                      <Wind size={13} aria-hidden="true" />
                      Дыхание
                    </span>
                    <p className="hf-player__cue-text">
                      {activeExercise.breathing}
                    </p>
                  </div>

                  {activeExercise.modification && (
                    <div className="hf-player__cue-box">
                      <span className="hf-player__cue-label hf-player__cue-label--adapt">
                        <Wrench size={13} aria-hidden="true" />
                        Адаптация
                      </span>
                      <p className="hf-player__cue-text">
                        {activeExercise.modification}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </article>
          )}

          {/* Upcoming Session Queue Panel */}
          <section className="hf-player__queue" aria-label="Очередь упражнений">
            <header className="hf-player__queue-header">
              <h2 className="hf-player__section-label">План занятия</h2>
              <span className="hf-player__queue-count">
                Осталось: {Math.max(0, totalExercises - state.currentIndex)} из{' '}
                {totalExercises}
              </span>
            </header>

            <ol className="hf-player__queue-list">
              {items.map((item, idx) => {
                const isCurrent = idx === state.currentIndex;
                const isNext =
                  activePhase === 'rest' && idx === state.currentIndex + 1;
                const isDone = completedSetForRender.has(idx) && !isCurrent;

                return (
                  <li
                    key={item.instanceId}
                    className={[
                      'hf-player__queue-item',
                      isCurrent ? 'hf-player__queue-item--current' : '',
                      isNext ? 'hf-player__queue-item--next' : '',
                      isDone ? 'hf-player__queue-item--done' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    <button
                      type="button"
                      className="hf-player__queue-btn"
                      onClick={() => handleJumpToExercise(idx)}
                      aria-current={isCurrent ? 'step' : undefined}
                    >
                      <span className="hf-player__queue-idx">
                        {isDone ? (
                          <Check size={13} aria-hidden="true" />
                        ) : (
                          String(idx + 1).padStart(2, '0')
                        )}
                      </span>
                      <span className="hf-player__queue-info">
                        <span className="hf-player__queue-name">
                          {item.exercise.name}
                        </span>
                        <span className="hf-player__queue-sub">
                          <span className={`hf-player__queue-phase phase-${item.phase}`}>{WORKOUT_PHASE_LABELS[item.phase]}</span>
                          {item.totalRounds > 1 && (
                            <>
                              <span
                                className="hf-inline-divider"
                                aria-hidden="true"
                              />
                              <span>Круг {item.roundIndex}</span>
                            </>
                          )}
                          {isNext && (
                            <>
                              <span
                                className="hf-inline-divider"
                                aria-hidden="true"
                              />
                              <span className="hf-player__queue-next-tag">
                                Далее
                              </span>
                            </>
                          )}
                        </span>
                      </span>
                      <span className="hf-player__queue-timing">
                        {item.workSec}с
                        {item.restSec > 0 ? ` / ${item.restSec}с` : ''}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>
        </section>
      </main>
    </dialog>
  );
}
