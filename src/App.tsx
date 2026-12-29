import { useCallback, useEffect, useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import type {
  CompletedSession,
  Exercise,
  WorkoutConfig,
} from './types/workout';
import {
  applyRhythm,
  generateWorkout,
  regenerateWorkout,
  getMatchingExerciseCount,
  replaceWorkoutItem,
} from './engine/generator';
import {
  clearHistory,
  configForSession,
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

function formatMMSS(totalSec: number): string {
  const safe = Math.max(0, Math.round(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function App() {
  const [config, setConfig] = useState<WorkoutConfig>(() => loadLastConfig() ?? DEFAULT_CONFIG);
  const [seed, setSeed] = useState(1);
  const [pinned, setPinned] = useState<Set<number>>(() => new Set());
  const [plan, setPlan] = useState(() => generateWorkout({ ...config, rhythm: 'standard' }));
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  const [sessions, setSessions] = useState<CompletedSession[]>(() => loadHistory());

  useEffect(() => {
    saveLastConfig(config);
  }, [config]);

  const activeWorkout = useMemo(() => applyRhythm(plan, config.rhythm), [plan, config.rhythm]);

  const matchingCount = useMemo(
    () => getMatchingExerciseCount(config),
    [config]
  );

  const handleConfigChange = (next: WorkoutConfig) => {
    setConfig(next);
    setPlan(generateWorkout({ ...next, rhythm: 'standard' }, seed));
    setPinned(new Set());
  };

  const handleRegenerate = () => {
    setSeed(seed + 1);
    setPlan(regenerateWorkout(plan, seed + 1, pinned));
  };

  const handleReplaceExercise = (instanceId: string, exercise: Exercise) => {
    setPlan(replaceWorkoutItem(plan, instanceId, exercise));
  };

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
          onRhythmChange={(rhythm) => setConfig({ ...config, rhythm })}
        />

        <ProgramSheet
          workout={activeWorkout}
          onStart={() => setIsPlaying(true)}
          onRegenerate={handleRegenerate}
          pinned={pinned}
          onTogglePin={(index) => {
            const next = new Set(pinned);
            if (next.has(index)) next.delete(index);
            else next.add(index);
            setPinned(next);
          }}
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
        onImport={setSessions}
        onRepeat={(session) => {
          handleConfigChange(configForSession(session));
          setIsHistoryOpen(false);
          document.querySelector('.hf-builder')?.scrollIntoView({ block: 'start' });
        }}
      />
    </div>
  );
}
