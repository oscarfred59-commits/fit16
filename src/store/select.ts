// Values worked out from the saved data. Nothing here is stored.
import type { SessionId } from '../data/types';
import { extraSessionsAllowed, sevenDayAverage, type WeekRecord } from '../logic/adjust';
import { calorieTarget, maintenanceCalories, PROTEIN_TARGET, stepTarget } from '../logic/calories';
import { addDays, daysBetween } from '../logic/dates';
import { dayMenu, type PlannedMeal } from '../logic/menu';
import type { ExerciseLog } from '../logic/progression';
import { isRamadan, planWeek, weekInfo, weekNumber, weekStart, type Variant, type WeekPlan } from '../logic/program';
import type { AppState, DayLog, Profile } from './types';
import type { Slot } from '../data/food/meals';

export const proteinFor = (s: AppState) => PROTEIN_TARGET[s.settings.sex ?? 'man'];
export const clampWeek = (w: number) => Math.min(16, Math.max(1, w));

export function weekAverage(s: AppState, week: number): number | null {
  const start = weekStart(week, s.settings.startDate);
  const weights = Array.from({ length: 7 }, (_, i) => s.days[addDays(start, i)]?.weight ?? NaN);
  return sevenDayAverage(weights);
}

/** The weight used for calories. It changes only at a Sunday check-in, so your target is stable during the week. */
export function planningWeight(s: AppState, profile: Profile, week: number): number {
  const c = [...s.checkins].reverse().find((x) => x.week < week && x.average !== null);
  return c?.average ?? profile.startWeight;
}

export function maintenance(s: AppState, profile: Profile, week: number): number {
  return maintenanceCalories({ weightKg: planningWeight(s, profile, week), heightCm: profile.heightCm, age: profile.age, sex: s.settings.sex }, s.settings.activityFactor);
}

export function kcalTarget(s: AppState, week: number, extraChange = 0): number {
  const p = s.profile;
  if (!p) return 2200;
  // No deficit in pregnancy, whatever the plan says
  if (p.conditions.includes('pregnant')) return Math.round(maintenance(s, p, week) / 10) * 10;
  const adjustment = s.checkins.filter((c) => c.week < week).reduce((sum, c) => sum + c.kcalChange, 0) + extraChange;
  return calorieTarget({
    weightKg: planningWeight(s, p, week), heightCm: p.heightCm, age: p.age, sex: s.settings.sex,
    activityFactor: s.settings.activityFactor, deficit: s.settings.deficit, adjustment,
  });
}

export const stepBonus = (s: AppState, week: number) => s.checkins.filter((c) => c.week < week).reduce((sum, c) => sum + c.stepsChange, 0);

export function stepsFor(s: AppState, week: number): number {
  return stepTarget(clampWeek(week), s.profile?.currentSteps ?? 5000, stepBonus(s, week));
}

export function menuFor(s: AppState, date: string): PlannedMeal[] {
  const week = clampWeek(weekNumber(date, s.settings.startDate));
  return dayMenu({
    week, date, kcalTarget: kcalTarget(s, week), includeSnack: s.settings.includeSnack,
    avoid: s.profile?.avoid ?? [], swaps: s.days[date]?.swaps ?? {}, ramadan: s.settings.ramadan, sex: s.settings.sex,
  });
}

/** Calories and protein of a slot, using what you really ate when you logged a different meal */
export function slotNutrition(m: PlannedMeal, day: DayLog | undefined): { kcal: number; protein: number } {
  const c = day?.custom?.[m.slot as Slot];
  return c ? { kcal: c.kcal, protein: c.protein } : { kcal: m.kcal, protein: m.protein };
}

export function weekPlanFor(s: AppState, week: number, today: string): WeekPlan {
  const done: Partial<Record<SessionId, string>> = {};
  for (const x of s.sessions) if (x.week === week && x.sessionId !== 'extra') done[x.sessionId] ??= x.date;
  return planWeek(week, s.settings.startDate, done, today);
}

export function variantFor(s: AppState, date: string): Variant {
  if (!isRamadan(date, s.settings.ramadan)) return 'full';
  return s.settings.ramadan.when === 'before' ? 'ramadan-before' : 'ramadan-after';
}

export interface HistoryEntry {
  date: string;
  log: ExerciseLog;
}

/** Newest first */
export function exerciseHistory(s: AppState, exerciseId: string): HistoryEntry[] {
  return [...s.sessions].reverse().flatMap((x) => {
    const log = x.exercises.find((e) => e.exerciseId === exerciseId);
    return log && log.sets.length > 0 ? [{ date: x.date, log: { ...log, light: x.light } }] : [];
  });
}

export function painLoggedInWeek(s: AppState, week: number): boolean {
  return s.sessions.some((x) => x.week === week && (x.painJoints?.length ?? 0) > 0);
}

export function weekRecords(s: AppState, upTo: number): WeekRecord[] {
  return Array.from({ length: upTo }, (_, i) => {
    const week = i + 1;
    const c = s.checkins.find((x) => x.week === week);
    return { week, average: weekAverage(s, week) ?? c?.average ?? null, sleep: c?.sleep, energy: c?.energy, pain: c?.pain, applied: c?.applied };
  });
}

/** Extra easy cardio allowed this week: 0 or 2. It runs for the 2 weeks after you accept it. */
export function extraQuota(s: AppState, week: number, date: string): number {
  const last = s.checkins.find((c) => c.week === week - 1);
  if (!last || week > 16) return 0;
  const accepted = s.checkins.some((c) => c.applied === 'extra-sessions' && c.week < week && week - c.week <= 2);
  const allowed = extraSessionsAllowed({
    sleep: last.sleep, energy: last.energy,
    pain: last.pain || s.pain.length > 0 || painLoggedInWeek(s, week),
    lighterWeek: weekInfo(week).lighter, ramadan: isRamadan(date, s.settings.ramadan),
  });
  return accepted && allowed ? 2 : 0;
}

/** The week that is waiting for a check-in, or null. Open from Sunday until the next Saturday. */
export function openCheckIn(s: AppState, today: string): number | null {
  const start = s.settings.startDate;
  const days = daysBetween(start, today);
  if (days < 6) return null;
  const week = Math.min(16, Math.floor((days + 1) / 7));
  if (days - (week * 7 - 1) > 6) return null;
  return s.checkins.some((c) => c.week === week) ? null : week;
}
