// The 4-week rotating menu. Program weeks 1, 5, 9, 13 use menu week 1; weeks 2, 6, 10, 14 use menu week 2; and so on.
// Every value is a meal id from meals.ts. Days run from Monday to Sunday.

export interface DayMenu {
  pre: string;
  breakfast: string;
  lunch: string;
  dinner: string;
  snack: string;
}

export interface RamadanDayMenu {
  iftar: string;
  dinner: string;
  suhoor: string;
  snack: string;
}

export const menuWeeks: DayMenu[][] = [
  // Menu week 1
  [
    { pre: 'pre-banana', breakfast: 'b-omelette', lunch: 'l-chicken-lemon', dinner: 'd-tuna-salad', snack: 's-yogurt-almonds' },
    { pre: 'pre-dates-milk', breakfast: 'b-oats', lunch: 'l-kefta-tagine', dinner: 'd-turkey-soup', snack: 's-tuna-bread' },
    { pre: 'pre-bread-honey', breakfast: 'b-sardine-toast', lunch: 'l-lentils-beef', dinner: 'd-chicken-zaalouk', snack: 's-apple-yogurt' },
    { pre: 'pre-banana', breakfast: 'b-jben-eggs', lunch: 'l-fish-rice', dinner: 'd-harira', snack: 's-yogurt-honey' },
    { pre: 'pre-orange-dates', breakfast: 'b-chicken-sandwich', lunch: 'l-couscous-beef', dinner: 'd-omelette-tuna', snack: 's-yogurt-almonds' },
    { pre: 'pre-oats-milk', breakfast: 'b-shakshuka', lunch: 'l-chicken-brochettes', dinner: 'd-baked-hake', snack: 's-jben-tomato' },
    { pre: 'pre-apple-bread', breakfast: 'b-avocado-eggs', lunch: 'l-beef-peas', dinner: 'd-lentil-soup', snack: 's-turkey-roll' },
  ],
  // Menu week 2
  [
    { pre: 'pre-dates-milk', breakfast: 'b-tuna-sandwich', lunch: 'l-turkey-bulgur', dinner: 'd-kefta-taktouka', snack: 's-yogurt-honey' },
    { pre: 'pre-banana', breakfast: 'b-apple-oats', lunch: 'l-fish-tagine', dinner: 'd-chicken-soup', snack: 's-eggs' },
    { pre: 'pre-yogurt-honey', breakfast: 'b-omelette', lunch: 'l-rfissa', dinner: 'd-shrimp-salad', snack: 's-yogurt-almonds' },
    { pre: 'pre-bread-honey', breakfast: 'b-turkey-toast', lunch: 'l-beef-zucchini', dinner: 'd-fish-soup', snack: 's-apple-yogurt' },
    { pre: 'pre-banana', breakfast: 'b-oats', lunch: 'l-couscous-chicken', dinner: 'd-sardines-bissara', snack: 's-jben-tomato' },
    { pre: 'pre-orange-dates', breakfast: 'b-lentil-eggs', lunch: 'l-tuna-pasta', dinner: 'd-chicken-plate', snack: 's-yogurt-honey' },
    { pre: 'pre-oats-milk', breakfast: 'b-jben-eggs', lunch: 'l-chicken-roast', dinner: 'd-stuffed-peppers', snack: 's-tuna-bread' },
  ],
  // Menu week 3
  [
    { pre: 'pre-banana', breakfast: 'b-avocado-eggs', lunch: 'l-loubia', dinner: 'd-salmon-beans', snack: 's-turkey-roll' },
    { pre: 'pre-bread-honey', breakfast: 'b-chicken-sandwich', lunch: 'l-lamb-beans', dinner: 'd-omelette-tuna', snack: 's-yogurt-almonds' },
    { pre: 'pre-dates-milk', breakfast: 'b-bissara', lunch: 'l-chicken-vermicelli', dinner: 'd-beef-peppers', snack: 's-apple-yogurt' },
    { pre: 'pre-orange-dates', breakfast: 'b-oats', lunch: 'l-sardines-potato', dinner: 'd-turkey-soup', snack: 's-eggs' },
    { pre: 'pre-banana', breakfast: 'b-tuna-sandwich', lunch: 'l-couscous-beef', dinner: 'd-cauliflower-gratin', snack: 's-yogurt-honey' },
    { pre: 'pre-yogurt-honey', breakfast: 'b-shakshuka', lunch: 'l-shrimp-rice', dinner: 'd-chicken-zaalouk', snack: 's-yogurt-almonds' },
    { pre: 'pre-apple-bread', breakfast: 'b-omelette', lunch: 'l-chicken-lemon', dinner: 'd-harira', snack: 's-tuna-bread' },
  ],
  // Menu week 4
  [
    { pre: 'pre-oats-milk', breakfast: 'b-turkey-toast', lunch: 'l-fish-rice', dinner: 'd-eggplant-turkey', snack: 's-yogurt-honey' },
    { pre: 'pre-banana', breakfast: 'b-jben-eggs', lunch: 'l-chicken-brochettes', dinner: 'd-fish-soup', snack: 's-turkey-roll' },
    { pre: 'pre-dates-milk', breakfast: 'b-apple-oats', lunch: 'l-kefta-tagine', dinner: 'd-tuna-salad', snack: 's-eggs' },
    { pre: 'pre-bread-honey', breakfast: 'b-sardine-toast', lunch: 'l-lentils-beef', dinner: 'd-chicken-plate', snack: 's-yogurt-almonds' },
    { pre: 'pre-banana', breakfast: 'b-avocado-eggs', lunch: 'l-couscous-chicken', dinner: 'd-baked-hake', snack: 's-apple-yogurt' },
    { pre: 'pre-orange-dates', breakfast: 'b-chicken-sandwich', lunch: 'l-beef-peas', dinner: 'd-lentil-soup', snack: 's-jben-tomato' },
    { pre: 'pre-yogurt-honey', breakfast: 'b-omelette', lunch: 'l-fish-tagine', dinner: 'd-chicken-soup', snack: 's-yogurt-almonds' },
  ],
];

// Ramadan mode: 14 days that repeat. Iftar at sunset, dinner after prayer or training, suhoor before fajr.
export const ramadanMenu: RamadanDayMenu[] = [
  { iftar: 'i-harira-egg', dinner: 'd-chicken-zaalouk', suhoor: 'u-oats', snack: 's-yogurt-almonds' },
  { iftar: 'i-chicken-soup', dinner: 'd-tuna-salad', suhoor: 'u-eggs-bread', snack: 's-apple-yogurt' },
  { iftar: 'i-lentil-soup', dinner: 'd-baked-hake', suhoor: 'u-jben-bread', snack: 's-yogurt-honey' },
  { iftar: 'i-kefta-soup', dinner: 'd-chicken-plate', suhoor: 'u-apple-oats', snack: 's-eggs' },
  { iftar: 'i-harira-egg', dinner: 'd-shrimp-salad', suhoor: 'u-chicken-bread', snack: 's-yogurt-almonds' },
  { iftar: 'i-fish-soup', dinner: 'd-kefta-taktouka', suhoor: 'u-oats', snack: 's-apple-yogurt' },
  { iftar: 'i-chickpea-chicken', dinner: 'd-omelette-tuna', suhoor: 'u-tuna-bread', snack: 's-yogurt-honey' },
  { iftar: 'i-harira-egg', dinner: 'd-salmon-beans', suhoor: 'u-eggs-bread', snack: 's-turkey-roll' },
  { iftar: 'i-briouat-tuna', dinner: 'd-beef-peppers', suhoor: 'u-apple-oats', snack: 's-yogurt-almonds' },
  { iftar: 'i-chicken-soup', dinner: 'd-sardines-bissara', suhoor: 'u-jben-bread', snack: 's-yogurt-honey' },
  { iftar: 'i-harira-egg', dinner: 'd-turkey-soup', suhoor: 'u-oats', snack: 's-jben-tomato' },
  { iftar: 'i-lentil-soup', dinner: 'd-fish-soup', suhoor: 'u-chicken-bread', snack: 's-apple-yogurt' },
  { iftar: 'i-chickpea-chicken', dinner: 'd-stuffed-peppers', suhoor: 'u-eggs-bread', snack: 's-yogurt-almonds' },
  { iftar: 'i-fish-soup', dinner: 'd-eggplant-turkey', suhoor: 'u-tuna-bread', snack: 's-yogurt-honey' },
];
