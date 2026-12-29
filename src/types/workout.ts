export type WorkoutGoal = 'warmup' | 'endurance' | 'strength' | 'stretching';

export type FitnessLevel = 'beginner' | 'intermediate' | 'advanced';

export type IntervalRhythm = 'gentle' | 'standard' | 'dense';

export const DURATIONS = [10, 15, 20, 30, 45];

export type Equipment =
  | 'none'
  | 'mat'
  | 'dumbbells'
  | 'resistance-band'
  | 'chair'
  | 'water-bottles';

export type Constraint =
  | 'no-jumps'
  | 'quiet'
  | 'small-space'
  | 'knee-friendly'
  | 'wrist-friendly';

export type WorkoutPhase = 'warmup' | 'main' | 'cooldown';

export type MovementPattern =
  | 'mobility-neck-shoulders'
  | 'mobility-spine'
  | 'mobility-hips'
  | 'cardio-low-impact'
  | 'cardio-high-impact'
  | 'push'
  | 'pull'
  | 'squat'
  | 'hinge'
  | 'lunge'
  | 'core-plank'
  | 'core-floor'
  | 'stretch-upper'
  | 'stretch-lower'
  | 'stretch-full';

export interface Exercise {
  id: string;
  name: string;
  subtitle: string;
  goals: WorkoutGoal[];
  phases: WorkoutPhase[];
  levels: FitnessLevel[];
  requiredEquipment: Equipment[];
  optionalMat?: boolean;
  tags: {
    hasJumps: boolean;
    isNoisy: boolean;
    needsLargeSpace: boolean;
    highKneeLoad: boolean;
    highWristLoad: boolean;
  };
  pattern: MovementPattern;
  targetMuscles: string[];
  defaultWorkSec: Record<FitnessLevel, number>;
  defaultRestSec: Record<FitnessLevel, number>;
  recommendedReps?: Record<FitnessLevel, string>;
  tempo?: string;
  technique: string[];
  breathing: string;
  commonMistakes: string[];
  modification: string;
  intensity: 1 | 2 | 3;
}

export interface WorkoutConfig {
  rhythm?: IntervalRhythm;
  goal: WorkoutGoal;
  level: FitnessLevel;
  durationMinutes: number;
  equipment: Equipment[];
  constraints: Constraint[];
  dormMode: boolean;
}

export interface WorkoutItem {
  instanceId: string;
  exercise: Exercise;
  phase: WorkoutPhase;
  workSec: number;
  restSec: number;
  repsHint?: string;
  roundIndex: number;
  totalRounds: number;
}

export interface GeneratedWorkout {
  id: string;
  title: string;
  code: string;
  config: WorkoutConfig;
  items: WorkoutItem[];
  totalDurationSec: number;
  totalWorkSec: number;
  totalRestSec: number;
  estimatedKcal: number;
  phaseBreakdown: {
    phase: WorkoutPhase;
    label: string;
    durationSec: number;
    count: number;
  }[];
  notes: string[];
}

export interface CompletedSession {
  config?: WorkoutConfig;
  id: string;
  completedAt: string;
  title: string;
  code: string;
  goal: WorkoutGoal;
  level: FitnessLevel;
  dormMode: boolean;
  durationSec: number;
  completedExercises: number;
  totalExercises: number;
}
