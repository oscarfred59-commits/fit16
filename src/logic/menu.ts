// Turns the menu data into exact portions for one day.
import { ingredientById, type FoodTag, type IngredientId } from '../data/food/ingredients';
import { getMeal, meals, type Meal, type Slot } from '../data/food/meals';
import { menuWeeks, ramadanMenu } from '../data/food/menus';
import { decIn, tIn, type Lang } from '../i18n';
import { KCAL_FLOOR, type Sex } from './calories';
import { daysBetween, weekday } from './dates';
import { isRamadan, type RamadanSettings } from './program';

export type Portions = Partial<Record<IngredientId, number>>;

export interface PlannedMeal {
  slot: Slot;
  meal: Meal;
  /** The meal that the menu planned, before any swap */
  plannedId: string;
  grams: Portions;
  kcal: number;
  protein: number;
}

export interface MenuOptions {
  week: number;
  date: string;
  kcalTarget: number;
  includeSnack: boolean;
  avoid: FoodTag[];
  swaps: Partial<Record<Slot, string>>;
  ramadan: RamadanSettings;
  sex?: Sex;
}

/** Clock time of a meal. In Ramadan nothing falls between fajr and sunset. */
export function slotTime(slot: Slot, ramadan: boolean): string {
  if (ramadan && slot === 'dinner') return 'late evening';
  if (ramadan && slot === 'snack') return 'after dinner';
  return slotInfo[slot].time;
}

export const slotInfo: Record<Slot, { name: string; time: string }> = {
  pre: { name: 'Pre-gym snack', time: '08:15' },
  breakfast: { name: 'Breakfast', time: '10:45' },
  lunch: { name: 'Lunch', time: '14:00' },
  dinner: { name: 'Dinner', time: '20:00' },
  snack: { name: 'Snack (optional)', time: '17:00' },
  iftar: { name: 'Iftar', time: 'sunset' },
  suhoor: { name: 'Suhoor', time: 'before fajr' },
};

export const entriesOf = (p: Portions) => Object.entries(p) as [IngredientId, number][];

export function nutrition(p: Portions): { kcal: number; protein: number } {
  let kcal = 0;
  let protein = 0;
  for (const [id, g] of entriesOf(p)) {
    kcal += (ingredientById[id].kcal * g) / 100;
    protein += (ingredientById[id].protein * g) / 100;
  }
  return { kcal, protein };
}

function flexKcal(p: Portions): number {
  return entriesOf(p).reduce((sum, [id, g]) => sum + (ingredientById[id].flex ? (ingredientById[id].kcal * g) / 100 : 0), 0);
}

const fineSteps: IngredientId[] = ['oliveOil', 'almonds', 'walnuts'];
const stepOf = (id: IngredientId) => (fineSteps.includes(id) ? 1 : 5);

/** Changes only bread, starch, oil and nuts. Protein foods and vegetables stay the same. */
export function scalePortions(p: Portions, factor: number, round: 'near' | 'up' = 'near'): Portions {
  const out: Portions = {};
  for (const [id, g] of entriesOf(p)) {
    if (!ingredientById[id].flex) { out[id] = g; continue; }
    const step = stepOf(id);
    const n = (g * factor) / step;
    out[id] = Math.max(step, (round === 'up' ? Math.ceil(n - 1e-9) : Math.round(n)) * step);
  }
  return out;
}

/** Smaller portions of meat, fish, cheese, thick yogurt and dry beans for women, who need less protein. Eggs stay whole. */
export function portionsFor(meal: Meal, sex: Sex = 'man'): Portions {
  if (sex === 'man') return meal.items;
  const out: Portions = {};
  for (const [id, g] of entriesOf(meal.items)) {
    const i = ingredientById[id];
    const big = i.aisle === 'meat' || i.aisle === 'fish' || (i.protein >= 10 && !i.flex && (i.aisle === 'dairy' || i.tags?.includes('legumes')) && !i.piece);
    out[id] = big ? Math.round((g * 0.75) / 5) * 5 : g;
  }
  return out;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function hasTag(meal: Meal, tags: FoodTag[]): boolean {
  return entriesOf(meal.items).some(([id]) => ingredientById[id].tags?.some((t) => tags.includes(t)));
}

/** Uses the planned meal, or the first alternative without the foods you avoid */
export function allowedMeal(id: string, avoid: FoodTag[]): Meal {
  const planned = getMeal(id);
  if (avoid.length === 0 || !hasTag(planned, avoid)) return planned;
  const options = [...planned.swaps.map(getMeal), ...meals.filter((m) => m.slot === planned.slot)];
  return options.find((m) => !hasTag(m, avoid)) ?? planned;
}

export function plannedIds(o: Pick<MenuOptions, 'week' | 'date' | 'includeSnack' | 'ramadan'>): [Slot, string][] {
  if (isRamadan(o.date, o.ramadan)) {
    const d = ramadanMenu[daysBetween(o.ramadan.start, o.date) % ramadanMenu.length];
    const list: [Slot, string][] = [['iftar', d.iftar], ['dinner', d.dinner], ['suhoor', d.suhoor]];
    return o.includeSnack ? [list[0], list[1], ['snack', d.snack], list[2]] : list;
  }
  const w = clamp(o.week, 1, 16);
  const d = menuWeeks[(w - 1) % menuWeeks.length][weekday(o.date)];
  const list: [Slot, string][] = [['pre', d.pre], ['breakfast', d.breakfast], ['lunch', d.lunch]];
  if (o.includeSnack) list.push(['snack', d.snack]);
  return [...list, ['dinner', d.dinner]];
}

export function dayMenu(o: MenuOptions): PlannedMeal[] {
  const plan = plannedIds(o).map(([slot, id]) => ({ slot, plannedId: id, meal: allowedMeal(id, o.avoid) }))
    .map((p) => ({ ...p, items: portionsFor(p.meal, o.sex) }));
  const base = plan.reduce((s, p) => s + nutrition(p.items).kcal, 0);
  const flex = plan.reduce((s, p) => s + flexKcal(p.items), 0);
  const factor = clamp(1 + (o.kcalTarget - base) / flex, 0.35, 2.2);
  const portions = plan.map((p) => scalePortions(p.items, factor));

  // Rounding must never take the day below the calorie minimum
  const total = () => portions.reduce((s, p) => s + nutrition(p).kcal, 0);
  for (let guard = 0; total() < KCAL_FLOOR[o.sex ?? 'man'] && guard < 40; guard += 1) {
    const p = portions[(guard + 1) % portions.length];
    const id = entriesOf(p).find(([i]) => ingredientById[i].flex)?.[0];
    if (id) p[id] = (p[id] ?? 0) + stepOf(id);
  }

  return plan.map((p, i) => {
    const swapId = o.swaps[p.slot];
    let meal = p.meal;
    let grams = portions[i];
    if (swapId && swapId !== p.meal.id) {
      // A swap is resized to the calories of the meal it replaces
      meal = getMeal(swapId);
      const goal = nutrition(portions[i]).kcal;
      const items = portionsFor(meal, o.sex);
      const own = nutrition(items).kcal;
      const own_flex = flexKcal(items);
      grams = own_flex > 0 ? scalePortions(items, clamp(1 + (goal - own) / own_flex, 0.3, 2.5), 'up') : items;
    }
    const n = nutrition(grams);
    return { slot: p.slot, plannedId: p.meal.id, meal, grams, kcal: Math.round(n.kcal), protein: Math.round(n.protein) };
  });
}

/** "210 g raw (about 160 g cooked)", "3 eggs" */
export function amountText(id: IngredientId, grams: number, lang: Lang = 'en'): string {
  const i = ingredientById[id];
  const g = tIn(lang, '{0} g', grams);
  if (i.piece) return `${pieces(i.pieceName?.[0] ?? '', Math.round((grams / i.piece) * 2) / 2, lang)} (${g})`;
  if (id === 'oliveOil') return tIn(lang, '{0} ({1} tsp)', g, decIn(lang, Math.max(0.5, Math.round((grams / 4.5) * 2) / 2), 0));
  if (i.cooked) return tIn(lang, '{0} (≈ {1} g cooked)', g, Math.round((grams * i.cooked) / 5) * 5);
  return g;
}

/** "3 eggs", "3 œufs". Arabic keeps one form of the word with every number. */
export function pieces(name: string, n: number, lang: Lang): string {
  const word = tIn(lang, name);
  const count = decIn(lang, n, 0);
  return lang === 'ar' ? `${word} × ${count}` : `${count} ${word}${n > 1 ? 's' : ''}`;
}
