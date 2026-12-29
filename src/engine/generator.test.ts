import { describe, expect, it } from 'vitest';
import { EXERCISES } from '../data/exercises';
import type {
  Equipment,
  FitnessLevel,
  MovementPattern,
  WorkoutConfig,
  WorkoutGoal,
} from '../types/workout';
import {
  LABEL_MAPS,
  applyRhythm,
  generateWorkout,
  regenerateWorkout,
  getAlternativeExercises,
  getMatchingExerciseCount,
  replaceWorkoutItem,
} from './generator';

const ALL_GOALS: WorkoutGoal[] = ['warmup', 'endurance', 'strength', 'stretching'];
const ALL_LEVELS: FitnessLevel[] = ['beginner', 'intermediate', 'advanced'];
const TEST_DURATIONS = [10, 15, 20, 30, 45];

function makeConfig(overrides: Partial<WorkoutConfig> = {}): WorkoutConfig {
  return {
    goal: 'strength',
    level: 'intermediate',
    durationMinutes: 20,
    equipment: ['none'],
    constraints: [],
    dormMode: false,
    ...overrides,
  };
}

describe('intervals and pinned positions', () => {
  it('changes only the interval split and keeps phase totals and the final zero rest', () => {
    for (const goal of ALL_GOALS) {
      const base = generateWorkout(makeConfig({ goal }));
      const gentle = generateWorkout(makeConfig({ goal, rhythm: 'gentle' }));
      const dense = applyRhythm(base, 'dense');
      expect(gentle.totalWorkSec).toBeLessThan(base.totalWorkSec);
      expect(dense.totalWorkSec).toBeGreaterThan(base.totalWorkSec);
      for (const plan of [gentle, dense]) {
        expect(plan.phaseBreakdown).toEqual(base.phaseBreakdown);
        expect(plan.totalWorkSec + plan.totalRestSec).toBe(plan.totalDurationSec);
        expect(plan.totalDurationSec).toBe(base.totalDurationSec);
        plan.items.forEach((item, index) => {
          expect(item.exercise.id).toBe(base.items[index].exercise.id);
          expect(Math.abs(item.workSec - base.items[index].workSec)).toBeLessThanOrEqual(5);
          expect(item.workSec).toBeGreaterThanOrEqual(item.phase === 'cooldown' ? 30 : 25);
          if (index === plan.items.length - 1 || base.items[index].restSec === 0) expect(item.restSec).toBe(0);
          else expect(item.restSec).toBeGreaterThanOrEqual(item.phase === 'main' ? 10 : 5);
        });
      }
    }
  });

  it('retains individual positions and substitutions across multiple seeds and round sizes', () => {
    const original = generateWorkout(makeConfig({ durationMinutes: 30, equipment: ['chair'] }));
    const index = original.items.findIndex((item) => item.phase === 'main');
    const replacement = getAlternativeExercises(original.items[index].exercise.id, original.config)[0];
    const initial = replaceWorkoutItem(original, original.items[index].instanceId, replacement);
    const pins = new Set([0, index, initial.items.length - 1]);
    let updated = initial;
    for (let seed = 2; seed < 10; seed++) {
      updated = regenerateWorkout(updated, seed, pins);
      for (const i of pins) expect(updated.items[i]).toEqual(initial.items[i]);
      expect(updated.items).toHaveLength(initial.items.length);
      expect(updated.totalDurationSec).toBe(initial.totalDurationSec);
      expect(updated.items.map((item) => item.exercise.id)).not.toEqual(initial.items.map((item) => item.exercise.id));
    }
    expect(regenerateWorkout(updated, 11, new Set())).toEqual(generateWorkout(initial.config, 11));
  });
});

describe('EXERCISES catalog integrity', () => {
  it('contains at least 48 distinct exercises with unique IDs and complete Russian coaching data', () => {
    expect(EXERCISES.length).toBeGreaterThanOrEqual(48);
    const ids = new Set(EXERCISES.map((e) => e.id));
    expect(ids.size).toBe(EXERCISES.length);

    for (const ex of EXERCISES) {
      expect(ex.name.trim().length).toBeGreaterThan(3);
      expect(ex.subtitle.trim().length).toBeGreaterThan(3);
      expect(ex.goals.length).toBeGreaterThan(0);
      expect(ex.phases.length).toBeGreaterThan(0);
      expect(ex.levels.length).toBeGreaterThan(0);
      expect(ex.targetMuscles.length).toBeGreaterThan(0);
      expect(ex.technique.length).toBeGreaterThanOrEqual(3);
      expect(ex.breathing.trim().length).toBeGreaterThan(5);
      expect(ex.commonMistakes.length).toBeGreaterThanOrEqual(2);
      expect(ex.modification.trim().length).toBeGreaterThan(5);
    }
  });

  it('covers all 15 movement patterns, all equipment categories, and both dorm-safe and dynamic exercises', () => {
    const patterns = new Set<MovementPattern>(EXERCISES.map((e) => e.pattern));
    const expectedPatterns: MovementPattern[] = [
      'mobility-neck-shoulders',
      'mobility-spine',
      'mobility-hips',
      'cardio-low-impact',
      'cardio-high-impact',
      'push',
      'pull',
      'squat',
      'hinge',
      'lunge',
      'core-plank',
      'core-floor',
      'stretch-upper',
      'stretch-lower',
      'stretch-full',
    ];
    for (const pattern of expectedPatterns) {
      expect(patterns.has(pattern)).toBe(true);
    }

    const eqTypes: Equipment[] = [
      'mat',
      'dumbbells',
      'resistance-band',
      'chair',
      'water-bottles',
    ];
    for (const eq of eqTypes) {
      expect(EXERCISES.some((e) => e.requiredEquipment.includes(eq))).toBe(true);
    }

    const dormSafeCount = EXERCISES.filter(
      (e) => !e.tags.hasJumps && !e.tags.isNoisy && !e.tags.needsLargeSpace,
    ).length;
    const highImpactCount = EXERCISES.filter(
      (e) => e.tags.hasJumps || e.tags.isNoisy || e.tags.needsLargeSpace,
    ).length;

    expect(dormSafeCount).toBeGreaterThanOrEqual(40);
    expect(highImpactCount).toBeGreaterThanOrEqual(5);
  });
});

describe('generateWorkout matrix across goals, levels, and durations', () => {
  it('generates valid non-empty workouts within ±15% of target duration for all 4 goals × 3 levels × durations', () => {
    for (const goal of ALL_GOALS) {
      for (const level of ALL_LEVELS) {
        for (const durationMinutes of TEST_DURATIONS) {
          const config = makeConfig({ goal, level, durationMinutes });
          const workout = generateWorkout(config, 1);
          const targetSec = durationMinutes * 60;

          expect(workout.items.length).toBeGreaterThanOrEqual(4);
          expect(workout.totalWorkSec + workout.totalRestSec).toBe(
            workout.totalDurationSec,
          );
          expect(workout.estimatedKcal).toBeGreaterThan(0);
          expect(workout.notes.length).toBeGreaterThanOrEqual(1);
          expect(workout.code).toMatch(/^ФК-(РАЗМ|ВЫН|СИЛА|ГИБК)-\d{2}/);

          // Target duration tolerance (±15%)
          expect(workout.totalDurationSec).toBeGreaterThanOrEqual(targetSec * 0.85);
          expect(workout.totalDurationSec).toBeLessThanOrEqual(targetSec * 1.15);

          // Phase breakdown consistency
          const breakdownDuration = workout.phaseBreakdown.reduce(
            (sum, p) => sum + p.durationSec,
            0,
          );
          const breakdownCount = workout.phaseBreakdown.reduce(
            (sum, p) => sum + p.count,
            0,
          );
          expect(breakdownDuration).toBe(workout.totalDurationSec);
          expect(breakdownCount).toBe(workout.items.length);

          // Last item has zero trailing rest
          expect(workout.items[workout.items.length - 1].restSec).toBe(0);
        }
      }
    }
  });

  it('builds proper phase structures for each goal', () => {
    const strength = generateWorkout(makeConfig({ goal: 'strength', durationMinutes: 20 }), 1);
    const strengthPhases = new Set(strength.items.map((i) => i.phase));
    expect(strengthPhases).toEqual(new Set(['warmup', 'main', 'cooldown']));

    const endurance = generateWorkout(makeConfig({ goal: 'endurance', durationMinutes: 20 }), 1);
    const endurancePhases = new Set(endurance.items.map((i) => i.phase));
    expect(endurancePhases).toEqual(new Set(['warmup', 'main', 'cooldown']));

    const warmup = generateWorkout(makeConfig({ goal: 'warmup', durationMinutes: 15 }), 1);
    expect(warmup.items.every((i) => i.phase === 'warmup')).toBe(true);

    const stretching = generateWorkout(makeConfig({ goal: 'stretching', durationMinutes: 20 }), 1);
    const stretchPhases = new Set(stretching.items.map((i) => i.phase));
    expect(stretchPhases.has('warmup')).toBe(true);
    expect(stretchPhases.has('cooldown')).toBe(true);
  });

  it('never places passive stretches (stretch-*) into the main phase of strength or endurance workouts across all levels, durations, and constraints', () => {
    const activeGoals: WorkoutGoal[] = ['strength', 'endurance'];
    const constraintProfiles: Array<Partial<WorkoutConfig>> = [
      { dormMode: false, constraints: [] },
      { dormMode: true, constraints: [] },
      { dormMode: true, constraints: ['knee-friendly'] },
      { dormMode: true, constraints: ['wrist-friendly'] },
      {
        dormMode: true,
        constraints: ['no-jumps', 'quiet', 'small-space', 'knee-friendly', 'wrist-friendly'],
      },
    ];

    for (const goal of activeGoals) {
      for (const level of ALL_LEVELS) {
        for (const durationMinutes of TEST_DURATIONS) {
          for (const profile of constraintProfiles) {
            const config = makeConfig({ goal, level, durationMinutes, ...profile });
            const workout = generateWorkout(config, 7);
            const mainItems = workout.items.filter((i) => i.phase === 'main');
            expect(mainItems.length).toBeGreaterThan(0);

            for (const item of mainItems) {
              expect(item.exercise.pattern.startsWith('stretch-')).toBe(false);
            }
          }
        }
      }
    }

    // Also ensure getAlternativeExercises for a main strength/endurance item excludes passive stretches
    for (const goal of activeGoals) {
      const config = makeConfig({
        goal,
        level: 'intermediate',
        dormMode: true,
        constraints: ['knee-friendly', 'wrist-friendly'],
      });
      const workout = generateWorkout(config, 1);
      const mainItem = workout.items.find((i) => i.phase === 'main')!;
      const alternatives = getAlternativeExercises(mainItem.exercise.id, config, []);
      expect(alternatives.length).toBeGreaterThan(0);
      for (const alt of alternatives) {
        expect(alt.pattern.startsWith('stretch-')).toBe(false);
      }
    }
  });
});

describe('Dorm mode and joint constraints enforcement', () => {
  it('strictly excludes jumping, noisy, and large-space exercises in dorm mode across all goals and levels', () => {
    for (const goal of ALL_GOALS) {
      for (const level of ALL_LEVELS) {
        const workout = generateWorkout(
          makeConfig({
            goal,
            level,
            durationMinutes: 20,
            dormMode: true,
          }),
          3,
        );

        expect(workout.items.length).toBeGreaterThan(0);
        expect(workout.code).toContain('-Т');
        expect(workout.title).toContain('Тихий режим');

        for (const item of workout.items) {
          expect(item.exercise.tags.hasJumps).toBe(false);
          expect(item.exercise.tags.isNoisy).toBe(false);
          expect(item.exercise.tags.needsLargeSpace).toBe(false);
        }
      }
    }
  });

  it('strictly excludes highKneeLoad when knee-friendly is enabled', () => {
    for (const goal of ALL_GOALS) {
      const workout = generateWorkout(
        makeConfig({
          goal,
          durationMinutes: 20,
          constraints: ['knee-friendly'],
        }),
        2,
      );

      expect(workout.items.length).toBeGreaterThan(0);
      for (const item of workout.items) {
        expect(item.exercise.tags.highKneeLoad).toBe(false);
      }
    }
  });

  it('strictly excludes highWristLoad when wrist-friendly is enabled', () => {
    for (const goal of ALL_GOALS) {
      const workout = generateWorkout(
        makeConfig({
          goal,
          durationMinutes: 20,
          constraints: ['wrist-friendly'],
        }),
        2,
      );

      expect(workout.items.length).toBeGreaterThan(0);
      for (const item of workout.items) {
        expect(item.exercise.tags.highWristLoad).toBe(false);
      }
    }
  });

  it('never returns empty and obeys all constraints simultaneously under maximum restrictions', () => {
    for (const goal of ALL_GOALS) {
      const workout = generateWorkout(
        makeConfig({
          goal,
          level: 'beginner',
          durationMinutes: 30,
          equipment: ['none'],
          dormMode: true,
          constraints: [
            'no-jumps',
            'quiet',
            'small-space',
            'knee-friendly',
            'wrist-friendly',
          ],
        }),
        5,
      );

      expect(workout.items.length).toBeGreaterThanOrEqual(4);
      for (const item of workout.items) {
        expect(item.exercise.tags.hasJumps).toBe(false);
        expect(item.exercise.tags.isNoisy).toBe(false);
        expect(item.exercise.tags.needsLargeSpace).toBe(false);
        expect(item.exercise.tags.highKneeLoad).toBe(false);
        expect(item.exercise.tags.highWristLoad).toBe(false);
        expect(item.exercise.requiredEquipment).toEqual([]);
      }
    }
  });
});

describe('Equipment selection & prioritization', () => {
  it('includes dumbbell exercises when dumbbells are selected and never includes unselected equipment', () => {
    const workout = generateWorkout(
      makeConfig({
        goal: 'strength',
        level: 'intermediate',
        durationMinutes: 20,
        equipment: ['dumbbells'],
      }),
      1,
    );

    const hasDumbbellExercise = workout.items.some((i) =>
      i.exercise.requiredEquipment.includes('dumbbells'),
    );
    expect(hasDumbbellExercise).toBe(true);

    for (const item of workout.items) {
      for (const eq of item.exercise.requiredEquipment) {
        expect(eq === 'none' || eq === 'dumbbells').toBe(true);
      }
    }
  });

  it('includes resistance-band exercises when resistance-band is selected', () => {
    const workout = generateWorkout(
      makeConfig({
        goal: 'strength',
        level: 'intermediate',
        durationMinutes: 20,
        equipment: ['resistance-band'],
        dormMode: true,
      }),
      1,
    );

    const hasBandExercise = workout.items.some((i) =>
      i.exercise.requiredEquipment.includes('resistance-band'),
    );
    expect(hasBandExercise).toBe(true);

    // Even with resistance-band, dorm mode must exclude band-lateral-walks (needsLargeSpace)
    for (const item of workout.items) {
      expect(item.exercise.tags.needsLargeSpace).toBe(false);
    }
  });

  it('includes water-bottles exercises when water-bottles are selected', () => {
    const workout = generateWorkout(
      makeConfig({
        goal: 'strength',
        durationMinutes: 20,
        equipment: ['water-bottles'],
        dormMode: true,
      }),
      1,
    );

    expect(
      workout.items.some((i) =>
        i.exercise.requiredEquipment.includes('water-bottles'),
      ),
    ).toBe(true);
  });

  it('updates getMatchingExerciseCount dynamically as constraints and equipment change', () => {
    const base = makeConfig({
      goal: 'endurance',
      level: 'intermediate',
      equipment: ['none'],
      dormMode: false,
    });
    const dorm = { ...base, dormMode: true };
    const strengthBase = makeConfig({
      goal: 'strength',
      equipment: ['none'],
    });
    const strengthDumbbells = makeConfig({
      goal: 'strength',
      equipment: ['dumbbells'],
    });

    expect(getMatchingExerciseCount(base)).toBeGreaterThan(
      getMatchingExerciseCount(dorm),
    );
    expect(getMatchingExerciseCount(strengthDumbbells)).toBeGreaterThan(
      getMatchingExerciseCount(strengthBase),
    );
  });
});

describe('Determinism, alternatives, and item replacement', () => {
  it('is deterministic for the same seed and produces fresh mixes for different seeds', () => {
    const config = makeConfig({ goal: 'strength', durationMinutes: 20 });
    const w1a = generateWorkout(config, 42);
    const w1b = generateWorkout(config, 42);
    const w2 = generateWorkout(config, 99);

    expect(w1a.items.map((i) => i.exercise.id)).toEqual(
      w1b.items.map((i) => i.exercise.id),
    );
    expect(w1a.totalDurationSec).toBe(w1b.totalDurationSec);

    const seq1 = w1a.items.map((i) => i.exercise.id).join(',');
    const seq2 = w2.items.map((i) => i.exercise.id).join(',');
    expect(seq1).not.toBe(seq2);
  });

  it('getAlternativeExercises strictly respects constraints, equipment, and exclusions', () => {
    const config = makeConfig({
      goal: 'strength',
      level: 'intermediate',
      equipment: ['none'],
      dormMode: true,
      constraints: ['knee-friendly', 'wrist-friendly'],
    });
    const workout = generateWorkout(config, 1);
    const targetItem = workout.items.find((i) => i.phase === 'main')!;
    const excludeIds = [workout.items[0].exercise.id];

    const alternatives = getAlternativeExercises(
      targetItem.exercise.id,
      config,
      excludeIds,
    );

    expect(alternatives.length).toBeGreaterThan(0);
    for (const alt of alternatives) {
      expect(alt.id).not.toBe(targetItem.exercise.id);
      expect(excludeIds).not.toContain(alt.id);
      expect(alt.tags.hasJumps).toBe(false);
      expect(alt.tags.isNoisy).toBe(false);
      expect(alt.tags.needsLargeSpace).toBe(false);
      expect(alt.tags.highKneeLoad).toBe(false);
      expect(alt.tags.highWristLoad).toBe(false);
      expect(alt.requiredEquipment).toEqual([]);
    }
  });

  it('replaceWorkoutItem replaces the chosen item and recalculates all totals accurately', () => {
    const config = makeConfig({
      goal: 'strength',
      level: 'intermediate',
      durationMinutes: 20,
      dormMode: true,
    });
    const workout = generateWorkout(config, 1);
    const target = workout.items.find((i) => i.phase === 'main')!;
    const alternatives = getAlternativeExercises(target.exercise.id, config, []);
    expect(alternatives.length).toBeGreaterThan(0);

    const replacement = alternatives[0];
    const updated = replaceWorkoutItem(workout, target.instanceId, replacement);

    const replacedItem = updated.items.find(
      (i) => i.instanceId === target.instanceId,
    )!;
    expect(replacedItem.exercise.id).toBe(replacement.id);
    expect(replacedItem.workSec).toBe(replacement.defaultWorkSec[config.level]);

    // Verify totals recalculated cleanly
    const expectedWork = updated.items.reduce((s, i) => s + i.workSec, 0);
    const expectedRest = updated.items.reduce((s, i) => s + i.restSec, 0);
    const expectedBreakdownTotal = updated.phaseBreakdown.reduce(
      (s, p) => s + p.durationSec,
      0,
    );

    expect(updated.totalWorkSec).toBe(expectedWork);
    expect(updated.totalRestSec).toBe(expectedRest);
    expect(updated.totalDurationSec).toBe(expectedWork + expectedRest);
    expect(expectedBreakdownTotal).toBe(updated.totalDurationSec);
    expect(updated.estimatedKcal).toBeGreaterThan(0);
  });

  it('contains zero middot (·) or bullet (•) characters across catalog, LABEL_MAPS, and all generated workouts', () => {
    const forbidden = /[·•]/;

    for (const ex of EXERCISES) {
      const fields: string[] = [
        ex.name,
        ex.subtitle,
        ex.tempo ?? '',
        ex.breathing,
        ex.modification,
        ...ex.targetMuscles,
        ...ex.technique,
        ...ex.commonMistakes,
        ...(ex.recommendedReps ? Object.values(ex.recommendedReps) : []),
      ];
      for (const text of fields) {
        expect(text).not.toMatch(forbidden);
      }
    }

    for (const group of Object.values(LABEL_MAPS)) {
      for (const label of Object.values(group)) {
        expect(label).not.toMatch(forbidden);
      }
    }

    const equipmentSets: Equipment[][] = [
      ['none'],
      ['dumbbells'],
      ['resistance-band'],
      ['chair'],
      ['water-bottles'],
    ];

    for (const goal of ALL_GOALS) {
      for (const level of ALL_LEVELS) {
        for (const dormMode of [false, true]) {
          for (const equipment of equipmentSets) {
            const workout = generateWorkout(
              makeConfig({ goal, level, dormMode, equipment, durationMinutes: 20 }),
              1,
            );
            expect(workout.title).not.toMatch(forbidden);
            expect(workout.code).not.toMatch(forbidden);
            for (const note of workout.notes) {
              expect(note).not.toMatch(forbidden);
            }
            for (const phase of workout.phaseBreakdown) {
              expect(phase.label).not.toMatch(forbidden);
            }
            for (const item of workout.items) {
              if (item.repsHint) expect(item.repsHint).not.toMatch(forbidden);
            }
          }
        }
      }
    }
  });
});

describe('Security hardening & adversarial input resilience', () => {
  it('safely clamps extreme and non-finite durationMinutes (-50, 0, NaN, Infinity, 999999)', () => {
    const cases: Array<{ input: number; expectedClamped: number }> = [
      { input: -50, expectedClamped: 5 },
      { input: 0, expectedClamped: 5 },
      { input: Number.NaN, expectedClamped: 20 },
      { input: Number.POSITIVE_INFINITY, expectedClamped: 20 },
      { input: Number.NEGATIVE_INFINITY, expectedClamped: 20 },
      { input: 999999, expectedClamped: 90 },
    ];

    for (const { input, expectedClamped } of cases) {
      const start = performance.now();
      const workout = generateWorkout(
        makeConfig({ durationMinutes: input }),
        1,
      );
      const elapsedMs = performance.now() - start;

      expect(elapsedMs).toBeLessThan(200);
      expect(workout.config.durationMinutes).toBe(expectedClamped);
      expect(workout.items.length).toBeGreaterThan(0);
      expect(workout.items.length).toBeLessThanOrEqual(120);
      expect(Number.isFinite(workout.totalDurationSec)).toBe(true);
      expect(Number.isFinite(workout.estimatedKcal)).toBe(true);
      expect(workout.totalDurationSec).toBeGreaterThan(0);
      for (const item of workout.items) {
        expect(item.totalRounds).toBeLessThanOrEqual(8);
      }
    }
  });

  it('safely falls back on tampered enums, prototype keys, non-arrays, and nullish configs', () => {
    const tampered = {
      goal: '__proto__',
      level: 'constructor',
      durationMinutes: '999999',
      equipment: ['__proto__', 'toString', 'dumbbells', 123],
      constraints: 'not-an-array',
      dormMode: 'yes',
    } as unknown as WorkoutConfig;

    const workout = generateWorkout(tampered, 1);
    expect(workout.config.goal).toBe('strength');
    expect(workout.config.level).toBe('intermediate');
    expect(workout.config.durationMinutes).toBe(20);
    expect(workout.config.equipment).toEqual(['dumbbells']);
    expect(workout.config.constraints).toEqual([]);
    expect(workout.config.dormMode).toBe(true);
    expect(workout.items.length).toBeGreaterThan(0);
    expect(workout.code).toBe('ФК-СИЛА-20-Т');

    // Completely null / malformed objects must never throw
    const fromNull = generateWorkout(null as unknown as WorkoutConfig, 1);
    expect(fromNull.config.goal).toBe('strength');
    expect(fromNull.config.level).toBe('intermediate');
    expect(fromNull.config.durationMinutes).toBe(20);
    expect(fromNull.items.length).toBeGreaterThan(0);

    const alts = getAlternativeExercises(
      'glute-bridge',
      tampered,
      null as unknown as string[],
    );
    expect(alts.length).toBeGreaterThan(0);

    const count = getMatchingExerciseCount(tampered);
    expect(count).toBeGreaterThan(0);
  });

  it('handles adversarial seeds (NaN, Infinity, negative, huge integers) cleanly and deterministically', () => {
    const config = makeConfig({ goal: 'endurance', durationMinutes: 15 });
    const badSeeds = [
      Number.NaN,
      Number.POSITIVE_INFINITY,
      Number.NEGATIVE_INFINITY,
      -99999999999,
      Number.MAX_SAFE_INTEGER,
      1e30,
    ];

    for (const seed of badSeeds) {
      const w1 = generateWorkout(config, seed);
      const w2 = generateWorkout(config, seed);

      expect(w1.items.length).toBeGreaterThan(0);
      expect(w1.id).not.toContain('NaN');
      expect(w1.id).not.toContain('Infinity');
      expect(w1.items.map((i) => i.exercise.id)).toEqual(
        w2.items.map((i) => i.exercise.id),
      );
      expect(w1.totalDurationSec).toBe(w2.totalDurationSec);
    }
  });
});
