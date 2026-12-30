// The Sunday rules: compare weekly average weights and propose one change at most.
import { dec, msg, t, thousands } from '../i18n';
import { KCAL_FLOOR } from './calories';

export const SLOW_LOSS = 0.4;
export const FAST_LOSS = 1.2;
export const STEP_BONUS = 1500;
export const MAX_STEP_BONUS = 4500;
export const CUT_KCAL = 150;
export const ADD_KCAL = 200;
export const MIN_WEIGH_INS = 3;

export type ActionKind = 'none' | 'steps' | 'extra-sessions' | 'cut' | 'add';

export interface WeekRecord {
  week: number;
  /** 7-day average weight in kg, or null when there were fewer than 3 weigh-ins */
  average: number | null;
  /** 1 (bad) to 5 (very good) */
  sleep?: number;
  energy?: number;
  pain?: boolean;
  /** The change accepted at the end of this week */
  applied?: ActionKind;
}

export interface AdjustInput {
  /** All weeks so far, including the one that just ended (the last item) */
  weeks: WeekRecord[];
  currentKcal: number;
  currentStepBonus: number;
  /** True when next week is a lighter week (4, 8 or 12) */
  nextWeekLighter: boolean;
  /** True when Ramadan mode covers next week */
  nextWeekRamadan?: boolean;
  /** Lowest calorie target allowed */
  floor?: number;
}

export interface Proposal {
  kind: ActionKind;
  kcalChange: number;
  stepsChange: number;
  extraSessions: 0 | 1 | 2;
  title: string;
  reason: string;
  /** Average loss a week over the last 2 weeks, when known */
  rate: number | null;
}

/** Average of the weigh-ins from the last 7 days. Needs at least 3. */
export function sevenDayAverage(weights: number[]): number | null {
  const valid = weights.filter((w) => Number.isFinite(w) && w > 0);
  if (valid.length < MIN_WEIGH_INS) return null;
  return valid.reduce((a, b) => a + b, 0) / valid.length;
}

export interface ExtraSessionCheck {
  sleep?: number;
  energy?: number;
  pain?: boolean;
  lighterWeek: boolean;
  ramadan?: boolean;
}

/** Extra easy cardio is allowed only with good recovery. Never in lighter weeks, with pain, or in Ramadan. */
export function extraSessionsAllowed({ sleep, energy, pain, lighterWeek, ramadan }: ExtraSessionCheck): boolean {
  return !lighterWeek && !ramadan && !pain && (sleep ?? 0) >= 4 && (energy ?? 0) >= 4;
}

const none = (title: string, reason: string, rate: number | null = null): Proposal => ({
  kind: 'none', kcalChange: 0, stepsChange: 0, extraSessions: 0, title: t(title), reason, rate,
});

export function proposeAdjustment(input: AdjustInput): Proposal {
  const { weeks, currentKcal, currentStepBonus, nextWeekLighter, nextWeekRamadan, floor = KCAL_FLOOR.man } = input;
  const now = weeks[weeks.length - 1];
  if (!now) return none(msg('Keep going'), t('There is no data yet.'));
  if (now.average === null) {
    return none(msg('No change'), t('Weigh yourself at least {0} mornings a week, so the app can compare your averages.', MIN_WEIGH_INS));
  }

  const byWeek = new Map(weeks.map((w) => [w.week, w]));
  const loss = (week: number): number | null => {
    const a = byWeek.get(week - 1)?.average ?? null;
    const b = byWeek.get(week)?.average ?? null;
    return a === null || b === null ? null : Math.round((a - b) * 100) / 100;
  };
  const thisLoss = loss(now.week);
  const prevLoss = loss(now.week - 1);
  if (thisLoss === null || prevLoss === null) {
    return none(msg('No change'), t('The app needs 2 full weeks of loss to compare. Keep weighing yourself in the morning.'), thisLoss);
  }
  const rate = Math.round(((thisLoss + prevLoss) / 2) * 100) / 100;

  // Any change needs 2 full weeks to show its effect
  const lastChange = [...weeks].reverse().find((w) => w.week < now.week && w.applied && w.applied !== 'none');
  const weeksSinceChange = lastChange ? now.week - lastChange.week : Infinity;

  // Too fast: both weeks must come after week 2, because the first kilos are mostly water
  if (thisLoss > FAST_LOSS && prevLoss > FAST_LOSS && now.week - 1 > 2) {
    if (weeksSinceChange < 2) return none(msg('Wait one more week'), t('You changed the plan last week. Give it 2 weeks before changing again.'), rate);
    return {
      kind: 'add', kcalChange: ADD_KCAL, stepsChange: 0, extraSessions: 0, rate,
      title: t('Eat {0} kcal more a day', ADD_KCAL),
      reason: t('You lost more than {0} kg a week for 2 weeks. That is too fast and can cost you muscle.', dec(FAST_LOSS)),
    };
  }

  if (thisLoss < SLOW_LOSS && prevLoss < SLOW_LOSS) {
    if (weeksSinceChange < 2) return none(msg('Wait one more week'), t('You changed the plan last week. Give it 2 weeks before changing again.'), rate);

    // Activity first. Food is cut only when more activity was already tried and the loss stayed slow since then.
    const triedActivity = lastChange?.applied === 'steps' || lastChange?.applied === 'extra-sessions';
    const recovered = lastChange !== undefined
      && weeks.some((w) => w.week > lastChange.week && (loss(w.week) ?? 0) >= SLOW_LOSS);
    const activityFirst = !triedActivity || recovered;
    if (activityFirst) {
      if (extraSessionsAllowed({ sleep: now.sleep, energy: now.energy, pain: now.pain, lighterWeek: nextWeekLighter, ramadan: nextWeekRamadan })) {
        return {
          kind: 'extra-sessions', kcalChange: 0, stepsChange: 0, extraSessions: 2, rate,
          title: t('Add up to 2 easy cardio sessions a week'),
          reason: t('You lost less than {0} kg a week for 2 weeks, and your sleep and energy are good.', dec(SLOW_LOSS)),
        };
      }
      if (currentStepBonus + STEP_BONUS <= MAX_STEP_BONUS) {
        return {
          kind: 'steps', kcalChange: 0, stepsChange: STEP_BONUS, extraSessions: 0, rate,
          title: t('Walk {0} more steps a day', thousands(STEP_BONUS)),
          reason: t('You lost less than {0} kg a week for 2 weeks. Moving more comes before eating less.', dec(SLOW_LOSS)),
        };
      }
    }
    const cut = Math.min(CUT_KCAL, currentKcal - floor);
    if (cut > 0) {
      return {
        kind: 'cut', kcalChange: -cut, stepsChange: 0, extraSessions: 0, rate,
        title: t('Eat {0} kcal less a day', cut),
        reason: t('More activity was not enough after 2 weeks. Bread, starch and oil get a little smaller. Protein stays the same.'),
      };
    }
    return none(
      msg('No cut: you are at the minimum'),
      t('Your target is already {0} kcal, the lowest this plan allows. Check oil, bread, drinks and snacks for uncounted calories, and compare your waist.', thousands(floor)),
      rate,
    );
  }

  return none(msg('On track: no change'), t('Your average loss is {0} kg a week. Keep doing the same.', dec(rate)), rate);
}
