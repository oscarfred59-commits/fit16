import type { FoodTag } from '../data/food/ingredients';
import type { Slot } from '../data/food/meals';
import type { ConditionId, MedicineId, Supplement } from '../data/supplements';
import type { Joint, SessionId } from '../data/types';
import type { ActionKind } from '../logic/adjust';
import type { ExerciseLog } from '../logic/progression';
import type { RamadanSettings, Variant } from '../logic/program';
import type { Lang } from '../i18n';
import type { Sex } from '../logic/calories';

export interface Profile {
  age: number;
  heightCm: number;
  startWeight: number;
  goalWeight: number;
  stretchWeight?: number;
  currentSteps: number;
  conditions: ConditionId[];
  medicines: MedicineId[];
  otherMedicine: string;
  avoid: FoodTag[];
  createdOn: string;
}

export interface Settings {
  /** Empty = the language of the phone */
  lang?: Lang;
  /** Changes the calorie formula, the protein target and the colours. Empty = man */
  sex?: Sex;
  theme: 'dark' | 'light' | 'system';
  startDate: string;
  activityFactor: number;
  deficit: number;
  includeSnack: boolean;
  supplements: Supplement['id'][];
  ramadan: RamadanSettings;
  /** Empty = Arabic when the app is in Arabic, else French */
  cookLang?: Lang;
  people: number;
  sound: boolean;
  lastBackup?: string;
}

export interface CustomMeal {
  kcal: number;
  protein: number;
  label: string;
}

export interface DayLog {
  date: string;
  weight?: number;
  /** Waist in cm */
  waist?: number;
  steps?: number;
  water?: number;
  supplements?: Supplement['id'][];
  whey?: number;
  eaten?: Slot[];
  swaps?: Partial<Record<Slot, string>>;
  custom?: Partial<Record<Slot, CustomMeal>>;
  flexible?: Slot;
}

export interface SessionLog {
  id: string;
  date: string;
  week: number;
  /** 'extra' = optional easy cardio */
  sessionId: SessionId | 'extra';
  variant: Variant;
  startedAt: number;
  finishedAt: number;
  exercises: ExerciseLog[];
  cardioMinutes?: number;
  painJoints?: Joint[];
  light?: boolean;
}

export interface ActiveSession {
  date: string;
  week: number;
  sessionId: SessionId | 'extra';
  variant: Variant;
  startedAt: number;
  /** Position in the list of steps (warm-up, exercises, cardio, cool-down) */
  step: number;
  /** Planned exercise id -> exercise done instead, or 'skip' */
  swaps: Record<string, string>;
  logs: Record<string, ExerciseLog>;
  painJoints: Joint[];
  cardioSeconds: number;
  /** Timestamp when the rest ends */
  restUntil?: number;
  restTotal?: number;
}

export interface CheckIn {
  week: number;
  date: string;
  average: number | null;
  sleep: number;
  energy: number;
  pain: boolean;
  proposed: ActionKind;
  applied: ActionKind;
  kcalChange: number;
  stepsChange: number;
}

export interface PainFlag {
  joint: Joint;
  since: string;
}

export interface Photo {
  id: string;
  date: string;
  view: 'front' | 'side' | 'back';
  blob: Blob;
}

export interface AppState {
  ready: boolean;
  profile: Profile | null;
  settings: Settings;
  days: Record<string, DayLog>;
  sessions: SessionLog[];
  checkins: CheckIn[];
  active: ActiveSession | null;
  pain: PainFlag[];
  /** Ticked shopping items by week */
  shopping: Record<string, string[]>;
}
