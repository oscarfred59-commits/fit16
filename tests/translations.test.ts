import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { exercises } from '../src/data/exercises';
import { aisleNames, ingredientById, pantry } from '../src/data/food/ingredients';
import { meals } from '../src/data/food/meals';
import { familyRules, flexibleMealRules, portionUnits, restaurantRules } from '../src/data/food/portions';
import { phases, routines, weeks } from '../src/data/program';
import { buyingGuide, conditions, medicines, notRecommended, supplements } from '../src/data/supplements';
import { address, dec, setLang, setToWoman, t, texts, thousands } from '../src/i18n';
import { dayNames, longDate, months } from '../src/logic/dates';
import { slotInfo } from '../src/logic/menu';
import { jointNames, rpeText } from '../src/logic/names';

const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true })
  .flatMap((f) => (f.isDirectory() ? files(join(dir, f.name)) : /\.tsx?$/.test(f.name) ? [join(dir, f.name)] : []));

/** Texts written in the screens and rules: t('...'), tx('...'), msg('...'), tIn(lang, '...') */
const inCode = files('src').flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/\b(?:t|tx|msg|tIn)\(\s*(?:lang,\s*)?'((?:[^'\\]|\\.)+)'/g)]
  .map((m) => m[1].replace(/\\(.)/g, '$1')));
const shared = [
  ...dayNames, ...months, ...Object.values(jointNames), ...Object.values(rpeText),
  ...Object.values(slotInfo).flatMap((s) => [s.name, ...(/\d/.test(s.time) ? [] : [s.time])]), 'late evening', 'after dinner',
  'Easy start', 'Hard', 'Easy', 'Easy finish', 'Steady', 'Done', 'reps', 'seconds',
  'Extra easy cardio', 'Optional. Easy effort, finished before 13:00', 'Start very easy for the first 5 minutes', 'Slow down until your breathing is normal',
  '2 minutes of easy movement', 'First exercise: 1 light set of 10', 'Walk slowly and breathe for 1 minute', 'Start very easy for the first 3 minutes', 'Slow down for the last 2 minutes',
];
const sessions = phases.flatMap((p) => p.sessions);
const program = [
  ...exercises.flatMap((e) => [e.name, e.equipment, e.muscles, ...e.cues, ...e.mistakes, ...(e.loadNote ? [e.loadNote] : [])]),
  ...phases.flatMap((p) => [p.name, p.goal]), ...sessions.flatMap((s) => [s.name, s.focus]),
  ...weeks.flatMap((w) => [w.title, w.note]), ...Object.values(routines).flatMap((r) => r.steps),
  ...Object.values(conditions), ...Object.values(medicines), ...buyingGuide, ...notRecommended,
  ...supplements.flatMap((s) => [s.name, s.statusNote, s.does, s.dose, s.timing, s.avoid, s.daily, s.monthly, ...(s.note ? [s.note] : []), ...s.conflicts.map((c) => c.text)]),
];
const food = [
  ...meals.flatMap((m) => [m.name, m.how]), ...Object.values(ingredientById).flatMap((i) => [i.name, ...(i.pieceName ? [i.pieceName[0]] : [])]),
  ...Object.values(aisleNames).map((a) => a[0]), pantry[0],
  ...portionUnits.flatMap((u) => [u.name, u.what, u.target]), ...restaurantRules, ...familyRules, ...flexibleMealRules,
];
const missing = (lang: 'fr' | 'ar', list: string[]) => [...new Set(list)].filter((x) => texts[lang][x] === undefined);
const marks = (s: string) => [...new Set(s.match(/\{\d\}/g) ?? [])].sort().join();

if (process.env.MISSING) {
  writeFileSync(process.env.MISSING, JSON.stringify({ fr: { ui: missing('fr', [...inCode, ...shared]), program: missing('fr', program), food: missing('fr', food) }, ar: { ui: missing('ar', [...inCode, ...shared]), program: missing('ar', program), food: missing('ar', food) } }));
}

afterEach(() => { setLang('en'); setToWoman(false); });

describe('translations', () => {
  for (const lang of ['fr', 'ar'] as const) {
    it(`has every screen text in ${lang}`, () => {
      expect(missing(lang, [...inCode, ...shared])).toEqual([]);
    });
    it(`keeps the numbers and marks of each text in ${lang}`, () => {
      expect(Object.entries(texts[lang]).filter(([en, other]) => marks(en) !== marks(other)).map(([en]) => en)).toEqual([]);
      expect(Object.entries(texts[lang]).filter(([, other]) => other.trim() === '').map(([en]) => en)).toEqual([]);
    });
    it(`lists new exercises and meals that have no ${lang} text yet`, () => {
      // Only a warning, so a change to an exercise or a meal is still published. The app shows the English text.
      const list = missing(lang, [...program, ...food]);
      if (list.length) console.warn(`No ${lang} translation yet for:\n- ${list.join('\n- ')}`);
    });
  }
  it('uses the right words for a man and a woman in Arabic', () => {
    expect(address('اكتب~ وزنك و[اختر|اختاري] يوما', false)).toBe('اكتب وزنك واختر يوما');
    expect(address('اكتب~ وزنك و[اختر|اختاري] يوما', true)).toBe('اكتبي وزنك واختاري يوما');
    for (const v of Object.values(texts.ar)) {
      expect(address(v, true)).not.toMatch(/[~[\]|]/);
      expect(address(v, false)).not.toMatch(/[~[\]|]/);
    }
  });
  it('writes dates and numbers in the chosen language', () => {
    expect(longDate('2027-01-04')).toBe('Monday 4 Jan');
    setLang('fr');
    expect(longDate('2027-01-04')).toBe('Lundi 4 janv.');
    expect(thousands(1900)).toBe('1\u00a0900');
    expect(dec(82.5)).toBe('82,5');
    setLang('ar');
    expect(longDate('2027-01-04')).toBe('الاثنين 4 يناير');
    expect(t('Food')).not.toBe('Food');
  });
});
