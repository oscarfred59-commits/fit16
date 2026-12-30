import type { Joint } from '../data/types';

export const jointNames: Record<Joint, string> = {
  shoulder: 'Shoulder', elbow: 'Elbow', wrist: 'Wrist', neck: 'Neck', back: 'Lower back', hip: 'Hip', knee: 'Knee', ankle: 'Ankle',
};

export const rpeText: Record<number, string> = {
  6: 'Easy: 4 or more reps left', 7: 'Moderate: 3 reps left', 8: 'Hard: 2 reps left', 9: 'Very hard: 1 rep left', 10: 'Nothing left',
};
