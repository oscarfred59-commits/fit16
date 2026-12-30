// Simple hand rules for restaurants and family meals. Values are averages for a man's hand.
// A woman's hand is smaller, so unitsFor() makes the amounts smaller too.
import type { Sex } from '../../logic/calories';

export interface PortionUnit {
  id: 'palm' | 'fist' | 'thumb' | 'bread' | 'sweet' | 'drink';
  name: string;
  what: string;
  kcal: number;
  protein: number;
  target: string;
  /** Weight in grams, shown in the text as {0} */
  grams?: number;
}

export const portionUnits: PortionUnit[] = [
  { id: 'palm', name: 'Palm of protein', what: 'Chicken, fish, meat, kefta or 2 eggs. Size and thickness of your palm, about {0} g cooked.', grams: 120, kcal: 200, protein: 30, target: 'Take 1.5 to 2' },
  { id: 'fist', name: 'Fist of starch', what: 'Rice, couscous, potatoes, pasta or lentils, cooked.', kcal: 200, protein: 6, target: 'Take 1' },
  { id: 'bread', name: 'Hand of bread', what: 'A piece the size of your open hand without fingers, about {0} g.', grams: 50, kcal: 125, protein: 4.5, target: 'Take 1, only if you skip the starch' },
  { id: 'thumb', name: 'Thumb of oil or fat', what: 'Olive oil, butter, sauce, nuts or cheese. One tablespoon.', kcal: 110, protein: 0, target: 'Take 1' },
  { id: 'sweet', name: 'Pastry or dessert', what: 'One chebakia, gazelle horn, small cake slice or scoop of ice cream.', kcal: 200, protein: 3, target: '0 or 1' },
  { id: 'drink', name: 'Sweet drink', what: 'Glass of soda, juice or sweet mint tea with 3 sugars.', kcal: 90, protein: 0, target: 'Choose water or tea without sugar' },
];

const byHand: PortionUnit['id'][] = ['palm', 'fist', 'bread', 'thumb'];
const smaller = (v: number, step: number) => Math.round((v * 0.75) / step) * step;

export function unitsFor(sex: Sex = 'man'): PortionUnit[] {
  if (sex === 'man') return portionUnits;
  return portionUnits.map((u) => (byHand.includes(u.id)
    ? { ...u, kcal: smaller(u.kcal, 5), protein: smaller(u.protein, 0.5), ...(u.grams ? { grams: smaller(u.grams, 10) } : {}) } : u));
}

export const restaurantRules: string[] = [
  'Fill half your plate with salad or vegetables first.',
  'Take 1.5 to 2 palms of protein: grilled, baked or from the tagine.',
  'Choose one starch: bread, or rice, or potatoes, or couscous. One fist.',
  'Eat from your side of the tagine and leave the oil in the dish.',
  'Drink water or tea without sugar.',
  'Stop when you are satisfied. You do not need to finish the plate.',
];

export const familyRules: string[] = [
  'The cook makes one dish for everyone. Your plate is served and weighed first.',
  'Measure the oil for the whole pot. Your part is the pot’s oil divided by the number of people.',
  'Cut your bread before sitting down and put the rest away from your place.',
  'For couscous: half the plate vegetables, one fist of couscous, two palms of meat or chicken.',
  'At weddings and parties: protein and salad first, then one dessert you really like.',
];

export const flexibleMealRules: string[] = [
  'One meal a week, not one day. Any food you like.',
  'Eat your other meals that day as planned. Do not skip meals before it.',
  'No extra training to pay for it. Go back to the plan at the next meal.',
];
