# Fit16

A 16-week training and meal plan as a phone app. It works offline, needs no account, and has no server.

**Open the app:** https://oscarfred59-commits.github.io/fit16/

> **Medical safety:** stop and get medical help for chest pain, fainting or unusual breathlessness. This app gives general information and does not replace a doctor.

## Privacy

This repository is public. It contains only the general program, never personal data.

The app asks for age, weight, goals and health answers when it opens for the first time. It keeps them, with your photos, only in the browser storage of your phone. Never put a backup file (`fit16-backup-….json`), photos or health details in this repository, in an issue or in a pull request.

## Install it on an Android phone

1. Open the link above in Chrome.
2. Tap the three dots, then **Add to Home screen** or **Install app**.
3. Open Fit16 from your home screen and answer the first questions.
4. In the app: **More > Settings > Download calendar file**, then open the file with your calendar. It adds a reminder at 08:30 for every session.
5. Export a backup every Sunday in **More > Settings > Backup**. If you clear Chrome's data, only a backup brings your progress back.

The form videos come from YouTube and need internet. Everything else works offline.

## Change the program from your phone

Open a file on github.com, tap the pencil, make the change, then tap **Commit changes** and choose **Create a new branch and start a pull request**. GitHub tests the change. A green check means it is safe to merge. The new version is online a few minutes later, and the app shows an **Update** button.

Keep the quotes, commas and brackets exactly as they are.

| I want to change | File |
|---|---|
| Sets, reps, RPE, rest, or which exercises are in a session | `src/data/program/phase1.ts` to `phase4.ts` |
| Warm-ups and cool-downs | `src/data/program/warmups.ts` |
| An exercise: name, cues, mistakes, alternatives | `src/data/exercises/` |
| A video | `src/data/videos.json` |
| Which meal is on which day | `src/data/food/menus.ts` |
| A meal: ingredients, grams, method, swaps | `src/data/food/meals.ts` |
| Calories and protein of an ingredient | `src/data/food/ingredients.ts` |
| Supplements | `src/data/supplements.ts` |

### Change an exercise in a session

This line is in `src/data/program/phase1.ts`:

```ts
{ ex: 'leg-press', sets: [2, 3, 3, 2], reps: '10-12', rpe: [6, 6.5, 7, 6], rest: 120 },
```

- `ex` is the exercise id. Find the ids in `src/data/exercises/`, for example `'hack-squat'`.
- `sets` and `rpe` have one number for each week of the phase. Here: 2 sets in week 1, 3 in weeks 2 and 3, 2 in week 4.
- `reps` is the range. When you reach the top number in every set, the app raises the weight.
- `rest` is in seconds.

### Add an exercise

1. Copy a complete block in `src/data/exercises/upper.ts` (or `lower.ts`, `core.ts`, `cardio.ts`, `mobility.ts`), and give it a new `id`.
2. Fill in 4 cues, 2 mistakes and 2 different alternatives. `busy` is for a taken machine. `pain` should load other joints.
3. Add a video with the same id in `src/data/videos.json`. The YouTube id is the part after `v=` in the video link.

### Change a meal

A meal in `src/data/food/meals.ts` looks like this:

```ts
{ id: 'l-lentils-beef', slot: 'lunch', name: 'Lentils with beef and carrot salad', fr: 'Lentilles au bœuf et salade de carottes',
  items: { lentils: 70, beefLean: 120, tomato: 120, onion: 60, carrot: 120, oliveOil: 9, bread: 45 },
  how: '…', howFr: '…', swaps: ['l-loubia', 'l-chicken-lemon'] },
```

- `items` are grams for one person, raw weight. Ingredient names come from `src/data/food/ingredients.ts`.
- The app calculates calories and protein itself, and resizes the portions to your own target.
- `swaps` are the 2 meals offered by the Swap button. They must have the same `slot`.

To move a meal to another day, change its id in `src/data/food/menus.ts`. Menu week 1 is used in program weeks 1, 5, 9 and 13.

The tests refuse a menu day far from 2,200 kcal or under 155 g of protein, so a mistake cannot reach the app.

## How the numbers work

- **Calories:** Mifflin-St Jeor × activity (1.5), minus 750 kcal. Never below 1,900 kcal. Your weight for this calculation changes only at the Sunday check-in.
- **Protein:** 160 g a day.
- **Weekly adjustment:** it uses the 7-day average weight and needs at least 3 weigh-ins a week.
  - Under 0.4 kg a week for 2 weeks: first 1,500 more steps a day or up to 2 easy cardio sessions. If it is still slow 2 weeks later, 150 kcal less.
  - Over 1.2 kg a week for 2 weeks, after week 2: 200 kcal more.
- **Missed day:** the workout moves to the next day. The easiest sessions drop out at the end of the week, and nothing is reset.

The code for this is in `src/logic/`, and the tests are in `tests/`.

## For developers

```bash
npm ci
npm run dev            # local app
npm test               # program data, calories, progression, weekly adjustment, storage
npm run build          # type check and production build in dist/
npm run check:videos   # asks YouTube if every video still exists
```

React, TypeScript, Vite, IndexedDB (`idb`) and `vite-plugin-pwa`. `.github/workflows/deploy.yml` tests every pull request and publishes `main` to GitHub Pages.
