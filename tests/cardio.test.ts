import { describe, expect, it } from 'vitest';
import { phases } from '../src/data/program';
import { cardioPhase } from '../src/logic/cardio';
import { getSessionById } from '../src/logic/program';

const intervals = { type: 'intervals' as const, ex: 'stationary-bike', minutes: 20, rpe: 7, rounds: 6, workSec: 60, easySec: 90 };

describe('cardio timer', () => {
  it('counts down steady cardio', () => {
    expect(cardioPhase({ type: 'easy', ex: 'stationary-bike', minutes: 30, rpe: 4 }, 60)).toEqual({ label: 'Steady', left: 1740 });
  });

  it('goes easy, hard, easy, and finishes easy', () => {
    // 6 rounds of 150 s = 15 min, so 2.5 min easy before and after
    expect(cardioPhase(intervals, 0)).toEqual({ label: 'Easy start', left: 150 });
    expect(cardioPhase(intervals, 150)).toEqual({ label: 'Hard', left: 60, round: 1 });
    expect(cardioPhase(intervals, 210)).toEqual({ label: 'Easy', left: 90, round: 1 });
    expect(cardioPhase(intervals, 150 + 5 * 150)).toEqual({ label: 'Hard', left: 60, round: 6 });
    expect(cardioPhase(intervals, 1050)).toEqual({ label: 'Easy finish', left: 150 });
    expect(cardioPhase(intervals, 1200)).toEqual({ label: 'Done', left: 0 });
  });

  it('every interval session in the program fits in its time, with an easy start of 2 minutes or more', () => {
    for (let week = 1; week <= 16; week += 1) {
      for (const s of phases[0].sessions) for (const variant of ['full', 'minimum', 'ramadan-before', 'ramadan-after'] as const) {
        const c = getSessionById(week, s.id, variant).cardio;
        if (c?.type !== 'intervals') continue;
        expect(week).toBeGreaterThanOrEqual(5);
        const lead = (c.minutes * 60 - c.rounds! * (c.workSec! + c.easySec!)) / 2;
        expect(lead, `week ${week} ${s.id} ${variant}`).toBeGreaterThanOrEqual(120);
      }
    }
  });
});
