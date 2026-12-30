import { describe, expect, it } from 'vitest';
import type { Joint, SessionId } from '../src/data/types';
import { getExercise, exercises } from '../src/data/exercises';
import { PROGRAM_START as START } from '../src/data/program';
import { adaptToPain, canFinishExtra, clock, getSession, isRamadan, painSwap, planWeek, trainingTime, weekNumber, type RamadanSettings } from '../src/logic/program';

const allDays = Array.from({ length: 16 }, (_, w) => Array.from({ length: 7 }, (_, d) => [w + 1, d] as const)).flat();
const ramadan: RamadanSettings = { on: true, start: '2027-02-08', end: '2027-03-09', when: 'before', iftar: '18:15' };

describe('sessions', () => {
  it('all 112 days fit in 90 minutes and are not empty', () => {
    for (const [w, d] of allDays) {
      const s = getSession(w, d);
      expect(s.minutes, `week ${w} day ${d + 1} ${s.name}: ${s.minutes} min`).toBeLessThanOrEqual(90);
      expect(s.minutes).toBeGreaterThanOrEqual(30);
      expect(s.rows.length + (s.cardio ? 1 : 0)).toBeGreaterThan(0);
    }
  });
  it('the minimum day takes about 20 minutes', () => {
    for (const [w, d] of allDays) {
      const s = getSession(w, d, 'minimum');
      expect(s.minutes, `week ${w} ${s.name}`).toBeLessThanOrEqual(21);
      expect(s.minutes, `week ${w} ${s.name}`).toBeGreaterThanOrEqual(12);
    }
  });
  it('has no intervals in weeks 1 to 4 or in lighter weeks, and has them from week 5', () => {
    for (const [w, d] of allDays) {
      const type = getSession(w, d).cardio?.type;
      if (w <= 4 || [4, 8, 12].includes(w)) expect(type).not.toBe('intervals');
      else if (d === 5) expect(type).toBe('intervals');
    }
  });
  it('interval sessions fit their total time', () => {
    for (const [w, d] of allDays) {
      const c = getSession(w, d).cardio;
      if (c?.type !== 'intervals') continue;
      const hard = (c.rounds! * (c.workSec! + c.easySec!)) / 60;
      expect(c.minutes - hard, `week ${w}`).toBeGreaterThanOrEqual(4);
    }
  });
  it('lighter weeks have fewer sets and lower effort than the week before', () => {
    for (const w of [4, 8, 12]) for (const d of [0, 1, 3, 4]) {
      const sets = (week: number) => getSession(week, d).rows.reduce((n, r) => n + r.sets, 0);
      expect(sets(w)).toBeLessThan(sets(w - 1) * 0.8);
      expect(Math.max(...getSession(w, d).rows.map((r) => r.rpe))).toBeLessThanOrEqual(6);
    }
  });
  it('Ramadan sessions have less volume and no intervals', () => {
    for (const w of [6, 7, 8, 9, 10]) for (let d = 0; d < 7; d += 1) for (const v of ['ramadan-before', 'ramadan-after'] as const) {
      const full = getSession(w, d);
      const s = getSession(w, d, v);
      const sets = (x: typeof s) => x.rows.reduce((n, r) => n + r.sets, 0);
      expect(s.cardio?.type).not.toBe('intervals');
      expect(sets(s)).toBeLessThanOrEqual(sets(full));
      expect(s.minutes, `week ${w} ${s.name} ${v}`).toBeLessThanOrEqual(v === 'ramadan-before' ? 55 : 75);
      if (full.kind === 'lift') expect(sets(s)).toBeLessThan(sets(full));
    }
  });
});

describe('calendar', () => {
  it('counts weeks', () => {
    expect(weekNumber('2027-01-03', START)).toBe(0);
    expect(weekNumber('2027-01-04', START)).toBe(1);
    expect(weekNumber('2027-01-11', START)).toBe(2);
    expect(weekNumber('2027-04-25', START)).toBe(16);
    expect(weekNumber('2027-04-26', START)).toBe(17);
  });
  it('knows Ramadan days and times', () => {
    expect(isRamadan('2027-02-07', ramadan)).toBe(false);
    expect(isRamadan('2027-02-08', ramadan)).toBe(true);
    expect(isRamadan('2027-03-09', ramadan)).toBe(true);
    expect(isRamadan('2027-03-10', ramadan)).toBe(false);
    expect(isRamadan('2027-02-20', { ...ramadan, on: false })).toBe(false);
    expect(trainingTime('2027-02-20', ramadan)).toBe('17:20');
    expect(trainingTime('2027-02-20', { ...ramadan, when: 'after' })).toBe('19:45');
    expect(trainingTime('2027-01-20', ramadan)).toBe('09:00');
    expect(clock('23:30', 90)).toBe('01:00');
  });
  it('extra sessions must finish before 13:00', () => {
    expect(canFinishExtra(11 * 60 + 30)).toBe(true);
    expect(canFinishExtra(12 * 60 + 25)).toBe(true);
    expect(canFinishExtra(12 * 60 + 26)).toBe(false);
  });
});

describe('missed days', () => {
  const ids = (p: ReturnType<typeof planWeek>) => p.days.map((d) => (d.status === 'missed' || d.status === 'free' ? '-' : d.sessionId));
  it('keeps the normal order when nothing is missed', () => {
    const p = planWeek(1, START, {}, '2027-01-04');
    expect(ids(p)).toEqual(['upper-a', 'lower-a', 'cardio-core', 'upper-b', 'lower-b', 'cardio', 'walk-mobility']);
    expect(p.dropped).toEqual([]);
    expect(p.days.some((d) => d.moved)).toBe(false);
  });
  it('makes the missed workout the next one and drops the easiest session', () => {
    const p = planWeek(1, START, {}, '2027-01-05');
    expect(ids(p)).toEqual(['-', 'upper-a', 'lower-a', 'cardio-core', 'upper-b', 'lower-b', 'cardio']);
    expect(p.dropped).toEqual(['walk-mobility']);
    expect(p.days[1]).toMatchObject({ status: 'today', moved: true });
  });
  it('keeps finished sessions and continues tomorrow', () => {
    const done: Partial<Record<SessionId, string>> = { 'upper-a': '2027-01-04', 'lower-a': '2027-01-06' };
    const p = planWeek(1, START, done, '2027-01-06');
    expect(ids(p)).toEqual(['upper-a', '-', 'lower-a', 'upper-b', 'lower-b', 'cardio', 'walk-mobility'].map((x, i) => (i === 3 ? 'cardio-core' : i === 4 ? 'upper-b' : i === 5 ? 'lower-b' : i === 6 ? 'cardio' : x)));
    expect(p.dropped).toEqual(['walk-mobility']);
  });
  it('protects lifting when most of the week is gone', () => {
    const p = planWeek(1, START, { 'upper-a': '2027-01-04' }, '2027-01-08');
    expect(ids(p).slice(4)).toEqual(['lower-a', 'upper-b', 'lower-b']);
    expect(p.dropped).toEqual(['walk-mobility', 'cardio', 'cardio-core']);
  });
  it('never fails, never repeats a session and never changes the week, for any mix of done days', () => {
    const order: SessionId[] = ['upper-a', 'lower-a', 'cardio-core', 'upper-b', 'lower-b', 'cardio', 'walk-mobility'];
    for (let mask = 0; mask < 128; mask += 1) for (let today = 0; today < 7; today += 1) {
      const done: Partial<Record<SessionId, string>> = {};
      let k = 0;
      for (let d = 0; d <= today; d += 1) if (mask & (1 << d)) { done[order[k]] = `2027-01-${String(4 + d).padStart(2, '0')}`; k += 1; }
      const p = planWeek(1, START, done, `2027-01-${String(4 + today).padStart(2, '0')}`);
      expect(p.days).toHaveLength(7);
      const active = p.days.filter((d) => d.status !== 'missed' && d.sessionId).map((d) => d.sessionId);
      expect(new Set(active).size).toBe(active.length);
      expect(active.length + p.dropped.length).toBe(7);
    }
  });
});

describe('joint pain', () => {
  const joints: Joint[] = ['shoulder', 'elbow', 'wrist', 'neck', 'back', 'hip', 'knee', 'ankle'];
  it('every swap avoids the painful joint', () => {
    for (const e of exercises) for (const j of e.joints) {
      const swap = painSwap(e.id, [j]);
      if (swap) expect(getExercise(swap).joints, `${e.id} -> ${swap}`).not.toContain(j);
    }
  });
  it('sessions adapted to pain never load that joint, and keep at least 2 exercises', () => {
    for (const [w, d] of allDays) for (const j of joints) {
      const s = getSession(w, d);
      const { session } = adaptToPain(s, [j]);
      for (const r of session.rows) expect(getExercise(r.ex).joints).not.toContain(j);
      expect(new Set(session.rows.map((r) => r.ex)).size).toBe(session.rows.length);
      if (s.kind === 'lift') expect(session.rows.length, `week ${w} ${s.name} ${j}`).toBeGreaterThanOrEqual(2);
      if (session.cardio) expect(getExercise(session.cardio.ex).joints).not.toContain(j);
      expect(session.minutes).toBeLessThanOrEqual(95);
    }
  });
});
