import type { Exercise } from '../types';

export const cardio: Exercise[] = [
  {
    id: 'stationary-bike', name: 'Stationary bike', kind: 'cardio', pattern: 'cardio',
    equipment: 'Bike', muscles: 'Heart, thighs', joints: ['knee'], step: 0,
    alts: { busy: 'elliptical', pain: 'incline-walk' },
    cues: [
      'Set the saddle at hip height when you stand next to it.',
      'Keep a slight bend in your knee at the bottom of the pedal stroke.',
      'Relax your shoulders and hold the handles lightly.',
      'Pedal at 75 to 90 turns a minute with light to medium resistance.',
    ],
    mistakes: ['Saddle too low, which loads the knees.', 'Resistance so high that you rock from side to side.'],
  },
  {
    id: 'incline-walk', name: 'Incline treadmill walk', kind: 'cardio', pattern: 'cardio',
    equipment: 'Treadmill', muscles: 'Heart, glutes, calves', joints: ['ankle', 'back'], step: 0,
    alts: { busy: 'elliptical', pain: 'stationary-bike' },
    cues: [
      'Start flat for 3 minutes, then raise the incline to 4 to 8 percent.',
      'Walk at 4.5 to 5.5 km/h. No running.',
      'Stand tall with your hands off the rails.',
      'Lower the incline if your lower back or calves get tight.',
    ],
    mistakes: ['Holding the rails and leaning back.', 'Starting with a very steep incline.'],
  },
  {
    id: 'elliptical', name: 'Elliptical', kind: 'cardio', pattern: 'cardio',
    equipment: 'Elliptical trainer', muscles: 'Heart, whole body', joints: ['hip'], step: 0,
    alts: { busy: 'incline-walk', pain: 'stationary-bike' },
    cues: [
      'Stand tall with your whole foot on the pedals.',
      'Push and pull the handles gently.',
      'Keep a smooth rhythm of 120 to 150 steps a minute.',
      'Add resistance before you add speed.',
    ],
    mistakes: ['Leaning on the handles.', 'Going up on your toes, which tires the calves.'],
  },
  {
    id: 'rower', name: 'Rowing machine', kind: 'cardio', pattern: 'cardio',
    equipment: 'Rower', muscles: 'Heart, legs, back', joints: ['back', 'knee'], step: 0,
    alts: { busy: 'stationary-bike', pain: 'elliptical' },
    cues: [
      'Push with your legs first, then lean back, then pull.',
      'Return in the opposite order: arms, body, legs.',
      'Keep your back straight and your stomach tight.',
      'Stay at 20 to 26 strokes a minute.',
    ],
    mistakes: ['Pulling with the arms before the legs push.', 'Rounding the lower back at the front.'],
  },
  {
    id: 'outdoor-walk', name: 'Outdoor walk', kind: 'cardio', pattern: 'cardio',
    equipment: 'Comfortable shoes', muscles: 'Heart, legs', joints: ['ankle'], step: 0,
    alts: { busy: 'incline-walk', pain: 'stationary-bike' },
    cues: [
      'Walk tall and look ahead, not at your phone.',
      'Take short, quick steps and land softly on your heel.',
      'Swing your arms naturally.',
      'You should be able to talk in full sentences.',
    ],
    mistakes: ['Taking very long steps.', 'Wearing old or flat shoes for long walks.'],
  },
];
