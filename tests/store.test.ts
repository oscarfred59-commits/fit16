import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { getExercise } from '../src/data/exercises';
import { getSessionById } from '../src/logic/program';
import { exerciseHistory, extraQuota, kcalTarget, openCheckIn, stepBonus, stepsFor, weekPlanFor } from '../src/store/select';
import {
  addPhoto, eraseEverything, exportBackup, getState, importBackup, load, loadPhotos, patchActive, saveCheckIn, saveProfile, setPain, updateDay,
} from '../src/store/store';
import type { CheckIn, Profile } from '../src/store/types';
import { finishSession, freeDateFor, logPain, markDone, startSession, stepsOf, suggestionFor } from '../src/store/workout';

// A made-up person. Never put real health data in this public repository.
const example: Profile = {
  age: 40, heightCm: 175, startWeight: 92, goalWeight: 82, currentSteps: 5000, conditions: [], medicines: [], otherMedicine: '', avoid: [], createdOn: '2027-01-02',
};
const checkIn = (x: Partial<CheckIn> & { week: number }): CheckIn => ({
  date: '2027-01-10', average: null, sleep: 4, energy: 4, pain: false, proposed: 'none', applied: 'none', kcalChange: 0, stepsChange: 0, ...x,
});

beforeEach(async () => {
  await load();
  await eraseEverything();
  saveProfile(example);
});

describe('storage', () => {
  it('keeps data after the app closes', async () => {
    updateDay('2027-01-04', { weight: 92 });
    updateDay('2027-01-04', (d) => ({ water: (d.water ?? 0) + 250 }));
    startSession('2027-01-04', 1, 'upper-a', 'full');
    patchActive({ step: 3 });
    await new Promise((r) => setTimeout(r, 20));
    await load();
    expect(getState().days['2027-01-04']).toEqual({ date: '2027-01-04', weight: 92, water: 250 });
    expect(getState().active?.step).toBe(3);
  });

  it('restores everything from a backup, photos included', async () => {
    updateDay('2027-01-04', { weight: 92, eaten: ['lunch'] });
    markDone('2027-01-04', 1, 'upper-a', 'full');
    saveCheckIn(checkIn({ week: 1, average: 91.5 }));
    setPain([{ joint: 'knee', since: '2027-01-05' }]);
    await addPhoto({ id: 'p', date: '2027-01-04', view: 'front', blob: new Blob([new Uint8Array([1, 2, 250])], { type: 'image/jpeg' }) });
    const text = JSON.stringify(await exportBackup());
    const before = getState();
    await eraseEverything();
    expect(getState().profile).toBeNull();
    expect(await loadPhotos()).toHaveLength(0);
    await importBackup(text);
    const after = getState();
    expect({ ...after, active: null }).toEqual({ ...before, active: null });
    const [photo] = await loadPhotos();
    expect([...new Uint8Array(await photo.blob.arrayBuffer())]).toEqual([1, 2, 250]);
  });

  it('refuses a wrong file and keeps the data', async () => {
    await expect(importBackup('{"hello":1}')).rejects.toThrow('not a Fit16 backup');
    await expect(importBackup('nonsense')).rejects.toThrow('not a Fit16 backup');
    expect(getState().profile).toEqual(example);
  });
});

describe('workout', () => {
  const firstExercise = () => stepsOf(getState().active!).filter((s) => s.type === 'exercise');

  it('goes through warm-up, all exercises and cool-down', () => {
    startSession('2027-01-04', 1, 'upper-a', 'full');
    const steps = stepsOf(getState().active!);
    expect(steps[0].type).toBe('warmup');
    expect(steps.at(-1)!.type).toBe('cooldown');
    expect(steps).toHaveLength(getSessionById(1, 'upper-a', 'full').rows.length + 2);
  });

  it('saves sets and suggests a heavier weight after all reps are done', () => {
    startSession('2027-01-04', 1, 'upper-a', 'full');
    const step = firstExercise()[0];
    if (step.type !== 'exercise') throw new Error();
    const top = Number(step.row.reps.split('-')[1]);
    patchActive({ logs: { [step.row.ex]: { exerciseId: step.row.ex, rpe: 7, sets: Array.from({ length: step.row.sets }, () => ({ weight: 40, reps: top })) } } });
    finishSession(getState().active!);
    expect(getState().active).toBeNull();
    expect(exerciseHistory(getState(), step.row.ex)).toHaveLength(1);
    const next = suggestionFor(getState(), { week: 2, date: '2027-01-11' }, step.row);
    expect(next.weight).toBeGreaterThan(40);
  });

  it('swaps every exercise that loads a painful joint, now and next time', () => {
    startSession('2027-01-05', 1, 'lower-a', 'full');
    const step = firstExercise().find((s) => s.type === 'exercise' && getExercise(s.row.ex).joints.includes('knee'))!;
    if (step.type !== 'exercise') throw new Error();
    logPain(getState().active!, 'knee', step.planned);
    for (const s of firstExercise()) if (s.type === 'exercise' && !s.skipped) expect(getExercise(s.row.ex).joints).not.toContain('knee');
    finishSession(getState().active!);
    startSession('2027-01-08', 1, 'lower-b', 'full');
    for (const s of firstExercise()) if (s.type === 'exercise' && !s.skipped) expect(getExercise(s.row.ex).joints).not.toContain('knee');
  });

  it('never gives the same exercise twice after a pain swap', () => {
    for (const joint of ['knee', 'shoulder', 'back', 'elbow', 'wrist', 'hip'] as const) {
      for (const id of ['upper-a', 'lower-a', 'upper-b', 'lower-b', 'cardio-core'] as const) {
        setPain([]);
        startSession('2027-02-01', 5, id, 'full');
        const first = firstExercise()[0];
        logPain(getState().active!, joint, first.type === 'exercise' ? first.planned : null);
        const ids = firstExercise().flatMap((s) => (s.type === 'exercise' && !s.skipped ? [s.row.ex] : []));
        expect(new Set(ids).size, `${id} with ${joint} pain`).toBe(ids.length);
      }
    }
  });
});

describe('plan and check-in', () => {
  it('moves a missed workout to the next day and keeps what is done', () => {
    markDone('2027-01-04', 1, 'upper-a', 'full');
    const plan = weekPlanFor(getState(), 1, '2027-01-06');
    expect(plan.days[0].status).toBe('done');
    expect(plan.days[2]).toMatchObject({ sessionId: 'lower-a', moved: true });
  });

  it('can mark sessions as done afterwards, one for each day', () => {
    const on = (id: 'upper-a' | 'lower-a' | 'cardio-core') => freeDateFor(getState(), 1, id, '2027-01-06');
    expect(on('upper-a')).toBe('2027-01-04');
    markDone(on('upper-a')!, 1, 'upper-a', 'full');
    expect(on('lower-a')).toBe('2027-01-05');
    markDone('2027-01-05', 1, 'lower-a', 'full');
    const plan = weekPlanFor(getState(), 1, '2027-01-06');
    expect(plan.days.map((d) => d.sessionId)).toEqual(['upper-a', 'lower-a', 'cardio-core', 'upper-b', 'lower-b', 'cardio', 'walk-mobility']);
    expect(plan.dropped).toEqual([]);
    expect(freeDateFor(getState(), 1, 'upper-b', '2027-01-06')).toBeNull();
  });

  it('never cuts below 1,900 kcal, even after an accepted cut', () => {
    saveCheckIn(checkIn({ week: 4, applied: 'cut', kcalChange: -150 }));
    expect(kcalTarget(getState(), 5)).toBe(1900);
  });

  it('applies an accepted change from the next week on', () => {
    saveProfile({ ...example, startWeight: 115, goalWeight: 100, heightCm: 190 });
    const before = kcalTarget(getState(), 5);
    saveCheckIn(checkIn({ week: 4, applied: 'cut', kcalChange: -150 }));
    expect(kcalTarget(getState(), 4)).toBe(before);
    expect(kcalTarget(getState(), 5)).toBe(before - 150);
    saveCheckIn(checkIn({ week: 5, applied: 'steps', stepsChange: 1500 }));
    expect(stepBonus(getState(), 5)).toBe(0);
    expect(stepBonus(getState(), 6)).toBe(1500);
    expect(stepsFor(getState(), 6)).toBeGreaterThan(stepsFor(getState(), 5));
  });

  it('opens extra cardio only when accepted, rested, without pain, and not in a lighter week', () => {
    saveCheckIn(checkIn({ week: 5, applied: 'extra-sessions' }));
    expect(extraQuota(getState(), 6, '2027-02-10')).toBe(2);
    setPain([{ joint: 'knee', since: '2027-02-09' }]);
    expect(extraQuota(getState(), 6, '2027-02-10')).toBe(0);
    setPain([]);
    saveCheckIn(checkIn({ week: 6, energy: 2 }));
    expect(extraQuota(getState(), 7, '2027-02-17')).toBe(0);
    saveCheckIn(checkIn({ week: 7, applied: 'extra-sessions' }));
    expect(extraQuota(getState(), 8, '2027-02-24')).toBe(0);
  });

  it('asks for the check-in from Sunday, once', () => {
    expect(openCheckIn(getState(), '2027-01-09')).toBeNull();
    expect(openCheckIn(getState(), '2027-01-10')).toBe(1);
    expect(openCheckIn(getState(), '2027-01-13')).toBe(1);
    saveCheckIn(checkIn({ week: 1 }));
    expect(openCheckIn(getState(), '2027-01-13')).toBeNull();
    expect(openCheckIn(getState(), '2027-04-25')).toBe(16);
  });
});
