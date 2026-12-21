import type { CompletedSession, WorkoutConfig } from '../types/workout';

const HISTORY_STORAGE_KEY = 'herzenfit:history:v1';
const LAST_CONFIG_STORAGE_KEY = 'herzenfit:last-config:v1';
const MAX_HISTORY_ITEMS = 50;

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
    return parsed.filter(
      (item): item is CompletedSession =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as CompletedSession).id === 'string' &&
        typeof (item as CompletedSession).completedAt === 'string' &&
        typeof (item as CompletedSession).title === 'string' &&
        typeof (item as CompletedSession).durationSec === 'number'
    );
  } catch {
    return [];
  }
}

export function saveCompletedSession(
  session: CompletedSession
): CompletedSession[] {
  const current = loadHistory();
  const deduped = current.filter((item) => item.id !== session.id);
  const updated = [session, ...deduped].slice(0, MAX_HISTORY_ITEMS);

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
    if (typeof parsed !== 'object' || parsed === null) {
      return null;
    }

    const cfg = parsed as Partial<WorkoutConfig>;
    if (
      typeof cfg.goal !== 'string' ||
      typeof cfg.level !== 'string' ||
      typeof cfg.durationMinutes !== 'number' ||
      !Array.isArray(cfg.equipment) ||
      !Array.isArray(cfg.constraints) ||
      typeof cfg.dormMode !== 'boolean'
    ) {
      return null;
    }

    return cfg as WorkoutConfig;
  } catch {
    return null;
  }
}

export function saveLastConfig(config: WorkoutConfig): void {
  const storage = getSafeLocalStorage();
  if (!storage) {
    return;
  }

  try {
    storage.setItem(LAST_CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore quota or privacy mode errors
  }
}
