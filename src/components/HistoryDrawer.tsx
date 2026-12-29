import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, Clock, Download, Home, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import { exportHistory, historyActivity, importHistory } from '../utils/storage';
import type { CompletedSession, FitnessLevel, WorkoutGoal } from '../types/workout';
import { PelicanMark } from './PelicanMark';
import '../styles/player.css';

export interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: CompletedSession[];
  onClear: () => void;
  onRepeat: (session: CompletedSession) => void;
  onImport: (sessions: CompletedSession[]) => void;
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

function formatSessionDate(iso: string): string {
  if (iso.length === 10) return iso.split('-').reverse().join('.');
  try {
    const date = new Date(iso);
    return new Intl.DateTimeFormat('ru-RU', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return iso;
  }
}

function formatDurationMMSS(totalSec: number): string {
  const safe = Math.max(0, Math.round(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function HistoryDrawer({
  isOpen,
  onClose,
  sessions,
  onClear,
  onRepeat,
  onImport,
}: HistoryDrawerProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [status, setStatus] = useState('');
  const [selectedDay, setSelectedDay] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  const drawer = useRef<HTMLElement>(null);

  const download = () => {
    const { json, filename } = exportHistory(sessions);
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    link.download = filename;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };

  const readFile = async (file: File) => {
    setConfirmClear(false);
    try {
      if (file.size > 2 * 1024 * 1024) throw new Error('Выберите файл размером до 2 МБ.');
      const result = importHistory(await file.text());
      onImport(result.sessions);
      setStatus([
        `Добавлено записей — ${result.added}.`,
        result.invalid ? `Некорректных записей — ${result.invalid}.` : '',
        result.overflow ? `Лимит журнала — 100 записей. Не поместилось — ${result.overflow}.` : '',
      ].join(' '));
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Не удалось прочитать файл.');
    }
  };

  // Reset confirmation prompt when drawer closes
  useEffect(() => {
    if (!isOpen) {
      setConfirmClear(false);
      setStatus('');
      setSelectedDay('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const opener = document.activeElement;
    drawer.current?.querySelector('button')?.focus();
    return () => {
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, [isOpen]);

  // Escape key & scroll lock while open
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab' && drawer.current) {
        const buttons = drawer.current.querySelectorAll<HTMLButtonElement>('button:not(:disabled)');
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (document.activeElement === (event.shiftKey ? first : last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        if (confirmClear) {
          setConfirmClear(false);
        } else {
          onClose();
        }
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, confirmClear]);

  const sortedSessions = useMemo(() => {
    return [...sessions].sort((a, b) => {
      const timeA = Date.parse(a.completedAt) || 0;
      const timeB = Date.parse(b.completedAt) || 0;
      return timeB - timeA;
    });
  }, [sessions]);

  const summaryStats = useMemo(() => {
    const totalSec = sessions.reduce((acc, s) => acc + Math.max(0, s.durationSec), 0);
    const totalExercises = sessions.reduce(
      (acc, s) => acc + Math.max(0, s.completedExercises),
      0
    );
    const totalMinutes = totalSec > 0 ? Math.max(1, Math.round(totalSec / 60)) : 0;
    return {
      count: sessions.length,
      totalMinutes,
      totalExercises,
    };
  }, [sessions]);

  if (!isOpen) {
    return null;
  }

  const { streak, days } = historyActivity(sessions);
  const dayLabel = (day: typeof days[number]) =>
    `${formatSessionDate(day.date)}, тренировок — ${day.count}`;
  const selected = days.find((day) => day.date === selectedDay);

  return (
    <div
      className="hf-drawer-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <aside
        ref={drawer}
        className="hf-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="hf-history-drawer-title"
      >
        {/* Masthead */}
        <header className="hf-drawer__header">
          <div className="hf-drawer__brand">
            <PelicanMark size={28} className="hf-drawer__pelican" />
            <div>
              <h2 id="hf-history-drawer-title" className="hf-drawer__title">
                Журнал тренировок
              </h2>
              <p className="hf-drawer__subtitle">
                <span>ЛИЧНЫЙ АРХИВ</span>
                <span className="hf-inline-divider" aria-hidden="true" />
                <span>HERZEN / FIT</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            className="hf-drawer__close"
            onClick={onClose}
            aria-label="Закрыть журнал тренировок"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        {/* Summary metrics bar */}
        <div className="hf-drawer__metrics" aria-label="Сводка по журналу">
          <div className="hf-drawer__metric">
            <span className="hf-drawer__metric-label">Занятий</span>
            <span className="hf-drawer__metric-value">{summaryStats.count}</span>
          </div>
          <div className="hf-drawer__metric">
            <span className="hf-drawer__metric-label">Всего минут</span>
            <span className="hf-drawer__metric-value">{summaryStats.totalMinutes}</span>
          </div>
          <div className="hf-drawer__metric">
            <span className="hf-drawer__metric-label">Упражнений</span>
            <span className="hf-drawer__metric-value">{summaryStats.totalExercises}</span>
          </div>
        </div>

        {/* Scrollable session list or empty state */}
        <div className="hf-drawer__body">
          <section className="hf-activity" aria-label="Активность за последние 14 дней">
            <div className="hf-activity-heading">
              <span>Последние 14 дней</span>
              <strong>Дней подряд — {streak}</strong>
            </div>
            <div className="hf-activity-days">
              {days.map((day) => (
                <button key={day.date} type="button" className={day.count ? 'has-activity' : ''}
                  title={dayLabel(day)} aria-label={dayLabel(day)}
                  aria-pressed={day.date === selectedDay}
                  onClick={() => setSelectedDay(day.date === selectedDay ? '' : day.date)}>
                  {day.count || ''}
                </button>
              ))}
            </div>
            {selected && <p role="status">{dayLabel(selected)}</p>}
          </section>
          <div className="hf-history-actions">
            <button type="button" className="hf-card-action-btn" onClick={download} disabled={!sessions.length}>
              <Download size={14} aria-hidden="true" /> Экспорт JSON
            </button>
            <button type="button" className="hf-card-action-btn" onClick={() => fileInput.current?.click()}>
              <Upload size={14} aria-hidden="true" /> Импорт JSON
            </button>
            <input ref={fileInput} hidden type="file" accept=".json,application/json"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = '';
                if (file) void readFile(file);
              }} />
          </div>
          <p className="hf-history-status" role="status">{status}</p>
          {sortedSessions.length === 0 ? (
            <div className="hf-drawer__empty">
              <div className="hf-drawer__empty-mark" aria-hidden="true">
                <PelicanMark size={44} />
              </div>
              <h3 className="hf-drawer__empty-title">Журнал пока пуст</h3>
              <p className="hf-drawer__empty-text">
                После завершения первой тренировки здесь появится её запись: дата,
                цель, длительность и режим. Данные хранятся только в вашем браузере.
              </p>
            </div>
          ) : (
            <ol className="hf-drawer__list">
              {sortedSessions.map((session, index) => (
                <li key={session.id} className="hf-drawer__item">
                  <div className="hf-drawer__item-top">
                    <span className="hf-drawer__item-index">
                      {String(sortedSessions.length - index).padStart(2, '0')}
                    </span>
                    <span className="hf-drawer__item-code">{session.code}</span>
                    <time
                      className="hf-drawer__item-date"
                      dateTime={session.completedAt}
                    >
                      <Calendar size={12} aria-hidden="true" />
                      {formatSessionDate(session.completedAt)}
                    </time>
                  </div>

                  <h3 className="hf-drawer__item-title">{session.title}</h3>

                  <div className="hf-drawer__item-badges">
                    <span
                      className={`hf-drawer__badge hf-drawer__badge--goal-${session.goal}`}
                    >
                      {GOAL_LABELS[session.goal]}
                    </span>
                    <span className="hf-drawer__badge hf-drawer__badge--level">
                      {LEVEL_LABELS[session.level]}
                    </span>
                    {session.dormMode && (
                      <span className="hf-drawer__badge hf-drawer__badge--dorm">
                        <Home size={11} aria-hidden="true" />
                        Общежитие
                      </span>
                    )}
                  </div>

                  <div className="hf-drawer__item-footer">
                    <span className="hf-drawer__item-stat">
                      <Clock size={13} aria-hidden="true" />
                      {formatDurationMMSS(session.durationSec)}
                    </span>
                    <span className="hf-drawer__item-stat">
                      {session.completedExercises} / {session.totalExercises} упр.
                    </span>
                  </div>
                  <button type="button" className="hf-card-action-btn" onClick={() => onRepeat(session)}>
                    <RotateCcw size={14} aria-hidden="true" /> Повторить параметры
                  </button>
                </li>
              ))}
            </ol>
          )}
        </div>

        {/* Footer with clear action */}
        {sortedSessions.length > 0 && (
          <footer className="hf-drawer__footer">
            {confirmClear ? (
              <div className="hf-drawer__confirm">
                <span className="hf-drawer__confirm-text">
                  Очистить все записи ({sortedSessions.length})?
                </span>
                <div className="hf-drawer__confirm-actions">
                  <button
                    type="button"
                    className="hf-player-btn hf-player-btn--ghost hf-player-btn--sm"
                    onClick={() => setConfirmClear(false)}
                  >
                    Отмена
                  </button>
                  <button
                    type="button"
                    className="hf-player-btn hf-player-btn--danger hf-player-btn--sm"
                    onClick={() => {
                      onClear();
                      setStatus('');
                      setConfirmClear(false);
                    }}
                  >
                    Удалить
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                className="hf-drawer__clear-btn"
                onClick={() => setConfirmClear(true)}
              >
                <Trash2 size={14} aria-hidden="true" />
                <span>Очистить журнал</span>
              </button>
            )}
          </footer>
        )}
      </aside>
    </div>
  );
}
