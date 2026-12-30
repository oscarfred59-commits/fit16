// Weekly shopping list and the sheet for the cook, as plain text for WhatsApp.
import { aisleNames, ingredientById, pantry, type Aisle, type IngredientId } from '../data/food/ingredients';
import type { Slot } from '../data/food/meals';
import { addDays, dayNames, dayNamesFr, shortDate, weekday } from './dates';
import { amountText, entriesOf, slotInfo, type PlannedMeal } from './menu';

export type Lang = 'en' | 'fr';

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
  if (i.piece && id === 'egg') {
    const n = Math.ceil(grams / i.piece);
    return lang === 'fr' ? `${n} œuf${n > 1 ? 's' : ''}` : `${n} egg${n > 1 ? 's' : ''}`;
  }
  const rounded = Math.ceil(grams / 10) * 10;
  if (id === 'oliveOil') return `${Math.ceil(grams / 0.92 / 10) * 10} ml`;
  if (rounded >= 1000) return `${(Math.ceil(rounded / 50) / 20).toFixed(2).replace(/0$/, '')} kg`;
  return `${rounded} g`;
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
  (lang === 'fr' ? ingredientById[id].fr : ingredientById[id].name).replace(/, (raw|dry|cru|crue|crus|crues|sec|secs|sèches|peeled)$/i, '');

export function shoppingText(list: Record<Aisle, ShoppingItem[]>, week: number, people: number, lang: Lang): string {
  const fr = lang === 'fr';
  const lines = [fr ? `*Courses, semaine ${week}*` : `*Shopping list, week ${week}*`];
  if (people > 1) lines.push(fr ? `(déjeuner et dîner pour ${people} personnes)` : `(lunch and dinner for ${people} people)`);
  for (const [aisle, items] of Object.entries(list) as [Aisle, ShoppingItem[]][]) {
    if (items.length === 0) continue;
    lines.push('', `*${aisleNames[aisle][fr ? 1 : 0]}*`);
    for (const i of items) lines.push(`• ${cleanName(i.id, lang)}: ${i.text}`);
  }
  lines.push('', fr ? `*À vérifier dans le placard*: ${pantry[1]}` : `*Check the cupboard for*: ${pantry[0]}`);
  return lines.join('\n');
}

const measured: Aisle[] = ['meat', 'fish', 'bakery', 'dairy'];

/** One page for the week: dish names, with grams only for what must be weighed */
export function weekCookSheet(days: MenuDay[], week: number, lang: Lang): string {
  const fr = lang === 'fr';
  const lines = fr
    ? [`*Feuille de cuisine, semaine ${week}*`, 'Quantités pour UNE personne, à peser CRU.', '• Huile : mesurer à la cuillère, jamais verser.', '• Cuisson : tajine, four, vapeur ou grill. Pas de friture.', '• Légumes à volonté. Ni sucre ni beurre.', '• Servir et peser sa part en premier.']
    : [`*Cook sheet, week ${week}*`, 'Amounts for ONE person, weighed RAW.', '• Oil: measure with a spoon, never pour.', '• Cook in a tagine, oven, steamer or grill. No frying.', '• Vegetables: as much as you like. No sugar, no butter.', '• Serve and weigh his plate first.'];
  for (const day of days) {
    const d = weekday(day.date);
    lines.push('', `*${(fr ? dayNamesFr : dayNames)[d]} ${shortDateIn(day.date, lang)}*`);
    for (const m of day.meals) {
      if (m.slot === 'pre' || m.slot === 'snack') continue;
      const weigh = entriesOf(m.grams)
        .filter(([id]) => {
          const i = ingredientById[id];
          return measured.includes(i.aisle) || i.flex || i.tags?.includes('legumes') || id === 'avocado' || id === 'olives';
        })
        .map(([id, g]) => (id === 'egg' ? buyText(id, g, lang) : `${shortName(id, lang)} ${g} g`));
      lines.push(`${slotInfo[m.slot][fr ? 'fr' : 'name']}: ${fr ? m.meal.fr : m.meal.name} (${weigh.join(', ')})`);
    }
  }
  return lines.join('\n');
}

const shortName = (id: IngredientId, lang: Lang) => {
  const name = cleanName(id, lang).split(/ \(|, | sans | no skin| 0 /)[0].trim();
  return name.charAt(0).toLowerCase() + name.slice(1);
};

const monthsFr = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
function shortDateIn(date: string, lang: Lang): string {
  if (lang === 'en') return shortDate(date);
  const [, m, d] = date.split('-').map(Number);
  return `${d} ${monthsFr[m - 1]}`;
}

/** Full recipe amounts for one day */
export function dayCookSheet(day: MenuDay, lang: Lang): string {
  const fr = lang === 'fr';
  const lines = [`*${(fr ? dayNamesFr : dayNames)[weekday(day.date)]} ${shortDateIn(day.date, lang)}*`, fr ? 'Pour UNE personne, poids CRU.' : 'For ONE person, RAW weight.'];
  for (const m of day.meals) {
    lines.push('', `*${slotInfo[m.slot][fr ? 'fr' : 'name']}: ${fr ? m.meal.fr : m.meal.name}*`);
    for (const [id, g] of entriesOf(m.grams)) lines.push(`• ${cleanName(id, lang)}: ${amountText(id, g, lang)}`);
    lines.push(fr ? m.meal.howFr : m.meal.how);
  }
  return lines.join('\n');
}

export function weekDates(monday: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}
