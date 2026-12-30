import type { Exercise } from '../types';

export const mobility: Exercise[] = [
  {
    id: 'cat-cow', name: 'Cat-cow', kind: 'mobility', pattern: 'mobility',
    equipment: 'Mat', muscles: 'Spine', joints: ['wrist'], step: 0,
    alts: { busy: 'open-book', pain: 'childs-pose' },
    cues: [
      'Hands under your shoulders, knees under your hips.',
      'Breathe in, lower your belly and look slightly up.',
      'Breathe out, round your back and tuck your chin.',
      'Move slowly through the whole spine.',
    ],
    mistakes: ['Moving only the neck.', 'Rushing instead of following your breath.'],
  },
  {
    id: 'childs-pose', name: 'Child’s pose', kind: 'mobility', pattern: 'mobility',
    equipment: 'Mat', muscles: 'Back, hips, shoulders', joints: ['knee'], step: 0,
    alts: { busy: 'cat-cow', pain: 'open-book' },
    cues: [
      'Kneel and sit back towards your heels.',
      'Reach your arms long in front of you.',
      'Let your forehead rest on the mat.',
      'Breathe deeply into your lower back.',
    ],
    mistakes: ['Forcing the hips down when the knees hurt.', 'Holding tension in the shoulders.'],
  },
  {
    id: 'open-book', name: 'Open book rotation', kind: 'mobility', pattern: 'mobility',
    equipment: 'Mat', muscles: 'Upper back, chest', joints: [], step: 0, loadNote: 'each side',
    alts: { busy: 'cat-cow', pain: 'doorway-stretch' },
    cues: [
      'Lie on your side with knees bent and arms straight in front.',
      'Keep your knees together on the floor.',
      'Open your top arm across your body and follow it with your eyes.',
      'Breathe out at the end, then come back slowly.',
    ],
    mistakes: ['Knees lifting or sliding apart.', 'Forcing the arm to the floor.'],
  },
  {
    id: 'hip-flexor-stretch', name: 'Half-kneeling hip flexor stretch', kind: 'mobility', pattern: 'mobility',
    equipment: 'Mat', muscles: 'Front of the hips', joints: ['knee'], step: 0, loadNote: 'each side',
    alts: { busy: 'hamstring-stretch', pain: 'figure-four' },
    cues: [
      'Kneel on one knee with a pad under it.',
      'Squeeze the glute of the back leg.',
      'Move your hips forward a little, chest tall.',
      'Feel the stretch at the front of the back hip.',
    ],
    mistakes: ['Arching the lower back.', 'Leaning forward instead of moving the hips.'],
  },
  {
    id: 'figure-four', name: 'Figure-four glute stretch', kind: 'mobility', pattern: 'mobility',
    equipment: 'Mat', muscles: 'Glutes, outer hips', joints: [], step: 0, loadNote: 'each side',
    alts: { busy: 'hip-flexor-stretch', pain: 'childs-pose' },
    cues: [
      'Lie on your back and cross one ankle over the other knee.',
      'Hold behind the thigh of the lower leg.',
      'Pull gently towards you.',
      'Keep your head and shoulders relaxed on the floor.',
    ],
    mistakes: ['Pulling on the knee joint.', 'Lifting the head and tensing the neck.'],
  },
  {
    id: 'hamstring-stretch', name: 'Lying hamstring stretch', kind: 'mobility', pattern: 'mobility',
    equipment: 'Mat, strap or towel', muscles: 'Back of the thighs', joints: [], step: 0, loadNote: 'each side',
    alts: { busy: 'figure-four', pain: 'childs-pose' },
    cues: [
      'Lie on your back with a strap or towel around one foot.',
      'Keep the other leg on the floor, bent if needed.',
      'Raise the leg until you feel a mild stretch.',
      'Hold still and breathe slowly.',
    ],
    mistakes: ['Bouncing.', 'Pulling into pain or tingling.'],
  },
  {
    id: 'ankle-mobility', name: 'Knee-to-wall ankle stretch', kind: 'mobility', pattern: 'mobility',
    equipment: 'Wall', muscles: 'Ankles, calves', joints: ['ankle'], step: 0, loadNote: 'each side',
    alts: { busy: 'calf-stretch', pain: 'hamstring-stretch' },
    cues: [
      'Stand facing a wall with one foot about 8 cm away.',
      'Keep your heel flat on the floor.',
      'Move your knee forward to touch the wall.',
      'Move the foot back a little when it gets easy.',
    ],
    mistakes: ['Heel lifting off the floor.', 'Knee falling inwards.'],
  },
  {
    id: 'calf-stretch', name: 'Wall calf stretch', kind: 'mobility', pattern: 'mobility',
    equipment: 'Wall', muscles: 'Calves', joints: [], step: 0, loadNote: 'each side',
    alts: { busy: 'ankle-mobility', pain: 'hamstring-stretch' },
    cues: [
      'Hands on the wall, one foot behind you.',
      'Keep the back leg straight and the heel down.',
      'Point the back toes straight at the wall.',
      'Lean forward until the calf stretches.',
    ],
    mistakes: ['Turning the back foot out.', 'Letting the heel come up.'],
  },
  {
    id: 'doorway-stretch', name: 'Doorway chest stretch', kind: 'mobility', pattern: 'mobility',
    equipment: 'Doorway or gym rack', muscles: 'Chest, front shoulders', joints: ['shoulder'], step: 0,
    alts: { busy: 'childs-pose', pain: 'open-book' },
    cues: [
      'Put your forearms on the door frame, elbows at shoulder height.',
      'Step one foot through the doorway.',
      'Keep your ribs down and your shoulders low.',
      'Lean forward gently until your chest stretches.',
    ],
    mistakes: ['Arching the back to go further.', 'Pushing into shoulder pain.'],
  },
];
