// Turns the menu data into exact portions for one day.
import { ingredientById, type FoodTag, type IngredientId } from '../data/food/ingredients';
import { getMeal, meals, type Meal, type Slot } from '../data/food/meals';
import { menuWeeks, ramadanMenu } from '../data/food/menus';
import { KCAL_FLOOR } from './calories';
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
}

/** Clock time of a meal. In Ramadan nothing falls between fajr and sunset. */
export function slotTime(slot: Slot, ramadan: boolean): string {
  if (ramadan && slot === 'dinner') return 'late evening';
  if (ramadan && slot === 'snack') return 'after dinner';
  return slotInfo[slot].time.toLowerCase();
}

export const slotInfo: Record<Slot, { name: string; fr: string; time: string }> = {
  pre: { name: 'Pre-gym snack', fr: 'Avant le sport', time: '08:15' },
  breakfast: { name: 'Breakfast', fr: 'Petit-déjeuner', time: '10:45' },
  lunch: { name: 'Lunch', fr: 'Déjeuner', time: '14:00' },
  dinner: { name: 'Dinner', fr: 'Dîner', time: '20:00' },
  snack: { name: 'Snack (optional)', fr: 'Collation (facultatif)', time: '17:00' },
  iftar: { name: 'Iftar', fr: 'Iftar', time: 'Sunset' },
  suhoor: { name: 'Suhoor', fr: 'Souhour', time: 'Before fajr' },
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
  const plan = plannedIds(o).map(([slot, id]) => ({ slot, plannedId: id, meal: allowedMeal(id, o.avoid) }));
  const base = plan.reduce((s, p) => s + nutrition(p.meal.items).kcal, 0);
  const flex = plan.reduce((s, p) => s + flexKcal(p.meal.items), 0);
  const factor = clamp(1 + (o.kcalTarget - base) / flex, 0.35, 2.2);
  const portions = plan.map((p) => scalePortions(p.meal.items, factor));

  // Rounding must never take the day below the 1,900 kcal minimum
  const total = () => portions.reduce((s, p) => s + nutrition(p).kcal, 0);
  for (let guard = 0; total() < KCAL_FLOOR && guard < 40; guard += 1) {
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
      const own = nutrition(meal.items).kcal;
      const own_flex = flexKcal(meal.items);
      grams = own_flex > 0 ? scalePortions(meal.items, clamp(1 + (goal - own) / own_flex, 0.3, 2.5), 'up') : meal.items;
    }
    const n = nutrition(grams);
    return { slot: p.slot, plannedId: p.meal.id, meal, grams, kcal: Math.round(n.kcal), protein: Math.round(n.protein) };
  });
}

/** "210 g raw (about 160 g cooked)", "3 eggs" */
export function amountText(id: IngredientId, grams: number, lang: 'en' | 'fr' = 'en'): string {
  const i = ingredientById[id];
  if (i.piece) {
    const n = Math.round((grams / i.piece) * 2) / 2;
    const name = i.pieceName?.[lang === 'fr' ? 1 : 0] ?? '';
    return `${n} ${name}${n > 1 ? 's' : ''} (${grams} g)`;
  }
  if (id === 'oliveOil') {
    const spoons = Math.max(0.5, Math.round((grams / 4.5) * 2) / 2);
    return lang === 'fr' ? `${grams} g (${spoons} c. à café)` : `${grams} g (${spoons} tsp)`;
  }
  if (i.cooked) {
    const c = Math.round((grams * i.cooked) / 5) * 5;
    return lang === 'fr' ? `${grams} g (≈ ${c} g cuit)` : `${grams} g (≈ ${c} g cooked)`;
  }
  return `${grams} g`;
}
