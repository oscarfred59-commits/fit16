import { describe, expect, it } from 'vitest';
import { getExercise } from '../src/data/exercises';
import { estimateMax, suggestNext, type ExerciseLog } from '../src/logic/progression';

const press = getExercise('machine-chest-press'); // steps of 5 kg
const log = (weight: number, reps: number[], extra: Partial<ExerciseLog> = {}): ExerciseLog => ({
  exerciseId: press.id, sets: reps.map((r) => ({ weight, reps: r })), rpe: 7, ...extra,
});
const next = (history: ExerciseLog[], o: { reps?: string; rpe?: number; lighterWeek?: boolean; daysSince?: number } = {}) =>
  suggestNext({ exercise: press, row: { reps: o.reps ?? '10-12', rpe: o.rpe ?? 7 }, history, lighterWeek: o.lighterWeek ?? false, daysSince: o.daysSince });

describe('progression', () => {
  it('gives guidance, not a number, the first time', () => {
    const s = next([]);
    expect(s.weight).toBeNull();
    expect(s.reason).toContain('3 more reps');
  });
  it('adds weight when every set hits the top of the range', () => {
    expect(next([log(40, [12, 12, 12])])).toMatchObject({ weight: 45, reps: 10, change: 'up' });
  });
  it('adds a rep when the range is not full yet', () => {
    expect(next([log(40, [12, 11, 10])])).toMatchObject({ weight: 40, reps: 11, change: 'up' });
  });
  it('repeats the weight when all reps were done but far too hard', () => {
    expect(next([log(40, [12, 12, 12], { rpe: 9.5 })])).toMatchObject({ weight: 40, change: 'same' });
  });
  it('repeats after one bad day and goes lighter after two', () => {
    expect(next([log(50, [10, 8, 8])])).toMatchObject({ weight: 50, change: 'same' });
    expect(next([log(50, [10, 8, 8]), log(50, [9, 9, 8])])).toMatchObject({ weight: 45, change: 'down' });
  });
  it('is about 10 percent lighter in a lighter week', () => {
    expect(next([log(50, [12, 12, 12])], { lighterWeek: true })).toMatchObject({ weight: 45, change: 'light' });
  });
  it('ignores the lighter week afterwards', () => {
    expect(next([log(45, [10, 10], { light: true }), log(50, [12, 12, 12])])).toMatchObject({ weight: 55, change: 'up' });
  });
  it('goes lighter after pain', () => {
    expect(next([log(50, [12, 12, 12], { pain: true })])).toMatchObject({ weight: 40, change: 'down' });
  });
  it('works out a heavier weight for a lower rep range', () => {
    const s = next([log(50, [15, 15, 15])], { reps: '6-8', rpe: 8 });
    expect(s.weight).toBeGreaterThan(50);
    expect(s.weight!).toBeLessThan(estimateMax(50, 12) * 0.85);
  });
  it('starts lighter after a long break', () => {
    expect(next([log(50, [12, 12, 12])], { daysSince: 30 })).toMatchObject({ weight: 45, change: 'down' });
  });
  it('adds seconds to timed exercises and reps to bodyweight exercises', () => {
    const plank = suggestNext({ exercise: getExercise('plank'), row: { reps: '20-30', rpe: 7 }, history: [{ exerciseId: 'plank', sets: [{ weight: 0, reps: 20 }] }], lighterWeek: false });
    expect(plank.reps).toBe(25);
    const bug = suggestNext({ exercise: getExercise('dead-bug'), row: { reps: '6-8', rpe: 7 }, history: [{ exerciseId: 'dead-bug', sets: [{ weight: 0, reps: 6 }] }], lighterWeek: false });
    expect(bug.reps).toBe(7);
  });
});
