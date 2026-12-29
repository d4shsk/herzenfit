import { EXERCISES } from '../data/exercises';
import type {
  Constraint,
  Equipment,
  Exercise,
  FitnessLevel,
  GeneratedWorkout,
  IntervalRhythm,
  MovementPattern,
  WorkoutConfig,
  WorkoutGoal,
  WorkoutItem,
  WorkoutPhase,
} from '../types/workout';

export const LABEL_MAPS = {
  goal: {
    warmup: 'Разминка',
    endurance: 'Выносливость',
    strength: 'Сила',
    stretching: 'Растяжка',
  } as Record<WorkoutGoal, string>,
  level: {
    beginner: 'Начинающий',
    intermediate: 'Средний',
    advanced: 'Продвинутый',
  } as Record<FitnessLevel, string>,
  equipment: {
    none: 'Без инвентаря',
    mat: 'Коврик',
    dumbbells: 'Гантели',
    'resistance-band': 'Эластичная лента',
    chair: 'Стул',
    'water-bottles': 'Бутылки с водой',
  } as Record<Equipment, string>,
  constraint: {
    'no-jumps': 'Без прыжков',
    quiet: 'Без шума',
    'small-space': 'Мало места (2×2 м)',
    'knee-friendly': 'Бережно к коленям',
    'wrist-friendly': 'Без опоры на запястья',
  } as Record<Constraint, string>,
  phase: {
    warmup: 'Подготовительная часть',
    main: 'Основная часть',
    cooldown: 'Заключительная часть',
  } as Record<WorkoutPhase, string>,
} as const;

const GOAL_CODES: Record<WorkoutGoal, string> = {
  warmup: 'РАЗМ',
  endurance: 'ВЫН',
  strength: 'СИЛА',
  stretching: 'ГИБК',
};

const DORM_CONSTRAINTS: Constraint[] = ['no-jumps', 'quiet', 'small-space'];

const MIN_DURATION_MINUTES = 5;
const MAX_DURATION_MINUTES = 90;
const DEFAULT_DURATION_MINUTES = 20;
const MAX_ROUNDS = 8;

const VALID_GOALS = new Set<string>(['warmup', 'endurance', 'strength', 'stretching']);
const VALID_LEVELS = new Set<string>(['beginner', 'intermediate', 'advanced']);
const VALID_EQUIPMENT = new Set<string>([
  'none',
  'mat',
  'dumbbells',
  'resistance-band',
  'chair',
  'water-bottles',
]);
const VALID_CONSTRAINTS = new Set<string>([
  'no-jumps',
  'quiet',
  'small-space',
  'knee-friendly',
  'wrist-friendly',
]);

export function sanitizeConfig(raw: WorkoutConfig): WorkoutConfig {
  const safe = raw && typeof raw === 'object' ? raw : ({} as Partial<WorkoutConfig>);

  const goal: WorkoutGoal =
    typeof safe.goal === 'string' && VALID_GOALS.has(safe.goal)
      ? (safe.goal as WorkoutGoal)
      : 'strength';

  const level: FitnessLevel =
    typeof safe.level === 'string' && VALID_LEVELS.has(safe.level)
      ? (safe.level as FitnessLevel)
      : 'intermediate';

  const rawDuration = safe.durationMinutes;
  const durationMinutes =
    typeof rawDuration === 'number' && Number.isFinite(rawDuration)
      ? Math.max(
          MIN_DURATION_MINUTES,
          Math.min(MAX_DURATION_MINUTES, Math.round(rawDuration)),
        )
      : DEFAULT_DURATION_MINUTES;

  const rawEq = Array.isArray(safe.equipment) ? safe.equipment : [];
  const filteredEq = Array.from(
    new Set(
      rawEq.filter(
        (item): item is Equipment =>
          typeof item === 'string' && VALID_EQUIPMENT.has(item),
      ),
    ),
  );
  const equipment: Equipment[] = filteredEq.length > 0 ? filteredEq : ['none'];

  const rawConstraints = Array.isArray(safe.constraints) ? safe.constraints : [];
  const constraints: Constraint[] = Array.from(
    new Set(
      rawConstraints.filter(
        (item): item is Constraint =>
          typeof item === 'string' && VALID_CONSTRAINTS.has(item),
      ),
    ),
  );

  const dormMode = Boolean(safe.dormMode);

  return {
    rhythm: safe.rhythm === 'gentle' || safe.rhythm === 'dense' ? safe.rhythm : 'standard',
    goal,
    level,
    durationMinutes,
    equipment,
    constraints,
    dormMode,
  };
}

function sanitizeSeed(seed?: number): number {
  if (typeof seed !== 'number' || !Number.isFinite(seed)) {
    return 1;
  }
  const truncated = Math.trunc(seed);
  if (Math.abs(truncated) > 0x7fffffff) {
    return hashString(String(truncated));
  }
  return truncated >>> 0;
}

export function getEffectiveConstraints(config: WorkoutConfig): Set<Constraint> {
  const rawConstraints = Array.isArray(config?.constraints) ? config.constraints : [];
  const active = new Set<Constraint>(
    rawConstraints.filter(
      (c): c is Constraint => typeof c === 'string' && VALID_CONSTRAINTS.has(c),
    ),
  );
  if (config?.dormMode) {
    for (const c of DORM_CONSTRAINTS) {
      active.add(c);
    }
  }
  return active;
}

export function getActiveEquipment(equipment: Equipment[]): Set<Equipment> {
  if (!Array.isArray(equipment)) return new Set();
  return new Set(
    equipment.filter(
      (item): item is Equipment =>
        typeof item === 'string' && VALID_EQUIPMENT.has(item) && item !== 'none',
    ),
  );
}

export function matchesConstraints(
  exercise: Exercise,
  constraints: Set<Constraint>,
): boolean {
  if (constraints.has('no-jumps') && exercise.tags.hasJumps) return false;
  if (constraints.has('quiet') && exercise.tags.isNoisy) return false;
  if (constraints.has('small-space') && exercise.tags.needsLargeSpace) return false;
  if (constraints.has('knee-friendly') && exercise.tags.highKneeLoad) return false;
  if (constraints.has('wrist-friendly') && exercise.tags.highWristLoad) return false;
  return true;
}

export function matchesEquipment(
  exercise: Exercise,
  selectedEquipment: Equipment[],
): boolean {
  const active = getActiveEquipment(selectedEquipment);
  return exercise.requiredEquipment.every(
    (req) => req === 'none' || active.has(req),
  );
}

function usesExplicitGear(exercise: Exercise, activeGear: Set<Equipment>): boolean {
  if (activeGear.size === 0) return false;
  return exercise.requiredEquipment.some(
    (req) => req !== 'none' && activeGear.has(req),
  );
}

/** Deterministic PRNG (Mulberry32) */
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function configSignature(config: WorkoutConfig): string {
  const eq = [...config.equipment].sort().join(',');
  const con = [...getEffectiveConstraints(config)].sort().join(',');
  return `${config.goal}|${config.level}|${config.durationMinutes}|${eq}|${con}|${config.dormMode ? 1 : 0}`;
}

function roundToFive(value: number, min: number, max: number): number {
  const clamped = Math.max(min, Math.min(max, value));
  return Math.round(clamped / 5) * 5;
}

function estimateKcal(items: WorkoutItem[], level: FitnessLevel): number {
  const levelMultiplier: Record<FitnessLevel, number> = {
    beginner: 0.9,
    intermediate: 1.0,
    advanced: 1.12,
  };
  const kcalPerSecByIntensity: Record<1 | 2 | 3, number> = {
    1: 0.055,
    2: 0.105,
    3: 0.158,
  };
  const restKcalPerSec = 0.028;

  let raw = 0;
  for (const item of items) {
    raw += item.workSec * kcalPerSecByIntensity[item.exercise.intensity];
    raw += item.restSec * restKcalPerSec;
  }

  return Math.max(15, Math.round(raw * levelMultiplier[level]));
}

function computePhaseBreakdown(
  items: WorkoutItem[],
  goal: WorkoutGoal,
): GeneratedWorkout['phaseBreakdown'] {
  const order: WorkoutPhase[] = ['warmup', 'main', 'cooldown'];
  const map = new Map<WorkoutPhase, { durationSec: number; count: number }>();

  for (const item of items) {
    const entry = map.get(item.phase) ?? { durationSec: 0, count: 0 };
    entry.durationSec += item.workSec + item.restSec;
    entry.count += 1;
    map.set(item.phase, entry);
  }

  const result: GeneratedWorkout['phaseBreakdown'] = [];
  for (const phase of order) {
    const entry = map.get(phase);
    if (!entry || entry.count === 0) continue;
    let label = LABEL_MAPS.phase[phase];
    if (goal === 'stretching' && phase === 'cooldown') {
      label = 'Растяжка и восстановление';
    } else if (goal === 'warmup' && phase === 'warmup') {
      label = 'Разминка и суставная подвижность';
    }
    result.push({
      phase,
      label,
      durationSec: entry.durationSec,
      count: entry.count,
    });
  }
  return result;
}

function recalculateWorkoutMetrics(
  base: Omit<
    GeneratedWorkout,
    'totalDurationSec' | 'totalWorkSec' | 'totalRestSec' | 'estimatedKcal' | 'phaseBreakdown'
  >,
): GeneratedWorkout {
  let totalWorkSec = 0;
  let totalRestSec = 0;
  for (const item of base.items) {
    totalWorkSec += item.workSec;
    totalRestSec += item.restSec;
  }
  const totalDurationSec = totalWorkSec + totalRestSec;
  const phaseBreakdown = computePhaseBreakdown(base.items, base.config.goal);
  const estimatedKcal = estimateKcal(base.items, base.config.level);

  return {
    ...base,
    totalDurationSec,
    totalWorkSec,
    totalRestSec,
    estimatedKcal,
    phaseBreakdown,
  };
}

function isPassiveStretch(exercise: Exercise): boolean {
  return (
    exercise.pattern === 'stretch-upper' ||
    exercise.pattern === 'stretch-lower' ||
    exercise.pattern === 'stretch-full'
  );
}

function filterPoolForPhase(
  config: WorkoutConfig,
  phase: WorkoutPhase,
  effectiveConstraints: Set<Constraint>,
  strictGoal = true,
): Exercise[] {
  const disallowPassiveStretch =
    phase === 'main' &&
    (config.goal === 'strength' || config.goal === 'endurance');

  const baseFilter = (
    requireGoal: boolean,
    requireLevel: boolean,
    constraints: Set<Constraint>,
  ) =>
    EXERCISES.filter((ex) => {
      if (!ex.phases.includes(phase)) return false;
      if (disallowPassiveStretch && isPassiveStretch(ex)) return false;
      if (!matchesEquipment(ex, config.equipment)) return false;
      if (!matchesConstraints(ex, constraints)) return false;
      if (requireLevel && !ex.levels.includes(config.level)) return false;
      if (requireGoal && !ex.goals.includes(config.goal)) return false;
      return true;
    });

  let pool = baseFilter(strictGoal, true, effectiveConstraints);
  if (pool.length >= 3) return pool;

  // Relax level requirement before relaxing goal
  pool = baseFilter(strictGoal, false, effectiveConstraints);
  if (pool.length >= 3) return pool;

  // Relax goal requirement while preserving phase, equipment & all constraints
  pool = baseFilter(false, false, effectiveConstraints);
  if (pool.length >= 2) return pool;

  // Relax phase while preserving ALL constraints, equipment & active-phase safety
  pool = EXERCISES.filter(
    (ex) =>
      (!disallowPassiveStretch || !isPassiveStretch(ex)) &&
      matchesEquipment(ex, config.equipment) &&
      matchesConstraints(ex, effectiveConstraints),
  );
  if (pool.length > 0) return pool;

  // Absolute last-resort safety fallback: preserve dorm/quiet constraints strictly
  const dormOnly = new Set<Constraint>(
    [...effectiveConstraints].filter((c) => DORM_CONSTRAINTS.includes(c)),
  );
  return EXERCISES.filter(
    (ex) =>
      (!disallowPassiveStretch || !isPassiveStretch(ex)) &&
      ex.requiredEquipment.length === 0 &&
      matchesConstraints(ex, dormOnly),
  );
}

/**
 * Selects `count` distinct exercises from `pool` with:
 * - strong preference for selected equipment (in main phase),
 * - deterministic seeded randomness,
 * - diverse movement patterns (avoiding consecutive duplicates).
 */
function pickExercises(
  pool: Exercise[],
  count: number,
  config: WorkoutConfig,
  rng: () => number,
  options: {
    prioritizeGear?: boolean;
    excludeIds?: Set<string>;
    preferGoal?: boolean;
  } = {},
): Exercise[] {
  const { prioritizeGear = false, excludeIds = new Set(), preferGoal = true } = options;
  const activeGear = getActiveEquipment(config.equipment);
  const nonMatGear = new Set([...activeGear].filter((g) => g !== 'mat'));

  const available = pool.filter((ex) => !excludeIds.has(ex.id));
  const source = available.length > 0 ? available : pool;

  // Score each exercise with controlled jitter from seeded RNG
  const scored = source.map((ex) => {
    let score = rng() * 18;
    if (preferGoal && ex.goals.includes(config.goal)) score += 16;
    if (ex.levels.includes(config.level)) score += 10;

    if (prioritizeGear && activeGear.size > 0) {
      if (usesExplicitGear(ex, activeGear)) {
        // Strong priority so selecting dumbbells/band/chair/water-bottles/mat noticeably shapes the session
        score += nonMatGear.size > 0 ? 34 : 20;
      } else if (activeGear.has('mat') && ex.optionalMat) {
        score += 8;
      }
    }

    // If dormMode is OFF and goal is endurance, give dynamic high-impact exercises a healthy chance
    if (!config.dormMode && config.goal === 'endurance' && ex.pattern === 'cardio-high-impact') {
      score += 12;
    }

    return { ex, score };
  });

  scored.sort((a, b) => b.score - a.score);

  const selected: Exercise[] = [];
  const usedIds = new Set<string>();
  const remaining = [...scored];

  const safeCount = Math.max(0, Math.min(remaining.length, Math.trunc(count)));

  // Guarantee at least one explicit gear exercise when available and prioritized
  if (prioritizeGear && activeGear.size > 0) {
    const gearCandidates = remaining.filter(({ ex }) =>
      usesExplicitGear(ex, activeGear),
    );
    const targetGearCount = Math.min(
      gearCandidates.length,
      Math.max(1, Math.ceil(safeCount * 0.5)),
    );

    for (let i = 0; i < targetGearCount && selected.length < safeCount; i += 1) {
      const pick = gearCandidates[i];
      if (pick && !usedIds.has(pick.ex.id)) {
        selected.push(pick.ex);
        usedIds.add(pick.ex.id);
      }
    }
  }

  // Fill remaining slots preferring diverse movement patterns (strictly bounded loop)
  for (let guard = 0; guard < remaining.length && selected.length < safeCount; guard += 1) {
    if (usedIds.size >= remaining.length) break;
    const lastPattern: MovementPattern | null =
      selected.length > 0 ? selected[selected.length - 1].pattern : null;
    const usedPatterns = new Set(selected.map((s) => s.pattern));

    // Prefer an exercise whose pattern hasn't been used yet, or at least differs from lastPattern
    let candidateIdx = remaining.findIndex(
      ({ ex }) => !usedIds.has(ex.id) && !usedPatterns.has(ex.pattern),
    );
    if (candidateIdx === -1) {
      candidateIdx = remaining.findIndex(
        ({ ex }) => !usedIds.has(ex.id) && ex.pattern !== lastPattern,
      );
    }
    if (candidateIdx === -1) {
      candidateIdx = remaining.findIndex(({ ex }) => !usedIds.has(ex.id));
    }
    if (candidateIdx === -1) break;

    const chosen = remaining[candidateIdx].ex;
    selected.push(chosen);
    usedIds.add(chosen.id);
  }

  // Reorder selected slightly so gear and bodyweight interleave cleanly without adjacent same-pattern runs
  return sequenceWithoutAdjacentPatterns(selected);
}

function sequenceWithoutAdjacentPatterns(list: Exercise[]): Exercise[] {
  if (list.length <= 2) return list;
  const remaining = [...list];
  const ordered: Exercise[] = [remaining.shift()!];

  const maxSteps = remaining.length;
  for (let step = 0; step < maxSteps && remaining.length > 0; step += 1) {
    const prevPattern = ordered[ordered.length - 1].pattern;
    const nextIdx = remaining.findIndex((ex) => ex.pattern !== prevPattern);
    if (nextIdx !== -1) {
      ordered.push(remaining.splice(nextIdx, 1)[0]);
    } else {
      ordered.push(remaining.shift()!);
    }
  }
  return ordered;
}

function makeItem(
  exercise: Exercise,
  phase: WorkoutPhase,
  level: FitnessLevel,
  roundIndex: number,
  totalRounds: number,
  indexInWorkout: number,
  workOverride?: number,
  restOverride?: number,
): WorkoutItem {
  const workSec = workOverride ?? exercise.defaultWorkSec[level];
  const restSec = restOverride ?? exercise.defaultRestSec[level];
  return {
    instanceId: `${phase}-r${roundIndex}-${indexInWorkout}-${exercise.id}`,
    exercise,
    phase,
    workSec,
    restSec,
    repsHint: exercise.recommendedReps?.[level],
    roundIndex,
    totalRounds,
  };
}

function boundsFor(phase: WorkoutPhase) {
  if (phase === 'warmup') return { minWork: 25, maxWork: 60, minRest: 5, maxRest: 15 };
  if (phase === 'cooldown') return { minWork: 30, maxWork: 70, minRest: 5, maxRest: 15 };
  return { minWork: 25, maxWork: 65, minRest: 10, maxRest: 30 };
}

function adjustInterval(item: WorkoutItem, rhythm: IntervalRhythm = 'standard'): WorkoutItem {
  if (rhythm === 'standard' || !item.restSec) return item;
  const { minWork, maxWork, minRest, maxRest } = boundsFor(item.phase);
  const shift = rhythm === 'dense'
    ? Math.max(0, Math.min(5, item.restSec - minRest, maxWork - item.workSec))
    : -Math.max(0, Math.min(5, item.workSec - minWork, maxRest - item.restSec));
  return { ...item, workSec: item.workSec + shift, restSec: item.restSec - shift };
}

// Always derive the display and player intervals from an unmodified standard plan.
export function applyRhythm(base: GeneratedWorkout, rhythm: IntervalRhythm = 'standard') {
  return recalculateWorkoutMetrics({
    ...base,
    config: { ...base.config, rhythm },
    items: base.items.map((item) => adjustInterval(item, rhythm)),
  });
}

/**
 * Fine-tunes item workSec/restSec within physiological bounds so totalDurationSec
 * matches targetSec accurately (always well within ±10%).
 */
function tuneItemsToTargetDuration(items: WorkoutItem[], targetSec: number): void {
  if (items.length === 0) return;

  // Ensure the final exercise of the entire session has 0s rest
  items[items.length - 1].restSec = 0;

  const currentTotal = () =>
    items.reduce((sum, item) => sum + item.workSec + item.restSec, 0);

  let diff = targetSec - currentTotal();
  if (Math.abs(diff) <= Math.min(25, targetSec * 0.04)) return;

  // First pass: proportional scaling of workSec (rounded to 5s)
  const totalWork = items.reduce((sum, i) => sum + i.workSec, 0);
  if (totalWork > 0) {
    const scale = Math.max(0.7, Math.min(1.45, (totalWork + diff) / totalWork));
    for (const item of items) {
      const b = boundsFor(item.phase);
      item.workSec = roundToFive(item.workSec * scale, b.minWork, b.maxWork);
    }
  }

  // Second pass: iterative ±5s nudges on workSec, then restSec (excluding last item's rest)
  for (let pass = 0; pass < 8; pass += 1) {
    diff = targetSec - currentTotal();
    if (Math.abs(diff) <= 10) break;
    const step = diff > 0 ? 5 : -5;
    let changed = false;

    for (let i = 0; i < items.length; i += 1) {
      diff = targetSec - currentTotal();
      if (Math.abs(diff) <= 10) break;
      const item = items[i];
      const b = boundsFor(item.phase);
      const nextWork = item.workSec + step;
      if (nextWork >= b.minWork && nextWork <= b.maxWork) {
        item.workSec = nextWork;
        changed = true;
      }
    }

    diff = targetSec - currentTotal();
    if (Math.abs(diff) > 10) {
      for (let i = 0; i < items.length - 1; i += 1) {
        diff = targetSec - currentTotal();
        if (Math.abs(diff) <= 10) break;
        const item = items[i];
        const b = boundsFor(item.phase);
        const nextRest = item.restSec + step;
        if (nextRest >= b.minRest && nextRest <= b.maxRest) {
          item.restSec = nextRest;
          changed = true;
        }
      }
    }

    if (!changed) break;
  }

  items[items.length - 1].restSec = 0;
}

function buildProtocolCode(
  config: WorkoutConfig,
  effectiveConstraints: Set<Constraint>,
): string {
  const goalCode = GOAL_CODES[config.goal];
  const mins = String(config.durationMinutes).padStart(2, '0');
  let suffix = '';
  if (
    config.dormMode ||
    (effectiveConstraints.has('quiet') && effectiveConstraints.has('no-jumps'))
  ) {
    suffix += 'Т';
  }
  if (effectiveConstraints.has('knee-friendly')) suffix += 'К';
  if (effectiveConstraints.has('wrist-friendly')) suffix += 'З';
  return suffix ? `ФК-${goalCode}-${mins}-${suffix}` : `ФК-${goalCode}-${mins}`;
}

function buildWorkoutTitle(config: WorkoutConfig): string {
  const baseByGoal: Record<WorkoutGoal, string> = {
    warmup: 'Суставная разминка',
    endurance: 'Кардио и выносливость',
    strength: 'Силовая база',
    stretching: 'Подвижность и гибкость',
  };

  const base = baseByGoal[config.goal];
  if (config.dormMode) {
    return `${base} (Тихий режим)`;
  }

  const activeGear = [...getActiveEquipment(config.equipment)].filter(
    (g) => g !== 'mat',
  );
  if (activeGear.length === 1) {
    const gearSuffix: Record<Exclude<Equipment, 'none' | 'mat'>, string> = {
      dumbbells: 'С гантелями',
      'resistance-band': 'С эластичной лентой',
      chair: 'Со стулом',
      'water-bottles': 'С бутылками',
    };
    return `${base} — ${gearSuffix[activeGear[0] as Exclude<Equipment, 'none' | 'mat'>]}`;
  }

  return `${base} — ${LABEL_MAPS.level[config.level]}`;
}

function buildCoachingNotes(
  config: WorkoutConfig,
  effectiveConstraints: Set<Constraint>,
): string[] {
  const notes: string[] = [];

  if (config.dormMode) {
    notes.push(
      'Режим общежития: все упражнения без прыжков и ударной нагрузки, укладываются в зону 2×2 м и не мешают соседям.',
    );
  } else if (effectiveConstraints.has('small-space')) {
    notes.push(
      'Компактная геометрия: упражнения подобраны для свободной площадки до 2×2 м.',
    );
  }

  if (effectiveConstraints.has('knee-friendly')) {
    notes.push(
      'Щадящий режим для коленей: исключены ударные движения и глубокие приседания с высокой нагрузкой на сустав.',
    );
  } else if (effectiveConstraints.has('wrist-friendly')) {
    notes.push(
      'Без опоры на запястья: упоры лёжа переведены на предплечья, упоры на ладони исключены.',
    );
  }

  const activeGear = getActiveEquipment(config.equipment);
  if (activeGear.has('water-bottles')) {
    notes.push(
      'Используйте плотно закрытые бутылки по 1–1,5 л: нагрузку легко регулировать уровнем воды.',
    );
  } else if (activeGear.has('chair')) {
    notes.push(
      'Перед стартом придвиньте стул вплотную к стене, чтобы исключить скольжение.',
    );
  }

  const goalNote: Record<WorkoutGoal, string> = {
    warmup:
      'Двигайтесь плавно в комфортной амплитуде без рывков — задача мягко разогреть суставы и подготовить дыхание.',
    endurance:
      'Контролируйте ровное дыхание и мягкую постановку стоп: держите стабильный ритм на протяжении всех кругов.',
    strength:
      'Соблюдайте подконтрольный темп и выдох на усилии; держите рядом воду и не торопитесь в фазе опускания.',
    stretching:
      'Не форсируйте растяжку через боль — углубляйте вытяжение спокойно на длинном выдохе.',
  };

  if (notes.length < 3) {
    notes.push(goalNote[config.goal]);
  }

  return notes.slice(0, 3);
}

function buildStructuredBlock(
  exercises: Exercise[],
  phase: WorkoutPhase,
  level: FitnessLevel,
  rounds: number,
  startIndex: number,
  restCap?: number,
): WorkoutItem[] {
  const safeRounds = Math.max(
    1,
    Math.min(MAX_ROUNDS, Number.isFinite(rounds) ? Math.trunc(rounds) : 1),
  );
  const result: WorkoutItem[] = [];
  let idx = startIndex;
  for (let r = 1; r <= safeRounds; r += 1) {
    for (const ex of exercises) {
      const rest =
        restCap !== undefined
          ? Math.min(ex.defaultRestSec[level], restCap)
          : ex.defaultRestSec[level];
      result.push(makeItem(ex, phase, level, r, safeRounds, idx, undefined, rest));
      idx += 1;
    }
  }
  return result;
}

export function generateWorkout(
  rawConfig: WorkoutConfig,
  seed = 1,
): GeneratedWorkout {
  const config = sanitizeConfig(rawConfig);
  const safeSeed = sanitizeSeed(seed);
  const effectiveConstraints = getEffectiveConstraints(config);
  const targetSec = config.durationMinutes * 60;
  const sig = configSignature(config);
  const combinedSeed = (hashString(sig) ^ Math.imul(safeSeed + 101, 2654435761)) >>> 0;
  const rng = createRng(combinedSeed);

  const items: WorkoutItem[] = [];

  if (config.goal === 'warmup') {
    // 100% warmup / mobility flow with smooth 10s transitions
    const warmupPool = filterPoolForPhase(config, 'warmup', effectiveConstraints, true);
    const avgSlot = 48; // ~38s work + 10s transition
    const desiredItems = Math.max(4, Math.round(targetSec / avgSlot));
    const rounds =
      desiredItems <= warmupPool.length
        ? 1
        : Math.min(MAX_ROUNDS, Math.max(2, Math.ceil(desiredItems / Math.min(warmupPool.length, 9))));
    const uniqueCount = Math.max(
      3,
      Math.min(warmupPool.length, Math.round(desiredItems / rounds)),
    );

    const chosen = pickExercises(warmupPool, uniqueCount, config, rng, {
      prioritizeGear: false,
      preferGoal: true,
    });

    items.push(
      ...buildStructuredBlock(chosen, 'warmup', config.level, rounds, 1, 10),
    );
  } else if (config.goal === 'stretching') {
    // Gentle joint prep (~18%) + deep stretching/cooldown sequence (~82%)
    const warmupPool = filterPoolForPhase(config, 'warmup', effectiveConstraints, false);
    const stretchPool = filterPoolForPhase(config, 'cooldown', effectiveConstraints, true);

    const warmupBudget = Math.max(90, Math.min(300, Math.round(targetSec * 0.18)));
    const warmupCount = Math.max(
      2,
      Math.min(warmupPool.length, Math.round(warmupBudget / 48)),
    );
    const chosenWarmup = pickExercises(warmupPool, warmupCount, config, rng, {
      prioritizeGear: false,
      preferGoal: true,
    });
    const usedIds = new Set(chosenWarmup.map((e) => e.id));

    const warmupItems = buildStructuredBlock(
      chosenWarmup,
      'warmup',
      config.level,
      1,
      1,
      10,
    );
    const warmupActual = warmupItems.reduce((s, i) => s + i.workSec + i.restSec, 0);

    const stretchBudget = Math.max(240, targetSec - warmupActual);
    const avgStretchSlot = 55;
    const desiredStretchItems = Math.max(4, Math.round(stretchBudget / avgStretchSlot));
    const stretchRounds =
      desiredStretchItems <= stretchPool.length
        ? 1
        : Math.min(
            MAX_ROUNDS,
            Math.max(2, Math.ceil(desiredStretchItems / Math.min(stretchPool.length, 9))),
          );
    const stretchUnique = Math.max(
      3,
      Math.min(stretchPool.length, Math.round(desiredStretchItems / stretchRounds)),
    );

    const chosenStretch = pickExercises(stretchPool, stretchUnique, config, rng, {
      prioritizeGear: false,
      excludeIds: usedIds,
      preferGoal: true,
    });

    const stretchItems = buildStructuredBlock(
      chosenStretch,
      'cooldown',
      config.level,
      stretchRounds,
      warmupItems.length + 1,
      10,
    );

    items.push(...warmupItems, ...stretchItems);
  } else {
    // 'strength' | 'endurance': Warmup (~17%) + Structured Main Rounds (~68%) + Cooldown (~15%)
    const warmupPool = filterPoolForPhase(config, 'warmup', effectiveConstraints, false);
    const mainPool = filterPoolForPhase(config, 'main', effectiveConstraints, true);
    const cooldownPool = filterPoolForPhase(config, 'cooldown', effectiveConstraints, false);

    // 1. Warmup (~16-20%)
    const warmupBudget = Math.max(100, Math.min(420, Math.round(targetSec * 0.17)));
    const warmupCount = Math.max(
      2,
      Math.min(warmupPool.length, Math.min(6, Math.round(warmupBudget / 48))),
    );
    const chosenWarmup = pickExercises(warmupPool, warmupCount, config, rng, {
      prioritizeGear: false,
      preferGoal: true,
    });
    const usedIds = new Set(chosenWarmup.map((e) => e.id));

    const warmupItems = buildStructuredBlock(
      chosenWarmup,
      'warmup',
      config.level,
      1,
      1,
      10,
    );
    const warmupActual = warmupItems.reduce((s, i) => s + i.workSec + i.restSec, 0);

    // 2. Cooldown (~15%)
    const cooldownBudget = Math.max(90, Math.min(360, Math.round(targetSec * 0.15)));
    const cooldownCount = Math.max(
      2,
      Math.min(cooldownPool.length, Math.min(5, Math.round(cooldownBudget / 50))),
    );
    const chosenCooldown = pickExercises(cooldownPool, cooldownCount, config, rng, {
      prioritizeGear: false,
      excludeIds: usedIds,
      preferGoal: false,
    });
    for (const ex of chosenCooldown) usedIds.add(ex.id);

    const cooldownItems = buildStructuredBlock(
      chosenCooldown,
      'cooldown',
      config.level,
      1,
      1, // re-indexed after main
      10,
    );
    const cooldownActual = cooldownItems.reduce(
      (s, i) => s + i.workSec + i.restSec,
      0,
    );

    // 3. Main block (~68%, structured into clean rounds bounded by MAX_ROUNDS)
    const mainBudget = Math.max(240, targetSec - warmupActual - cooldownActual);
    const avgMainSlot =
      mainPool.reduce(
        (sum, ex) =>
          sum + ex.defaultWorkSec[config.level] + ex.defaultRestSec[config.level],
        0,
      ) / Math.max(1, mainPool.length);

    const desiredMainItems = Math.max(4, Math.round(mainBudget / avgMainSlot));

    let preferredRounds: number;
    if (config.durationMinutes <= 12) {
      preferredRounds = desiredMainItems >= 7 ? 2 : 1;
    } else if (config.durationMinutes <= 22) {
      preferredRounds = 2;
    } else {
      preferredRounds = 3;
    }

    // Ensure enough rounds if pool is tight for long durations
    const maxUniquePerRound = Math.max(1, Math.min(mainPool.length, 9));
    let rounds = preferredRounds;
    if (Math.ceil(desiredMainItems / rounds) > maxUniquePerRound) {
      rounds = Math.min(MAX_ROUNDS, Math.ceil(desiredMainItems / maxUniquePerRound));
    }
    const uniqueMainCount = Math.max(
      3,
      Math.min(mainPool.length, Math.round(desiredMainItems / rounds)),
    );
    // Adjust rounds if uniqueMainCount * rounds is far from desiredMainItems
    rounds = Math.max(
      1,
      Math.min(MAX_ROUNDS, Math.round(desiredMainItems / uniqueMainCount)),
    );

    const chosenMain = pickExercises(mainPool, uniqueMainCount, config, rng, {
      prioritizeGear: true,
      excludeIds: usedIds,
      preferGoal: true,
    });

    const mainItems = buildStructuredBlock(
      chosenMain,
      'main',
      config.level,
      rounds,
      warmupItems.length + 1,
    );

    // Re-index cooldown instanceIds cleanly
    const reindexedCooldown = cooldownItems.map((item, idx) => ({
      ...item,
      instanceId: `cooldown-r1-${warmupItems.length + mainItems.length + idx + 1}-${item.exercise.id}`,
    }));

    items.push(...warmupItems, ...mainItems, ...reindexedCooldown);
  }

  // Fine-tune durations so totalDurationSec matches targetSec closely
  tuneItemsToTargetDuration(items, targetSec);

  const code = buildProtocolCode(config, effectiveConstraints);
  const title = buildWorkoutTitle(config);
  const notes = buildCoachingNotes(config, effectiveConstraints);

  return recalculateWorkoutMetrics({
    id: `${code}-${safeSeed}-${combinedSeed.toString(36).slice(0, 5)}`,
    title,
    code,
    config: {
      ...config,
      equipment: [...config.equipment],
      constraints: [...config.constraints],
    },
    items: items.map((item) => adjustInterval(item, config.rhythm)),
    notes,
  });
}

export function regenerateWorkout(
  previous: GeneratedWorkout,
  seed: number,
  pinned: ReadonlySet<number>,
): GeneratedWorkout {
  const fresh = generateWorkout(previous.config, seed);
  if (!pinned.size) return fresh;

  // The number of rounds can change with the seed. Keep the existing slots and
  // their timings, filling each round from the new phase without repeating pins.
  const used = new Map<string, Set<string>>();
  const roundKey = (item: WorkoutItem) => `${item.phase}-${item.roundIndex}`;
  previous.items.forEach((item, index) => {
    const key = roundKey(item);
    if (!used.has(key)) used.set(key, new Set());
    if (pinned.has(index)) used.get(key)!.add(item.exercise.id);
  });
  const items = previous.items.map((slot, index) => {
    if (pinned.has(index)) return slot;
    const seen = used.get(roundKey(slot))!;
    const matches = (item: WorkoutItem) => item.phase === slot.phase && !seen.has(item.exercise.id);
    const choice = fresh.items.find(matches) ?? previous.items.find(matches) ?? slot;
    seen.add(choice.exercise.id);
    return makeItem(choice.exercise, slot.phase, previous.config.level, slot.roundIndex,
      slot.totalRounds, index + 1, slot.workSec, slot.restSec);
  });
  return recalculateWorkoutMetrics({ ...fresh, items });
}

export function getAlternativeExercises(
  exerciseId: string,
  rawConfig: WorkoutConfig,
  excludeIds: string[] = [],
): Exercise[] {
  const config = sanitizeConfig(rawConfig);
  const effectiveConstraints = getEffectiveConstraints(config);
  const activeGear = getActiveEquipment(config.equipment);
  const safeExclude = Array.isArray(excludeIds)
    ? excludeIds.filter((id): id is string => typeof id === 'string')
    : [];
  const excluded = new Set([exerciseId, ...safeExclude]);
  const current = EXERCISES.find((ex) => ex.id === exerciseId);

  const disallowPassiveStretch =
    Boolean(current) &&
    current!.phases.includes('main') &&
    !current!.phases.includes('cooldown') &&
    (config.goal === 'strength' || config.goal === 'endurance');

  const candidates = EXERCISES.filter((ex) => {
    if (excluded.has(ex.id)) return false;
    if (disallowPassiveStretch && isPassiveStretch(ex)) return false;
    if (!matchesConstraints(ex, effectiveConstraints)) return false;
    if (!matchesEquipment(ex, config.equipment)) return false;
    return true;
  });

  candidates.sort((a, b) => {
    const score = (ex: Exercise): number => {
      let s = 0;
      if (current) {
        if (ex.phases.some((p) => current.phases.includes(p))) s += 40;
        if (ex.pattern === current.pattern) s += 28;
        if (Math.abs(ex.intensity - current.intensity) <= 1) s += 8;
      }
      if (ex.goals.includes(config.goal)) s += 22;
      if (ex.levels.includes(config.level)) s += 14;
      if (usesExplicitGear(ex, activeGear)) s += 12;
      return s;
    };
    return score(b) - score(a);
  });

  return candidates.slice(0, 8);
}

export function replaceWorkoutItem(
  workout: GeneratedWorkout,
  instanceId: string,
  newExercise: Exercise,
): GeneratedWorkout {
  if (!workout || !Array.isArray(workout.items) || !newExercise) {
    return workout;
  }
  const idx = workout.items.findIndex((item) => item.instanceId === instanceId);
  if (idx === -1) return workout;

  const isLast = idx === workout.items.length - 1;
  const safeConfig = sanitizeConfig(workout.config);
  const level = safeConfig.level;

  const updatedItems = workout.items.map((item, i) => {
    if (i !== idx) return item;
    return adjustInterval({
      ...item,
      exercise: newExercise,
      workSec: newExercise.defaultWorkSec[level],
      restSec: isLast ? 0 : newExercise.defaultRestSec[level],
      repsHint: newExercise.recommendedReps?.[level],
    }, safeConfig.rhythm);
  });

  return recalculateWorkoutMetrics({
    id: workout.id,
    title: workout.title,
    code: workout.code,
    config: safeConfig,
    items: updatedItems,
    notes: workout.notes,
  });
}

export function getMatchingExerciseCount(rawConfig: WorkoutConfig): number {
  const config = sanitizeConfig(rawConfig);
  const effectiveConstraints = getEffectiveConstraints(config);
  return EXERCISES.filter(
    (ex) =>
      ex.goals.includes(config.goal) &&
      ex.levels.includes(config.level) &&
      matchesEquipment(ex, config.equipment) &&
      matchesConstraints(ex, effectiveConstraints),
  ).length;
}
