import type { CardioBlock, Joint, SessionId } from '../data/types';
import { addDays, daysBetween } from '../logic/dates';
import { adaptToPain, estimateMinutes, EXTRA_MINUTES, fitRow, getSessionById, painSwap, phaseOf, weekInfo, weekStart, type Row, type Session, type Variant } from '../logic/program';
import { suggestNext, type Suggestion } from '../logic/progression';
import { getExercise } from '../data/exercises';
import { exerciseHistory } from './select';
import { getState, saveSession, setActive, setPain } from './store';
import type { ActiveSession, AppState, SessionLog } from './types';

const extraCardio: CardioBlock = { type: 'easy', ex: 'stationary-bike', minutes: EXTRA_MINUTES, rpe: 4 };

export function extraSession(week: number): Session {
  const s = {
    warmup: { minutes: 0, steps: ['Start very easy for the first 5 minutes'] },
    cooldown: { minutes: 3, steps: ['Slow down until your breathing is normal'] },
    cardio: extraCardio, rows: [] as Row[],
  };
  // It can be done on another day than the planned session, so it has no id of its own
  return { ...s, id: 'cardio', week, name: 'Extra easy cardio', focus: 'Optional. Easy effort, finished before 13:00', kind: 'cardio', variant: 'full', lighter: false, minutes: estimateMinutes(s) };
}

export const plannedSession = (a: Pick<ActiveSession, 'sessionId' | 'week' | 'variant'>): Session =>
  a.sessionId === 'extra' ? extraSession(a.week) : getSessionById(a.week, a.sessionId, a.variant);

export type Step =
  | { type: 'warmup' | 'cooldown' }
  | { type: 'exercise'; planned: string; row: Row; skipped: boolean }
  | { type: 'cardio'; planned: string; cardio: CardioBlock; skipped: boolean };

export function stepsOf(a: ActiveSession): Step[] {
  const s = plannedSession(a);
  const rows = s.rows.map((row): Step => {
    const swap = a.swaps[row.ex];
    return { type: 'exercise', planned: row.ex, row: swap && swap !== 'skip' ? fitRow(row, swap) : row, skipped: swap === 'skip' };
  });
  const swap = s.cardio && a.swaps[s.cardio.ex];
  const cardio: Step[] = s.cardio
    ? [{ type: 'cardio', planned: s.cardio.ex, cardio: swap && swap !== 'skip' ? { ...s.cardio, ex: swap } : s.cardio, skipped: swap === 'skip' }]
    : [];
  return [{ type: 'warmup' }, ...cardio, ...rows, { type: 'cooldown' }];
}

function toSwaps(swapped: Record<string, string | null>): Record<string, string> {
  return Object.fromEntries(Object.entries(swapped).map(([k, v]) => [k, v ?? 'skip']));
}

export function startSession(date: string, week: number, sessionId: SessionId | 'extra', variant: Variant) {
  const joints = getState().pain.map((p) => p.joint);
  const base = { date, week, sessionId, variant };
  setActive({
    ...base, startedAt: Date.now(), step: 0, logs: {}, painJoints: [], cardioSeconds: 0,
    swaps: toSwaps(adaptToPain(plannedSession(base), joints).swapped),
  });
}

/** Marks a joint as painful, remembers it for the next sessions, and swaps everything that is still to come */
export function logPain(a: ActiveSession, joint: Joint, plannedNow: string | null) {
  const { pain } = getState();
  if (!pain.some((p) => p.joint === joint)) setPain([...pain, { joint, since: a.date }]);
  const joints = [...new Set([...pain.map((p) => p.joint), joint])];
  const logs = { ...a.logs };
  const swaps = { ...a.swaps };
  const now = plannedNow ? swaps[plannedNow] ?? plannedNow : null;
  if (now && logs[now]) logs[now] = { ...logs[now], pain: true };

  const steps = stepsOf(a).filter((s) => s.type === 'exercise' || s.type === 'cardio');
  const current = steps.map((s) => (s.type === 'exercise' ? s.row.ex : s.cardio.ex));
  const used = [...current];
  steps.forEach((s, i) => {
    const id = current[i];
    if (s.skipped || (logs[id]?.sets.length && s.planned !== plannedNow)) return;
    const mustSwap = s.planned === plannedNow || getExercise(id).joints.includes(joint);
    if (!mustSwap) return;
    const swap = painSwap(id, joints, used);
    swaps[s.planned] = swap ?? 'skip';
    if (swap) used.push(swap);
  });
  setActive({ ...a, logs, swaps, painJoints: [...new Set([...a.painJoints, joint])], restUntil: undefined });
}

export function suggestionFor(app: AppState, a: Pick<ActiveSession, 'week' | 'date'>, row: Row): Suggestion {
  const history = exerciseHistory(app, row.ex);
  return suggestNext({
    exercise: getExercise(row.ex), row, history: history.map((h) => h.log),
    lighterWeek: weekInfo(Math.min(16, a.week)).lighter,
    daysSince: history[0] ? daysBetween(history[0].date, a.date) : undefined,
  });
}

export function finishSession(a: ActiveSession): SessionLog {
  const log: SessionLog = {
    id: `${a.date}-${a.sessionId}-${a.startedAt}`, date: a.date, week: a.week, sessionId: a.sessionId, variant: a.variant,
    startedAt: a.startedAt, finishedAt: Date.now(),
    exercises: Object.values(a.logs).filter((l) => l.sets.length > 0),
    cardioMinutes: a.cardioSeconds >= 60 ? Math.round(a.cardioSeconds / 60) : undefined,
    painJoints: a.painJoints.length ? a.painJoints : undefined,
    light: a.sessionId !== 'extra' && (weekInfo(a.week).lighter || a.variant !== 'full') ? true : undefined,
  };
  saveSession(log);
  setActive(null);
  return log;
}

/** Day for a session done without the app: its planned day, or the next day without a session, up to today */
export function freeDateFor(app: AppState, week: number, id: SessionId, today: string): string | null {
  const start = weekStart(week, app.settings.startDate);
  const planned = phaseOf(week).sessions.findIndex((x) => x.id === id);
  const taken = app.sessions.filter((x) => x.week === week && x.sessionId !== 'extra').map((x) => x.date);
  for (let i = planned; i < 7; i += 1) {
    const date = addDays(start, i);
    if (date > today) return null;
    if (!taken.includes(date)) return date;
  }
  return null;
}

/** For a session done without the app */
export function markDone(date: string, week: number, sessionId: SessionId, variant: Variant) {
  const at = new Date(`${date}T09:00:00`).getTime();
  saveSession({ id: `${date}-${sessionId}-${at}`, date, week, sessionId, variant, startedAt: at, finishedAt: at, exercises: [] });
}

