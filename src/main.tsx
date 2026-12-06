import { StrictMode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { createRoot } from 'react-dom/client';
import sal from 'sal.js';
import 'sal.js/dist/sal.css';
import { playStartup } from './startup';
import { applyLanguage, copy, LanguageContext, savedLanguage, saveLanguage, useLanguage } from './language';
import type { Language } from './language';
import { categoryLabel, formatVolume, productCopy, productName } from './product-copy';
import logo from '../assets/images/bismark-official.png';
import logoFrame from '../assets/images/bismark-nav-frame.png';
import logoInsignia from '../assets/images/bismark-nav-insignia.png';
import { CardArt, cardArtworkUrls, liquidUrl, Pack, packageImageUrl, productUrl, Splash } from './artwork';
import { AboutPage, aboutArtworkUrls, ContactPage, contactArtworkUrls, contactPhone, contactPhoneHref, Partnership } from './company-pages';
import { DealershipPage, dealershipArtworkUrls } from './dealership-page';
import { usePointerParallax } from './pointer-parallax';
import { useProductNavigation } from './product-navigation';
import { isProductTravelActive, productTravelChange } from './product-travel-state';
import { scrollToAnchor } from './anchor-scroll';
import { scrollArt } from './scroll-parallax';
import { bismarkUploads, products } from './products';
import type { ProductCategory } from './products';
import { getPackageScale, heroEffects, heroPackSize, heroProducts, maxPackageScale } from './scene-config';

type CatalogProduct = (typeof products)[number];
const all = 'all';
const categories = [...new Set(products.map(product => product.type))];
const featuredCategories = ['sparkling-juice', 'soft-drink', 'water', 'energy'] as const satisfies readonly ProductCategory[];

function isCatalogHash(hash: string) {
  return hash === '#catalog' || hash.startsWith('#catalog/');
}

function catalogFilter(value: string) {
  return categories.some(category => category === value) ? value : all;
}
const productsById = new Map<string, CatalogProduct>(products.map(product => [product.id, product]));
const designerUrl = import.meta.env.VITE_DESIGNER_URL?.trim();
const packageLayout = { '--max-package-scale': maxPackageScale } as CSSProperties;

function NavbarBrandMark() {
  const frame = useRef<HTMLImageElement>(null);
  const insignia = useRef<HTMLImageElement>(null);
  const [layersReady, setLayersReady] = useState(false);

  useEffect(() => {
    if (!frame.current || !insignia.current) return;
    let active = true;
    void Promise.all([frame.current.decode(), insignia.current.decode()]).then(() => {
      if (active) setLayersReady(true);
    }, () => {});
    return () => { active = false; };
  }, []);

  return (
    <span className="brand-mark" data-layers-ready={layersReady || undefined} aria-hidden="true">
      <img className="brand-mark-original" src={logo} alt="" width={190} height={164} />
      <img ref={frame} className="brand-mark-frame" src={logoFrame} alt="" width={190} height={164} decoding="async" />
      <img ref={insignia} className="brand-mark-insignia" src={logoInsignia} alt="" width={190} height={164} decoding="async" />
    </span>
  );
}

function Brand({ motion = false }: { motion?: boolean }) {
  const { t } = useLanguage();
  return (
    <a href="#top" className="brand" data-pointer-art={motion || undefined} aria-label={t.home}>
      {motion ? <NavbarBrandMark /> : <img src={logo} alt="" width={190} height={164} />}
    </a>
  );
}

function Header({ home, hash, onLanguageChange }: { home: boolean; hash: string; onLanguageChange: (language: Language) => void }) {
  const { language, t } = useLanguage();
  const nextLanguage = language === 'fa' ? 'en' : 'fa';
  const header = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const element = header.current;
    if (!element) return;
    const update = () => {
      const compact = element.hasAttribute('data-compact');
      element.toggleAttribute('data-compact', scrollY > (compact ? 20 : 54));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <header ref={header} className={home ? 'header header-home' : 'header'}>
      <nav className="nav" aria-label={t.navigation}>
        <a href="#catalog" aria-current={isCatalogHash(hash) ? 'page' : undefined}>{t.products}</a>
        <a href="#about" aria-current={hash === '#about' ? 'page' : undefined}>{t.about}</a>
        <Brand motion />
        <a href="#dealership" aria-current={hash === '#dealership' ? 'page' : undefined}>{t.dealership}</a>
        <a href="#contact" aria-current={hash === '#contact' ? 'page' : undefined}>{t.contact}</a>
      </nav>
      <button className="language-switch" type="button" lang={nextLanguage}
        aria-label={nextLanguage === 'en' ? 'Switch to English' : 'تغییر زبان به فارسی'}
        onClick={() => onLanguageChange(nextLanguage)}>
        {nextLanguage === 'en' ? 'EN' : 'فارسی'}
      </button>
    </header>
  );
}

function Hero({ skipEntrance }: { skipEntrance: boolean }) {
  const { language, t } = useLanguage();
  const [replay, setReplay] = useState(0);
  const [skipInitialEntrance] = useState(skipEntrance);

  return (
    <section className="hero" id="top" data-pointer-art data-sal="hero" data-skip-entrance={(skipInitialEntrance && replay === 0) || undefined}>
      <div className="hero-backdrop" aria-hidden="true">
        <div className="aurora-bands"><span /><span /><span /></div>
      </div>
      <div className="hero-copy">
        <h1>{language === 'fa' ? <>نوشیدنی‌های <em>{t.brand}</em></> : <><em>{t.brand}</em> Beverages</>}</h1>
        <p>{t.tagline}</p>
        <a className="primary" href="#products">{t.viewProducts} <span aria-hidden="true">{t.arrow}</span></a>
      </div>
      <div className="hero-scene" style={packageLayout} key={replay}>
        {heroEffects.map((effect, index) => <Splash key={index} placement={effect} index={index} />)}
        {heroProducts.map((placement, index) => {
          const product = productsById.get(placement.id);
          return product && (
            <Pack key={product.id} product={product} placement={{ ...placement, size: heroPackSize }}
              index={index} heroScale={placement.perspectiveScale} hero />
          );
        })}
      </div>
      <button className="replay" type="button" aria-label={t.replay}
        onClick={() => setReplay(value => value + 1)}>↻</button>
    </section>
  );
}

function Benefits() {
  const { language, t } = useLanguage();
  return (
    <ul className="benefits" data-sal="fade" data-sal-duration="450" aria-label={t.filters}>
      {featuredCategories.map(category => (
        <li key={category}>
          <a href={'#catalog/' + category}>
            <span aria-hidden="true" />
            {language === 'fa' && category === 'sparkling-juice' ? 'آبمیوه‌های گازدار'
              : language === 'fa' && category === 'energy' ? 'نوشیدنی انرژی‌زا' : categoryLabel(category, language)}
          </a>
        </li>
      ))}
    </ul>
  );
}

function ProductCard({ product, index, catalog }: { product: CatalogProduct; index: number; catalog: boolean }) {
  const { language } = useLanguage();
  const card = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const element = card.current;
    if (!element || !window.IntersectionObserver) return;
    let active = true;
    const reveal = () => {
      if (element.classList.contains('shown')) return;
      const images = [...element.querySelectorAll('img')];
      void Promise.allSettled(images.map(image => image.decode())).then(() => {
        if (active) element.classList.add('shown');
      });
    };
    element.addEventListener('sal:in', reveal, { once: true });
    if (element.classList.contains('sal-animate')) reveal();
    return () => {
      active = false;
      element.removeEventListener('sal:in', reveal);
    };
  }, []);

  return (
    <article ref={card} className="product-card" data-pointer-art data-sal="card"
      style={{ '--enter-delay': (index % 3) * 70 + 'ms' } as CSSProperties}>
      <a className="card-link" data-product-slot={catalog ? 'catalog' : 'featured'} href={productUrl(product.id)} aria-label={productName(product, language)}>
        <span className="card-image"><CardArt product={product} lazy /></span>
      </a>
    </article>
  );
}

const refreshReveals = 'bismark:refresh-reveals';

function Collection({ catalog = false, initialFilter = all }: { catalog?: boolean; initialFilter?: string }) {
  const { language, t } = useLanguage();
  const [filter, setFilter] = useState(() => catalogFilter(initialFilter));
  useLayoutEffect(() => {
    document.dispatchEvent(new Event(refreshReveals));
  }, [filter]);
  const selection = catalog
    ? products.filter(product => filter === all || filter === product.type)
    : products.slice(0, 6);

  return (
    <section className="collection site-width" id={catalog ? 'catalog' : 'products'} data-catalog-filter={catalog ? filter : undefined} tabIndex={-1}>
      <div className="section-head" data-sal="slide-up" data-sal-duration="480">
        {catalog
          ? <h1>{language === 'fa' ? <>{t.allProducts} <em>{t.brand}</em></> : <>All <em>{t.brand}</em> products</>}</h1>
          : <h2>{language === 'fa' ? <>{t.featured} <em>{t.brand}</em></> : <>Featured <em>{t.brand}</em> products</>}</h2>}
        <p>{catalog ? t.catalogIntro : t.featuredIntro}</p>
      </div>
      {catalog && (
        <div className="filters" data-sal="slide-up" data-sal-delay="100" data-sal-duration="480" role="group" aria-label={t.filters}>
          {([all, ...categories] as const).map(category => (
            <button type="button" key={category} aria-pressed={category === filter} onClick={() => setFilter(category)}>
              {category === all ? t.all : categoryLabel(category, language)}
            </button>
          ))}
        </div>
      )}
      <div className="cards" style={packageLayout}>
        {selection.map((product, index) => <ProductCard key={product.id} product={product} index={index} catalog={catalog} />)}
      </div>
      {!catalog && (
        <div className="all-products" data-sal="fade" data-sal-duration="400">
          <a className="secondary" href="#catalog">{t.allProducts} <span aria-hidden="true">{t.arrow}</span></a>
        </div>
      )}
    </section>
  );
}

function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="footer">
      <div className="footer-columns site-width" data-sal="fade" data-sal-duration="400">
        <div className="footer-brand">
          <Brand />
          <p>{t.footerTagline}</p>
        </div>
        <nav className="footer-group" aria-labelledby="footer-navigation">
          <h2 id="footer-navigation">{t.quickLinks}</h2>
          <ul className="footer-links">
            <li><a href="#catalog">{t.products}</a></li>
            <li><a href="#about">{t.about}</a></li>
            <li><a href="#dealership">{t.dealership}</a></li>
          </ul>
        </nav>
        <section className="footer-group footer-contact">
          <h2>{t.contact}</h2>
          <a className="footer-phone" href={contactPhoneHref} dir="ltr">{contactPhone}</a>
          <a href="#contact">{t.contactInfo}</a>
        </section>
      </div>
      <div className="footer-bottom site-width">
        <strong className="footer-name">{t.company}</strong>
        <p className="footer-copyright">{t.copyright}</p>
        {designerUrl
          ? <a className="footer-credit" href={designerUrl}>{t.designer}</a>
          : <span className="footer-credit">{t.designer}</span>}
      </div>
    </footer>
  );
}

function ProductDetail({ product, back }: { product: CatalogProduct; back: string }) {
  const { language, t } = useLanguage();
  const details = productCopy(product, language);
  const ml = 'volumeMl' in product ? product.volumeMl : undefined;
  const volume = ml === undefined ? undefined : formatVolume(ml, language);
  const specs = [
    [t.brandLabel, t.brand],
    [t.category, details.category],
    [t.flavor, details.flavor],
    [t.packaging, details.package],
    [t.volume, volume],
  ].filter(([, value]) => value);

  return (
    <section className="detail site-width" id="detail" tabIndex={-1}>
      <a className="detail-back" href={back} data-product-back>
        {isCatalogHash(back) ? t.backProducts : t.back} <span aria-hidden="true">{t.arrow}</span>
      </a>
      <div className="detail-grid">
        <div className="detail-heading" data-sal="slide-up" data-sal-duration="480">
          <p className="product-type">{details.category}</p>
          <h1>{details.name}</h1>
          {language === 'fa' && <p className="product-english" lang="en" dir="ltr">{product.en}</p>}
        </div>
        <div className="detail-art" data-sal="art" style={{ '--detail-package-scale': getPackageScale(product) } as CSSProperties}
          data-pointer-art data-product-slot="detail">
          <CardArt product={product} />
        </div>
        <div className="detail-info" data-sal="slide-up" data-sal-delay="100" data-sal-duration="480">
          <p className="detail-description">{details.description}</p>
          <section className="detail-specs" aria-labelledby="specs-title">
            <h2 id="specs-title">{t.specs}</h2>
            <dl>{specs.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          </section>
          <a className="detail-source" href={bismarkUploads + product.photo}>{t.originalPhoto}</a>
        </div>
      </div>
    </section>
  );
}

function App({ initialLanguage }: { initialLanguage: Language }) {
  const [language, setLanguage] = useState(initialLanguage);
  const t = copy[language];
  const route = useProductNavigation();
  const { hash, origin, restore } = route;
  const startupHash = useRef(hash);
  usePointerParallax(hash);
  const product = hash.startsWith('#product/') ? productsById.get(hash.slice(9)) : undefined;
  const catalog = isCatalogHash(hash);
  const about = hash === '#about';
  const contact = hash === '#contact';
  const dealership = hash === '#dealership';
  const home = !catalog && !product && !about && !contact && !dealership;
  const revealPage = home ? '#top' : hash;

  useLayoutEffect(() => {
    if (!window.IntersectionObserver) {
      document.body.classList.add('sal-disabled');
      return;
    }

    const reveals = sal({ root: null, threshold: .12, rootMargin: '0px 0px -5% 0px' });
    const refresh = () => {
      reveals.disable();
      reveals.enable();
    };
    document.addEventListener(refreshReveals, refresh);
    return () => {
      document.removeEventListener(refreshReveals, refresh);
      reveals.disable();
    };
  }, [revealPage]);

  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const scroll = () => {
      if (frame || isProductTravelActive()) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!isProductTravelActive()) scrollArt();
      });
    };
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', scroll);
    document.addEventListener(productTravelChange, scroll);
    preference.addEventListener('change', scroll);
    return () => {
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', scroll);
      document.removeEventListener(productTravelChange, scroll);
      preference.removeEventListener('change', scroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useLayoutEffect(() => {
    applyLanguage(language);
    const pageTitle = product ? productName(product, language) : catalog ? t.products
      : about ? t.about : contact ? t.contact : dealership ? t.dealership : undefined;
    document.title = pageTitle ? pageTitle + ' | ' + t.brand : t.siteTitle;
  }, [language, product, catalog, about, contact, dealership, t]);

  useLayoutEffect(() => {
    const { hash, restore, smoothAnchor } = route;
    if (hash !== startupHash.current) document.documentElement.removeAttribute('data-startup-incomplete');
    const target = document.getElementById(product ? 'detail' : catalog ? 'catalog' : hash.slice(1));
    if (smoothAnchor && target) {
      if (target.hasAttribute('tabindex')) target.focus({ preventScroll: true });
      scrollArt();
      return scrollToAnchor(target);
    }
    if (restore) window.scrollTo(0, restore.scroll);
    else if (catalog || product || about || contact || dealership || !hash || hash === '#top') window.scrollTo(0, 0);
    else target?.scrollIntoView();
    if (!restore && target?.hasAttribute('tabindex')) target.focus({ preventScroll: true });
    scrollArt();
  }, [route, product, catalog, about, contact, dealership]);

  return (
    <LanguageContext.Provider value={language}>
      <Header home={home} hash={hash} onLanguageChange={next => {
        saveLanguage(next);
        setLanguage(next);
      }} />
      <main id="main">
        {home && <><Hero skipEntrance={restore?.slot === 'hero'} /><Benefits /><Collection key="featured" /><Partnership /></>}
        {catalog && <Collection key={hash} catalog initialFilter={restore?.filter ?? hash.slice('#catalog/'.length)} />}
        {about && <AboutPage />}
        {contact && <ContactPage />}
        {dealership && <DealershipPage />}
        {product && <ProductDetail key={product.id} product={product} back={origin ? origin.hash || '#top' : '#catalog'} />}
      </main>
      <Footer />
    </LanguageContext.Provider>
  );
}

const root = document.getElementById('root');
if (!root) throw new Error('Missing application root');
function startupArtwork(hash: string) {
  const product = hash.startsWith('#product/') ? productsById.get(hash.slice(9)) : undefined;
  if (product) return cardArtworkUrls(product.id);
  if (hash === '#about') return aboutArtworkUrls;
  if (hash === '#dealership') return dealershipArtworkUrls;
  if (hash === '#contact' || hash === '#partnership') return contactArtworkUrls;
  if (isCatalogHash(hash) || hash === '#products') {
    const filter = catalogFilter(hash.slice('#catalog/'.length));
    return products.filter(item => filter === all || item.type === filter)
      .slice(0, 6).flatMap(item => cardArtworkUrls(item.id));
  }
  return [
    ...heroProducts.map(placement => packageImageUrl(placement.id)),
    ...heroEffects.map(effect => liquidUrl(effect.image)),
  ];
}

const appRoot = createRoot(root);
const language = savedLanguage();
function mountSite(ready: boolean) {
  document.documentElement.toggleAttribute('data-startup-incomplete', !ready);
  appRoot.render(<StrictMode><App initialLanguage={language} /></StrictMode>);
  document.getElementById('startup')?.remove();
}

void playStartup(language, [logo, ...startupArtwork(location.hash)]).then(mountSite, () => mountSite(false));
