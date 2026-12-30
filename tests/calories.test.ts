import { describe, expect, it } from 'vitest';
import { calorieTarget, KCAL_FLOOR, maintenanceCalories, restingCalories, stepTarget, waterTarget } from '../src/logic/calories';

// Example body, not a real person's record
const body = { weightKg: 90, heightCm: 180, age: 40 };

describe('calories', () => {
  it('uses the Mifflin-St Jeor equation for men', () => {
    expect(restingCalories(body)).toBe(10 * 90 + 6.25 * 180 - 5 * 40 + 5); // 1830
    expect(maintenanceCalories(body, 1.5)).toBe(2745);
  });
  it('subtracts the deficit and adds the adjustments', () => {
    expect(calorieTarget({ ...body, activityFactor: 1.5, deficit: 500 })).toBe(2250);
    expect(calorieTarget({ ...body, activityFactor: 1.5, deficit: 500, adjustment: -150 })).toBe(2100);
    expect(calorieTarget({ ...body, activityFactor: 1.5, deficit: 500, adjustment: 200 })).toBe(2450);
  });
  it('keeps the planned deficit between 500 and 750', () => {
    expect(calorieTarget({ ...body, activityFactor: 1.5, deficit: 1500 })).toBe(calorieTarget({ ...body, activityFactor: 1.5, deficit: 750 }));
    expect(calorieTarget({ ...body, activityFactor: 1.5, deficit: 100 })).toBe(calorieTarget({ ...body, activityFactor: 1.5, deficit: 500 }));
  });
  it('never goes below 1,900 kcal for any body or adjustment', () => {
    for (let weightKg = 50; weightKg <= 160; weightKg += 5)
      for (let age = 18; age <= 80; age += 6)
        for (const adjustment of [0, -150, -600, -2000])
          expect(calorieTarget({ weightKg, heightCm: 165, age, activityFactor: 1.45, deficit: 750, adjustment })).toBeGreaterThanOrEqual(KCAL_FLOOR.man);
  });
});

describe('steps', () => {
  it('build from the current level to 10,000 by week 10 and never drop', () => {
    for (const current of [0, 3000, 5500, 8000]) {
      const all = Array.from({ length: 16 }, (_, i) => stepTarget(i + 1, current));
      expect(all[0]).toBe(Math.max(2000, Math.round(current / 500) * 500));
      expect(all[9]).toBe(10_000);
      expect(all[15]).toBe(10_000);
      all.forEach((v, i) => { if (i) expect(v).toBeGreaterThanOrEqual(all[i - 1]); });
    }
  });
  it('keep a level that is already higher and add the bonus', () => {
    expect(stepTarget(1, 12_000)).toBe(12_000);
    expect(stepTarget(16, 4000, 1500)).toBe(11_500);
  });
});

it('water target is reasonable', () => {
  expect(waterTarget(80, false)).toBe(2500);
  expect(waterTarget(80, true)).toBe(3000);
});
