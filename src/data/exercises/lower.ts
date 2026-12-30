import type { Exercise } from '../types';

export const lower: Exercise[] = [
  // ---------- Squat ----------
  {
    id: 'leg-press', name: 'Leg press', kind: 'load', pattern: 'squat',
    equipment: 'Leg press machine', muscles: 'Thighs, glutes', joints: ['knee', 'hip'], step: 10, loadNote: 'plates added',
    alts: { busy: 'hack-squat', pain: 'hip-thrust' },
    cues: [
      'Feet shoulder-width in the middle of the plate.',
      'Keep your lower back and hips on the pad.',
      'Lower until your knees are at about 90 degrees.',
      'Push through your whole foot and stop just before locking your knees.',
    ],
    mistakes: ['Going so deep that your hips curl off the pad.', 'Locking the knees hard at the top.'],
  },
  {
    id: 'goblet-squat', name: 'Goblet squat', kind: 'load', pattern: 'squat',
    equipment: 'One dumbbell or kettlebell', muscles: 'Thighs, glutes, core', joints: ['knee', 'hip', 'ankle'], step: 2,
    alts: { busy: 'leg-press', pain: 'glute-bridge' },
    cues: [
      'Hold the dumbbell close to your chest with both hands.',
      'Feet slightly wider than your hips, toes a little out.',
      'Sit down between your knees with your chest up.',
      'Stand up by pushing the floor away, heels down.',
    ],
    mistakes: ['Heels lifting off the floor.', 'Knees falling inwards.'],
  },
  {
    id: 'hack-squat', name: 'Hack squat machine', kind: 'load', pattern: 'squat',
    equipment: 'Hack squat machine', muscles: 'Thighs, glutes', joints: ['knee', 'shoulder'], step: 5, loadNote: 'plates added',
    alts: { busy: 'leg-press', pain: 'hip-thrust' },
    cues: [
      'Shoulders under the pads, back flat, feet slightly forward.',
      'Release the safety and lower for 2 to 3 seconds.',
      'Go down until your thighs are about level with the plate.',
      'Drive up through the whole foot without locking your knees.',
    ],
    mistakes: ['Rising onto your toes.', 'Dropping fast into the bottom.'],
  },
  {
    id: 'back-squat', name: 'Barbell back squat', kind: 'load', pattern: 'squat',
    equipment: 'Squat rack with safety pins', muscles: 'Thighs, glutes, core', joints: ['knee', 'hip', 'back', 'ankle'], step: 5, loadNote: 'total with bar',
    alts: { busy: 'hack-squat', pain: 'leg-press' },
    cues: [
      'Set the safety pins just below your lowest position.',
      'Bar on your upper back, big breath, stomach tight.',
      'Sit down and slightly back, knees in line with your toes.',
      'Drive up with your chest and hips rising together.',
    ],
    mistakes: ['Hips shooting up first so the back does the work.', 'Knees collapsing inwards.'],
  },
  // ---------- Hinge ----------
  {
    id: 'db-rdl', name: 'Dumbbell Romanian deadlift', kind: 'load', pattern: 'hinge',
    equipment: 'Dumbbells', muscles: 'Hamstrings, glutes, back', joints: ['back', 'hip'], step: 2, loadNote: 'per hand',
    alts: { busy: 'cable-pull-through', pain: 'hip-thrust' },
    cues: [
      'Stand tall with soft knees and dumbbells on your thighs.',
      'Push your hips straight back, keeping your back flat.',
      'Slide the dumbbells down your legs to mid-shin.',
      'Squeeze your glutes to stand up tall.',
    ],
    mistakes: ['Rounding the back to reach lower.', 'Bending the knees and turning it into a squat.'],
  },
  {
    id: 'barbell-rdl', name: 'Barbell Romanian deadlift', kind: 'load', pattern: 'hinge',
    equipment: 'Barbell', muscles: 'Hamstrings, glutes, back', joints: ['back', 'hip'], step: 5, loadNote: 'total with bar',
    alts: { busy: 'db-rdl', pain: 'cable-pull-through' },
    cues: [
      'Start standing, bar against your thighs, shoulders back.',
      'Push your hips back and keep the bar touching your legs.',
      'Stop just below the knees, when your hamstrings feel tight.',
      'Drive your hips forward to stand. Do not lean back.',
    ],
    mistakes: ['Bar drifting away from the legs.', 'Lowering until the back rounds.'],
  },
  {
    id: 'trap-bar-deadlift', name: 'Trap bar deadlift', kind: 'load', pattern: 'hinge',
    equipment: 'Trap bar (hex bar)', muscles: 'Glutes, thighs, back', joints: ['back', 'hip', 'knee'], step: 5, loadNote: 'total with bar',
    alts: { busy: 'barbell-rdl', pain: 'hip-thrust' },
    cues: [
      'Stand in the centre with the handles beside your ankles.',
      'Hips back, chest up, arms long, big breath.',
      'Push the floor away and stand up tall.',
      'Lower with control along the same path.',
    ],
    mistakes: ['Jerking the bar off the floor with bent arms.', 'Rounding the lower back on tired reps.'],
  },
  {
    id: 'cable-pull-through', name: 'Cable pull-through', kind: 'load', pattern: 'hinge',
    equipment: 'Low cable, rope', muscles: 'Glutes, hamstrings', joints: ['hip'], step: 2.5,
    alts: { busy: 'db-rdl', pain: 'glute-bridge' },
    cues: [
      'Face away from the low cable with the rope between your legs.',
      'Step forward until the cable is tight.',
      'Push your hips back with a flat back and soft knees.',
      'Drive your hips forward and squeeze your glutes.',
    ],
    mistakes: ['Pulling with the arms.', 'Squatting down instead of moving the hips back.'],
  },
  {
    id: 'back-extension', name: 'Back extension', kind: 'bodyweight', pattern: 'hinge',
    equipment: '45-degree back extension bench', muscles: 'Lower back, glutes, hamstrings', joints: ['back'], step: 0,
    alts: { busy: 'cable-pull-through', pain: 'glute-bridge' },
    cues: [
      'Set the pad just below your hip bones.',
      'Cross your arms and keep your neck neutral.',
      'Bend at the hips with a flat back.',
      'Come up until your body is in a straight line, no higher.',
    ],
    mistakes: ['Over-arching at the top.', 'Moving fast and using momentum.'],
  },
  // ---------- Glutes ----------
  {
    id: 'hip-thrust', name: 'Barbell hip thrust', kind: 'load', pattern: 'glutes',
    equipment: 'Bench, barbell with pad, or hip thrust machine', muscles: 'Glutes, hamstrings', joints: ['hip'], step: 5, loadNote: 'total with bar',
    alts: { busy: 'glute-bridge', pain: 'cable-pull-through' },
    cues: [
      'Upper back on the bench, padded bar over your hips.',
      'Feet flat so your shins are vertical at the top.',
      'Chin tucked, ribs down, drive your hips up.',
      'Squeeze your glutes for one second, then lower slowly.',
    ],
    mistakes: ['Arching the lower back at the top.', 'Feet too far away, so you only feel your hamstrings.'],
  },
  {
    id: 'glute-bridge', name: 'Glute bridge', kind: 'bodyweight', pattern: 'glutes',
    equipment: 'Mat', muscles: 'Glutes', joints: [], step: 0,
    alts: { busy: 'hip-thrust', pain: 'cable-pull-through' },
    cues: [
      'Lie on your back with your knees bent and feet flat.',
      'Press your lower back gently towards the floor.',
      'Push through your heels and lift your hips.',
      'Hold for 2 seconds at the top, then lower slowly.',
    ],
    mistakes: ['Pushing with the lower back instead of the glutes.', 'Feet too far from the hips.'],
  },
  // ---------- Knee extension and flexion ----------
  {
    id: 'leg-extension', name: 'Leg extension', kind: 'load', pattern: 'knee-extension',
    equipment: 'Leg extension machine', muscles: 'Front thighs', joints: ['knee'], step: 5,
    alts: { busy: 'step-up', pain: 'glute-bridge' },
    cues: [
      'Line up your knees with the machine’s pivot.',
      'Set the pad just above your ankles.',
      'Straighten your legs and squeeze for one second.',
      'Lower for 3 seconds.',
    ],
    mistakes: ['Kicking the weight up with momentum.', 'Hips lifting off the seat.'],
  },
  {
    id: 'lying-leg-curl', name: 'Lying leg curl', kind: 'load', pattern: 'knee-flexion',
    equipment: 'Lying leg curl machine', muscles: 'Hamstrings', joints: ['knee', 'back'], step: 5,
    alts: { busy: 'seated-leg-curl', pain: 'hip-thrust' },
    cues: [
      'Knees just off the end of the pad, roller above your heels.',
      'Press your hips into the bench.',
      'Curl your heels towards your glutes.',
      'Lower slowly until your legs are almost straight.',
    ],
    mistakes: ['Hips lifting off the bench.', 'Letting the weight drop.'],
  },
  {
    id: 'seated-leg-curl', name: 'Seated leg curl', kind: 'load', pattern: 'knee-flexion',
    equipment: 'Seated leg curl machine', muscles: 'Hamstrings', joints: ['knee'], step: 5,
    alts: { busy: 'lying-leg-curl', pain: 'cable-pull-through' },
    cues: [
      'Line up your knees with the pivot and lock the thigh pad down.',
      'Sit back fully against the pad.',
      'Pull your heels down and back as far as you can.',
      'Return slowly for 3 seconds.',
    ],
    mistakes: ['Loose thigh pad, so your legs lift.', 'Short, fast reps.'],
  },
  {
    id: 'ball-leg-curl', name: 'Stability ball leg curl', kind: 'bodyweight', pattern: 'knee-flexion',
    equipment: 'Stability ball, mat', muscles: 'Hamstrings, glutes, core', joints: ['back'], step: 0,
    alts: { busy: 'seated-leg-curl', pain: 'glute-bridge' },
    cues: [
      'Lie on your back with your heels on the ball.',
      'Lift your hips so your body is in a straight line.',
      'Pull the ball towards you with your heels.',
      'Roll it out slowly and keep your hips high.',
    ],
    mistakes: ['Hips dropping during the curl.', 'Rushing, so the ball rolls sideways.'],
  },
  // ---------- Single leg ----------
  {
    id: 'split-squat', name: 'Dumbbell split squat', kind: 'load', pattern: 'single-leg',
    equipment: 'Dumbbells', muscles: 'Thighs, glutes', joints: ['knee', 'hip'], step: 2, loadNote: 'per hand',
    alts: { busy: 'step-up', pain: 'hip-thrust' },
    cues: [
      'Take a long step and keep both feet pointing forward.',
      'Drop straight down until your back knee is near the floor.',
      'Keep most of your weight on the front foot.',
      'Push up through the front heel. Do both legs.',
    ],
    mistakes: ['Feet in one line, so you lose balance.', 'Pushing off the back foot.'],
  },
  {
    id: 'reverse-lunge', name: 'Dumbbell reverse lunge', kind: 'load', pattern: 'single-leg',
    equipment: 'Dumbbells', muscles: 'Thighs, glutes', joints: ['knee', 'hip', 'ankle'], step: 2, loadNote: 'per hand',
    alts: { busy: 'split-squat', pain: 'step-up' },
    cues: [
      'Stand tall and step back softly onto the ball of your foot.',
      'Lower until both knees are at about 90 degrees.',
      'Keep your front heel on the floor.',
      'Push through the front foot to stand back up.',
    ],
    mistakes: ['Banging the back knee on the floor.', 'Leaning far forward.'],
  },
  {
    id: 'step-up', name: 'Dumbbell step-up', kind: 'load', pattern: 'single-leg',
    equipment: 'Bench or box, dumbbells', muscles: 'Thighs, glutes', joints: ['knee'], step: 2, loadNote: 'per hand',
    alts: { busy: 'split-squat', pain: 'glute-bridge' },
    cues: [
      'Use a box at or just below knee height.',
      'Put your whole foot on the box.',
      'Stand up using the top leg only.',
      'Lower slowly. Do not drop to the floor.',
    ],
    mistakes: ['Jumping off the bottom foot.', 'Box too high, so your back rounds.'],
  },
  // ---------- Calves ----------
  {
    id: 'standing-calf-raise', name: 'Standing calf raise', kind: 'load', pattern: 'calves',
    equipment: 'Calf raise machine, or a step and a dumbbell', muscles: 'Calves', joints: ['ankle'], step: 5,
    alts: { busy: 'leg-press-calf-raise', pain: 'seated-calf-raise' },
    cues: [
      'Balls of your feet on the edge, heels free.',
      'Lower your heels slowly to a full stretch.',
      'Push up as high as you can.',
      'Hold the top for one second.',
    ],
    mistakes: ['Bouncing with short reps.', 'Rolling onto the outside of the feet.'],
  },
  {
    id: 'seated-calf-raise', name: 'Seated calf raise', kind: 'load', pattern: 'calves',
    equipment: 'Seated calf machine', muscles: 'Calves', joints: [], step: 5,
    alts: { busy: 'standing-calf-raise', pain: 'leg-press-calf-raise' },
    cues: [
      'Pad on your lower thighs, balls of your feet on the plate.',
      'Lower your heels until you feel a stretch.',
      'Push up onto your big toes.',
      'Pause at the top, then lower for 2 to 3 seconds.',
    ],
    mistakes: ['Fast half reps.', 'Using so much weight that your heels never drop.'],
  },
  {
    id: 'leg-press-calf-raise', name: 'Leg press calf raise', kind: 'load', pattern: 'calves',
    equipment: 'Leg press machine', muscles: 'Calves', joints: ['ankle'], step: 10, loadNote: 'plates added',
    alts: { busy: 'standing-calf-raise', pain: 'seated-calf-raise' },
    cues: [
      'Keep the safety catches on.',
      'Balls of your feet on the lower edge, legs almost straight.',
      'Let your toes come back slowly to a stretch.',
      'Push the plate away with your toes and pause.',
    ],
    mistakes: ['Taking the safety catches off.', 'Bending the knees to help.'],
  },
];
