import { useLanguage } from './language';
import { aboutContent } from './about-content';
import logo from '../assets/images/bismark-official.png';
import partnershipBackground from '../assets/images/partnership-clean.webp';
import truck from '../assets/images/bismark-delivery-truck.webp';
import kashmarMap from '../assets/images/kashmar-industrial-map.webp';
import orangeMango from '../assets/images/products/official/orange-mango.webp';
import blueberry from '../assets/images/products/official/blueberry.webp';
import mineralWater from '../assets/images/products/official/water.webp';

export const contactPhone = '051-52505';
export const contactPhoneHref = 'tel:05152505';
export const contactArtworkUrls = [partnershipBackground, truck, kashmarMap];
export const aboutArtworkUrls = [mineralWater, orangeMango, blueberry];
const mapLink = 'https://www.openstreetmap.org/?mlat=35.22999&mlon=58.6029#map=16/35.22999/58.6029';
export function TruckArtwork({ lazy = false }: { lazy?: boolean }) {
  return (
    <>
      <img className="truck-body" src={truck} width={1320} height={600} alt="" decoding="async" loading={lazy ? 'lazy' : 'eager'} />
      <img className="truck-logo" src={logo} width={190} height={164} alt="" />
    </>
  );
}

export function Partnership({ contact = false }: { contact?: boolean }) {
  const { t } = useLanguage();
  const Heading = contact ? 'h1' : 'h2';
  return (
    <section className={contact ? 'partnership partnership-contact site-width' : 'partnership site-width'} data-pointer-art data-scroll-art
      data-sal="fade" id={contact ? undefined : 'partnership'} tabIndex={contact ? undefined : -1}>
      <div className="partnership-surface">
        <div className="partnership-backdrop" aria-hidden="true">
          <div className="partnership-image" />
        </div>
        <div className="partnership-copy">
          <Heading>{contact ? t.contactTitle : t.partnershipTitle}</Heading>
          <p>{t.partnershipIntro}</p>
          <a className="primary" href="#dealership">
            {t.apply} <span aria-hidden="true">{t.arrow}</span>
          </a>
        </div>
        <div className="partnership-truck-track" aria-hidden="true">
          <div className="partnership-truck">
            <TruckArtwork lazy={!contact} />
          </div>
        </div>
      </div>
    </section>
  );
}

export function ContactPage() {
  const { t } = useLanguage();
  return (
    <div className="company-page" id="contact" tabIndex={-1}>
      <Partnership contact />
      <section className="contact-grid site-width" aria-labelledby="contact-heading">
        <div className="contact-details" data-sal="slide-up" data-sal-duration="550">
          <h2 id="contact-heading">{t.contactHeading}</h2>
          <dl>
            <div>
              <dt>{t.phone}</dt>
              <dd><a className="contact-number" dir="ltr" href={contactPhoneHref}>{contactPhone}</a></dd>
            </div>
            <div>
              <dt>{t.hours}</dt>
              <dd>{t.days} <bdi dir="ltr">08:00</bdi> {t.until} <bdi dir="ltr">15:00</bdi></dd>
            </div>
            <div>
              <dt>{t.addressLabel}</dt>
              <dd><address>{t.address}</address></dd>
            </div>
          </dl>
        </div>
        <figure className="contact-map" data-sal="slide-up" data-sal-duration="600">
          <div className="contact-map-art">
            <img src={kashmarMap} width={1440} height={900} alt={t.mapAlt} loading="lazy" />
            <span className="contact-map-pin" aria-hidden="true" />
            <a className="contact-map-credit" href="https://www.openstreetmap.org/copyright"
              target="_blank" rel="noopener noreferrer" dir="ltr">© OpenStreetMap</a>
          </div>
          <figcaption>
            <strong>{t.mapName}</strong>
            <a href={mapLink} target="_blank" rel="noopener noreferrer">{t.mapLink} <span aria-hidden="true">↗</span></a>
          </figcaption>
        </figure>
      </section>
    </div>
  );
}

export function AboutPage() {
  const { language, t } = useLanguage();
  const content = aboutContent[language];

  return (
    <div className="company-page about-page site-width" id="about" tabIndex={-1}>
      <section className="about-hero" data-sal="fade" aria-labelledby="about-heading">
        <div className="about-copy">
          <h1 id="about-heading">{t.aboutTitle} <em>{t.brand}</em></h1>
          <p>{content.intro}</p>
          <a className="primary" href="#catalog">{t.viewProducts} <span aria-hidden="true">{t.arrow}</span></a>
        </div>
        <div className="about-products" aria-hidden="true" data-pointer-art data-scroll-art>
          {aboutArtworkUrls.map(src => <img key={src} src={src} alt="" decoding="async" />)}
        </div>
      </section>

      <section className="about-history" aria-labelledby="history-heading">
        <div className="about-section-intro" data-sal="slide-up" data-sal-duration="550">
          <h2 id="history-heading">{content.history}</h2>
          <p>{content.siteGrowth}</p>
        </div>
        <ol className="about-timeline">
          {content.timeline.map(({ year, title, description }, index) => (
            <li key={index} data-sal="slide-up" data-sal-duration="500" data-sal-delay={(index + 1) * 50}>
              <bdi className="about-year">{year}</bdi>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="about-production" data-sal="slide-up" data-sal-duration="550" aria-labelledby="production-heading">
        <div className="about-section-intro">
          <h2 id="production-heading">{content.production}</h2>
          <p>{content.productionIntro}</p>
        </div>
        <ul className="about-range">
          {content.range.map((label, index) => <li key={index}>{label}</li>)}
        </ul>
      </section>

      <section className="about-contact" data-sal="slide-up" data-sal-duration="500" aria-labelledby="about-contact-heading">
        <div className="about-section-intro">
          <h2 id="about-contact-heading">{content.business}</h2>
          <p>{content.businessIntro}</p>
        </div>
        <a className="secondary" href="#contact">{t.contact} <span aria-hidden="true">{t.arrow}</span></a>
      </section>
    </div>
  );
}
