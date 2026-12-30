export interface Routine {
  minutes: number;
  steps: string[];
}

export const routines: Record<string, Routine> = {
  'upper:warmup': {
    minutes: 10,
    steps: [
      '4 minutes on the bike or elliptical, easy pace',
      '10 arm circles forwards and 10 backwards',
      '10 cat-cows, slowly',
      '12 light cable or band rows, squeezing your shoulder blades',
      'First exercise: 1 set of 10 with half your weight, then 1 set of 5 with about 75 percent',
    ],
  },
  'lower:warmup': {
    minutes: 10,
    steps: [
      '4 minutes on the bike, easy pace',
      '10 bodyweight squats, only as deep as is comfortable',
      '12 glute bridges with a 1-second hold',
      '8 leg swings per side, holding on to something',
      'First exercise: 1 set of 10 with half your weight, then 1 set of 5 with about 75 percent',
    ],
  },
  'cardio:warmup': {
    minutes: 5,
    steps: ['5 minutes very easy on the same machine, then slowly reach your target effort'],
  },
  'upper:cooldown': {
    minutes: 5,
    steps: [
      '2 minutes of slow walking and calm breathing',
      'Doorway chest stretch: 30 seconds per side',
      'Lat stretch holding a rack: 30 seconds per side',
      'Child’s pose: 30 seconds',
    ],
  },
  'lower:cooldown': {
    minutes: 6,
    steps: [
      '2 minutes of slow walking and calm breathing',
      'Hip flexor stretch: 30 seconds per side',
      'Lying hamstring stretch: 30 seconds per side',
      'Wall calf stretch: 30 seconds per side',
    ],
  },
  'cardio:cooldown': {
    minutes: 4,
    steps: ['3 minutes very easy until your breathing is normal', 'Calf and hip stretch: 30 seconds each'],
  },
  'none:warmup': { minutes: 0, steps: ['Start the walk slowly for the first 5 minutes'] },
  'none:cooldown': { minutes: 0, steps: ['Drink a glass of water, then do your Sunday check-in'] },
};
