import { describe, expect, it } from 'vitest';
import { exercises, exerciseById } from '../src/data/exercises';
import { phases, weeks, PROGRAM_START, PROGRAM_WEEKS } from '../src/data/program';
import videos from '../src/data/videos.json';
import { meals, mealById, getMeal } from '../src/data/food/meals';
import { menuWeeks, ramadanMenu } from '../src/data/food/menus';
import { nutrition } from '../src/logic/menu';
import { parseRange } from '../src/logic/progression';
import { weekday, addDays } from '../src/logic/dates';

describe('exercises', () => {
  it('have unique ids, 4 cues, 2 mistakes and 2 real alternatives', () => {
    expect(new Set(exercises.map((e) => e.id)).size).toBe(exercises.length);
    for (const e of exercises) {
      expect(e.cues.filter((c) => c.trim().length > 5), e.id).toHaveLength(4);
      expect(e.mistakes.filter((c) => c.trim().length > 5), e.id).toHaveLength(2);
      expect(e.alts.busy, e.id).not.toBe(e.alts.pain);
      for (const alt of [e.alts.busy, e.alts.pain]) {
        expect(exerciseById[alt], `${e.id} -> ${alt}`).toBeDefined();
        expect(alt).not.toBe(e.id);
      }
    }
  });
  it('each have exactly one video', () => {
    expect(Object.keys(videos).sort()).toEqual(exercises.map((e) => e.id).sort());
    for (const [id, v] of Object.entries(videos)) {
      expect(v.youtube, id).toMatch(/^[\w-]{11}$/);
      expect(v.title.length, id).toBeGreaterThan(0);
    }
  });
});

describe('program data', () => {
  it('covers weeks 1 to 16 once, from Monday 4 January to Sunday 25 April 2027', () => {
    expect(phases.flatMap((p) => p.weeks)).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
    expect(weeks.map((w) => w.week)).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
    expect(weekday(PROGRAM_START)).toBe(0);
    expect(addDays(PROGRAM_START, PROGRAM_WEEKS * 7 - 1)).toBe('2027-04-25');
  });
  it('has lighter weeks 4, 8 and 12 only', () => {
    expect(weeks.filter((w) => w.lighter).map((w) => w.week)).toEqual([4, 8, 12]);
  });
  it('uses the right 7 sessions in the right order in every phase', () => {
    for (const p of phases) {
      expect(p.sessions.map((s) => s.id)).toEqual(['upper-a', 'lower-a', 'cardio-core', 'upper-b', 'lower-b', 'cardio', 'walk-mobility']);
    }
  });
  it('has complete and sensible numbers for every exercise in every week', () => {
    for (const p of phases) for (const s of p.sessions) for (const r of s.rows) {
      const where = `phase ${p.number} ${s.id} ${r.ex}`;
      expect(exerciseById[r.ex], where).toBeDefined();
      expect(r.sets, where).toHaveLength(4);
      expect(r.rpe, where).toHaveLength(4);
      const [low, high] = parseRange(r.reps);
      expect(low, where).toBeGreaterThan(0);
      expect(high, where).toBeGreaterThanOrEqual(low);
      for (const n of r.sets) { expect(n).toBeGreaterThanOrEqual(1); expect(n).toBeLessThanOrEqual(5); }
      for (const n of r.rpe) expect(n).toBeLessThanOrEqual(8);
    }
  });
});

describe('meals', () => {
  it('have unique ids and 2 different swaps from the same slot', () => {
    expect(new Set(meals.map((m) => m.id)).size).toBe(meals.length);
    for (const m of meals) {
      expect(new Set(m.swaps).size, m.id).toBe(2);
      for (const s of m.swaps) {
        expect(mealById[s], `${m.id} -> ${s}`).toBeDefined();
        expect(s).not.toBe(m.id);
        expect(getMeal(s).slot, `${m.id} -> ${s}`).toBe(m.slot);
      }
    }
  });
  it('have text in both languages', () => {
    for (const m of meals) for (const t of [m.name, m.fr, m.how, m.howFr]) expect(t.length, m.id).toBeGreaterThan(3);
  });
  it('make 28 full days near 2,200 kcal with at least 155 g of protein', () => {
    expect(menuWeeks).toHaveLength(4);
    for (const week of menuWeeks) {
      expect(week).toHaveLength(7);
      for (const day of week) {
        for (const [slot, id] of Object.entries(day)) expect(getMeal(id).slot).toBe(slot);
        const n = Object.values(day).map((id) => nutrition(getMeal(id).items)).reduce((a, b) => ({ kcal: a.kcal + b.kcal, protein: a.protein + b.protein }));
        expect(n.kcal).toBeGreaterThan(2100);
        expect(n.kcal).toBeLessThan(2280);
        expect(n.protein).toBeGreaterThan(155);
      }
    }
  });
  it('do not repeat a lunch or dinner inside one week', () => {
    for (const week of menuWeeks) {
      expect(new Set(week.map((d) => d.lunch)).size).toBe(7);
      expect(new Set(week.map((d) => d.dinner)).size).toBe(7);
    }
  });
  it('has Ramadan days with iftar, dinner, suhoor and snack', () => {
    expect(ramadanMenu).toHaveLength(14);
    for (const day of ramadanMenu) for (const [slot, id] of Object.entries(day)) expect(getMeal(id).slot).toBe(slot);
  });
});
