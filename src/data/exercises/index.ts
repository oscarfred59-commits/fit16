import type { Exercise } from '../types';
import { upper } from './upper';
import { lower } from './lower';
import { core } from './core';
import { cardio } from './cardio';
import { mobility } from './mobility';

export const exercises: Exercise[] = [...upper, ...lower, ...core, ...cardio, ...mobility];

export const exerciseById: Record<string, Exercise> = Object.fromEntries(exercises.map((e) => [e.id, e]));

export function getExercise(id: string): Exercise {
  const e = exerciseById[id];
  if (!e) throw new Error(`Unknown exercise: ${id}`);
  return e;
}
