// One line for each week of the program. `lighter` weeks are 4, 8 and 12.
export interface WeekInfo {
  week: number;
  title: string;
  lighter: boolean;
  note: string;
}

export const weeks: WeekInfo[] = [
  { week: 1, title: 'Start easy', lighter: false, note: 'Find weights that leave 4 good reps in the tank. You should finish every session feeling fresh. Some muscle soreness is normal.' },
  { week: 2, title: 'Add a set', lighter: false, note: 'The big lifts go from 2 to 3 sets. Keep the same weights if your form is not steady yet.' },
  { week: 3, title: 'First full week', lighter: false, note: 'The hardest week of this phase, still at moderate effort. Stop 3 reps before failure.' },
  { week: 4, title: 'Lighter week', lighter: true, note: 'Fewer sets and about 10 percent less weight. This is planned recovery, not lost time.' },
  { week: 5, title: 'New exercises', lighter: false, note: 'Dumbbells replace some machines and intervals start on Saturday. Begin a little lighter on anything new.' },
  { week: 6, title: 'Settle in', lighter: false, note: 'Add weight or reps wherever you hit all your reps last week.' },
  { week: 7, title: 'Most sets', lighter: false, note: 'The biggest week of the phase. Protect your sleep and eat all your protein.' },
  { week: 8, title: 'Lighter week', lighter: true, note: 'Fewer sets and less weight. Saturday is easy cardio, with no intervals.' },
  { week: 9, title: 'Learn the big lifts', lighter: false, note: 'Barbell lifts start. Use the safety pins and keep 2 to 3 reps in the tank.' },
  { week: 10, title: 'Load up', lighter: false, note: 'Rest for the full time on the big lifts. Quality reps matter more than speed.' },
  { week: 11, title: 'Strongest week', lighter: false, note: 'Aim for your best clean sets so far. Stop the set if your form changes.' },
  { week: 12, title: 'Lighter week', lighter: true, note: 'The last lighter week. Let your joints recover before the final phase.' },
  { week: 13, title: 'Fresh start', lighter: false, note: 'Go back to your week 11 weights with fewer sets. The goal is to hold your strength.' },
  { week: 14, title: 'Steady', lighter: false, note: 'Keep the weights up even if your body weight is dropping.' },
  { week: 15, title: 'Last big push', lighter: false, note: 'Your longest walks and full sets. Keep your meals simple and regular.' },
  { week: 16, title: 'Finish strong', lighter: false, note: 'Train as planned, take final photos and measurements on Sunday, and compare them with week 1.' },
];
