import type { Phase } from '../types';

// Weeks 5 to 8. Values in [a, b, c, d] are for weeks 5, 6, 7 and 8. Week 8 is lighter.
export const phase2: Phase = {
  number: 2,
  name: 'Build',
  goal: 'More sets and dumbbell work. Short intervals start on Saturday, on low-impact machines.',
  weeks: [5, 6, 7, 8],
  sessions: [
    {
      id: 'upper-a', name: 'Upper A', focus: 'Chest, back, shoulders and arms', kind: 'lift', warmup: 'upper', cooldown: 'upper',
      rows: [
        { ex: 'db-bench-press', sets: [3, 3, 4, 2], reps: '8-10', rpe: [7, 7.5, 8, 6], rest: 105 },
        { ex: 'seated-cable-row', sets: [3, 3, 4, 2], reps: '8-10', rpe: [7, 7.5, 8, 6], rest: 105 },
        { ex: 'db-shoulder-press', sets: [3, 3, 3, 2], reps: '8-10', rpe: [7, 7.5, 8, 6], rest: 90 },
        { ex: 'lat-pulldown', sets: [3, 3, 3, 2], reps: '10-12', rpe: [7, 7.5, 8, 6], rest: 90 },
        { ex: 'db-lateral-raise', sets: [3, 3, 3, 2], reps: '12-15', rpe: [7, 7.5, 8, 6], rest: 60 },
        { ex: 'triceps-pushdown', sets: [2, 3, 3, 2], reps: '10-12', rpe: [7, 7.5, 8, 6], rest: 60 },
        { ex: 'cable-curl', sets: [2, 3, 3, 2], reps: '10-12', rpe: [7, 7.5, 8, 6], rest: 60 },
      ],
    },
    {
      id: 'lower-a', name: 'Lower A', focus: 'Thighs, hamstrings, calves and grip', kind: 'lift', warmup: 'lower', cooldown: 'lower',
      rows: [
        { ex: 'hack-squat', sets: [3, 3, 4, 2], reps: '8-10', rpe: [7, 7.5, 8, 6], rest: 120 },
        { ex: 'db-rdl', sets: [3, 3, 4, 2], reps: '8-10', rpe: [7, 7.5, 8, 6], rest: 120 },
        { ex: 'leg-extension', sets: [2, 3, 3, 2], reps: '10-12', rpe: [7, 7.5, 8, 6], rest: 75 },
        { ex: 'lying-leg-curl', sets: [3, 3, 3, 2], reps: '10-12', rpe: [7, 7.5, 8, 6], rest: 75 },
        { ex: 'standing-calf-raise', sets: [3, 3, 3, 2], reps: '10-12', rpe: [7, 7.5, 8, 6], rest: 60 },
        { ex: 'farmer-carry', sets: [2, 3, 3, 2], reps: '30-40', rpe: [7, 7, 7.5, 6], rest: 60 },
      ],
    },
    {
      id: 'cardio-core', name: 'Easy cardio + core', focus: 'Easy heart work and a strong stomach', kind: 'cardio', warmup: 'cardio', cooldown: 'cardio',
      cardio: [
        { type: 'easy', ex: 'elliptical', minutes: 30, rpe: 4 },
        { type: 'easy', ex: 'stationary-bike', minutes: 35, rpe: 4 },
        { type: 'easy', ex: 'elliptical', minutes: 40, rpe: 4 },
        { type: 'easy', ex: 'stationary-bike', minutes: 25, rpe: 3 },
      ],
      rows: [
        { ex: 'dead-bug', sets: [2, 3, 3, 2], reps: '8-10', rpe: [7, 7, 7, 6], rest: 45 },
        { ex: 'plank', sets: [3, 3, 3, 2], reps: '30-45', rpe: [7, 7, 7, 6], rest: 45 },
        { ex: 'pallof-press', sets: [2, 3, 3, 2], reps: '10-12', rpe: [7, 7, 7, 6], rest: 45 },
        { ex: 'side-plank', sets: [2, 2, 3, 2], reps: '20-30', rpe: [7, 7, 7, 6], rest: 45 },
      ],
    },
    {
      id: 'upper-b', name: 'Upper B', focus: 'Upper chest, back, rear shoulders and arms', kind: 'lift', warmup: 'upper', cooldown: 'upper',
      rows: [
        { ex: 'incline-db-press', sets: [3, 3, 4, 2], reps: '8-10', rpe: [7, 7.5, 8, 6], rest: 105 },
        { ex: 'one-arm-db-row', sets: [3, 3, 3, 2], reps: '8-10', rpe: [7, 7.5, 8, 6], rest: 75 },
        { ex: 'neutral-pulldown', sets: [3, 3, 3, 2], reps: '10-12', rpe: [7, 7.5, 8, 6], rest: 90 },
        { ex: 'cable-fly', sets: [2, 3, 3, 2], reps: '12-15', rpe: [7, 7.5, 8, 6], rest: 60 },
        { ex: 'reverse-pec-deck', sets: [3, 3, 3, 2], reps: '12-15', rpe: [7, 7.5, 8, 6], rest: 60 },
        { ex: 'hammer-curl', sets: [2, 3, 3, 2], reps: '10-12', rpe: [7, 7.5, 8, 6], rest: 60 },
        { ex: 'overhead-cable-extension', sets: [2, 3, 3, 2], reps: '10-12', rpe: [7, 7.5, 8, 6], rest: 60 },
      ],
    },
    {
      id: 'lower-b', name: 'Lower B', focus: 'Glutes, thighs, hamstrings and lower back', kind: 'lift', warmup: 'lower', cooldown: 'lower',
      rows: [
        { ex: 'hip-thrust', sets: [3, 3, 4, 2], reps: '8-10', rpe: [7, 7.5, 8, 6], rest: 120 },
        { ex: 'goblet-squat', sets: [3, 3, 3, 2], reps: '8-10', rpe: [7, 7.5, 8, 6], rest: 105 },
        { ex: 'split-squat', sets: [2, 3, 3, 2], reps: '8-10', rpe: [7, 7, 7.5, 6], rest: 90 },
        { ex: 'seated-leg-curl', sets: [3, 3, 3, 2], reps: '10-12', rpe: [7, 7.5, 8, 6], rest: 75 },
        { ex: 'seated-calf-raise', sets: [3, 3, 3, 2], reps: '12-15', rpe: [7, 7.5, 8, 6], rest: 60 },
        { ex: 'back-extension', sets: [2, 2, 3, 2], reps: '12-15', rpe: [7, 7, 7, 6], rest: 60 },
      ],
    },
    {
      id: 'cardio', name: 'Cardio intervals', focus: 'Short harder efforts with easy recovery', kind: 'cardio', warmup: 'cardio', cooldown: 'cardio',
      cardio: [
        { type: 'intervals', ex: 'stationary-bike', minutes: 30, rpe: 7, rounds: 6, workSec: 60, easySec: 120 },
        { type: 'intervals', ex: 'stationary-bike', minutes: 33, rpe: 7, rounds: 7, workSec: 60, easySec: 120 },
        { type: 'intervals', ex: 'elliptical', minutes: 32, rpe: 7.5, rounds: 8, workSec: 60, easySec: 90 },
        { type: 'easy', ex: 'incline-walk', minutes: 30, rpe: 4 },
      ],
      rows: [],
    },
    {
      id: 'walk-mobility', name: 'Walk + mobility', focus: 'Recover, loosen up and do your weekly check-in', kind: 'recovery', warmup: 'none', cooldown: 'none',
      cardio: [
        { type: 'easy', ex: 'outdoor-walk', minutes: 40, rpe: 3 },
        { type: 'easy', ex: 'outdoor-walk', minutes: 45, rpe: 3 },
        { type: 'easy', ex: 'outdoor-walk', minutes: 45, rpe: 3 },
        { type: 'easy', ex: 'outdoor-walk', minutes: 35, rpe: 3 },
      ],
      rows: [
        { ex: 'cat-cow', sets: [2, 2, 2, 1], reps: '40-60', rpe: [3, 3, 3, 3], rest: 10 },
        { ex: 'open-book', sets: [2, 2, 2, 1], reps: '30-40', rpe: [3, 3, 3, 3], rest: 10 },
        { ex: 'hip-flexor-stretch', sets: [2, 2, 2, 1], reps: '30-40', rpe: [3, 3, 3, 3], rest: 10 },
        { ex: 'figure-four', sets: [2, 2, 2, 1], reps: '30-40', rpe: [3, 3, 3, 3], rest: 10 },
        { ex: 'calf-stretch', sets: [1, 1, 1, 1], reps: '30-40', rpe: [3, 3, 3, 3], rest: 10 },
        { ex: 'doorway-stretch', sets: [2, 2, 2, 1], reps: '30-40', rpe: [3, 3, 3, 3], rest: 10 },
      ],
    },
  ],
};
