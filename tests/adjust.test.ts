import { describe, expect, it } from 'vitest';
import { extraSessionsAllowed, proposeAdjustment, sevenDayAverage, type ActionKind, type WeekRecord } from '../src/logic/adjust';

/** Builds weeks from average weights. Sleep and energy describe the last week. */
function run(averages: (number | null)[], o: { applied?: Record<number, ActionKind>; sleep?: number; energy?: number; pain?: boolean; kcal?: number; bonus?: number; lighter?: boolean; ramadan?: boolean } = {}) {
  const weeks: WeekRecord[] = averages.map((average, i) => ({ week: i + 1, average, sleep: o.sleep ?? 2, energy: o.energy ?? 2, pain: o.pain, applied: o.applied?.[i + 1] }));
  return proposeAdjustment({ weeks, currentKcal: o.kcal ?? 2200, currentStepBonus: o.bonus ?? 0, nextWeekLighter: o.lighter ?? false, nextWeekRamadan: o.ramadan });
}

describe('weekly average', () => {
  it('needs at least 3 weigh-ins', () => {
    expect(sevenDayAverage([80, 81])).toBeNull();
    expect(sevenDayAverage([80, 81, 82])).toBe(81);
    expect(sevenDayAverage([80, NaN, 0, 81, 82])).toBe(81);
  });
});

describe('Sunday adjustment', () => {
  it('changes nothing without enough data', () => {
    expect(run([90]).kind).toBe('none');
    expect(run([90, 89.9]).kind).toBe('none');
    expect(run([90, 89.9, null]).kind).toBe('none');
  });
  it('changes nothing when the loss is on track', () => {
    expect(run([90, 89.3, 88.6]).kind).toBe('none');
    expect(run([90, 89.6, 89.2]).kind).toBe('none'); // exactly 0.4 is not slow
  });
  it('needs 2 slow weeks in a row', () => {
    expect(run([90, 89.0, 88.8]).kind).toBe('none');
    expect(run([90, 89.8, 89.6]).kind).toBe('steps');
  });
  it('adds 1,500 steps first when sleep or energy is poor', () => {
    expect(run([90, 89.8, 89.6], { sleep: 5, energy: 3 })).toMatchObject({ kind: 'steps', stepsChange: 1500, kcalChange: 0 });
  });
  it('offers at most 2 extra sessions when sleep and energy are good', () => {
    expect(run([90, 89.8, 89.6], { sleep: 4, energy: 4 })).toMatchObject({ kind: 'extra-sessions', extraSessions: 2, kcalChange: 0 });
  });
  it('never offers extra sessions before a lighter week, with pain, or in Ramadan', () => {
    const good = { sleep: 5, energy: 5 };
    expect(run([90, 89.8, 89.6], { ...good, lighter: true }).kind).toBe('steps');
    expect(run([90, 89.8, 89.6], { ...good, pain: true }).kind).toBe('steps');
    expect(run([90, 89.8, 89.6], { ...good, ramadan: true }).kind).toBe('steps');
    expect(extraSessionsAllowed({ sleep: 5, energy: 5, lighterWeek: false })).toBe(true);
    expect(extraSessionsAllowed({ lighterWeek: false })).toBe(false);
  });
  it('waits 2 weeks after a change, then cuts 150 kcal if still slow', () => {
    expect(run([90, 89.8, 89.6, 89.4], { applied: { 3: 'steps' } }).kind).toBe('none');
    expect(run([90, 89.8, 89.6, 89.4, 89.2], { applied: { 3: 'steps' } })).toMatchObject({ kind: 'cut', kcalChange: -150 });
    expect(run([90, 89.8, 89.6, 89.4, 89.2], { applied: { 3: 'extra-sessions' }, sleep: 5, energy: 5 }).kind).toBe('cut');
  });
  it('starts again with activity when the loss had recovered in between', () => {
    expect(run([90, 89.8, 89.6, 88.9, 88.2, 88.0, 87.8], { applied: { 3: 'steps' } }).kind).toBe('steps');
  });
  it('proposes activity, not a second cut, after a cut', () => {
    expect(run([90, 89.8, 89.6, 89.4, 89.2, 89.0, 88.8], { applied: { 3: 'steps', 5: 'cut' }, bonus: 1500 }).kind).toBe('steps');
  });
  it('never cuts below 1,900 kcal', () => {
    const applied = { 3: 'steps' } as const;
    expect(run([90, 89.8, 89.6, 89.4, 89.2], { applied, kcal: 1950 })).toMatchObject({ kind: 'cut', kcalChange: -50 });
    expect(run([90, 89.8, 89.6, 89.4, 89.2], { applied, kcal: 1900 }).kind).toBe('none');
  });
  it('treats weight gain as slow loss', () => {
    expect(run([90, 90.2, 90.5]).kind).toBe('steps');
  });
  it('adds 200 kcal after 2 fast weeks, but only after week 2', () => {
    expect(run([90, 88.5, 87.0]).kind).toBe('none'); // includes week 2
    expect(run([90, 88.5, 87.2, 85.9])).toMatchObject({ kind: 'add', kcalChange: 200 });
    expect(run([90, 89, 87.8, 86.6]).kind).toBe('none'); // exactly 1.2 is not too fast
  });
});
