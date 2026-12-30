import type { Exercise } from '../types';

export const core: Exercise[] = [
  {
    id: 'plank', name: 'Plank', kind: 'time', pattern: 'core',
    equipment: 'Mat', muscles: 'Stomach, shoulders', joints: ['shoulder'], step: 5,
    alts: { busy: 'pallof-press', pain: 'dead-bug' },
    cues: [
      'Elbows under your shoulders, body in a straight line.',
      'Squeeze your glutes and tuck your hips slightly.',
      'Push the floor away with your forearms.',
      'Breathe slowly the whole time.',
    ],
    mistakes: ['Hips sagging towards the floor.', 'Holding your breath.'],
  },
  {
    id: 'side-plank', name: 'Side plank', kind: 'time', pattern: 'core',
    equipment: 'Mat', muscles: 'Side stomach, hips', joints: ['shoulder'], step: 5, loadNote: 'each side',
    alts: { busy: 'farmer-carry', pain: 'pallof-press' },
    cues: [
      'Elbow directly under your shoulder.',
      'Stack your feet, or bend your knees to make it easier.',
      'Lift your hips until your body is straight.',
      'Keep your chest open and breathe.',
    ],
    mistakes: ['Hips dropping or rolling backwards.', 'Shoulder sinking towards the ear.'],
  },
  {
    id: 'dead-bug', name: 'Dead bug', kind: 'bodyweight', pattern: 'core',
    equipment: 'Mat', muscles: 'Deep stomach muscles', joints: [], step: 0, loadNote: 'each side',
    alts: { busy: 'bird-dog', pain: 'pallof-press' },
    cues: [
      'Lie on your back, arms up, knees bent above your hips.',
      'Press your lower back into the floor and keep it there.',
      'Lower the opposite arm and leg slowly while breathing out.',
      'Return and change sides.',
    ],
    mistakes: ['Lower back lifting off the floor.', 'Moving too fast.'],
  },
  {
    id: 'bird-dog', name: 'Bird dog', kind: 'bodyweight', pattern: 'core',
    equipment: 'Mat', muscles: 'Lower back, stomach, glutes', joints: ['wrist', 'knee'], step: 0, loadNote: 'each side',
    alts: { busy: 'pallof-press', pain: 'dead-bug' },
    cues: [
      'Hands under your shoulders, knees under your hips.',
      'Tighten your stomach as if someone will push you.',
      'Reach the opposite arm and leg out long, not high.',
      'Hold for 2 seconds, then change sides.',
    ],
    mistakes: ['Arching the back by lifting the leg too high.', 'Hips twisting to one side.'],
  },
  {
    id: 'pallof-press', name: 'Pallof press', kind: 'load', pattern: 'core',
    equipment: 'Cable at chest height', muscles: 'Stomach, side stomach', joints: [], step: 2.5, loadNote: 'each side',
    alts: { busy: 'side-plank', pain: 'dead-bug' },
    cues: [
      'Stand side-on to the cable with the handle at your chest.',
      'Feet shoulder-width, knees soft, stomach tight.',
      'Press your hands straight out and hold for 2 seconds.',
      'Do not let the cable turn your body.',
    ],
    mistakes: ['Rotating towards the machine.', 'Standing too close, so there is no tension.'],
  },
  {
    id: 'farmer-carry', name: 'Farmer carry', kind: 'time', pattern: 'core',
    equipment: 'Two dumbbells or kettlebells', muscles: 'Grip, stomach, upper back', joints: ['wrist', 'shoulder'], step: 5,
    alts: { busy: 'plank', pain: 'pallof-press' },
    cues: [
      'Pick the weights up with a flat back.',
      'Stand tall with your shoulders back.',
      'Walk with short, even steps.',
      'Keep your stomach tight and breathe normally.',
    ],
    mistakes: ['Leaning to one side.', 'Rushing with long steps.'],
  },
];
