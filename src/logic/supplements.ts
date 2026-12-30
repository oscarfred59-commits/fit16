import { supplements, type ConditionId, type Conflict, type MedicineId, type Supplement } from '../data/supplements';
import { t } from '../i18n';
import { PROTEIN_TARGET } from './calories';

export const WHEY_SCOOP = { grams: 30, protein: 24, kcal: 118 };

export interface SupplementWarning extends Conflict {
  supplement: Supplement['id'];
}

export function warningsFor(id: Supplement['id'], conditions: ConditionId[], medicines: MedicineId[], otherMedicine = ''): SupplementWarning[] {
  const s = supplements.find((x) => x.id === id);
  if (!s) return [];
  const mine: (ConditionId | MedicineId)[] = [...conditions, ...medicines];
  const order = { stop: 0, doctor: 1, care: 2 };
  const list: SupplementWarning[] = s.conflicts.filter((c) => mine.includes(c.when)).map((c) => ({ ...c, supplement: id }));
  if (medicines.includes('other')) {
    const name = otherMedicine.trim() || t('your other medicine');
    list.push({ when: 'other', level: 'doctor', supplement: id, text: t('Ask your pharmacist if this is safe with {0}. The app cannot check it.', name) });
  }
  return list.sort((a, b) => order[a.level] - order[b.level]);
}

/** Scoops needed to reach the protein target from food. 0 when food is enough. Never more than 2. */
export function wheyScoops(foodProtein: number, target = PROTEIN_TARGET.man): number {
  const gap = target - foodProtein;
  if (gap <= 5) return 0;
  return Math.min(2, Math.ceil(gap / WHEY_SCOOP.protein));
}
