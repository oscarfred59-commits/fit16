export type FoodTag = 'fish' | 'shellfish' | 'dairy' | 'egg' | 'red-meat' | 'poultry' | 'gluten' | 'nuts' | 'legumes';
export type Aisle = 'meat' | 'fish' | 'dairy' | 'produce' | 'dry' | 'bakery' | 'other';

export interface Ingredient {
  name: string;
  fr: string;
  aisle: Aisle;
  /** Values for 100 g, in the state given by the name (raw or dry unless it says otherwise) */
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  /** Portion that the app may make bigger or smaller to match your calorie target */
  flex?: boolean;
  /** Weight of one piece in grams, to show "3 eggs" and so on */
  piece?: number;
  pieceName?: [string, string];
  /** Cooked weight divided by raw weight. Used to show the plate weight. */
  cooked?: number;
  tags?: FoodTag[];
}

// Nutrition values are standard reference values per 100 g (USDA and CIQUAL tables, rounded).
export const ingredients = {
  // Meat and poultry
  chickenBreast: { name: 'Chicken breast, raw', fr: 'Blanc de poulet, cru', aisle: 'meat', kcal: 120, protein: 22.5, carbs: 0, fat: 2.6, cooked: 0.75, tags: ['poultry'] },
  chickenThigh: { name: 'Chicken thigh, no skin or bone, raw', fr: 'Cuisse de poulet sans peau ni os, crue', aisle: 'meat', kcal: 121, protein: 19.7, carbs: 0, fat: 4.1, cooked: 0.75, tags: ['poultry'] },
  turkeyBreast: { name: 'Turkey breast, raw', fr: 'Blanc de dinde, cru', aisle: 'meat', kcal: 114, protein: 23.7, carbs: 0, fat: 1.5, cooked: 0.75, tags: ['poultry'] },
  turkeyMince: { name: 'Lean turkey mince, raw', fr: 'Dinde hachée maigre, crue', aisle: 'meat', kcal: 135, protein: 20, carbs: 0, fat: 6, cooked: 0.75, tags: ['poultry'] },
  beefLean: { name: 'Lean beef, fat removed, raw', fr: 'Bœuf maigre dégraissé, cru', aisle: 'meat', kcal: 150, protein: 21.5, carbs: 0, fat: 7, cooked: 0.65, tags: ['red-meat'] },
  kefta: { name: 'Lean kefta (beef mince, max 10% fat), raw', fr: 'Kefta maigre (bœuf haché, max 10 % MG), crue', aisle: 'meat', kcal: 176, protein: 20, carbs: 0, fat: 10, cooked: 0.75, tags: ['red-meat'] },
  lambLean: { name: 'Lean lamb leg, fat removed, raw', fr: 'Gigot d’agneau dégraissé, cru', aisle: 'meat', kcal: 150, protein: 20.5, carbs: 0, fat: 7.3, cooked: 0.68, tags: ['red-meat'] },
  // Fish
  hake: { name: 'White fish fillet (hake, whiting), raw', fr: 'Filet de poisson blanc (merlu, merlan), cru', aisle: 'fish', kcal: 80, protein: 17.5, carbs: 0, fat: 1.1, cooked: 0.8, tags: ['fish'] },
  seaBream: { name: 'Sea bream fillet, raw', fr: 'Filet de dorade, cru', aisle: 'fish', kcal: 120, protein: 19.5, carbs: 0, fat: 4.6, cooked: 0.8, tags: ['fish'] },
  sardines: { name: 'Fresh sardines, cleaned, raw', fr: 'Sardines fraîches nettoyées, crues', aisle: 'fish', kcal: 155, protein: 20, carbs: 0, fat: 8.4, cooked: 0.8, tags: ['fish'] },
  salmon: { name: 'Salmon fillet, raw', fr: 'Filet de saumon, cru', aisle: 'fish', kcal: 200, protein: 20.4, carbs: 0, fat: 13, cooked: 0.8, tags: ['fish'] },
  shrimp: { name: 'Shrimp, peeled, raw', fr: 'Crevettes décortiquées, crues', aisle: 'fish', kcal: 85, protein: 20, carbs: 0, fat: 0.5, cooked: 0.75, tags: ['shellfish'] },
  tuna: { name: 'Canned tuna in water, drained', fr: 'Thon au naturel, égoutté', aisle: 'fish', kcal: 112, protein: 25, carbs: 0, fat: 0.9, tags: ['fish'] },
  sardinesCan: { name: 'Canned sardines, drained', fr: 'Sardines en conserve, égouttées', aisle: 'fish', kcal: 205, protein: 24, carbs: 0, fat: 12, tags: ['fish'] },
  // Eggs and dairy
  egg: { name: 'Eggs', fr: 'Œufs', aisle: 'dairy', kcal: 143, protein: 12.6, carbs: 0.7, fat: 9.5, piece: 55, pieceName: ['egg', 'œuf'], tags: ['egg'] },
  milk: { name: 'Semi-skimmed milk', fr: 'Lait demi-écrémé', aisle: 'dairy', kcal: 47, protein: 3.3, carbs: 4.8, fat: 1.6, tags: ['dairy'] },
  lben: { name: 'Lben (buttermilk)', fr: 'Lben (lait fermenté)', aisle: 'dairy', kcal: 40, protein: 3.3, carbs: 4.7, fat: 0.9, tags: ['dairy'] },
  yogurt: { name: 'Plain yogurt, no sugar', fr: 'Yaourt nature sans sucre', aisle: 'dairy', kcal: 60, protein: 3.6, carbs: 4.7, fat: 3.2, tags: ['dairy'] },
  strainedYogurt: { name: 'Greek yogurt or skyr, 0 to 2% fat', fr: 'Yaourt grec ou skyr, 0 à 2 % MG', aisle: 'dairy', kcal: 70, protein: 10, carbs: 4, fat: 1.6, tags: ['dairy'] },
  jben: { name: 'Fresh cheese (jben), light', fr: 'Fromage frais (jben) léger', aisle: 'dairy', kcal: 130, protein: 12, carbs: 3.5, fat: 7.5, tags: ['dairy'] },
  edam: { name: 'Edam cheese', fr: 'Fromage rouge (edam)', aisle: 'dairy', kcal: 345, protein: 25, carbs: 1.4, fat: 27, tags: ['dairy'] },
  // Bread, grains, starches
  bread: { name: 'Whole-wheat bread (khobz)', fr: 'Pain complet (khobz)', aisle: 'bakery', kcal: 250, protein: 9, carbs: 48, fat: 2, flex: true, tags: ['gluten'] },
  barleyBread: { name: 'Barley bread', fr: 'Pain d’orge', aisle: 'bakery', kcal: 245, protein: 8, carbs: 48, fat: 2, flex: true, tags: ['gluten'] },
  oats: { name: 'Oats, dry', fr: 'Flocons d’avoine, secs', aisle: 'dry', kcal: 375, protein: 13, carbs: 62, fat: 7, flex: true, tags: ['gluten'] },
  couscous: { name: 'Couscous, dry', fr: 'Couscous, sec', aisle: 'dry', kcal: 370, protein: 12.5, carbs: 75, fat: 1, flex: true, cooked: 2.6, tags: ['gluten'] },
  rice: { name: 'Rice, dry', fr: 'Riz, sec', aisle: 'dry', kcal: 358, protein: 7, carbs: 79, fat: 0.7, flex: true, cooked: 2.8 },
  bulgur: { name: 'Bulgur, dry', fr: 'Boulgour, sec', aisle: 'dry', kcal: 345, protein: 12.3, carbs: 70, fat: 1.4, flex: true, cooked: 2.8, tags: ['gluten'] },
  pasta: { name: 'Pasta, dry', fr: 'Pâtes, sèches', aisle: 'dry', kcal: 358, protein: 12.5, carbs: 72, fat: 1.5, flex: true, cooked: 2.3, tags: ['gluten'] },
  vermicelli: { name: 'Vermicelli, dry', fr: 'Vermicelles, secs', aisle: 'dry', kcal: 358, protein: 12, carbs: 73, fat: 1.5, flex: true, cooked: 2.4, tags: ['gluten'] },
  flour: { name: 'Flour', fr: 'Farine', aisle: 'dry', kcal: 350, protein: 10, carbs: 74, fat: 1, tags: ['gluten'] },
  potato: { name: 'Potatoes, raw', fr: 'Pommes de terre, crues', aisle: 'produce', kcal: 77, protein: 2, carbs: 17, fat: 0.1, flex: true },
  sweetPotato: { name: 'Sweet potato, raw', fr: 'Patate douce, crue', aisle: 'produce', kcal: 86, protein: 1.6, carbs: 20, fat: 0.1, flex: true },
  // Legumes
  lentils: { name: 'Lentils, dry', fr: 'Lentilles, sèches', aisle: 'dry', kcal: 345, protein: 24.5, carbs: 50, fat: 1.2, cooked: 2.4, tags: ['legumes'] },
  chickpeas: { name: 'Chickpeas, cooked and drained', fr: 'Pois chiches, cuits et égouttés', aisle: 'dry', kcal: 150, protein: 8.5, carbs: 22, fat: 2.6, tags: ['legumes'] },
  whiteBeans: { name: 'White beans, dry', fr: 'Haricots blancs, secs', aisle: 'dry', kcal: 320, protein: 22.5, carbs: 45, fat: 1.2, cooked: 2.3, tags: ['legumes'] },
  splitFava: { name: 'Split broad beans, dry', fr: 'Fèves sèches cassées', aisle: 'dry', kcal: 335, protein: 26, carbs: 45, fat: 1.5, tags: ['legumes'] },
  peas: { name: 'Green peas', fr: 'Petits pois', aisle: 'produce', kcal: 80, protein: 5.4, carbs: 11, fat: 0.4, tags: ['legumes'] },
  // Fats, nuts, sweet
  oliveOil: { name: 'Olive oil', fr: 'Huile d’olive', aisle: 'dry', kcal: 884, protein: 0, carbs: 0, fat: 100, flex: true },
  olives: { name: 'Olives, no stone', fr: 'Olives dénoyautées', aisle: 'dry', kcal: 145, protein: 1, carbs: 1, fat: 15 },
  avocado: { name: 'Avocado', fr: 'Avocat', aisle: 'produce', kcal: 165, protein: 2, carbs: 2, fat: 15.5 },
  almonds: { name: 'Almonds', fr: 'Amandes', aisle: 'dry', kcal: 600, protein: 21, carbs: 9, fat: 51, flex: true, tags: ['nuts'] },
  walnuts: { name: 'Walnuts', fr: 'Noix', aisle: 'dry', kcal: 670, protein: 15, carbs: 7, fat: 65, flex: true, tags: ['nuts'] },
  honey: { name: 'Honey', fr: 'Miel', aisle: 'dry', kcal: 310, protein: 0.3, carbs: 80, fat: 0 },
  dates: { name: 'Dates, no stone', fr: 'Dattes dénoyautées', aisle: 'dry', kcal: 280, protein: 2, carbs: 68, fat: 0.4, piece: 8, pieceName: ['date', 'datte'] },
  tomatoPaste: { name: 'Tomato paste', fr: 'Concentré de tomate', aisle: 'dry', kcal: 82, protein: 4.3, carbs: 15, fat: 0.5 },
  // Fruit
  banana: { name: 'Banana, peeled', fr: 'Banane épluchée', aisle: 'produce', kcal: 89, protein: 1.1, carbs: 20.5, fat: 0.3 },
  orange: { name: 'Orange, peeled', fr: 'Orange épluchée', aisle: 'produce', kcal: 47, protein: 0.9, carbs: 9.5, fat: 0.1 },
  apple: { name: 'Apple', fr: 'Pomme', aisle: 'produce', kcal: 52, protein: 0.3, carbs: 11.5, fat: 0.2 },
  strawberries: { name: 'Strawberries', fr: 'Fraises', aisle: 'produce', kcal: 32, protein: 0.7, carbs: 6, fat: 0.3 },
  // Vegetables
  tomato: { name: 'Tomatoes', fr: 'Tomates', aisle: 'produce', kcal: 18, protein: 0.9, carbs: 2.7, fat: 0.2 },
  cucumber: { name: 'Cucumber', fr: 'Concombre', aisle: 'produce', kcal: 15, protein: 0.7, carbs: 2.2, fat: 0.1 },
  onion: { name: 'Onions', fr: 'Oignons', aisle: 'produce', kcal: 40, protein: 1.1, carbs: 7.6, fat: 0.1 },
  carrot: { name: 'Carrots', fr: 'Carottes', aisle: 'produce', kcal: 38, protein: 0.8, carbs: 7, fat: 0.2 },
  zucchini: { name: 'Zucchini', fr: 'Courgettes', aisle: 'produce', kcal: 17, protein: 1.2, carbs: 2.1, fat: 0.3 },
  eggplant: { name: 'Eggplant', fr: 'Aubergines', aisle: 'produce', kcal: 25, protein: 1, carbs: 3, fat: 0.2 },
  pepper: { name: 'Bell peppers', fr: 'Poivrons', aisle: 'produce', kcal: 26, protein: 1, carbs: 4.2, fat: 0.3 },
  cauliflower: { name: 'Cauliflower', fr: 'Chou-fleur', aisle: 'produce', kcal: 25, protein: 1.9, carbs: 3, fat: 0.3 },
  greenBeans: { name: 'Green beans', fr: 'Haricots verts', aisle: 'produce', kcal: 31, protein: 1.8, carbs: 4.3, fat: 0.2 },
  cabbage: { name: 'Cabbage', fr: 'Chou', aisle: 'produce', kcal: 25, protein: 1.3, carbs: 3.3, fat: 0.1 },
  pumpkin: { name: 'Pumpkin', fr: 'Potiron (courge)', aisle: 'produce', kcal: 26, protein: 1, carbs: 5, fat: 0.1 },
  turnip: { name: 'Turnips', fr: 'Navets', aisle: 'produce', kcal: 28, protein: 0.9, carbs: 4.6, fat: 0.1 },
  lettuce: { name: 'Lettuce', fr: 'Laitue', aisle: 'produce', kcal: 15, protein: 1.4, carbs: 1.6, fat: 0.2 },
  beetroot: { name: 'Beetroot, cooked', fr: 'Betterave cuite', aisle: 'produce', kcal: 44, protein: 1.7, carbs: 8, fat: 0.2 },
  spinach: { name: 'Spinach', fr: 'Épinards', aisle: 'produce', kcal: 23, protein: 2.9, carbs: 1.4, fat: 0.4 },
  mushrooms: { name: 'Mushrooms', fr: 'Champignons', aisle: 'produce', kcal: 22, protein: 3.1, carbs: 2.3, fat: 0.3 },
  artichoke: { name: 'Artichoke hearts', fr: 'Fonds d’artichaut', aisle: 'produce', kcal: 45, protein: 3, carbs: 5, fat: 0.2 },
  fennel: { name: 'Fennel', fr: 'Fenouil', aisle: 'produce', kcal: 28, protein: 1.2, carbs: 4.2, fat: 0.2 },
} satisfies Record<string, Ingredient>;

export type IngredientId = keyof typeof ingredients;
export const ingredientById = ingredients as Record<IngredientId, Ingredient>;

export const aisleNames: Record<Aisle, [string, string]> = {
  meat: ['Meat and poultry', 'Viande et volaille'],
  fish: ['Fish and tins', 'Poisson et conserves'],
  dairy: ['Eggs and dairy', 'Œufs et produits laitiers'],
  produce: ['Fruit and vegetables', 'Fruits et légumes'],
  bakery: ['Bread', 'Pain'],
  dry: ['Dry goods, oil and nuts', 'Épicerie, huile et fruits secs'],
  other: ['Other', 'Autres'],
};

/** Always in the kitchen. Not counted because the calories are close to zero. */
export const pantry: [string, string] = [
  'Garlic, parsley, coriander, lemon, preserved lemon, cumin, paprika, ginger, turmeric, cinnamon, saffron, ras el hanout, black pepper, salt, vinegar, unsweetened mint tea',
  'Ail, persil, coriandre, citron, citron confit, cumin, paprika, gingembre, curcuma, cannelle, safran, ras el hanout, poivre, sel, vinaigre, thé à la menthe sans sucre',
];
