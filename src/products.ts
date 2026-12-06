export type ProductCategory = 'sparkling-juice' | 'soft-drink' | 'water' | 'energy' | 'nectar';
export type ProductPackage = 'plastic' | 'glass' | 'large' | 'small' | 'can';

export interface Product {
  id: string;
  name: string;
  en: string;
  type: ProductCategory;
  flavor?: string;
  package: ProductPackage;
  volumeMl?: number;
  description: string;
  hue?: number;
  liquidTone?: LiquidTone;
  photo: string;
}

export type LiquidTone = 'water' | 'cola';

export const bismarkUploads = 'https://bismarkdrinks.com/wp-content/uploads/';
const bottlePhoto = (time: string) => '2026/09/Screenshot-2026-09-03-' + time + '.png';
const waterPhoto = '2025/12/photo_2_2025-12-29_21-58-45-1.webp';

export const products = [
  {
    id: 'orange-mango', name: 'آبمیوه گازدار پرتقال با طعم انبه', en: 'Orange & Mango',
    type: 'sparkling-juice', flavor: 'پرتقال و انبه', package: 'plastic', volumeMl: 1000,
    description: 'طعم مرکباتی پرتقال در کنار عطر شیرین انبه، ترکیب این نوشیدنی گازدار بیسمارک را می‌سازد.',
    hue: 174, photo: bottlePhoto('091514'),
  },
  {
    id: 'cola', name: 'نوشابه کولا', en: 'Cola', type: 'soft-drink', flavor: 'کولا', package: 'plastic', volumeMl: 1500,
    description: 'نوشابهٔ گازدار بیسمارک با طعم کولا در بطری با برچسب قرمز.',
    liquidTone: 'cola', photo: '2025/12/Screenshot-5.webp',
  },
  {
    id: 'lemon', name: 'لیموناد', en: 'Lemonade', type: 'soft-drink', flavor: 'لیمو', package: 'glass',
    description: 'لیموناد گازدار بیسمارک با طعم لیمو، در بطری شیشه‌ای سبز با درپوش فلزی.',
    hue: -124, photo: bottlePhoto('091046'),
  },
  {
    id: 'water', name: 'آب معدنی، بطری بزرگ', en: 'Mineral Water', type: 'water', package: 'large', volumeMl: 1000,
    description: 'آب معدنی بیسمارک در بطری شفاف بزرگ با درپوش و برچسب فیروزه‌ای.',
    liquidTone: 'water', photo: waterPhoto,
  },
  {
    id: 'blueberry', name: 'نوشابه میوه‌ای سیب با طعم بلوبری', en: 'Apple & Blueberry',
    type: 'soft-drink', flavor: 'سیب و بلوبری', package: 'plastic', volumeMl: 1000,
    description: 'نوشابهٔ گازدار میوه‌ای با طعم سیب و بلوبری، در بطری یک‌لیتری با برچسب آبی تیره.',
    hue: 25, photo: bottlePhoto('091616'),
  },
  {
    id: 'energy', name: 'نوشیدنی انرژی‌زا', en: 'Energy Drink', type: 'energy', package: 'can',
    description: 'نوشیدنی انرژی‌زای بیسمارک در قوطی مشکی با طرح سبز و تصویر وایکینگ.',
    hue: -106, photo: '2025/12/IMG_20251231_105900_5251.webp',
  },
  {
    id: 'melon', name: 'نوشابه میوه‌ای سیب با طعم طالبی', en: 'Apple & Cantaloupe',
    type: 'soft-drink', flavor: 'سیب و طالبی', package: 'plastic', volumeMl: 1000,
    description: 'نوشابهٔ میوه‌ای گازدار با طعم سیب و طالبی، در بطری سبز یک‌لیتری.',
    hue: -99, photo: bottlePhoto('091539'),
  },
  {
    id: 'mango', name: 'نکتار انبه', en: 'Mango Nectar',
    type: 'nectar', flavor: 'انبه', package: 'plastic', volumeMl: 1000,
    description: 'نکتار میوه‌ای بیسمارک با طعم انبه و برچسب نارنجی.',
    hue: 175, photo: bottlePhoto('091348'),
  },
  {
    id: 'apple', name: 'آبمیوه گازدار سیب', en: 'Sparkling Apple',
    type: 'sparkling-juice', flavor: 'سیب', package: 'plastic', volumeMl: 1000,
    description: 'نوشیدنی میوه‌ای گازدار با طعم سیب، در بطری یک‌لیتری با درپوش قرمز.',
    hue: 147, photo: bottlePhoto('091708'),
  },
  {
    id: 'tropical', name: 'نوشیدنی گازدار با طعم میوه‌های استوایی', en: 'Tropical Fruits',
    type: 'sparkling-juice', flavor: 'میوه‌های استوایی', package: 'plastic', volumeMl: 1000,
    description: 'نوشیدنی میوه‌ای گازدار بیسمارک با طعم میوه‌های استوایی، در بطری با برچسب سرخابی و درپوش مشکی.',
    hue: 121, photo: bottlePhoto('091650'),
  },
  {
    id: 'red-fruits', name: 'نوشیدنی گازدار با طعم میوه‌های قرمز', en: 'Red Fruits',
    type: 'sparkling-juice', flavor: 'میوه‌های قرمز', package: 'plastic', volumeMl: 1000,
    description: 'نوشیدنی میوه‌ای گازدار با طعم میوه‌های قرمز، در بطری یک‌لیتری با برچسب قرمز.',
    hue: 135, photo: bottlePhoto('091633'),
  },
  {
    id: 'water-small', name: 'آب معدنی، بطری کوچک', en: 'Mineral Water · Small', type: 'water', package: 'small',
    description: 'آب معدنی بیسمارک در بطری شفاف کوچک با درپوش فیروزه‌ای.',
    liquidTone: 'water', photo: waterPhoto,
  },
] as const satisfies readonly Product[];
export type ProductId = (typeof products)[number]['id'];
