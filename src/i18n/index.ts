// Every text in the app is written in English in the code. fr.json and ar.json hold the translations:
// the English text on the left, the translation on the right. A missing text is shown in English.
import { aisleNames, ingredientById, pantry } from '../data/food/ingredients';
import { meals } from '../data/food/meals';
import arabic from './ar.json';
import french from './fr.json';

export type Lang = 'en' | 'fr' | 'ar';
export const languages: [Lang, string][] = [['ar', 'العربية'], ['fr', 'Français'], ['en', 'English']];

type Texts = Record<string, string>;
// Meals and ingredients keep their French name next to the English one, in src/data/food
const french_food: Texts = {};
for (const m of meals) { french_food[m.name] = m.fr; french_food[m.how] = m.howFr; }
for (const i of Object.values(ingredientById)) {
  french_food[i.name] = i.fr;
  if (i.pieceName) french_food[i.pieceName[0]] = i.pieceName[1];
}
for (const [en, fr] of [...Object.values(aisleNames), pantry]) french_food[en] = fr;

export const texts: Record<Lang, Texts> = { en: {}, fr: { ...french_food, ...french }, ar: arabic };

let current: Lang = 'en';
export const getLang = (): Lang => current;
export const setLang = (lang: Lang) => { current = lang; };
export const isRtl = (lang: Lang = current) => lang === 'ar';

/** The phone's language, when the app has it */
export function phoneLang(): Lang {
  const wanted = typeof navigator === 'undefined' ? [] : navigator.languages ?? [navigator.language];
  for (const l of wanted) {
    const short = l.slice(0, 2);
    if (short === 'ar' || short === 'fr' || short === 'en') return short;
  }
  return 'en';
}

type Value = string | number;
export const fill = (text: string, values: Value[]) => text.replace(/\{(\d)\}/g, (_, i: string) => String(values[Number(i)] ?? ''));

// Arabic verbs change when you speak to a woman. "اكتب~" adds the letter ي for her, and "[اختر|اختاري]" gives both words.
let toWoman = false;
export const setToWoman = (v: boolean) => { toWoman = v; };
export const address = (text: string, woman = toWoman) => text
  .replace(/\[([^\]|]*)\|([^\]|]*)\]/g, (_, man: string, wom: string) => (woman ? wom : man))
  .replace(/~/g, woman ? 'ي' : '');

/** Translates into a given language. {0}, {1} are replaced by the values. */
export const tIn = (lang: Lang, text: string, ...values: Value[]): string => fill(address(texts[lang][text] ?? text), values);

/** Translates into the language of the app */
export const t = (text: string, ...values: Value[]): string => tIn(current, text, ...values);

/** Marks a text that is translated later, when it is shown */
export const msg = <T extends string>(text: T): T => text;

// ---------- Numbers ----------

/** 82.5 in English, 82,5 in French and Arabic. Without `digits`, only the decimals that are needed. */
export const decIn = (lang: Lang, v: number, digits?: number): string => {
  const text = digits ? v.toFixed(digits) : String(Math.round(v * 100) / 100);
  return lang === 'en' ? text : text.replace('.', ',');
};
export const dec = (v: number, digits?: number) => decIn(current, v, digits);

/** 1,900 in English, 1 900 in French and Arabic */
export const thousands = (v: number) => {
  const text = Math.round(v).toLocaleString('en-US');
  return current === 'en' ? text : text.replace(/,/g, '\u00a0');
};

/** Keeps "40×10" or "+1.2" in the right order inside Arabic text */
export const ltr = (text: string) => (current === 'ar' ? `\u2066${text}\u2069` : text);

/** Between the words of a list */
export const comma = () => (current === 'ar' ? '، ' : ', ');
