import { createContext, useContext } from 'react';

export type Language = 'fa' | 'en';
export const LanguageContext = createContext<Language>('fa');

const fa = {
  siteTitle: 'نوشیدنی‌های بیسمارک',
  brand: 'بیسمارک',
  home: 'بیسمارک، صفحهٔ اصلی',
  navigation: 'منوی اصلی',
  products: 'محصولات',
  about: 'درباره ما',
  dealership: 'نمایندگی',
  contact: 'تماس با ما',
  tagline: 'طعم واقعی طراوت، انرژی و لذت',
  viewProducts: 'مشاهده محصولات',
  replay: 'پخش دوبارهٔ انیمیشن',
  allProducts: 'همه محصولات',
  featured: 'محصولات منتخب',
  catalogIntro: 'نوشیدنی‌ها را بر اساس دسته‌بندی پیدا کنید.',
  featuredIntro: 'با طعم‌های منتخب نوشیدنی‌های بیسمارک آشنا شوید.',
  filters: 'دسته‌بندی محصولات',
  all: 'همه',
  footerTagline: 'دنیای نوشیدنی‌های بیسمارک',
  quickLinks: 'دسترسی سریع',
  contactInfo: 'آدرس و ساعات پاسخگویی',
  company: 'بیسمارک | قندعسل',
  copyright: 'تمام حقوق متعلق به شرکت قندعسل است.',
  designer: 'طراحی عماد قاسمی',
  category: 'دسته‌بندی',
  flavor: 'طعم',
  packaging: 'بسته‌بندی',
  volume: 'حجم',
  brandLabel: 'برند',
  backProducts: 'بازگشت به محصولات',
  back: 'بازگشت به صفحهٔ قبل',
  specs: 'مشخصات محصول',
  originalPhoto: 'مشاهدهٔ عکس اصلی بسته‌بندی',
  partnershipTitle: 'با بیسمارک همکاری کنید',
  contactTitle: 'تماس با بیسمارک',
  partnershipIntro: 'برای دریافت نمایندگی با ما در ارتباط باشید.',
  apply: 'درخواست نمایندگی',
  contactHeading: 'راه‌های ارتباطی',
  phone: 'شماره تماس',
  hours: 'ساعات پاسخگویی',
  days: 'شنبه تا پنجشنبه،',
  until: 'تا',
  addressLabel: 'آدرس',
  address: 'استان خراسان رضوی، کاشمر، شهرک صنعتی، انتهای کوشش ۱۱',
  mapAlt: 'نشانگر شهرک صنعتی کاشمر در مرکز نقشه، کنار جادهٔ کاشمر به شادمهر',
  mapName: 'شهرک صنعتی کاشمر',
  mapLink: 'مشاهدهٔ نقشهٔ بزرگ‌تر',
  aboutTitle: 'دربارهٔ',
  loading: 'در حال آماده‌سازی تصاویر',
  arrow: '←',
};

const en: typeof fa = {
  siteTitle: 'Bismark Beverages',
  brand: 'Bismark',
  home: 'Bismark home page',
  navigation: 'Main navigation',
  products: 'Products',
  about: 'About',
  dealership: 'Dealership',
  contact: 'Contact',
  tagline: 'Real refreshment, energy and flavor',
  viewProducts: 'View products',
  replay: 'Replay animation',
  allProducts: 'All products',
  featured: 'Featured products',
  catalogIntro: 'Find drinks by category.',
  featuredIntro: 'Discover a selection of Bismark flavors.',
  filters: 'Product categories',
  all: 'All',
  footerTagline: 'The world of Bismark beverages',
  quickLinks: 'Quick links',
  contactInfo: 'Address and opening hours',
  company: 'Bismark | Ghand Asal',
  copyright: 'All rights reserved by Ghand Asal.',
  designer: 'Designed by Emad Ghasemi',
  category: 'Category',
  flavor: 'Flavor',
  packaging: 'Packaging',
  volume: 'Volume',
  brandLabel: 'Brand',
  backProducts: 'Back to products',
  back: 'Back to previous page',
  specs: 'Product specifications',
  originalPhoto: 'View original packaging photo',
  partnershipTitle: 'Partner with Bismark',
  contactTitle: 'Contact Bismark',
  partnershipIntro: 'Get in touch about becoming a dealer.',
  apply: 'Apply for a dealership',
  contactHeading: 'Get in touch',
  phone: 'Phone',
  hours: 'Opening hours',
  days: 'Saturday to Thursday,',
  until: 'to',
  addressLabel: 'Address',
  address: 'End of Koushesh 11, Kashmar Industrial Estate, Kashmar, Razavi Khorasan Province, Iran',
  mapAlt: 'Kashmar Industrial Estate marked near the road from Kashmar to Shadmehr',
  mapName: 'Kashmar Industrial Estate',
  mapLink: 'View larger map',
  aboutTitle: 'About',
  loading: 'Preparing images',
  arrow: '→',
};

export const copy = { fa, en };
const languageKey = 'bismark-language';

export function savedLanguage(): Language {
  try {
    return localStorage.getItem(languageKey) === 'en' ? 'en' : 'fa';
  } catch {
    return 'fa';
  }
}

export function saveLanguage(language: Language) {
  try {
    localStorage.setItem(languageKey, language);
  } catch {
    // The language switch also works when storage is disabled.
  }
}

export function applyLanguage(language: Language) {
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'fa' ? 'rtl' : 'ltr';
}

export function useLanguage() {
  const language = useContext(LanguageContext);
  return { language, t: copy[language] };
}

