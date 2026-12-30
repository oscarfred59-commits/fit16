// Turns the program data into the session for one day.
import type { CardioBlock, Exercise, Joint, Phase, SessionId, SessionPlan } from '../data/types';
import { phases, PROGRAM_WEEKS, routines, weeks } from '../data/program';
import type { WeekInfo } from '../data/program/weeks';
import type { Routine } from '../data/program/warmups';
import { exercises, getExercise } from '../data/exercises';
import { addDays, daysBetween } from './dates';
import { parseRange } from './progression';

export type Variant = 'full' | 'minimum' | 'ramadan-before' | 'ramadan-after';

export interface Row {
  ex: string;
  sets: number;
  reps: string;
  rpe: number;
  rest: number;
}

export interface Session {
  id: SessionId;
  week: number;
  name: string;
  focus: string;
  kind: SessionPlan['kind'];
  variant: Variant;
  lighter: boolean;
  warmup: Routine;
  cooldown: Routine;
  cardio?: CardioBlock;
  rows: Row[];
  minutes: number;
}

export function phaseOf(week: number): Phase {
  const phase = phases.find((p) => p.weeks.includes(week));
  if (!phase) throw new Error(`No phase for week ${week}`);
  return phase;
}

export function weekInfo(week: number): WeekInfo {
  return weeks[week - 1];
}

/** Week 1 to 16, 0 before the start, 17 after the end */
export function weekNumber(date: string, start: string): number {
  const days = daysBetween(start, date);
  if (days < 0) return 0;
  return Math.min(PROGRAM_WEEKS + 1, Math.floor(days / 7) + 1);
}

export function weekStart(week: number, start: string): string {
  return addDays(start, (week - 1) * 7);
}

export function programEnd(start: string): string {
  return addDays(start, PROGRAM_WEEKS * 7 - 1);
}

const isPerSide = (e: Exercise) => e.pattern === 'single-leg' || /each side|one arm/.test(e.loadNote ?? '');

function rowMinutes(row: Row): number {
  const e = getExercise(row.ex);
  const [low, high] = parseRange(row.reps);
  const amount = (low + high) / 2;
  const sideWork = e.kind === 'time' || e.kind === 'mobility' ? amount : amount * 3.5;
  const work = sideWork * (isPerSide(e) ? 2 : 1);
  const setup = e.kind === 'mobility' ? 10 : 75;
  return (row.sets * work + Math.max(0, row.sets - 1) * row.rest + setup) / 60;
}

/** Total time: warm-up, sets, rests, changing machines, cardio and cool-down */
export function estimateMinutes(s: Pick<Session, 'warmup' | 'cooldown' | 'cardio' | 'rows'>): number {
  const lifting = s.rows.reduce((sum, r) => sum + rowMinutes(r), 0);
  const between = Math.max(0, s.rows.length - 1) * 0.5;
  return Math.round(s.warmup.minutes + s.cooldown.minutes + (s.cardio?.minutes ?? 0) + lifting + between);
}

const shortWarmup: Routine = { minutes: 3, steps: ['2 minutes of easy movement', 'First exercise: 1 light set of 10'] };
const shortCooldown: Routine = { minutes: 1, steps: ['Walk slowly and breathe for 1 minute'] };
const noRoutine: Routine = { minutes: 0, steps: ['Start very easy for the first 3 minutes'] };

export function getSession(week: number, dayIndex: number, variant: Variant = 'full'): Session {
  const phase = phaseOf(week);
  const i = phase.weeks.indexOf(week);
  const plan = phase.sessions[dayIndex];
  const base: Session = {
    id: plan.id, week, name: plan.name, focus: plan.focus, kind: plan.kind, variant: 'full',
    lighter: weekInfo(week).lighter,
    warmup: routines[`${plan.warmup}:warmup`],
    cooldown: routines[`${plan.cooldown}:cooldown`],
    cardio: plan.cardio?.[i],
    rows: plan.rows.map((r) => ({ ex: r.ex, sets: r.sets[i], reps: r.reps, rpe: r.rpe[i], rest: r.rest })),
    minutes: 0,
  };
  return withVariant(base, variant);
}

export function getSessionById(week: number, id: SessionId, variant: Variant = 'full'): Session {
  return getSession(week, phaseOf(week).sessions.findIndex((s) => s.id === id), variant);
}

const easy = (c: CardioBlock, minutes: number, rpe: number): CardioBlock => ({ type: 'easy', ex: c.ex, minutes, rpe });

function withVariant(base: Session, variant: Variant): Session {
  const s: Session = { ...base, variant };
  if (variant === 'minimum') {
    if (base.kind === 'lift') {
      s.rows = base.rows.slice(0, 3).map((r) => ({ ...r, sets: 2, rest: Math.min(r.rest, 60), rpe: Math.min(r.rpe, 7) }));
      s.warmup = shortWarmup;
      s.cooldown = shortCooldown;
    } else {
      const extra = base.rows.slice(0, base.kind === 'recovery' ? 3 : 2).map((r) => ({ ...r, sets: 1 }));
      s.rows = extra;
      s.cardio = base.cardio && easy(base.cardio, extra.length ? 14 : 20, Math.min(base.cardio.rpe, 4));
      s.warmup = noRoutine;
      s.cooldown = { minutes: 0, steps: ['Slow down for the last 2 minutes'] };
    }
  }
  if (variant === 'ramadan-before') {
    s.rows = base.rows.slice(0, base.kind === 'recovery' ? 4 : 4).map((r) => ({ ...r, sets: Math.min(2, r.sets), rpe: Math.min(6, r.rpe), rest: Math.min(r.rest, 90) }));
    s.cardio = base.cardio && easy(base.cardio, Math.min(base.cardio.minutes, 25), 3);
  }
  if (variant === 'ramadan-after') {
    s.rows = base.rows.slice(0, 5).map((r) => ({ ...r, sets: Math.max(Math.min(2, r.sets), r.sets - 1), rpe: Math.min(7, r.rpe) }));
    s.cardio = base.cardio && easy(base.cardio, Math.min(base.cardio.minutes, 30), Math.min(4, base.cardio.rpe));
  }
  s.minutes = estimateMinutes(s);
  return s;
}

// ---------- Missed days ----------

export interface PlannedDay {
  date: string;
  /** null = nothing left to do that day */
  sessionId: SessionId | null;
  status: 'done' | 'missed' | 'today' | 'upcoming' | 'free';
  /** True when the session was moved here from an earlier day */
  moved: boolean;
}

export interface WeekPlan {
  days: PlannedDay[];
  /** Sessions with no room left this week. Always the easiest ones first. */
  dropped: SessionId[];
}

const dropOrder: SessionId[] = ['walk-mobility', 'cardio', 'cardio-core', 'lower-b', 'upper-b', 'lower-a', 'upper-a'];

/**
 * A missed workout becomes the next one. Week dates never change, so the program still ends on time.
 * `done` maps a finished session to the date it was done.
 */
export function planWeek(week: number, start: string, done: Partial<Record<SessionId, string>>, today: string): WeekPlan {
  const first = weekStart(week, start);
  const ids = phaseOf(week).sessions.map((s) => s.id);
  const dates = ids.map((_, i) => addDays(first, i));
  const days: PlannedDay[] = dates.map((date) => ({
    date, sessionId: null, moved: false,
    status: date < today ? 'missed' : date === today ? 'today' : 'upcoming',
  }));

  for (const id of ids) {
    const day = days.find((d) => d.date === done[id] && d.status !== 'done');
    if (day) Object.assign(day, { sessionId: id, status: 'done', moved: ids.indexOf(id) !== days.indexOf(day) });
  }
  const open = days.map((_, i) => i).filter((i) => dates[i] >= today && days[i].status !== 'done');
  let left = ids.filter((id) => !done[id]);
  const dropped: SessionId[] = [];
  for (const id of dropOrder) {
    if (left.length <= open.length) break;
    if (left.includes(id)) {
      left = left.filter((x) => x !== id);
      dropped.push(id);
    }
  }

  let cursor = 0;
  for (const id of left) {
    const planned = ids.indexOf(id);
    while (open[cursor] < planned && open.length - cursor > left.length - left.indexOf(id)) cursor += 1;
    const i = open[cursor];
    days[i].sessionId = id;
    days[i].moved = i !== planned;
    cursor += 1;
  }
  days.forEach((d, i) => {
    if (d.status === 'missed') d.sessionId = ids[i];
    if ((d.status === 'today' || d.status === 'upcoming') && d.sessionId === null) d.status = 'free';
  });
  return { days, dropped };
}

// ---------- Joint pain and swaps ----------

/** Finds a replacement that does not load the painful joint, or null when it is better to skip. */
export function painSwap(exerciseId: string, joints: Joint[], used: string[] = []): string | null {
  const e = getExercise(exerciseId);
  const safe = (id: string) => !used.includes(id) && !getExercise(id).joints.some((j) => joints.includes(j));
  const near = [e.alts.pain, e.alts.busy];
  const next = near.flatMap((id) => [getExercise(id).alts.pain, getExercise(id).alts.busy]);
  const samePattern = exercises.filter((x) => x.pattern === e.pattern).map((x) => x.id);
  return [...near, ...next, ...samePattern].find((id) => id !== exerciseId && safe(id)) ?? null;
}

/** Swaps every exercise that loads a joint you marked as painful. Exercises with no safe swap are removed. */
export function adaptToPain(session: Session, joints: Joint[]): { session: Session; swapped: Record<string, string | null> } {
  const swapped: Record<string, string | null> = {};
  if (joints.length === 0) return { session, swapped };
  const hurts = (id: string) => getExercise(id).joints.some((j) => joints.includes(j));
  const used = session.rows.map((r) => r.ex).filter((id) => !hurts(id));
  const rows = session.rows.flatMap((row) => {
    if (!hurts(row.ex)) return [row];
    const swap = painSwap(row.ex, joints, used);
    swapped[row.ex] = swap;
    if (!swap) return [];
    used.push(swap);
    return [fitRow(row, swap)];
  });
  let cardio = session.cardio;
  if (cardio && hurts(cardio.ex)) {
    const swap = painSwap(cardio.ex, joints);
    swapped[cardio.ex] = swap;
    cardio = swap ? { ...cardio, ex: swap } : undefined;
  }
  const adapted = { ...session, rows, cardio };
  return { session: { ...adapted, minutes: estimateMinutes(adapted) }, swapped };
}

/** Keeps the row but changes the exercise. Reps change when one is timed and the other is not. */
export function fitRow(row: Row, exerciseId: string): Row {
  const timed = (id: string) => ['time', 'mobility'].includes(getExercise(id).kind);
  if (timed(row.ex) === timed(exerciseId)) return { ...row, ex: exerciseId };
  return { ...row, ex: exerciseId, reps: timed(exerciseId) ? '20-40' : '10-12' };
}

// ---------- Ramadan and extra sessions ----------

export interface RamadanSettings {
  on: boolean;
  start: string;
  end: string;
  /** Light training before iftar, or lifting after it */
  when: 'before' | 'after';
  /** Local iftar time, "18:15" */
  iftar: string;
}

export function isRamadan(date: string, r: RamadanSettings): boolean {
  return r.on && date >= r.start && date <= r.end;
}

export function clock(time: string, addMinutes: number): string {
  const [h, m] = time.split(':').map(Number);
  const total = (((h * 60 + m + addMinutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export function trainingTime(date: string, r: RamadanSettings): string {
  if (!isRamadan(date, r)) return '09:00';
  return r.when === 'before' ? clock(r.iftar, -55) : clock(r.iftar, 90);
}

export const EXTRA_MINUTES = 35;
export const EXTRA_DEADLINE = 13 * 60;

/** Minutes since midnight. An extra session must be finished before 13:00. */
export function canFinishExtra(nowMinutes: number, minutes = EXTRA_MINUTES): boolean {
  return nowMinutes + minutes <= EXTRA_DEADLINE;
}
