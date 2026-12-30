// Decides the weight and reps to try next, from what you did last time.
import { dec, t } from '../i18n';
import type { Exercise, ExerciseRow } from '../data/types';

export interface SetLog {
  /** kg. 0 for bodyweight and timed exercises */
  weight: number;
  /** Reps, or seconds for timed exercises */
  reps: number;
}

export interface ExerciseLog {
  exerciseId: string;
  sets: SetLog[];
  /** Effort of the last set, 5 to 10 */
  rpe?: number;
  pain?: boolean;
  /** Logged in a lighter week, a minimum day or a Ramadan session */
  light?: boolean;
}

export interface Suggestion {
  weight: number | null;
  reps: number;
  reason: string;
  change: 'up' | 'same' | 'down' | 'start' | 'light';
}

export function parseRange(reps: string): [number, number] {
  const parts = reps.split('-').map(Number);
  const low = parts[0];
  return [low, parts[1] ?? low];
}

/** Estimated one-rep maximum (Epley). Reps above 12 are capped, because the formula gets unreliable. */
export function estimateMax(weight: number, reps: number): number {
  if (weight <= 0 || reps <= 0) return 0;
  return reps === 1 ? weight : weight * (1 + Math.min(reps, 12) / 30);
}

export function bestMax(log: ExerciseLog): number {
  return Math.max(0, ...log.sets.map((s) => estimateMax(s.weight, s.reps)));
}

/** Rounds down to a weight you can really load */
function roundDown(value: number, step: number): number {
  return Math.round(Math.floor(value / step + 1e-9) * step * 100) / 100;
}

export interface ProgressInput {
  exercise: Exercise;
  row: Pick<ExerciseRow, 'reps'> & { rpe: number };
  /** Newest first, same exercise only */
  history: ExerciseLog[];
  lighterWeek: boolean;
  /** Days since the last session with this exercise */
  daysSince?: number;
}

export function suggestNext({ exercise, row, history, lighterWeek, daysSince }: ProgressInput): Suggestion {
  const [low, high] = parseRange(row.reps);
  const usable = history.filter((h) => h.sets.length > 0);
  // Lighter sessions never pull your normal weights down
  const last = usable.find((h) => !h.light) ?? usable[0];

  if (!last) {
    const spare = Math.max(1, Math.round(10 - row.rpe));
    return {
      weight: null, reps: low, change: 'start',
      reason: exercise.kind === 'load'
        ? t('First time. Pick a weight you could lift for about {0} more reps at the end of each set.', spare)
        : t('First time. Start at the low end and stop while your form is still clean.'),
    };
  }

  const reps = last.sets.map((s) => s.reps);
  const minReps = Math.min(...reps);
  const topWeight = Math.max(...last.sets.map((s) => s.weight));

  if (exercise.kind !== 'load') {
    if (lighterWeek) return { weight: 0, reps: low, change: 'light', reason: t('Lighter week. Stay at the low end.') };
    if (last.pain) return { weight: 0, reps: low, change: 'down', reason: t('You logged pain last time. Stay easy and stop if it returns.') };
    if (minReps >= high) return { weight: 0, reps: high, change: 'up', reason: t('You reached the top. Make it harder: slower reps or a longer pause.') };
    const unit = exercise.kind === 'time' || exercise.kind === 'mobility' ? 5 : 1;
    return { weight: 0, reps: Math.min(high, Math.max(low, minReps + unit)), change: 'up', reason: t('Last time: {0}. Try a little more.', minReps) };
  }

  if (lighterWeek) {
    return { weight: roundDown(topWeight * 0.9, exercise.step), reps: low, change: 'light', reason: t('Lighter week. About 10 percent less weight.') };
  }
  if (last.pain) {
    return { weight: roundDown(topWeight * 0.8, exercise.step), reps: low, change: 'down', reason: t('You logged pain last time. Lighter weight, and stop if it returns.') };
  }

  if (daysSince !== undefined && daysSince > 21) {
    return { weight: Math.max(exercise.step, roundDown(topWeight * 0.9, exercise.step)), reps: low, change: 'down', reason: t('More than 3 weeks since last time. Start a little lighter.') };
  }

  // New rep range (new phase): work out a matching weight from your best set
  const lastWasOtherRange = minReps > high + 2 || Math.max(...reps) < low - 2;
  if (lastWasOtherRange) {
    const max = bestMax(last);
    const target = max / (1 + (low + (10 - row.rpe)) / 30);
    const weight = Math.max(exercise.step, roundDown(target, exercise.step));
    return { weight, reps: low, change: weight > topWeight ? 'up' : 'same', reason: t('New rep range. This weight is worked out from your last session.') };
  }

  const tooHard = last.rpe !== undefined && last.rpe > row.rpe + 1;
  if (minReps >= high && !tooHard) {
    return { weight: topWeight + exercise.step, reps: low, change: 'up', reason: t('You hit all your reps. Add {0} kg.', dec(exercise.step)) };
  }
  if (minReps >= high) {
    return { weight: topWeight, reps: high, change: 'same', reason: t('All reps done, but it was very hard. Repeat this weight.') };
  }
  if (minReps >= low) {
    return { weight: topWeight, reps: Math.min(high, minReps + 1), change: 'up', reason: t('Same weight. Try 1 more rep in each set.') };
  }

  // Missed the low end. Twice in a row at this weight means the weight is too heavy.
  const before = usable.filter((h) => !h.light)[1];
  const missedTwice = before !== undefined
    && Math.min(...before.sets.map((s) => s.reps)) < low
    && Math.max(...before.sets.map((s) => s.weight)) >= topWeight;
  if (missedTwice) {
    return { weight: Math.max(exercise.step, roundDown(topWeight * 0.93, exercise.step)), reps: low, change: 'down', reason: t('Missed twice. Go a little lighter and build up again.') };
  }
  return { weight: topWeight, reps: low, change: 'same', reason: t('Repeat this weight and aim for {0} reps in every set.', low) };
}
