import { useCallback, useEffect, useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import type {
  CompletedSession,
  Exercise,
  GeneratedWorkout,
  WorkoutConfig,
} from './types/workout';
import {
  generateWorkout,
  getMatchingExerciseCount,
  replaceWorkoutItem,
} from './engine/generator';
import {
  clearHistory,
  loadHistory,
  loadLastConfig,
  saveCompletedSession,
  saveLastConfig,
} from './utils/storage';
import { Header } from './components/Header';
import { BuilderPanel } from './components/BuilderPanel';
import { ProgramSheet } from './components/ProgramSheet';
import { WorkoutPlayer } from './components/WorkoutPlayer';
import { HistoryDrawer } from './components/HistoryDrawer';

const DEFAULT_CONFIG: WorkoutConfig = {
  goal: 'strength',
  level: 'intermediate',
  durationMinutes: 20,
  equipment: ['none'],
  constraints: [],
  dormMode: false,
};

function sanitizeConfig(raw: WorkoutConfig | null): WorkoutConfig {
  if (!raw || typeof raw !== 'object') return DEFAULT_CONFIG;
  return {
    goal: raw.goal ?? DEFAULT_CONFIG.goal,
    level: raw.level ?? DEFAULT_CONFIG.level,
    durationMinutes: raw.durationMinutes ?? DEFAULT_CONFIG.durationMinutes,
    equipment:
      Array.isArray(raw.equipment) && raw.equipment.length > 0
        ? raw.equipment
        : ['none'],
    constraints: Array.isArray(raw.constraints) ? raw.constraints : [],
    dormMode: Boolean(raw.dormMode),
  };
}

function formatMMSS(totalSec: number): string {
  const safe = Math.max(0, Math.round(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function App() {
  const [config, setConfig] = useState<WorkoutConfig>(() =>
    sanitizeConfig(loadLastConfig())
  );
  const [seed, setSeed] = useState<number>(1);
  const [customWorkout, setCustomWorkout] = useState<GeneratedWorkout | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  const [sessions, setSessions] = useState<CompletedSession[]>(() => loadHistory());

  useEffect(() => {
    saveLastConfig(config);
  }, [config]);

  const generatedWorkout = useMemo(
    () => generateWorkout(config, seed),
    [config, seed]
  );

  // Use customized workout (after exercise swaps) if it belongs to current generation
  const activeWorkout = customWorkout ?? generatedWorkout;

  const matchingCount = useMemo(
    () => getMatchingExerciseCount(config),
    [config]
  );

  const handleConfigChange = useCallback((next: WorkoutConfig) => {
    setConfig(next);
    setCustomWorkout(null);
  }, []);

  const handleRegenerate = useCallback(() => {
    setSeed((prev) => prev + 1);
    setCustomWorkout(null);
  }, []);

  const handleReplaceExercise = useCallback(
    (instanceId: string, newExercise: Exercise) => {
      setCustomWorkout((prev) => {
        const base = prev ?? generatedWorkout;
        return replaceWorkoutItem(base, instanceId, newExercise);
      });
    },
    [generatedWorkout]
  );

  const handleCompleteSession = useCallback((session: CompletedSession) => {
    const updated = saveCompletedSession(session);
    setSessions(updated);
  }, []);

  const handleClearHistory = useCallback(() => {
    clearHistory();
    setSessions([]);
  }, []);

  return (
    <div className="hf-app">
      <Header
        dormMode={config.dormMode}
        historyCount={sessions.length}
        onOpenHistory={() => setIsHistoryOpen(true)}
      />

      <main className="hf-workbench">
        <BuilderPanel
          config={config}
          onChange={handleConfigChange}
          matchingCount={matchingCount}
        />

        <ProgramSheet
          workout={activeWorkout}
          onStart={() => setIsPlaying(true)}
          onRegenerate={handleRegenerate}
          onReplaceExercise={handleReplaceExercise}
        />
      </main>

      <footer className="hf-footer">
        <div className="hf-footer-inner">
          <div className="hf-footer-group">
            <span className="hf-footer-mono">HERZEN / FIT</span>
            <span className="hf-vline" aria-hidden="true" />
            <span className="hf-footer-mono">Комплекс домашней подготовки</span>
          </div>
          <div className="hf-footer-group">
            <span className="hf-footer-mono">РГПУ им. А. И. Герцена</span>
            <span className="hf-vline" aria-hidden="true" />
            <span className="hf-footer-mono">Наб. реки Мойки, 48</span>
            <span className="hf-vline" aria-hidden="true" />
            <span className="hf-footer-mono">Санкт-Петербург</span>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Quick-Start Bar */}
      {!isPlaying && (
        <div className="hf-mobile-bar" role="region" aria-label="Быстрый запуск тренировки">
          <div className="hf-mobile-bar-info">
            <span className="hf-mobile-bar-code">{activeWorkout.code}</span>
            <span className="hf-mobile-bar-meta">
              {formatMMSS(activeWorkout.totalDurationSec)}, {activeWorkout.items.length} упр.
            </span>
          </div>
          <button
            type="button"
            className="hf-mobile-bar-cta"
            onClick={() => setIsPlaying(true)}
          >
            <Play size={14} strokeWidth={2.2} fill="currentColor" />
            <span>Начать</span>
          </button>
        </div>
      )}

      {isPlaying && (
        <WorkoutPlayer
          workout={activeWorkout}
          onExit={() => setIsPlaying(false)}
          onComplete={handleCompleteSession}
        />
      )}

      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        sessions={sessions}
        onClear={handleClearHistory}
      />
    </div>
  );
}
