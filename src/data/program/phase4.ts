import type { Phase } from '../types';

// Weeks 13 to 16. Values in [a, b, c, d] are for weeks 13, 14, 15 and 16.
export const phase4: Phase = {
  number: 4,
  name: 'Keep and finish',
  goal: 'Hold your strength while the last kilos come off. Fewer sets, same weights, steady cardio.',
  weeks: [13, 14, 15, 16],
  sessions: [
    {
      id: 'upper-a', name: 'Upper A', focus: 'Heavy press and row, then shoulders and arms', kind: 'lift', warmup: 'upper', cooldown: 'upper',
      rows: [
        { ex: 'barbell-bench-press', sets: [3, 3, 3, 3], reps: '6-8', rpe: [8, 8, 8, 8], rest: 150 },
        { ex: 'chest-supported-row', sets: [3, 3, 3, 3], reps: '8-10', rpe: [8, 8, 8, 8], rest: 105 },
        { ex: 'db-shoulder-press', sets: [3, 3, 3, 2], reps: '8-10', rpe: [8, 8, 8, 8], rest: 90 },
        { ex: 'lat-pulldown', sets: [3, 3, 3, 3], reps: '8-10', rpe: [8, 8, 8, 8], rest: 90 },
        { ex: 'machine-lateral-raise', sets: [3, 3, 3, 2], reps: '12-15', rpe: [8, 8, 8, 8], rest: 60 },
        { ex: 'triceps-pushdown', sets: [2, 3, 3, 2], reps: '10-12', rpe: [8, 8, 8, 8], rest: 60 },
        { ex: 'cable-curl', sets: [2, 3, 3, 2], reps: '10-12', rpe: [8, 8, 8, 8], rest: 60 },
      ],
    },
    {
      id: 'lower-a', name: 'Lower A', focus: 'Squat and hinge, then legs and core', kind: 'lift', warmup: 'lower', cooldown: 'lower',
      rows: [
        { ex: 'back-squat', sets: [3, 3, 3, 3], reps: '6-8', rpe: [8, 8, 8, 8], rest: 150 },
        { ex: 'barbell-rdl', sets: [3, 3, 3, 2], reps: '8-10', rpe: [7.5, 8, 8, 8], rest: 120 },
        { ex: 'leg-extension', sets: [2, 3, 3, 2], reps: '12-15', rpe: [8, 8, 8, 8], rest: 75 },
        { ex: 'lying-leg-curl', sets: [3, 3, 3, 2], reps: '10-12', rpe: [8, 8, 8, 8], rest: 75 },
        { ex: 'standing-calf-raise', sets: [3, 3, 3, 3], reps: '10-12', rpe: [8, 8, 8, 8], rest: 60 },
        { ex: 'farmer-carry', sets: [2, 3, 3, 2], reps: '40-50', rpe: [7.5, 7.5, 8, 7.5], rest: 60 },
      ],
    },
    {
      id: 'cardio-core', name: 'Easy cardio + core', focus: 'Easy heart work and a strong stomach', kind: 'cardio', warmup: 'cardio', cooldown: 'cardio',
      cardio: [
        { type: 'easy', ex: 'incline-walk', minutes: 40, rpe: 4 },
        { type: 'easy', ex: 'elliptical', minutes: 40, rpe: 4 },
        { type: 'easy', ex: 'stationary-bike', minutes: 45, rpe: 4 },
        { type: 'easy', ex: 'incline-walk', minutes: 40, rpe: 4 },
      ],
      rows: [
        { ex: 'plank', sets: [3, 3, 3, 2], reps: '45-60', rpe: [7.5, 7.5, 8, 7], rest: 45 },
        { ex: 'pallof-press', sets: [3, 3, 3, 2], reps: '10-12', rpe: [7.5, 7.5, 8, 7], rest: 45 },
        { ex: 'dead-bug', sets: [2, 3, 3, 2], reps: '10-12', rpe: [7.5, 7.5, 8, 7], rest: 45 },
        { ex: 'side-plank', sets: [2, 3, 3, 2], reps: '30-45', rpe: [7.5, 7.5, 8, 7], rest: 45 },
      ],
    },
    {
      id: 'upper-b', name: 'Upper B', focus: 'Upper chest, back, rear shoulders and arms', kind: 'lift', warmup: 'upper', cooldown: 'upper',
      rows: [
        { ex: 'incline-db-press', sets: [3, 3, 3, 3], reps: '8-10', rpe: [8, 8, 8, 8], rest: 105 },
        { ex: 'one-arm-db-row', sets: [3, 3, 3, 3], reps: '8-10', rpe: [8, 8, 8, 8], rest: 75 },
        { ex: 'neutral-pulldown', sets: [3, 3, 3, 3], reps: '8-10', rpe: [8, 8, 8, 8], rest: 90 },
        { ex: 'cable-fly', sets: [2, 3, 3, 2], reps: '12-15', rpe: [8, 8, 8, 8], rest: 60 },
        { ex: 'reverse-pec-deck', sets: [3, 3, 3, 2], reps: '12-15', rpe: [8, 8, 8, 8], rest: 60 },
        { ex: 'hammer-curl', sets: [2, 3, 3, 2], reps: '10-12', rpe: [8, 8, 8, 8], rest: 60 },
        { ex: 'overhead-cable-extension', sets: [2, 3, 3, 2], reps: '10-12', rpe: [8, 8, 8, 8], rest: 60 },
      ],
    },
    {
      id: 'lower-b', name: 'Lower B', focus: 'Deadlift and glutes, then single-leg work', kind: 'lift', warmup: 'lower', cooldown: 'lower',
      rows: [
        { ex: 'trap-bar-deadlift', sets: [3, 3, 3, 2], reps: '6-8', rpe: [7.5, 8, 8, 8], rest: 150 },
        { ex: 'leg-press', sets: [3, 3, 3, 3], reps: '10-12', rpe: [8, 8, 8, 8], rest: 120 },
        { ex: 'hip-thrust', sets: [3, 3, 3, 2], reps: '8-10', rpe: [8, 8, 8, 8], rest: 105 },
        { ex: 'split-squat', sets: [2, 2, 2, 2], reps: '8-10', rpe: [7.5, 7.5, 8, 7.5], rest: 90 },
        { ex: 'seated-leg-curl', sets: [2, 3, 3, 2], reps: '10-12', rpe: [8, 8, 8, 8], rest: 75 },
        { ex: 'seated-calf-raise', sets: [2, 3, 3, 2], reps: '12-15', rpe: [8, 8, 8, 8], rest: 60 },
      ],
    },
    {
      id: 'cardio', name: 'Cardio intervals', focus: 'Steady hard efforts with easy recovery', kind: 'cardio', warmup: 'cardio', cooldown: 'cardio',
      cardio: [
        { type: 'intervals', ex: 'stationary-bike', minutes: 38, rpe: 7.5, rounds: 4, workSec: 240, easySec: 180 },
        { type: 'intervals', ex: 'rower', minutes: 37, rpe: 7.5, rounds: 5, workSec: 180, easySec: 120 },
        { type: 'intervals', ex: 'elliptical', minutes: 38, rpe: 8, rounds: 4, workSec: 240, easySec: 180 },
        { type: 'intervals', ex: 'stationary-bike', minutes: 32, rpe: 7.5, rounds: 5, workSec: 120, easySec: 120 },
      ],
      rows: [],
    },
    {
      id: 'walk-mobility', name: 'Walk + mobility', focus: 'Recover, loosen up and do your weekly check-in', kind: 'recovery', warmup: 'none', cooldown: 'none',
      cardio: [
        { type: 'easy', ex: 'outdoor-walk', minutes: 50, rpe: 3 },
        { type: 'easy', ex: 'outdoor-walk', minutes: 55, rpe: 3 },
        { type: 'easy', ex: 'outdoor-walk', minutes: 60, rpe: 3 },
        { type: 'easy', ex: 'outdoor-walk', minutes: 60, rpe: 3 },
      ],
      rows: [
        { ex: 'cat-cow', sets: [2, 2, 2, 2], reps: '40-60', rpe: [3, 3, 3, 3], rest: 10 },
        { ex: 'open-book', sets: [2, 2, 2, 2], reps: '30-40', rpe: [3, 3, 3, 3], rest: 10 },
        { ex: 'hip-flexor-stretch', sets: [2, 2, 2, 2], reps: '30-40', rpe: [3, 3, 3, 3], rest: 10 },
        { ex: 'figure-four', sets: [2, 2, 2, 2], reps: '30-40', rpe: [3, 3, 3, 3], rest: 10 },
        { ex: 'calf-stretch', sets: [1, 1, 1, 1], reps: '30-40', rpe: [3, 3, 3, 3], rest: 10 },
        { ex: 'doorway-stretch', sets: [2, 2, 2, 2], reps: '30-40', rpe: [3, 3, 3, 3], rest: 10 },
      ],
    },
  ],
};
