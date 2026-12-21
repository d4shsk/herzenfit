import {
  ArrowLeft,
  CheckCircle2,
  Flame,
  Home,
  RotateCcw,
  ShieldCheck,
  Timer,
} from 'lucide-react';
import type {
  CompletedSession,
  FitnessLevel,
  GeneratedWorkout,
  WorkoutGoal,
} from '../types/workout';
import { PelicanMark } from './PelicanMark';

export interface SessionSummaryProps {
  workout: GeneratedWorkout;
  session: CompletedSession;
  onRepeat: () => void;
  onExit: () => void;
}

const GOAL_LABELS: Record<WorkoutGoal, string> = {
  warmup: 'Разминка',
  endurance: 'Выносливость',
  strength: 'Сила',
  stretching: 'Растяжка',
};

const LEVEL_LABELS: Record<FitnessLevel, string> = {
  beginner: 'Начинающий',
  intermediate: 'Средний',
  advanced: 'Продвинутый',
};

function formatDurationReadable(totalSec: number): string {
  const safe = Math.max(0, Math.round(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) {
    return `${secs} сек`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatCompletedTimestamp(iso: string): string {
  try {
    const date = new Date(iso);
    return new Intl.DateTimeFormat('ru-RU', {
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return '';
  }
}

export function SessionSummary({
  workout,
  session,
  onRepeat,
  onExit,
}: SessionSummaryProps) {
  const completionRatio =
    session.totalExercises > 0
      ? Math.min(1, session.completedExercises / session.totalExercises)
      : 1;
  const displayedKcal = Math.max(
    1,
    Math.round(workout.estimatedKcal * Math.max(0.25, completionRatio))
  );

  return (
    <section className="hf-summary" aria-label="Итоги тренировки">
      <div className="hf-summary__sheet">
        {/* Top architectural stamp bar */}
        <header className="hf-summary__masthead">
          <div className="hf-summary__stamp">
            <div className="hf-summary__emblem" aria-hidden="true">
              <PelicanMark size={36} className="hf-summary__emblem-img" />
            </div>
            <div className="hf-summary__stamp-meta">
              <span className="hf-summary__eyebrow">
                <CheckCircle2 size={14} aria-hidden="true" />
                ПРОТОКОЛ ВЫПОЛНЕН
              </span>
              <span className="hf-summary__heritage">
                <span>HERZEN / FIT</span>
                <span className="hf-inline-divider" aria-hidden="true" />
                <span>РГПУ ИМ. А. И. ГЕРЦЕНА</span>
              </span>
            </div>
          </div>

          <div className="hf-summary__code-block">
            <span className="hf-summary__code">{session.code}</span>
            <time className="hf-summary__date" dateTime={session.completedAt}>
              {formatCompletedTimestamp(session.completedAt)}
            </time>
          </div>
        </header>

        {/* Title block */}
        <div className="hf-summary__hero">
          <h1 className="hf-summary__title">{session.title}</h1>
          <p className="hf-summary__lead">
            Тренировка зафиксирована в локальном журнале. Отличная работа — сохраняйте
            регулярный ритм.
          </p>
        </div>

        {/* 4-cell architectural stats grid */}
        <div className="hf-summary__stats">
          <div className="hf-summary__stat">
            <div className="hf-summary__stat-label">
              <Timer size={14} aria-hidden="true" />
              <span>Время работы</span>
            </div>
            <div className="hf-summary__stat-value">
              {formatDurationReadable(session.durationSec)}
            </div>
            <div className="hf-summary__stat-note">
              План: {Math.round(workout.totalDurationSec / 60)} мин
            </div>
          </div>

          <div className="hf-summary__stat">
            <div className="hf-summary__stat-label">
              <ShieldCheck size={14} aria-hidden="true" />
              <span>Упражнения</span>
            </div>
            <div className="hf-summary__stat-value">
              {session.completedExercises}
              <span className="hf-summary__stat-denom">/{session.totalExercises}</span>
            </div>
            <div className="hf-summary__stat-note hf-summary__stat-note--split">
              <span>{GOAL_LABELS[session.goal]}</span>
              <span className="hf-inline-divider" aria-hidden="true" />
              <span>{LEVEL_LABELS[session.level]}</span>
            </div>
          </div>

          <div className="hf-summary__stat">
            <div className="hf-summary__stat-label">
              <Flame size={14} aria-hidden="true" />
              <span>Расход энергии</span>
            </div>
            <div className="hf-summary__stat-value">
              ~{displayedKcal}
              <span className="hf-summary__stat-unit"> ккал</span>
            </div>
            <div className="hf-summary__stat-note">Ориентировочная оценка</div>
          </div>

          <div className="hf-summary__stat">
            <div className="hf-summary__stat-label">
              <Home size={14} aria-hidden="true" />
              <span>Режим</span>
            </div>
            <div className="hf-summary__stat-value hf-summary__stat-value--text">
              {session.dormMode ? 'Общежитие' : 'Стандартный'}
            </div>
            <div className="hf-summary__stat-note">
              {session.dormMode
                ? 'Тихо, без прыжков, зона 2×2 м'
                : 'Полный набор движений'}
            </div>
          </div>
        </div>

        {/* Phase breakdown strip */}
        {workout.phaseBreakdown.length > 0 && (
          <div className="hf-summary__phases">
            <span className="hf-summary__phases-title">Структура протокола</span>
            <div className="hf-summary__phases-list">
              {workout.phaseBreakdown.map((part) => (
                <div
                  key={part.phase}
                  className={`hf-summary__phase-chip hf-summary__phase-chip--${part.phase}`}
                >
                  <span className="hf-summary__phase-dot" aria-hidden="true" />
                  <span className="hf-summary__phase-name">{part.label}</span>
                  <span className="hf-summary__phase-count">{part.count} упр.</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action buttons */}
        <footer className="hf-summary__actions">
          <button
            type="button"
            className="hf-player-btn hf-player-btn--secondary"
            onClick={onRepeat}
          >
            <RotateCcw size={16} aria-hidden="true" />
            <span>Повторить тренировку</span>
          </button>

          <button
            type="button"
            className="hf-player-btn hf-player-btn--primary"
            onClick={onExit}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Вернуться к конструктору</span>
          </button>
        </footer>
      </div>
    </section>
  );
}
