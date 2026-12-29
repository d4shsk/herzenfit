import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  ChevronDown,
  Clock,
  Flame,
  Info,
  Pin,
  Play,
  Printer,
  RefreshCw,
  Repeat,
  Wind,
  Wrench,
  X,
} from 'lucide-react';
import type {
  Constraint,
  Equipment,
  Exercise,
  GeneratedWorkout,
  WorkoutItem,
  WorkoutPhase,
} from '../types/workout';
import { getAlternativeExercises } from '../engine/generator';
import { ExerciseFigure } from './ExerciseFigure';

export interface ProgramSheetProps {
  workout: GeneratedWorkout;
  onStart: () => void;
  onRegenerate: () => void;
  pinned: ReadonlySet<number>;
  onTogglePin: (index: number) => void;
  onReplaceExercise: (instanceId: string, newExercise: Exercise) => void;
}

const PHASE_META: Record<WorkoutPhase, { index: string; label: string; colorClass: string }> = {
  warmup: { index: 'ФАЗА 01', label: 'Подготовительная часть', colorClass: 'phase-warmup' },
  main: { index: 'ФАЗА 02', label: 'Основная часть', colorClass: 'phase-main' },
  cooldown: { index: 'ФАЗА 03', label: 'Заключительная часть', colorClass: 'phase-cooldown' },
};

const EQUIPMENT_LABELS: Record<Equipment, string> = {
  none: 'Без инвентаря',
  mat: 'Коврик',
  dumbbells: 'Гантели',
  'resistance-band': 'Эластичная лента',
  chair: 'Стул',
  'water-bottles': 'Бутылки с водой',
};

const CONSTRAINT_BADGES: Record<Constraint, string> = {
  'no-jumps': 'Без прыжков',
  quiet: 'Тихо',
  'small-space': '2×2 м',
  'knee-friendly': 'Колени',
  'wrist-friendly': 'Запястья',
};

function formatMMSS(totalSec: number): string {
  const safe = Math.max(0, Math.round(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatDurationShort(totalSec: number): string {
  const safe = Math.max(0, Math.round(totalSec));
  if (safe < 60) return `${safe} с`;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return secs === 0 ? `${mins} мин` : `${mins} мин ${secs} с`;
}

function formatIndex(n: number): string {
  return String(n).padStart(2, '0');
}

interface PhaseGroup {
  phase: WorkoutPhase;
  items: { item: WorkoutItem; globalIndex: number }[];
  durationSec: number;
}

export function ProgramSheet({
  workout,
  onStart,
  onRegenerate,
  pinned,
  onTogglePin,
  onReplaceExercise,
}: ProgramSheetProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [replacingId, setReplacingId] = useState<string | null>(null);

  // Close inline replacement picker whenever a new workout is generated
  useEffect(() => {
    setReplacingId(null);
    setExpandedIds({});
  }, [workout.id]);

  const maxRounds = useMemo(
    () => workout.items.reduce((acc, item) => Math.max(acc, item.totalRounds), 1),
    [workout.items]
  );

  // Group items sequentially by contiguous phase so index order 01..N is preserved
  const phaseGroups = useMemo<PhaseGroup[]>(() => {
    const groups: PhaseGroup[] = [];
    workout.items.forEach((item, idx) => {
      const last = groups[groups.length - 1];
      const itemTotal = item.workSec + item.restSec;
      if (last && last.phase === item.phase) {
        last.items.push({ item, globalIndex: idx + 1 });
        last.durationSec += itemTotal;
      } else {
        groups.push({
          phase: item.phase,
          items: [{ item, globalIndex: idx + 1 }],
          durationSec: itemTotal,
        });
      }
    });
    return groups;
  }, [workout.items]);

  const allExerciseIdsInWorkout = useMemo(
    () => Array.from(new Set(workout.items.map((it) => it.exercise.id))),
    [workout.items]
  );

  const toggleExpand = (instanceId: string) => {
    setExpandedIds((prev) => ({ ...prev, [instanceId]: !prev[instanceId] }));
  };

  const toggleReplacePicker = (instanceId: string) => {
    setReplacingId((prev) => (prev === instanceId ? null : instanceId));
  };

  const activeBadges = useMemo(() => {
    const badges: { key: string; label: string; tone: 'dorm' | 'neutral' }[] = [];
    if (workout.config.dormMode) {
      badges.push({ key: 'dorm', label: 'Режим общежития', tone: 'dorm' });
    }
    workout.config.constraints.forEach((c) => {
      if (workout.config.dormMode && (c === 'no-jumps' || c === 'quiet' || c === 'small-space')) {
        return;
      }
      badges.push({ key: c, label: CONSTRAINT_BADGES[c], tone: 'neutral' });
    });
    return badges;
  }, [workout.config.dormMode, workout.config.constraints]);

  const visiblePhases = workout.phaseBreakdown.filter((p) => p.count > 0 && p.durationSec > 0);
  const totalPhaseDur = visiblePhases.reduce((sum, p) => sum + p.durationSec, 0) || 1;

  return (
    <section
      className={`hf-sheet goal-${workout.config.goal}`}
      aria-label="Комплекс упражнений"
    >
      {/* Editorial Protocol Header */}
      <header className="hf-print-heading">
        <strong>HERZEN / FIT · РГПУ им. А. И. Герцена</strong>
        <h2>{workout.title}</h2>
        <p>{workout.code} — {formatMMSS(workout.totalDurationSec)} — {workout.items.length} упр.</p>
        <p>{visiblePhases.map((p) => `${p.label} ${formatMMSS(p.durationSec)}`).join(' / ')}</p>
      </header>
      <div className="hf-sheet-header">
        <div className="hf-sheet-top-bar">
          <div className="hf-protocol-id-group">
            <span
              className="hf-protocol-code"
              title="Шифр комплекса: цель, длительность (мин) и ограничения (Т — тихий режим, К — колени, З — запястья)"
            >
              {workout.code}
            </span>
            <span className="hf-vline" aria-hidden="true" />
            <span className="hf-protocol-label">КОМПЛЕКС УПРАЖНЕНИЙ</span>
          </div>

          {activeBadges.length > 0 && (
            <div className="hf-sheet-badges">
              {activeBadges.map((b) => (
                <span key={b.key} className={`hf-status-badge tone-${b.tone}`}>
                  {b.label}
                </span>
              ))}
            </div>
          )}
        </div>

        <h2 className="hf-sheet-title">{workout.title}</h2>

        {/* Architectural 4-cell spec strip */}
        <div className="hf-metrics-strip">
          <div className="hf-metric-cell">
            <span className="hf-metric-label">
              <Clock size={12} strokeWidth={2} />
              <span>Длительность</span>
            </span>
            <span className="hf-metric-value">{formatMMSS(workout.totalDurationSec)}</span>
          </div>

          <div className="hf-metric-cell">
            <span className="hf-metric-label">
              <Repeat size={12} strokeWidth={2} />
              <span>Работа / Отдых</span>
            </span>
            <span className="hf-metric-value">
              {formatMMSS(workout.totalWorkSec)}
              <span className="hf-metric-dim"> / {formatMMSS(workout.totalRestSec)}</span>
            </span>
          </div>

          <div className="hf-metric-cell">
            <span className="hf-metric-label">
              <Flame size={12} strokeWidth={2} />
              <span>Энергозатраты</span>
            </span>
            <span className="hf-metric-value">~{workout.estimatedKcal} ккал</span>
          </div>

          <div className="hf-metric-cell">
            <span className="hf-metric-label">
              <span>Структура</span>
            </span>
            <span className="hf-metric-value">
              {workout.items.length} упр.
              {maxRounds > 1 && <span className="hf-metric-dim">, {maxRounds} кр.</span>}
            </span>
          </div>
        </div>

        {/* Proportional Phase Timeline Bar */}
        {visiblePhases.length > 0 && (
          <div className="hf-timeline-block" aria-label="Распределение времени по фазам">
            <div className="hf-timeline-bar">
              {visiblePhases.map((seg) => {
                const pct = Math.max(6, (seg.durationSec / totalPhaseDur) * 100);
                const meta = PHASE_META[seg.phase];
                return (
                  <div
                    key={seg.phase}
                    className={`hf-timeline-seg ${meta.colorClass}`}
                    style={{ width: `${pct}%` }}
                    title={`${seg.label}: ${formatDurationShort(seg.durationSec)} (${seg.count} упр.)`}
                  />
                );
              })}
            </div>
            <div className="hf-timeline-legend">
              {visiblePhases.map((seg) => {
                const meta = PHASE_META[seg.phase];
                return (
                  <div key={seg.phase} className={`hf-timeline-legend-item ${meta.colorClass}`}>
                    <div className="hf-legend-head">
                      <span className={`hf-legend-dot ${meta.colorClass}`} aria-hidden="true" />
                      <span className="hf-legend-name">{seg.label}</span>
                    </div>
                    <span className="hf-legend-val">
                      {formatDurationShort(seg.durationSec)}, {seg.count} упр.
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tailored Coaching Notes */}
        {workout.notes.length > 0 && (
          <div className="hf-notes-strip">
            <div className="hf-notes-icon" aria-hidden="true">
              <Info size={14} strokeWidth={2} />
            </div>
            <ul className="hf-notes-list">
              {workout.notes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Primary Action Bar */}
        <div className="hf-sheet-actions">
          <button type="button" className="hf-btn-primary" onClick={onStart}>
            <Play size={16} strokeWidth={2.2} fill="currentColor" />
            <span>Начать тренировку</span>
          </button>

          <button type="button" className="hf-btn-secondary" onClick={onRegenerate}>
            <RefreshCw size={15} strokeWidth={2} />
            <span>Пересобрать</span>
          </button>
          <button type="button" className="hf-btn-secondary" onClick={() => window.print()}>
            <Printer size={15} aria-hidden="true" />
            <span>Печать / PDF</span>
          </button>
        </div>
      </div>

      {/* Structured Exercise Catalog */}
      <div className="hf-catalog">
        {phaseGroups.map((group, groupIdx) => {
          const meta = PHASE_META[group.phase];
          const breakdownLabel = workout.phaseBreakdown.find((p) => p.phase === group.phase)?.label;
          return (
            <div key={`${group.phase}-${groupIdx}`} className={`hf-phase-block ${meta.colorClass}`}>
              <div className="hf-phase-header">
                <div className="hf-phase-header-left">
                  <span className={`hf-phase-tick ${meta.colorClass}`} aria-hidden="true" />
                  <span className="hf-phase-code">ФАЗА {formatIndex(groupIdx + 1)}</span>
                  <h3 className="hf-phase-title">{breakdownLabel ?? meta.label}</h3>
                </div>
                <span className="hf-phase-meta">
                  {group.items.length} упр., {formatDurationShort(group.durationSec)}
                </span>
              </div>

              <ol className="hf-exercise-list">
                {group.items.map(({ item, globalIndex }, idxInGroup) => {
                  const isExpanded = Boolean(expandedIds[item.instanceId]);
                  const isReplacing = replacingId === item.instanceId;
                  const isPinned = pinned.has(globalIndex - 1);
                  const prevInGroup = idxInGroup > 0 ? group.items[idxInGroup - 1].item : null;
                  const showRoundBanner =
                    item.totalRounds > 1 &&
                    (!prevInGroup || prevInGroup.roundIndex !== item.roundIndex);

                  const realGear = item.exercise.requiredEquipment.filter((e) => e !== 'none');

                  const alternatives = isReplacing
                    ? getAlternativeExercises(
                        item.exercise.id,
                        workout.config,
                        allExerciseIdsInWorkout.filter((id) => id !== item.exercise.id)
                      )
                    : [];

                  return (
                    <li key={item.instanceId} className="hf-exercise-item-wrap">
                      {showRoundBanner && (
                        <div className="hf-round-divider">
                          <span>КРУГ {item.roundIndex} ИЗ {item.totalRounds}</span>
                        </div>
                      )}

                      <article
                        className={`hf-exercise-card ${isExpanded ? 'is-expanded' : ''} ${
                          isReplacing ? 'is-replacing' : ''
                        }`}
                      >
                        <div className="hf-exercise-row">
                          <div className="hf-position">
                            <span className="hf-exercise-index" aria-label={`Упражнение ${globalIndex}`}>
                              {formatIndex(globalIndex)}
                            </span>
                            <button type="button" className="hf-pin"
                              aria-label={`Закрепить упражнение ${globalIndex}. ${item.exercise.name}`}
                              aria-pressed={isPinned}
                              title={isPinned ? 'Открепить' : 'Сохранить на этом месте при пересборке'}
                              onClick={() => onTogglePin(globalIndex - 1)}>
                              <Pin size={15} aria-hidden="true" fill={isPinned ? 'currentColor' : 'none'} />
                            </button>
                          </div>

                          <div className="hf-exercise-figure-box">
                            <ExerciseFigure pattern={item.exercise.pattern} exerciseId={item.exercise.id} className="hf-exercise-svg" />
                          </div>

                          <div className="hf-exercise-main">
                            <div className="hf-exercise-title-line">
                              <h4 className="hf-exercise-name">{item.exercise.name}</h4>
                              {item.totalRounds > 1 && (
                                <span className="hf-round-pill">
                                  К{item.roundIndex}/{item.totalRounds}
                                </span>
                              )}
                            </div>

                            <div className="hf-exercise-subtitle">
                              <span>{item.exercise.subtitle}</span>
                              {realGear.length > 0 && (
                                <span className="hf-gear-tag">
                                  {realGear.map((g) => EQUIPMENT_LABELS[g]).join(', ')}
                                </span>
                              )}
                            </div>

                            <div className="hf-exercise-specs">
                              <span className="hf-spec-pill spec-work">{item.workSec}с работа</span>
                              {item.restSec > 0 ? (
                                <span className="hf-spec-pill spec-rest">{item.restSec}с отдых</span>
                              ) : (
                                <span className="hf-spec-pill spec-flow">переход без паузы</span>
                              )}
                              {item.repsHint && (
                                <span className="hf-spec-pill spec-reps">{item.repsHint}</span>
                              )}
                            </div>
                            <p className="hf-print-tips">
                              {item.exercise.technique.slice(0, 2).join(' ')} <b>Дыхание.</b> {item.exercise.breathing}
                            </p>
                          </div>

                          <div className="hf-exercise-controls">
                            <button
                              type="button"
                              className={`hf-card-action-btn ${isExpanded ? 'is-active' : ''}`}
                              aria-expanded={isExpanded}
                              onClick={() => toggleExpand(item.instanceId)}
                            >
                              <span>Техника</span>
                              <ChevronDown
                                size={14}
                                strokeWidth={2}
                                className={`hf-chevron ${isExpanded ? 'is-rotated' : ''}`}
                              />
                            </button>

                            <button
                              type="button"
                              className={`hf-card-action-btn ${isReplacing ? 'is-active' : ''}`}
                              aria-expanded={isReplacing}
                              onClick={() => toggleReplacePicker(item.instanceId)}
                              title="Заменить упражнение на безопасную альтернативу"
                            >
                              <ArrowLeftRight size={13} strokeWidth={2} />
                              <span>Заменить</span>
                            </button>
                          </div>
                        </div>

                        {/* Expandable Technique Drawer */}
                        {isExpanded && (
                          <div className="hf-technique-drawer">
                            <div className="hf-technique-col">
                              <div className="hf-drawer-eyebrow">ТЕХНИКА ВЫПОЛНЕНИЯ</div>
                              <ol className="hf-technique-steps">
                                {item.exercise.technique.map((step, sIdx) => (
                                  <li key={sIdx}>
                                    <span className="hf-step-num">{formatIndex(sIdx + 1)}</span>
                                    <span>{step}</span>
                                  </li>
                                ))}
                              </ol>
                            </div>

                            <div className="hf-technique-meta-col">
                              <div className="hf-tech-box">
                                <div className="hf-tech-box-head">
                                  <Wind size={13} strokeWidth={2} />
                                  <span>Дыхание</span>
                                </div>
                                <p>{item.exercise.breathing}</p>
                              </div>

                              <div className="hf-tech-box">
                                <div className="hf-tech-box-head is-warn">
                                  <AlertTriangle size={13} strokeWidth={2} />
                                  <span>Типичные ошибки</span>
                                </div>
                                <ul className="hf-mistakes-list">
                                  {item.exercise.commonMistakes.map((mistake, mIdx) => (
                                    <li key={mIdx}>{mistake}</li>
                                  ))}
                                </ul>
                              </div>

                              <div className="hf-tech-box">
                                <div className="hf-tech-box-head is-adapt">
                                  <Wrench size={13} strokeWidth={2} />
                                  <span>Адаптация</span>
                                </div>
                                <p>{item.exercise.modification}</p>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Inline Alternative Exercise Picker */}
                        {isReplacing && (
                          <div className="hf-replace-drawer" role="region" aria-label="Замена упражнения">
                            <div className="hf-replace-head">
                              <div>
                                <div className="hf-drawer-eyebrow">ЗАМЕНА УПРАЖНЕНИЯ</div>
                                <div className="hf-replace-sub">
                                  Безопасные альтернативы с учётом выбранного инвентаря и ограничений
                                </div>
                              </div>
                              <button
                                type="button"
                                className="hf-replace-close"
                                onClick={() => setReplacingId(null)}
                                aria-label="Закрыть выбор замены"
                              >
                                <X size={15} strokeWidth={2} />
                              </button>
                            </div>

                            {alternatives.length === 0 ? (
                              <div className="hf-replace-empty">
                                Для текущих строгих ограничений все подходящие упражнения этой фазы уже включены в комплекс.
                              </div>
                            ) : (
                              <div className="hf-replace-grid">
                                {alternatives.slice(0, 6).map((alt) => {
                                  const altGear = alt.requiredEquipment.filter((e) => e !== 'none');
                                  return (
                                    <button
                                      key={alt.id}
                                      type="button"
                                      className="hf-alt-option"
                                      onClick={() => {
                                        onReplaceExercise(item.instanceId, alt);
                                        setReplacingId(null);
                                      }}
                                    >
                                      <div className="hf-alt-fig">
                                        <ExerciseFigure pattern={alt.pattern} exerciseId={alt.id} className="hf-alt-svg" />
                                      </div>
                                      <div className="hf-alt-info">
                                        <div className="hf-alt-name">{alt.name}</div>
                                        <div className="hf-alt-sub">{alt.subtitle}</div>
                                        {altGear.length > 0 && (
                                          <div className="hf-alt-gear">
                                            {altGear.map((g) => EQUIPMENT_LABELS[g]).join(', ')}
                                          </div>
                                        )}
                                      </div>
                                      <span className="hf-alt-pick">Выбрать</span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}
                      </article>
                    </li>
                  );
                })}
              </ol>
            </div>
          );
        })}
      </div>
    </section>
  );
}
