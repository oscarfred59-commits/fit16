import type { Phase } from '../types';

// Weeks 1 to 4. Values in [a, b, c, d] are for weeks 1, 2, 3 and 4. Week 4 is lighter.
export const phase1: Phase = {
  number: 1,
  name: 'Rebuild',
  goal: 'Learn clean technique again and let your joints adapt. Low impact only: no running and no jumping.',
  weeks: [1, 2, 3, 4],
  sessions: [
    {
      id: 'upper-a', name: 'Upper A', focus: 'Chest, back, shoulders and arms', kind: 'lift', warmup: 'upper', cooldown: 'upper',
      rows: [
        { ex: 'machine-chest-press', sets: [2, 3, 3, 2], reps: '10-12', rpe: [6, 6.5, 7, 6], rest: 90 },
        { ex: 'lat-pulldown', sets: [2, 3, 3, 2], reps: '10-12', rpe: [6, 6.5, 7, 6], rest: 90 },
        { ex: 'machine-shoulder-press', sets: [2, 3, 3, 2], reps: '10-12', rpe: [6, 6.5, 7, 6], rest: 90 },
        { ex: 'seated-cable-row', sets: [2, 3, 3, 2], reps: '10-12', rpe: [6, 6.5, 7, 6], rest: 90 },
        { ex: 'db-lateral-raise', sets: [2, 2, 3, 2], reps: '12-15', rpe: [6, 6.5, 7, 6], rest: 60 },
        { ex: 'triceps-pushdown', sets: [2, 2, 3, 2], reps: '12-15', rpe: [6, 6.5, 7, 6], rest: 60 },
        { ex: 'db-curl', sets: [2, 2, 3, 2], reps: '12-15', rpe: [6, 6.5, 7, 6], rest: 60 },
      ],
    },
    {
      id: 'lower-a', name: 'Lower A', focus: 'Thighs, hamstrings, calves and core', kind: 'lift', warmup: 'lower', cooldown: 'lower',
      rows: [
        { ex: 'leg-press', sets: [2, 3, 3, 2], reps: '10-12', rpe: [6, 6.5, 7, 6], rest: 120 },
        { ex: 'db-rdl', sets: [2, 3, 3, 2], reps: '10-12', rpe: [6, 6.5, 7, 6], rest: 120 },
        { ex: 'leg-extension', sets: [2, 2, 3, 2], reps: '12-15', rpe: [6, 6.5, 7, 6], rest: 75 },
        { ex: 'lying-leg-curl', sets: [2, 2, 3, 2], reps: '12-15', rpe: [6, 6.5, 7, 6], rest: 75 },
        { ex: 'standing-calf-raise', sets: [2, 3, 3, 2], reps: '12-15', rpe: [6, 6.5, 7, 6], rest: 60 },
        { ex: 'pallof-press', sets: [2, 2, 3, 2], reps: '10-12', rpe: [6, 6, 7, 6], rest: 45 },
      ],
    },
    {
      id: 'cardio-core', name: 'Easy cardio + core', focus: 'Easy heart work and a strong stomach', kind: 'cardio', warmup: 'cardio', cooldown: 'cardio',
      cardio: [
        { type: 'easy', ex: 'stationary-bike', minutes: 25, rpe: 4 },
        { type: 'easy', ex: 'stationary-bike', minutes: 30, rpe: 4 },
        { type: 'easy', ex: 'stationary-bike', minutes: 35, rpe: 4 },
        { type: 'easy', ex: 'stationary-bike', minutes: 25, rpe: 3 },
      ],
      rows: [
        { ex: 'dead-bug', sets: [2, 2, 3, 2], reps: '6-8', rpe: [6, 6, 7, 6], rest: 45 },
        { ex: 'plank', sets: [2, 2, 3, 2], reps: '20-30', rpe: [6, 6, 7, 6], rest: 45 },
        { ex: 'bird-dog', sets: [2, 2, 3, 2], reps: '6-8', rpe: [6, 6, 7, 6], rest: 45 },
        { ex: 'side-plank', sets: [2, 2, 2, 2], reps: '15-25', rpe: [6, 6, 7, 6], rest: 45 },
      ],
    },
    {
      id: 'upper-b', name: 'Upper B', focus: 'Upper chest, back, rear shoulders and arms', kind: 'lift', warmup: 'upper', cooldown: 'upper',
      rows: [
        { ex: 'incline-db-press', sets: [2, 3, 3, 2], reps: '10-12', rpe: [6, 6.5, 7, 6], rest: 90 },
        { ex: 'machine-row', sets: [2, 3, 3, 2], reps: '10-12', rpe: [6, 6.5, 7, 6], rest: 90 },
        { ex: 'neutral-pulldown', sets: [2, 3, 3, 2], reps: '10-12', rpe: [6, 6.5, 7, 6], rest: 90 },
        { ex: 'pec-deck', sets: [2, 2, 3, 2], reps: '12-15', rpe: [6, 6.5, 7, 6], rest: 60 },
        { ex: 'face-pull', sets: [2, 2, 3, 2], reps: '12-15', rpe: [6, 6.5, 7, 6], rest: 60 },
        { ex: 'hammer-curl', sets: [2, 2, 3, 2], reps: '12-15', rpe: [6, 6.5, 7, 6], rest: 60 },
        { ex: 'overhead-cable-extension', sets: [2, 2, 3, 2], reps: '12-15', rpe: [6, 6.5, 7, 6], rest: 60 },
      ],
    },
    {
      id: 'lower-b', name: 'Lower B', focus: 'Glutes, thighs, hamstrings and lower back', kind: 'lift', warmup: 'lower', cooldown: 'lower',
      rows: [
        { ex: 'goblet-squat', sets: [2, 3, 3, 2], reps: '10-12', rpe: [6, 6.5, 7, 6], rest: 120 },
        { ex: 'hip-thrust', sets: [2, 3, 3, 2], reps: '10-12', rpe: [6, 6.5, 7, 6], rest: 120 },
        { ex: 'step-up', sets: [2, 2, 3, 2], reps: '8-10', rpe: [6, 6, 7, 6], rest: 90 },
        { ex: 'seated-leg-curl', sets: [2, 2, 3, 2], reps: '12-15', rpe: [6, 6.5, 7, 6], rest: 75 },
        { ex: 'seated-calf-raise', sets: [2, 3, 3, 2], reps: '12-15', rpe: [6, 6.5, 7, 6], rest: 60 },
        { ex: 'back-extension', sets: [2, 2, 2, 2], reps: '10-12', rpe: [6, 6, 7, 6], rest: 60 },
      ],
    },
    {
      id: 'cardio', name: 'Cardio', focus: 'Steady, low-impact cardio', kind: 'cardio', warmup: 'cardio', cooldown: 'cardio',
      cardio: [
        { type: 'easy', ex: 'incline-walk', minutes: 30, rpe: 4 },
        { type: 'easy', ex: 'elliptical', minutes: 35, rpe: 5 },
        { type: 'easy', ex: 'incline-walk', minutes: 40, rpe: 5 },
        { type: 'easy', ex: 'elliptical', minutes: 30, rpe: 4 },
      ],
      rows: [],
    },
    {
      id: 'walk-mobility', name: 'Walk + mobility', focus: 'Recover, loosen up and do your weekly check-in', kind: 'recovery', warmup: 'none', cooldown: 'none',
      cardio: [
        { type: 'easy', ex: 'outdoor-walk', minutes: 30, rpe: 3 },
        { type: 'easy', ex: 'outdoor-walk', minutes: 35, rpe: 3 },
        { type: 'easy', ex: 'outdoor-walk', minutes: 40, rpe: 3 },
        { type: 'easy', ex: 'outdoor-walk', minutes: 30, rpe: 3 },
      ],
      rows: [
        { ex: 'cat-cow', sets: [1, 2, 2, 1], reps: '40-60', rpe: [3, 3, 3, 3], rest: 10 },
        { ex: 'open-book', sets: [1, 2, 2, 1], reps: '30-40', rpe: [3, 3, 3, 3], rest: 10 },
        { ex: 'hip-flexor-stretch', sets: [1, 2, 2, 1], reps: '30-40', rpe: [3, 3, 3, 3], rest: 10 },
        { ex: 'hamstring-stretch', sets: [1, 2, 2, 1], reps: '30-40', rpe: [3, 3, 3, 3], rest: 10 },
        { ex: 'ankle-mobility', sets: [1, 1, 1, 1], reps: '30-40', rpe: [3, 3, 3, 3], rest: 10 },
        { ex: 'doorway-stretch', sets: [1, 2, 2, 1], reps: '30-40', rpe: [3, 3, 3, 3], rest: 10 },
      ],
    },
  ],
};
