import { slotTime } from '../src/logic/menu';
import { describe, expect, it } from 'vitest';
import { PROGRAM_START as START } from '../src/data/program';
import type { FoodTag } from '../src/data/food/ingredients';
import { getMeal } from '../src/data/food/meals';
import { addDays } from '../src/logic/dates';
import { dayMenu, hasTag, type MenuOptions } from '../src/logic/menu';
import { dayCookSheet, shoppingList, shoppingText, weekCookSheet } from '../src/logic/kitchen';
import { buildCalendar } from '../src/logic/ics';
import { makeBackup, parseBackup } from '../src/logic/backup';
import { warningsFor, wheyScoops } from '../src/logic/supplements';
import { supplements } from '../src/data/supplements';

const ramadan = { on: false, start: '2027-02-08', end: '2027-03-09', when: 'before' as const, iftar: '18:15' };
const options = (day: number, o: Partial<MenuOptions> = {}): MenuOptions => ({
  week: Math.floor(day / 7) + 1, date: addDays(START, day), kcalTarget: 2200, includeSnack: true, avoid: [], swaps: {}, ramadan, ...o,
});
const total = (m: ReturnType<typeof dayMenu>) => ({ kcal: m.reduce((s, x) => s + x.kcal, 0), protein: m.reduce((s, x) => s + x.protein, 0) });

describe('daily menu', () => {
  it('meets the calorie target on all 112 days, with and without the snack', () => {
    for (let day = 0; day < 112; day += 1) for (const kcalTarget of [1900, 2050, 2200, 2400, 2600]) for (const includeSnack of [true, false]) {
      const t = total(dayMenu(options(day, { kcalTarget, includeSnack })));
      const where = `day ${day} target ${kcalTarget} snack ${includeSnack}: ${t.kcal} kcal, ${t.protein} g`;
      expect(Math.abs(t.kcal - kcalTarget), where).toBeLessThanOrEqual(60);
      expect(t.kcal, where).toBeGreaterThanOrEqual(1895); // sums of rounded meals
      expect(t.protein, where).toBeGreaterThanOrEqual(includeSnack ? 150 : 135);
    }
  });
  it('meets the target in Ramadan mode too', () => {
    for (let day = 35; day < 65; day += 1) {
      const menu = dayMenu(options(day, { ramadan: { ...ramadan, on: true } }));
      expect(menu.map((m) => m.slot)).toEqual(['iftar', 'dinner', 'snack', 'suhoor']);
      expect(Math.abs(total(menu).kcal - 2200)).toBeLessThanOrEqual(60);
      expect(total(menu).protein).toBeGreaterThanOrEqual(150);
    }
    expect(dayMenu(options(34, { ramadan: { ...ramadan, on: true } })).map((m) => m.slot)).toContain('breakfast');
  });
  it('a swap keeps the calories close and does not change the other meals', () => {
    for (let day = 0; day < 28; day += 1) {
      const base = dayMenu(options(day));
      for (const meal of base) for (const swap of meal.meal.swaps) {
        const swapped = dayMenu(options(day, { swaps: { [meal.slot]: swap } }));
        const after = swapped.find((m) => m.slot === meal.slot)!;
        expect(after.meal.id).toBe(swap);
        expect(Math.abs(after.kcal - meal.kcal), `${meal.meal.id} -> ${swap}: ${meal.kcal} -> ${after.kcal}`).toBeLessThanOrEqual(50);
        expect(swapped.filter((m) => m.slot !== meal.slot)).toEqual(base.filter((m) => m.slot !== meal.slot));
      }
    }
  });
  it('replaces foods you avoid', () => {
    for (const tag of ['fish', 'egg', 'red-meat', 'nuts', 'shellfish', 'legumes', 'dairy'] as FoodTag[])
      for (let day = 0; day < 28; day += 1)
        for (const m of dayMenu(options(day, { avoid: [tag] }))) expect(hasTag(m.meal, [tag]), `${tag} ${m.meal.id}`).toBe(false);
  });
});

describe('kitchen texts', () => {
  const week = Array.from({ length: 7 }, (_, d) => ({ date: addDays(START, d), meals: dayMenu(options(d)) }));
  it('shopping list adds up every ingredient', () => {
    const list = shoppingList(week, 1, 'en');
    const listed = Object.values(list).flat().reduce((s, i) => s + i.grams, 0);
    const planned = week.flatMap((d) => d.meals).flatMap((m) => Object.values(m.grams)).reduce((s, g) => s + g, 0);
    expect(listed).toBeCloseTo(planned, 5);
    const four = shoppingList(week, 4, 'en');
    expect(Object.values(four).flat().reduce((s, i) => s + i.grams, 0)).toBeGreaterThan(planned * 2.5);
    expect(shoppingText(list, 1, 1, 'fr')).toContain('Courses, semaine 1');
  });
  it('cook sheets exist in both languages and fit in one message', () => {
    for (const lang of ['en', 'fr'] as const) {
      const text = weekCookSheet(week, 1, lang);
      expect(text.length).toBeLessThan(4500);
      expect(text).not.toMatch(/undefined|NaN/);
      expect(dayCookSheet(week[0], lang)).toContain(lang === 'fr' ? getMeal('l-chicken-lemon').fr : getMeal('l-chicken-lemon').name);
    }
    expect(weekCookSheet(week, 1, 'fr')).toContain('Lundi 4 janv.');
  });
});

describe('calendar file', () => {
  const ics = buildCalendar({ start: START, ramadan });
  it('has 112 events that remind at 08:30', () => {
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(112);
    expect(ics.match(/DTSTART:\d{8}T083000/g)).toHaveLength(112);
    expect(ics.match(/TRIGGER:PT0M/g)).toHaveLength(112);
    expect(ics).toContain('DTSTART:20270104T083000');
    expect(ics).toContain('DTSTART:20270425T083000');
  });
  it('keeps lines short and moves Ramadan sessions', () => {
    for (const line of ics.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    const r = buildCalendar({ start: START, ramadan: { ...ramadan, on: true } });
    expect(r).toContain('DTSTART:20270208T165000');
    expect(r).toContain('DTSTART:20270207T083000');
  });
});

describe('backup', () => {
  const data = { kv: { profile: { age: 1 } }, days: [{ date: '2027-01-04' }], sessions: [{ id: 'a', date: '2027-01-04' }], checkins: [{ week: 1 }], photos: [{ id: 'p', date: '2027-01-04', view: 'front', image: 'data:image/jpeg;base64,AA' }] };
  it('survives a round trip', () => {
    expect(parseBackup(JSON.stringify(makeBackup(data))).data).toEqual(data);
  });
  it('refuses other or damaged files', () => {
    expect(() => parseBackup('hello')).toThrow(/not a Fit16 backup/);
    expect(() => parseBackup('{"app":"other"}')).toThrow(/not a Fit16 backup/);
    expect(() => parseBackup(JSON.stringify({ ...makeBackup(data), version: 99 }))).toThrow(/newer version/);
    expect(() => parseBackup(JSON.stringify(makeBackup({ ...data, days: [{}] as never })))).toThrow(/damaged/);
  });
});

describe('supplements', () => {
  it('has the 5 allowed products and nothing else', () => {
    expect(supplements.map((s) => s.id)).toEqual(['whey', 'creatine', 'caffeine', 'vitamin-d', 'omega-3']);
  });
  it('warns about conflicts, the most serious first', () => {
    expect(warningsFor('creatine', ['kidney'], [])[0].level).toBe('stop');
    expect(warningsFor('caffeine', ['high-blood-pressure', 'heart'], ['thyroid']).map((w) => w.level)).toEqual(['stop', 'doctor', 'care']);
    expect(warningsFor('omega-3', [], ['blood-thinner'])).toHaveLength(1);
    expect(warningsFor('creatine', [], [])).toHaveLength(0);
    expect(warningsFor('whey', [], ['other'], 'X')[0].text).toContain('X');
  });
  it('suggests whey only when food is short of protein', () => {
    expect(wheyScoops(165)).toBe(0);
    expect(wheyScoops(140)).toBe(1);
    expect(wheyScoops(115)).toBe(2);
    expect(wheyScoops(20)).toBe(2);
  });
});

describe('Ramadan meal times', () => {
  it('puts no meal in the fasting hours', () => {
    for (const slot of ['iftar', 'dinner', 'snack', 'suhoor'] as const) expect(slotTime(slot, true)).not.toMatch(/\d/);
    expect(slotTime('snack', false)).toBe('17:00');
  });
});
