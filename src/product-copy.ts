import type { Language } from './language';
import type { Product, ProductCategory, ProductId, ProductPackage } from './products';

const categories = {
  'sparkling-juice': ['آبمیوه گازدار', 'Sparkling fruit drinks'],
  'soft-drink': ['نوشابه', 'Soft drinks'],
  water: ['آب معدنی', 'Mineral water'],
  energy: ['انرژی‌زا', 'Energy drinks'],
  nectar: ['نکتار میوه‌ای', 'Fruit nectar'],
} satisfies Record<ProductCategory, [string, string]>;

const packages = {
  plastic: ['بطری پلاستیکی', 'Plastic bottle'],
  glass: ['بطری شیشه‌ای', 'Glass bottle'],
  large: ['بطری پلاستیکی بزرگ', 'Large plastic bottle'],
  small: ['بطری پلاستیکی کوچک', 'Small plastic bottle'],
  can: ['قوطی فلزی', 'Metal can'],
} satisfies Record<ProductPackage, [string, string]>;

const english = {
  'orange-mango': ['Orange & mango sparkling juice', 'Orange and mango', 'Sparkling orange juice with the sweet aroma of mango.'],
  cola: ['Cola', 'Cola', 'Bismark’s fizzy cola in a red-label bottle.'],
  lemon: ['Lemonade', 'Lemon', 'Sparkling lemonade in a green glass bottle with a metal cap.'],
  water: ['Mineral water, large bottle', undefined, 'Bismark mineral water in a large clear bottle with a turquoise cap and label.'],
  blueberry: ['Apple & blueberry soda', 'Apple and blueberry', 'Fizzy apple and blueberry soda in a one-litre bottle with a dark blue label.'],
  energy: ['Energy drink', undefined, 'Bismark energy drink in a black can with green graphics and a Viking illustration.'],
  melon: ['Apple & cantaloupe soda', 'Apple and cantaloupe', 'Fizzy apple and cantaloupe soda in a one-litre green bottle.'],
  mango: ['Mango nectar', 'Mango', 'Bismark mango nectar in an orange-label bottle.'],
  apple: ['Sparkling apple juice', 'Apple', 'Sparkling apple juice in a one-litre bottle with a red cap.'],
  tropical: ['Tropical fruit soda', 'Tropical fruits', 'Fizzy tropical fruit soda in a pink-label bottle with a black cap.'],
  'red-fruits': ['Red fruit soda', 'Red fruits', 'Fizzy red fruit soda in a one-litre bottle with a red label.'],
  'water-small': ['Mineral water, small bottle', undefined, 'Bismark mineral water in a small clear bottle with a turquoise cap.'],
} satisfies Record<ProductId, [string, string | undefined, string]>;

export function categoryLabel(category: ProductCategory, language: Language) {
  return categories[category][language === 'fa' ? 0 : 1];
}

export function productName(product: Product & { id: ProductId }, language: Language) {
  return language === 'fa' ? product.name : english[product.id][0];
}

export function productCopy(product: Product & { id: ProductId }, language: Language) {
  const index = language === 'fa' ? 0 : 1;
  return {
    name: productName(product, language),
    category: categoryLabel(product.type, language),
    package: packages[product.package][index],
    description: language === 'fa' ? product.description : english[product.id][2],
    flavor: language === 'fa' ? product.flavor : english[product.id][1],
  };
}

const numberFormat = {
  fa: new Intl.NumberFormat('fa-IR'),
  en: new Intl.NumberFormat('en'),
};

export function formatVolume(ml: number, language: Language) {
  const litres = ml >= 1000;
  const amount = numberFormat[language].format(litres ? ml / 1000 : ml);
  if (language === 'en') return amount + (litres ? ' L' : ' mL');
  return amount + (litres ? ' لیتر' : ' میلی‌لیتر');
}

