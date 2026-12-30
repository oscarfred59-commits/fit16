// Weekly shopping list and the sheet for the cook, as plain text for WhatsApp.
import { aisleNames, ingredientById, pantry, type Aisle, type IngredientId } from '../data/food/ingredients';
import type { Slot } from '../data/food/meals';
import { decIn, msg, tIn, type Lang } from '../i18n';
import { addDays, dayNames, months, weekday } from './dates';
import { amountText, entriesOf, pieces, slotInfo, type PlannedMeal } from './menu';

export interface ShoppingItem {
  id: IngredientId;
  grams: number;
  text: string;
}

export interface MenuDay {
  date: string;
  meals: PlannedMeal[];
}

/** Lunch, dinner and iftar are multiplied when the whole family eats the same dish */
const sharedSlots: Slot[] = ['lunch', 'dinner', 'iftar'];

function buyText(id: IngredientId, grams: number, lang: Lang): string {
  const i = ingredientById[id];
  if (i.piece && id === 'egg') return pieces('egg', Math.ceil(grams / i.piece), lang);
  const rounded = Math.ceil(grams / 10) * 10;
  if (id === 'oliveOil') return tIn(lang, '{0} ml', Math.ceil(grams / 0.92 / 10) * 10);
  if (rounded >= 1000) return tIn(lang, '{0} kg', decIn(lang, Math.ceil(rounded / 50) / 20));
  return tIn(lang, '{0} g', rounded);
}

export function shoppingList(days: MenuDay[], people: number, lang: Lang): Record<Aisle, ShoppingItem[]> {
  const sum = new Map<IngredientId, number>();
  for (const day of days) {
    for (const m of day.meals) {
      const times = sharedSlots.includes(m.slot) ? Math.max(1, people) : 1;
      for (const [id, g] of entriesOf(m.grams)) sum.set(id, (sum.get(id) ?? 0) + g * times);
    }
  }
  const out = { meat: [], fish: [], dairy: [], produce: [], bakery: [], dry: [], other: [] } as Record<Aisle, ShoppingItem[]>;
  for (const [id, grams] of sum) out[ingredientById[id].aisle].push({ id, grams, text: buyText(id, grams, lang) });
  for (const list of Object.values(out)) list.sort((a, b) => b.grams - a.grams);
  return out;
}

const cleanName = (id: IngredientId, lang: Lang) =>
  tIn(lang, ingredientById[id].name).replace(/(,|،) (raw|dry|cru|crue|crus|crues|sec|secs|sèches|peeled|نيئ|نيئة|جاف|جافة|مقشر|مقشرة)$/i, '');

export function shoppingText(list: Record<Aisle, ShoppingItem[]>, week: number, people: number, lang: Lang): string {
  const lines = [`*${tIn(lang, 'Shopping list, week {0}', week)}*`];
  if (people > 1) lines.push(`(${tIn(lang, 'lunch and dinner for {0} people', people)})`);
  for (const [aisle, items] of Object.entries(list) as [Aisle, ShoppingItem[]][]) {
    if (items.length === 0) continue;
    lines.push('', `*${tIn(lang, aisleNames[aisle][0])}*`);
    for (const i of items) lines.push(`• ${cleanName(i.id, lang)}: ${i.text}`);
  }
  lines.push('', `*${tIn(lang, 'Check the cupboard for')}*: ${tIn(lang, pantry[0])}`);
  return lines.join('\n');
}

const measured: Aisle[] = ['meat', 'fish', 'bakery', 'dairy'];
const kitchenRules = [
  msg('Amounts for ONE person, weighed RAW.'),
  msg('• Oil: measure with a spoon, never pour.'),
  msg('• Cook in a tagine, oven, steamer or grill. No frying.'),
  msg('• Vegetables: as much as you like. No sugar, no butter.'),
  msg('• Serve and weigh this plate first.'),
];

const dayTitle = (date: string, lang: Lang) => {
  const [, m, d] = date.split('-').map(Number);
  return `*${tIn(lang, dayNames[weekday(date)])} ${d} ${tIn(lang, months[m - 1])}*`;
};

/** One page for the week: dish names, with grams only for what must be weighed */
export function weekCookSheet(days: MenuDay[], week: number, lang: Lang): string {
  const lines = [`*${tIn(lang, 'Cook sheet, week {0}', week)}*`, ...kitchenRules.map((x) => tIn(lang, x))];
  for (const day of days) {
    lines.push('', dayTitle(day.date, lang));
    for (const m of day.meals) {
      if (m.slot === 'pre' || m.slot === 'snack') continue;
      const weigh = entriesOf(m.grams)
        .filter(([id]) => {
          const i = ingredientById[id];
          return measured.includes(i.aisle) || i.flex || i.tags?.includes('legumes') || id === 'avocado' || id === 'olives';
        })
        .map(([id, g]) => (id === 'egg' ? buyText(id, g, lang) : `${shortName(id, lang)} ${tIn(lang, '{0} g', g)}`));
      lines.push(`${tIn(lang, slotInfo[m.slot].name)}: ${tIn(lang, m.meal.name)} (${weigh.join(lang === 'ar' ? '، ' : ', ')})`);
    }
  }
  return lines.join('\n');
}

const shortName = (id: IngredientId, lang: Lang) => {
  const name = cleanName(id, lang).split(/ \(|, |، | sans | بدون | no skin| 0 /)[0].trim();
  return name.charAt(0).toLowerCase() + name.slice(1);
};

/** Full recipe amounts for one day */
export function dayCookSheet(day: MenuDay, lang: Lang): string {
  const lines = [dayTitle(day.date, lang), tIn(lang, 'For ONE person, RAW weight.')];
  for (const m of day.meals) {
    lines.push('', `*${tIn(lang, slotInfo[m.slot].name)}: ${tIn(lang, m.meal.name)}*`);
    for (const [id, g] of entriesOf(m.grams)) lines.push(`• ${cleanName(id, lang)}: ${amountText(id, g, lang)}`);
    lines.push(tIn(lang, m.meal.how));
  }
  return lines.join('\n');
}

export function weekDates(monday: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}
