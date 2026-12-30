import type { CardioBlock } from '../data/types';
import { t } from '../i18n';

export interface CardioPhase {
  label: 'Easy start' | 'Hard' | 'Easy' | 'Easy finish' | 'Steady' | 'Done';
  /** Seconds left in this part */
  left: number;
  round?: number;
}

/** What to do after `elapsed` seconds of a cardio block */
export function cardioPhase(c: CardioBlock, elapsed: number): CardioPhase {
  const total = c.minutes * 60;
  if (elapsed >= total) return { label: 'Done', left: 0 };
  if (c.type === 'easy' || !c.rounds || !c.workSec || !c.easySec) return { label: 'Steady', left: total - elapsed };
  const round = c.workSec + c.easySec;
  const lead = (total - c.rounds * round) / 2;
  if (elapsed < lead) return { label: 'Easy start', left: lead - elapsed };
  const inside = elapsed - lead;
  const n = Math.floor(inside / round);
  if (n >= c.rounds) return { label: 'Easy finish', left: total - elapsed };
  const at = inside - n * round;
  return at < c.workSec ? { label: 'Hard', left: c.workSec - at, round: n + 1 } : { label: 'Easy', left: round - at, round: n + 1 };
}

/** RPE for cardio, in words */
export function hardText(rpe: number): string {
  return rpe <= 7 ? t('you can say only a few words') : t('you cannot talk, but you stay in control');
}

export function effortText(rpe: number): string {
  if (rpe <= 3) return t('Very easy. You could sing.');
  if (rpe <= 5) return t('Easy. You can speak in full sentences.');
  return t('Hard: {0}.', hardText(rpe));
}
