import type { Phase } from '../types';

// Weeks 9 to 12. Values in [a, b, c, d] are for weeks 9, 10, 11 and 12. Week 12 is lighter.
export const phase3: Phase = {
  number: 3,
  name: 'Strength',
  goal: 'Heavier weights and longer rests on the big lifts. This tells your body to keep its muscle.',
  weeks: [9, 10, 11, 12],
  sessions: [
    {
      id: 'upper-a', name: 'Upper A', focus: 'Heavy press and row, then shoulders and arms', kind: 'lift', warmup: 'upper', cooldown: 'upper',
      rows: [
        { ex: 'barbell-bench-press', sets: [3, 4, 4, 2], reps: '6-8', rpe: [7.5, 8, 8, 6], rest: 150 },
        { ex: 'seated-cable-row', sets: [3, 4, 4, 2], reps: '6-8', rpe: [7.5, 8, 8, 6], rest: 120 },
        { ex: 'landmine-press', sets: [3, 3, 3, 2], reps: '8-10', rpe: [7.5, 8, 8, 6], rest: 75 },
        { ex: 'lat-pulldown', sets: [3, 3, 3, 2], reps: '8-10', rpe: [7.5, 8, 8, 6], rest: 90 },
        { ex: 'cable-lateral-raise', sets: [2, 3, 3, 2], reps: '10-12', rpe: [7.5, 8, 8, 6], rest: 45 },
        { ex: 'triceps-pushdown', sets: [2, 3, 3, 2], reps: '8-10', rpe: [7.5, 8, 8, 6], rest: 60 },
      ],
    },
    {
      id: 'lower-a', name: 'Lower A', focus: 'Heavy squat and hinge, then legs and core', kind: 'lift', warmup: 'lower', cooldown: 'lower',
      rows: [
        { ex: 'back-squat', sets: [3, 4, 4, 2], reps: '6-8', rpe: [7, 7.5, 8, 6], rest: 150 },
        { ex: 'barbell-rdl', sets: [3, 3, 3, 2], reps: '6-8', rpe: [7, 7.5, 8, 6], rest: 135 },
        { ex: 'leg-extension', sets: [2, 3, 3, 2], reps: '10-12', rpe: [7.5, 8, 8, 6], rest: 75 },
        { ex: 'lying-leg-curl', sets: [2, 3, 3, 2], reps: '8-10', rpe: [7.5, 8, 8, 6], rest: 75 },
        { ex: 'standing-calf-raise', sets: [3, 3, 3, 2], reps: '8-10', rpe: [7.5, 8, 8, 6], rest: 60 },
        { ex: 'pallof-press', sets: [2, 2, 2, 2], reps: '10-12', rpe: [7, 7, 7.5, 6], rest: 45 },
      ],
    },
    {
      id: 'cardio-core', name: 'Easy cardio + core', focus: 'Easy heart work and a strong stomach', kind: 'cardio', warmup: 'cardio', cooldown: 'cardio',
      cardio: [
        { type: 'easy', ex: 'stationary-bike', minutes: 35, rpe: 4 },
        { type: 'easy', ex: 'elliptical', minutes: 40, rpe: 4 },
        { type: 'easy', ex: 'incline-walk', minutes: 40, rpe: 4 },
        { type: 'easy', ex: 'stationary-bike', minutes: 25, rpe: 3 },
      ],
      rows: [
        { ex: 'plank', sets: [3, 3, 3, 2], reps: '40-60', rpe: [7, 7, 7.5, 6], rest: 45 },
        { ex: 'dead-bug', sets: [3, 3, 3, 2], reps: '10-12', rpe: [7, 7, 7.5, 6], rest: 45 },
        { ex: 'farmer-carry', sets: [3, 3, 3, 2], reps: '30-40', rpe: [7, 7, 7.5, 6], rest: 60 },
        { ex: 'side-plank', sets: [2, 2, 3, 2], reps: '25-40', rpe: [7, 7, 7.5, 6], rest: 45 },
      ],
    },
    {
      id: 'upper-b', name: 'Upper B', focus: 'Upper chest, back, rear shoulders and arms', kind: 'lift', warmup: 'upper', cooldown: 'upper',
      rows: [
        { ex: 'incline-db-press', sets: [3, 3, 4, 2], reps: '6-8', rpe: [7.5, 8, 8, 6], rest: 120 },
        { ex: 'one-arm-db-row', sets: [3, 3, 4, 2], reps: '6-8', rpe: [7.5, 8, 8, 6], rest: 75 },
        { ex: 'machine-shoulder-press', sets: [3, 3, 3, 2], reps: '8-10', rpe: [7.5, 8, 8, 6], rest: 90 },
        { ex: 'neutral-pulldown', sets: [3, 3, 3, 2], reps: '8-10', rpe: [7.5, 8, 8, 6], rest: 90 },
        { ex: 'face-pull', sets: [2, 3, 3, 2], reps: '12-15', rpe: [7, 7.5, 8, 6], rest: 60 },
        { ex: 'db-curl', sets: [2, 3, 3, 2], reps: '8-10', rpe: [7.5, 8, 8, 6], rest: 60 },
        { ex: 'overhead-cable-extension', sets: [2, 2, 3, 2], reps: '10-12', rpe: [7.5, 8, 8, 6], rest: 60 },
      ],
    },
    {
      id: 'lower-b', name: 'Lower B', focus: 'Deadlift and glutes, then single-leg work', kind: 'lift', warmup: 'lower', cooldown: 'lower',
      rows: [
        { ex: 'trap-bar-deadlift', sets: [3, 3, 4, 2], reps: '5-6', rpe: [7, 7.5, 8, 6], rest: 150 },
        { ex: 'leg-press', sets: [3, 3, 3, 2], reps: '8-10', rpe: [7.5, 8, 8, 6], rest: 120 },
        { ex: 'hip-thrust', sets: [2, 3, 3, 2], reps: '8-10', rpe: [7.5, 8, 8, 6], rest: 105 },
        { ex: 'reverse-lunge', sets: [2, 2, 2, 2], reps: '8-10', rpe: [7, 7.5, 7.5, 6], rest: 90 },
        { ex: 'seated-leg-curl', sets: [2, 3, 3, 2], reps: '10-12', rpe: [7.5, 8, 8, 6], rest: 75 },
        { ex: 'seated-calf-raise', sets: [2, 3, 3, 2], reps: '10-12', rpe: [7.5, 8, 8, 6], rest: 60 },
      ],
    },
    {
      id: 'cardio', name: 'Cardio intervals', focus: 'Longer efforts with easy recovery', kind: 'cardio', warmup: 'cardio', cooldown: 'cardio',
      cardio: [
        { type: 'intervals', ex: 'stationary-bike', minutes: 32, rpe: 7, rounds: 5, workSec: 120, easySec: 120 },
        { type: 'intervals', ex: 'rower', minutes: 36, rpe: 7, rounds: 6, workSec: 120, easySec: 120 },
        { type: 'intervals', ex: 'elliptical', minutes: 37, rpe: 7.5, rounds: 5, workSec: 180, easySec: 120 },
        { type: 'easy', ex: 'incline-walk', minutes: 30, rpe: 4 },
      ],
      rows: [],
    },
    {
      id: 'walk-mobility', name: 'Walk + mobility', focus: 'Recover, loosen up and do your weekly check-in', kind: 'recovery', warmup: 'none', cooldown: 'none',
      cardio: [
        { type: 'easy', ex: 'outdoor-walk', minutes: 45, rpe: 3 },
        { type: 'easy', ex: 'outdoor-walk', minutes: 50, rpe: 3 },
        { type: 'easy', ex: 'outdoor-walk', minutes: 50, rpe: 3 },
        { type: 'easy', ex: 'outdoor-walk', minutes: 40, rpe: 3 },
      ],
      rows: [
        { ex: 'childs-pose', sets: [2, 2, 2, 1], reps: '40-60', rpe: [3, 3, 3, 3], rest: 10 },
        { ex: 'open-book', sets: [2, 2, 2, 1], reps: '30-40', rpe: [3, 3, 3, 3], rest: 10 },
        { ex: 'hip-flexor-stretch', sets: [2, 2, 2, 1], reps: '30-40', rpe: [3, 3, 3, 3], rest: 10 },
        { ex: 'hamstring-stretch', sets: [2, 2, 2, 1], reps: '30-40', rpe: [3, 3, 3, 3], rest: 10 },
        { ex: 'ankle-mobility', sets: [1, 1, 1, 1], reps: '30-40', rpe: [3, 3, 3, 3], rest: 10 },
        { ex: 'doorway-stretch', sets: [2, 2, 2, 1], reps: '30-40', rpe: [3, 3, 3, 3], rest: 10 },
      ],
    },
  ],
};
