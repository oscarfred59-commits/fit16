import type { Phase } from '../types';
import { phase1 } from './phase1';
import { phase2 } from './phase2';
import { phase3 } from './phase3';
import { phase4 } from './phase4';

export { weeks } from './weeks';
export { routines } from './warmups';
export const phases: Phase[] = [phase1, phase2, phase3, phase4];

/** First day of the program. It must be a Monday. */
export const PROGRAM_START = '2027-01-04';
export const PROGRAM_WEEKS = 16;
