import type {
  CompletedSession,
  Constraint,
  Equipment,
  FitnessLevel,
  WorkoutConfig,
  WorkoutGoal,
} from '../types/workout';

const HISTORY_STORAGE_KEY = 'herzenfit:history:v1';
const LAST_CONFIG_STORAGE_KEY = 'herzenfit:last-config:v1';

const MAX_HISTORY_ITEMS = 100;
const MIN_DURATION_MINUTES = 10;
const MAX_DURATION_MINUTES = 45;
const MAX_ID_LENGTH = 64;
const MAX_TITLE_LENGTH = 120;
const MAX_CODE_LENGTH = 32;
const MAX_ISO_DATE_LENGTH = 40;
const MAX_DURATION_SEC = 86_400;
const MAX_EXERCISES_COUNT = 500;

const VALID_GOALS: ReadonlySet<string> = new Set<WorkoutGoal>([
  'warmup',
  'endurance',
  'strength',
  'stretching',
]);

const VALID_LEVELS: ReadonlySet<string> = new Set<FitnessLevel>([
  'beginner',
  'intermediate',
  'advanced',
]);

const VALID_EQUIPMENT: ReadonlySet<string> = new Set<Equipment>([
  'none',
  'mat',
  'dumbbells',
  'resistance-band',
  'chair',
  'water-bottles',
]);

const VALID_CONSTRAINTS: ReadonlySet<string> = new Set<Constraint>([
  'no-jumps',
  'quiet',
  'small-space',
  'knee-friendly',
  'wrist-friendly',
]);

const ISO_DATE_RE =
  /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2}))?$/;

const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g;

function getSafeLocalStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    return window.localStorage;
  } catch {
    return null;
  }
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readOwn(obj: Record<string, unknown>, key: string): unknown {
  return Object.prototype.hasOwnProperty.call(obj, key) ? obj[key] : undefined;
}

function sanitizeBoundedString(value: unknown, maxLen: number): string | null {
  if (typeof value !== 'string') {
    return null;
  }
  const cleaned = value.replace(CONTROL_CHARS_RE, '').trim();
  if (cleaned.length === 0) {
    return null;
  }
  return cleaned.slice(0, maxLen);
}

function isValidIsoDate(value: unknown): value is string {
  if (typeof value !== 'string') {
    return false;
  }
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_ISO_DATE_LENGTH) {
    return false;
  }
  if (!ISO_DATE_RE.test(trimmed)) {
    return false;
  }
  return !Number.isNaN(Date.parse(trimmed));
}

function sanitizeNonNegativeInt(
  value: unknown,
  maxValue: number
): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return null;
  }
  return Math.min(maxValue, Math.floor(value));
}

function sanitizeGoal(value: unknown): WorkoutGoal | null {
  if (typeof value === 'string' && VALID_GOALS.has(value)) {
    return value as WorkoutGoal;
  }
  return null;
}

function sanitizeLevel(value: unknown): FitnessLevel | null {
  if (typeof value === 'string' && VALID_LEVELS.has(value)) {
    return value as FitnessLevel;
  }
  return null;
}

function sanitizeSession(raw: unknown): CompletedSession | null {
  if (!isPlainRecord(raw)) {
    return null;
  }

  const id = sanitizeBoundedString(readOwn(raw, 'id'), MAX_ID_LENGTH);
  const completedAtRaw = readOwn(raw, 'completedAt');
  const title = sanitizeBoundedString(readOwn(raw, 'title'), MAX_TITLE_LENGTH);
  const code = sanitizeBoundedString(readOwn(raw, 'code'), MAX_CODE_LENGTH);
  const goal = sanitizeGoal(readOwn(raw, 'goal'));
  const level = sanitizeLevel(readOwn(raw, 'level'));
  const dormMode = readOwn(raw, 'dormMode');
  const durationSec = sanitizeNonNegativeInt(
    readOwn(raw, 'durationSec'),
    MAX_DURATION_SEC
  );
  const completedExercises = sanitizeNonNegativeInt(
    readOwn(raw, 'completedExercises'),
    MAX_EXERCISES_COUNT
  );
  const totalExercises = sanitizeNonNegativeInt(
    readOwn(raw, 'totalExercises'),
    MAX_EXERCISES_COUNT
  );

  if (
    id === null ||
    !isValidIsoDate(completedAtRaw) ||
    title === null ||
    code === null ||
    goal === null ||
    level === null ||
    typeof dormMode !== 'boolean' ||
    durationSec === null ||
    completedExercises === null ||
    totalExercises === null
  ) {
    return null;
  }

  return {
    id,
    completedAt: completedAtRaw.trim(),
    title,
    code,
    goal,
    level,
    dormMode,
    durationSec,
    completedExercises: Math.min(completedExercises, totalExercises),
    totalExercises,
  };
}

function sanitizeConfig(raw: unknown): WorkoutConfig | null {
  if (!isPlainRecord(raw)) {
    return null;
  }

  const goal = sanitizeGoal(readOwn(raw, 'goal'));
  const level = sanitizeLevel(readOwn(raw, 'level'));
  const durationRaw = readOwn(raw, 'durationMinutes');
  const equipmentRaw = readOwn(raw, 'equipment');
  const constraintsRaw = readOwn(raw, 'constraints');
  const dormMode = readOwn(raw, 'dormMode');

  if (
    goal === null ||
    level === null ||
    typeof durationRaw !== 'number' ||
    !Number.isFinite(durationRaw) ||
    !Array.isArray(equipmentRaw) ||
    !Array.isArray(constraintsRaw) ||
    typeof dormMode !== 'boolean'
  ) {
    return null;
  }

  const durationMinutes = Math.round(
    Math.min(MAX_DURATION_MINUTES, Math.max(MIN_DURATION_MINUTES, durationRaw))
  );

  const equipmentSet = new Set<Equipment>();
  for (const item of equipmentRaw) {
    if (typeof item === 'string' && VALID_EQUIPMENT.has(item)) {
      equipmentSet.add(item as Equipment);
    }
  }
  const equipment: Equipment[] =
    equipmentSet.size > 0 ? Array.from(equipmentSet) : ['none'];

  const constraintSet = new Set<Constraint>();
  for (const item of constraintsRaw) {
    if (typeof item === 'string' && VALID_CONSTRAINTS.has(item)) {
      constraintSet.add(item as Constraint);
    }
  }

  return {
    goal,
    level,
    durationMinutes,
    equipment,
    constraints: Array.from(constraintSet),
    dormMode,
  };
}

export function loadHistory(): CompletedSession[] {
  const storage = getSafeLocalStorage();
  if (!storage) {
    return [];
  }

  try {
    const raw = storage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    const sanitized: CompletedSession[] = [];
    const seenIds = new Set<string>();
    for (const entry of parsed) {
      if (sanitized.length >= MAX_HISTORY_ITEMS) {
        break;
      }
      const clean = sanitizeSession(entry);
      if (clean && !seenIds.has(clean.id)) {
        seenIds.add(clean.id);
        sanitized.push(clean);
      }
    }
    return sanitized;
  } catch {
    return [];
  }
}

export function saveCompletedSession(
  session: CompletedSession
): CompletedSession[] {
  const current = loadHistory();
  const cleanSession = sanitizeSession(session);
  if (!cleanSession) {
    return current;
  }

  const deduped = current.filter((item) => item.id !== cleanSession.id);
  const updated = [cleanSession, ...deduped].slice(0, MAX_HISTORY_ITEMS);

  const storage = getSafeLocalStorage();
  if (storage) {
    try {
      storage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore quota or privacy mode errors
    }
  }

  return updated;
}

export function clearHistory(): void {
  const storage = getSafeLocalStorage();
  if (!storage) {
    return;
  }

  try {
    storage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}

export function loadLastConfig(): WorkoutConfig | null {
  const storage = getSafeLocalStorage();
  if (!storage) {
    return null;
  }

  try {
    const raw = storage.getItem(LAST_CONFIG_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    return sanitizeConfig(parsed);
  } catch {
    return null;
  }
}

export function saveLastConfig(config: WorkoutConfig): void {
  const clean = sanitizeConfig(config);
  if (!clean) {
    return;
  }

  const storage = getSafeLocalStorage();
  if (!storage) {
    return;
  }

  try {
    storage.setItem(LAST_CONFIG_STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // Ignore quota or privacy mode errors
  }
}
