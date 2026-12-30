// Calorie and step targets.
export type Sex = 'man' | 'woman';
/** The lowest calorie target the app ever gives */
export const KCAL_FLOOR: Record<Sex, number> = { man: 1900, woman: 1500 };
/** Grams of protein a day */
export const PROTEIN_TARGET: Record<Sex, number> = { man: 160, woman: 120 };
export const STEP_GOAL = 10_000;

export interface Body {
  weightKg: number;
  heightCm: number;
  age: number;
  /** Without an answer the app uses the numbers for men */
  sex?: Sex;
}

/** Mifflin-St Jeor equation, kcal a day at rest */
export function restingCalories({ weightKg, heightCm, age, sex = 'man' }: Body): number {
  return 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === 'woman' ? -161 : 5);
}

/** Resting calories multiplied by an activity factor (training 5 to 6 times a week plus daily steps) */
export function maintenanceCalories(body: Body, activityFactor: number): number {
  return restingCalories(body) * activityFactor;
}

export interface CalorieInput extends Body {
  activityFactor: number;
  /** Planned deficit, 500 to 750 kcal */
  deficit: number;
  /** Sum of the accepted weekly adjustments, for example -150 or +200 */
  adjustment?: number;
}

export function clampDeficit(deficit: number): number {
  return Math.min(750, Math.max(500, deficit));
}

/** Daily calorie target, rounded to 10 and never below the minimum: 1,900 for men, 1,500 for women */
export function calorieTarget(input: CalorieInput): number {
  const raw = maintenanceCalories(input, input.activityFactor) - clampDeficit(input.deficit) + (input.adjustment ?? 0);
  return Math.max(KCAL_FLOOR[input.sex ?? 'man'], Math.round(raw / 10) * 10);
}

/** Expected loss in kg a week for a given daily deficit (7,700 kcal per kg of body fat) */
export function expectedWeeklyLoss(maintenance: number, target: number): number {
  return ((maintenance - target) * 7) / 7700;
}

/** Steps grow evenly from today's level to 10,000 a day in week 10, then stay there */
export function stepTarget(week: number, currentSteps: number, bonus = 0): number {
  const start = Math.max(2000, currentSteps);
  if (start >= STEP_GOAL) return Math.round((start + bonus) / 500) * 500;
  const progress = Math.min(1, Math.max(0, (week - 1) / 9));
  return Math.round((start + (STEP_GOAL - start) * progress + bonus) / 500) * 500;
}

/** Water target in ml: about 30 ml per kg, plus 500 ml on training days */
export function waterTarget(weightKg: number, trainingDay: boolean): number {
  return Math.round((Math.min(weightKg, 110) * 30 + (trainingDay ? 500 : 0)) / 250) * 250;
}
