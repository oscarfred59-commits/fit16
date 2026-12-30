export type Joint = 'shoulder' | 'elbow' | 'wrist' | 'neck' | 'back' | 'hip' | 'knee' | 'ankle';

export type Pattern =
  | 'horizontal-push' | 'vertical-push' | 'chest-isolation' | 'side-delt' | 'triceps'
  | 'vertical-pull' | 'horizontal-pull' | 'rear-delt' | 'biceps'
  | 'squat' | 'hinge' | 'glutes' | 'knee-extension' | 'knee-flexion' | 'single-leg' | 'calves'
  | 'core' | 'cardio' | 'mobility';

/** load = kg and reps, bodyweight = reps only, time = seconds, cardio = minutes, mobility = seconds or reps */
export type Kind = 'load' | 'bodyweight' | 'time' | 'cardio' | 'mobility';

export interface Exercise {
  id: string;
  name: string;
  kind: Kind;
  pattern: Pattern;
  equipment: string;
  muscles: string;
  /** Joints this exercise loads the most. If one hurts, the app looks for a swap that avoids it. */
  joints: Joint[];
  /** Smallest sensible weight jump, in kg. For dumbbells this is per hand. */
  step: number;
  /** Shown next to the weight box, for example "per hand". */
  loadNote?: string;
  alts: { busy: string; pain: string };
  cues: [string, string, string, string];
  mistakes: [string, string];
}

// ---------- Training program ----------

/** One value for each of the 4 weeks in a phase, in order. */
export type PerWeek<T> = [T, T, T, T];

export interface ExerciseRow {
  /** Exercise id from src/data/exercises */
  ex: string;
  sets: PerWeek<number>;
  /** "8-10" = reps, or seconds for timed exercises */
  reps: string;
  /** Effort: 6 = four reps left, 7 = three left, 8 = two left, 9 = one left */
  rpe: PerWeek<number>;
  /** Rest between sets, in seconds */
  rest: number;
}

export interface CardioBlock {
  type: 'easy' | 'intervals';
  /** Cardio exercise id */
  ex: string;
  /** Total minutes, including easy start and finish */
  minutes: number;
  rpe: number;
  /** Only for intervals */
  rounds?: number;
  workSec?: number;
  easySec?: number;
}

export type SessionId = 'upper-a' | 'lower-a' | 'cardio-core' | 'upper-b' | 'lower-b' | 'cardio' | 'walk-mobility';

export interface SessionPlan {
  id: SessionId;
  name: string;
  focus: string;
  kind: 'lift' | 'cardio' | 'recovery';
  /** Key in warmups.ts */
  warmup: string;
  /** Key in warmups.ts */
  cooldown: string;
  cardio?: PerWeek<CardioBlock>;
  rows: ExerciseRow[];
}

export interface Phase {
  number: 1 | 2 | 3 | 4;
  name: string;
  goal: string;
  weeks: PerWeek<number>;
  /** Monday to Sunday */
  sessions: [SessionPlan, SessionPlan, SessionPlan, SessionPlan, SessionPlan, SessionPlan, SessionPlan];
}
