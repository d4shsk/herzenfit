import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { CompletedSession, WorkoutConfig } from '../types/workout';
import {
  clearHistory,
  configForSession,
  exportHistory,
  historyActivity,
  importHistory,
  loadHistory,
  loadLastConfig,
  saveCompletedSession,
  saveLastConfig,
} from './storage';

const HISTORY_KEY = 'herzenfit:history:v1';
const CONFIG_KEY = 'herzenfit:last-config:v1';

class MemoryStorage implements Storage {
  private store = new Map<string, string>();

  get length(): number {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
  }

  getItem(key: string): string | null {
    return this.store.has(key) ? (this.store.get(key) ?? null) : null;
  }

  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.store.delete(key);
  }

  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
}

describe('storage security & sanitization', () => {
  let memoryStorage: MemoryStorage;
  const originalWindow = globalThis.window;

  beforeEach(() => {
    memoryStorage = new MemoryStorage();
    Object.defineProperty(globalThis, 'window', {
      value: { localStorage: memoryStorage },
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    Object.defineProperty(globalThis, 'window', {
      value: originalWindow,
      configurable: true,
      writable: true,
    });
  });

  describe('loadLastConfig / saveLastConfig', () => {
    it('returns null for corrupt JSON or non-object values', () => {
      memoryStorage.setItem(CONFIG_KEY, '{broken json');
      expect(loadLastConfig()).toBeNull();

      memoryStorage.setItem(CONFIG_KEY, '["not","an","object"]');
      expect(loadLastConfig()).toBeNull();

      memoryStorage.setItem(CONFIG_KEY, 'null');
      expect(loadLastConfig()).toBeNull();
    });

    it('rejects invalid enum values for goal or level', () => {
      memoryStorage.setItem(
        CONFIG_KEY,
        JSON.stringify({
          goal: 'hacked-goal',
          level: 'intermediate',
          durationMinutes: 20,
          equipment: ['none'],
          constraints: [],
          dormMode: false,
        })
      );
      expect(loadLastConfig()).toBeNull();

      memoryStorage.setItem(
        CONFIG_KEY,
        JSON.stringify({
          goal: 'strength',
          level: 'godmode',
          durationMinutes: 20,
          equipment: ['none'],
          constraints: [],
          dormMode: false,
        })
      );
      expect(loadLastConfig()).toBeNull();
    });

    it('clamps extreme finite durationMinutes and rejects NaN / non-numbers', () => {
      memoryStorage.setItem(
        CONFIG_KEY,
        JSON.stringify({
          goal: 'strength',
          level: 'beginner',
          durationMinutes: 999999999,
          equipment: ['dumbbells', 'invalid-item', 'dumbbells'],
          constraints: ['quiet', 'bogus-constraint'],
          dormMode: true,
        })
      );
      expect(loadLastConfig()).toEqual({
        goal: 'strength',
        level: 'beginner',
        durationMinutes: 45,
        equipment: ['dumbbells'],
        constraints: ['quiet'],
        dormMode: true,
      });

      memoryStorage.setItem(
        CONFIG_KEY,
        JSON.stringify({
          goal: 'warmup',
          level: 'advanced',
          durationMinutes: -50,
          equipment: ['not-valid'],
          constraints: [],
          dormMode: false,
        })
      );
      expect(loadLastConfig()).toEqual({
        goal: 'warmup',
        level: 'advanced',
        durationMinutes: 10,
        equipment: ['none'],
        constraints: [],
        dormMode: false,
      });

      // JSON serializes NaN as null -> must reject
      memoryStorage.setItem(
        CONFIG_KEY,
        JSON.stringify({
          goal: 'strength',
          level: 'beginner',
          durationMinutes: Number.NaN,
          equipment: ['none'],
          constraints: [],
          dormMode: false,
        })
      );
      expect(loadLastConfig()).toBeNull();
    });

    it('strips prototype-pollution keys and unknown properties', () => {
      const poisonedJson =
        '{"goal":"endurance","level":"intermediate","durationMinutes":30,"equipment":["mat"],"constraints":["no-jumps"],"dormMode":true,"__proto__":{"polluted":true},"constructor":{"prototype":{"evil":1}},"extraField":"drop-me"}';
      memoryStorage.setItem(CONFIG_KEY, poisonedJson);

      const loaded = loadLastConfig();
      expect(loaded).toEqual({
        goal: 'endurance',
        level: 'intermediate',
        durationMinutes: 30,
        equipment: ['mat'],
        constraints: ['no-jumps'],
        dormMode: true,
      });
      expect(Object.keys(loaded ?? {}).sort()).toEqual([
        'constraints',
        'dormMode',
        'durationMinutes',
        'equipment',
        'goal',
        'level',
      ]);
      expect(({} as Record<string, unknown>).polluted).toBeUndefined();
      expect(({} as Record<string, unknown>).evil).toBeUndefined();
    });

    it('round-trips a valid config cleanly', () => {
      const cfg: WorkoutConfig = {
        goal: 'stretching',
        level: 'beginner',
        durationMinutes: 15,
        equipment: ['mat', 'chair'],
        constraints: ['knee-friendly'],
        dormMode: false,
      };
      saveLastConfig(cfg);
      expect(loadLastConfig()).toEqual(cfg);
    });
  });

  describe('loadHistory / saveCompletedSession / clearHistory', () => {
    const validSession: CompletedSession = {
      id: 'sess-1',
      completedAt: '2026-12-21T14:00:00.000Z',
      title: 'Силовая база (Тихий режим)',
      code: 'HF-STR-20-D',
      goal: 'strength',
      level: 'intermediate',
      dormMode: true,
      durationSec: 1200,
      completedExercises: 12,
      totalExercises: 12,
    };

    it('counts calendar days once, keeps yesterday active, and shows exactly two weeks', () => {
      const days = ['2026-03-01', '2026-03-01', '2026-02-28', '2026-02-27', '2026-02-25'];
      const sessions = days.map((completedAt) => ({ ...validSession, completedAt }));
      const now = new Date(2026, 2, 1, 23, 55);
      const activity = historyActivity(sessions, now);
      expect(activity.streak).toBe(3);
      expect(activity.days).toHaveLength(14);
      expect(activity.days[13]).toEqual({ date: '2026-03-01', count: 2 });
      expect(historyActivity(sessions, new Date(2026, 2, 2)).streak).toBe(3);
      expect(historyActivity(sessions, new Date(2026, 2, 3)).streak).toBe(0);
      expect(historyActivity([], now).streak).toBe(0);
      const longStreak = Array.from({ length: 19 }, (_, i) => ({
        ...validSession, completedAt: new Date(2026, 2, 1 - i, 0, 5).toISOString(),
      }));
      expect(historyActivity(longStreak, now).streak).toBe(19);
    });

    it('exports local dates and round-trips the saved settings including rhythm', () => {
      const config: WorkoutConfig = {
        goal: 'strength', level: 'intermediate', equipment: ['chair'],
        constraints: ['no-jumps', 'quiet', 'small-space'], durationMinutes: 30,
        dormMode: true, rhythm: 'dense',
      };
      const file = exportHistory([{ ...validSession, config }], new Date(2026, 1, 4));
      expect(file.filename).toBe('herzenfit-history-2026-02-04.json');
      expect(importHistory(file.json).added).toBe(1);
      expect(configForSession(loadHistory()[0])).toEqual(config);
      expect(importHistory(file.json).added).toBe(0);
      expect(configForSession({ ...validSession, durationSec: 930 })).toMatchObject({
        durationMinutes: 15, equipment: ['none'], dormMode: true, rhythm: 'standard',
      });
    });

    it('filters every imported record and sanitizes nested settings without replacing local ids', () => {
      saveCompletedSession(validSession);
      const result = importHistory(JSON.stringify([
        { ...validSession, title: 'duplicate' },
        { ...validSession, id: '2', title: ' \u0000 OK ', config: {
          ...validSession, equipment: ['chair', 'unknown'], durationMinutes: 999,
          constraints: ['quiet', 'invalid'], rhythm: 'unsafe', extra: 1,
        } },
        { ...validSession, id: '2' },
        { ...validSession, id: '3', title: '<img src=x onerror=alert(1)>' },
        { ...validSession, id: '4', completedAt: '2026-02-31' },
        { ...validSession, id: '5', level: 'unknown' },
        null,
      ]));
      expect(result).toMatchObject({ added: 1, invalid: 4, overflow: 0 });
      expect(loadHistory()).toEqual(result.sessions);
      expect(result.sessions.find((item) => item.id === validSession.id)).toEqual(validSession);
      const added = result.sessions.find((item) => item.id === '2')!;
      expect(added.title).toBe('OK');
      expect(added.config).toEqual({
        goal: 'strength', level: 'intermediate', dormMode: true, durationMinutes: 45,
        equipment: ['chair'], constraints: ['quiet'],
      });
    });

    it('leaves stored sessions intact on invalid input and when at capacity', () => {
      saveCompletedSession(validSession);
      for (const json of ['{', '{}', '[{}]', '[null]']) {
        expect(() => importHistory(json)).toThrow();
        expect(loadHistory()).toEqual([validSession]);
      }
      const rows = Array.from({ length: 105 }, (_, i) => ({ ...validSession, id: String(i) }));
      expect(importHistory(JSON.stringify([...rows, false]))).toMatchObject({
        added: 99, invalid: 1, overflow: 6,
      });
      expect(loadHistory()).toHaveLength(100);
      expect(loadHistory()).toContainEqual(validSession);
    });

    it('returns empty array for corrupt JSON or non-array payloads', () => {
      memoryStorage.setItem(HISTORY_KEY, 'not valid json');
      expect(loadHistory()).toEqual([]);

      memoryStorage.setItem(HISTORY_KEY, '{"id":"not-an-array"}');
      expect(loadHistory()).toEqual([]);
    });

    it('filters invalid sessions and sanitizes bounded strings, numbers, and prototype keys', () => {
      const longTitle = 'A'.repeat(250);
      const longCode = 'C'.repeat(80);
      const longId = 'id-' + 'x'.repeat(100);

      const rawJson = `[
        {
          "id": "${longId}",
          "completedAt": "2026-12-21T14:00:00.000Z",
          "title": "${longTitle}\\u0000\\u0007",
          "code": "${longCode}",
          "goal": "strength",
          "level": "advanced",
          "dormMode": true,
          "durationSec": 1500.9,
          "completedExercises": 25,
          "totalExercises": 20,
          "__proto__": {"polluted": true},
          "unexpected": "strip-me"
        },
        {
          "id": "bad-date",
          "completedAt": "not-a-date",
          "title": "Bad",
          "code": "HF-1",
          "goal": "strength",
          "level": "beginner",
          "dormMode": false,
          "durationSec": 600,
          "completedExercises": 5,
          "totalExercises": 5
        },
        {
          "id": "bad-goal",
          "completedAt": "2026-12-21T14:00:00.000Z",
          "title": "Bad goal",
          "code": "HF-2",
          "goal": "unknown",
          "level": "beginner",
          "dormMode": false,
          "durationSec": 600,
          "completedExercises": 5,
          "totalExercises": 5
        },
        {
          "id": "negative-duration",
          "completedAt": "2026-12-21T14:00:00.000Z",
          "title": "Negative",
          "code": "HF-3",
          "goal": "warmup",
          "level": "beginner",
          "dormMode": false,
          "durationSec": -10,
          "completedExercises": 5,
          "totalExercises": 5
        }
      ]`;

      memoryStorage.setItem(HISTORY_KEY, rawJson);
      const history = loadHistory();

      expect(history).toHaveLength(1);
      expect(history[0].id).toHaveLength(64);
      expect(history[0].title).toHaveLength(120);
      expect(history[0].code).toHaveLength(32);
      expect(history[0].durationSec).toBe(1500);
      expect(history[0].completedExercises).toBe(20);
      expect(history[0].totalExercises).toBe(20);
      expect(Object.keys(history[0]).sort()).toEqual([
        'code',
        'completedAt',
        'completedExercises',
        'dormMode',
        'durationSec',
        'goal',
        'id',
        'level',
        'title',
        'totalExercises',
      ]);
      expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    });

    it('caps oversized history arrays to 100 items on load and save', () => {
      const oversized: CompletedSession[] = Array.from(
        { length: 150 },
        (_, i) => ({
          ...validSession,
          id: `sess-${i}`,
        })
      );
      memoryStorage.setItem(HISTORY_KEY, JSON.stringify(oversized));

      const loaded = loadHistory();
      expect(loaded).toHaveLength(100);
      expect(loaded[0].id).toBe('sess-0');
      expect(loaded[99].id).toBe('sess-99');

      const afterSave = saveCompletedSession({
        ...validSession,
        id: 'sess-new',
      });
      expect(afterSave).toHaveLength(100);
      expect(afterSave[0].id).toBe('sess-new');

      clearHistory();
      expect(loadHistory()).toEqual([]);
    });
  });
});
