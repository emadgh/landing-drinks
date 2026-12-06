import { useLanguage } from './language';
import { contactPhone, contactPhoneHref, TruckArtwork } from './company-pages';
import { dealershipCopy } from './dealership-content';
import landscape from '../assets/images/partnership-clean.webp';
import truck from '../assets/images/bismark-delivery-truck.webp';

export const dealershipArtworkUrls = [landscape, truck];

export function DealershipPage() {
  const { language, t } = useLanguage();
  const content = dealershipCopy[language];

  return (
    <div className="company-page dealership-page site-width" id="dealership" tabIndex={-1}>
      <section className="dealer-hero" data-sal="fade" aria-labelledby="dealer-title">
        <div className="dealer-hero-copy">
          <h1 id="dealer-title">
            {language === 'fa'
              ? <>{dealershipCopy.fa.title} <em>{t.brand}</em></>
              : <>{dealershipCopy.en.title} <em>{dealershipCopy.en.brandLine}</em></>}
          </h1>
          <p>{content.intro}</p>
          <div className="dealer-actions">
            <a className="primary" href={contactPhoneHref}>{content.call}</a>
            <a className="secondary" href="#about">{content.about} <span aria-hidden="true">{t.arrow}</span></a>
          </div>
        </div>
        <div className="dealer-hero-art" aria-hidden="true">
          <img className="dealer-landscape" src={landscape} alt="" decoding="async" />
          <div className="dealer-truck"><TruckArtwork /></div>
        </div>
      </section>

      <section className="dealer-benefits" aria-labelledby="dealer-benefits-heading">
        <h2 id="dealer-benefits-heading" data-sal="slide-up" data-sal-duration="500">{content.benefits}</h2>
        <ul className="dealer-benefits-list">
          {content.reasons.map(([title, description], index) => (
            <li key={index} data-sal="slide-up" data-sal-duration="500" data-sal-delay={index * 50}>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="dealer-requirements" aria-labelledby="dealer-requirements-heading">
        <div data-sal="slide-up" data-sal-duration="500">
          <h2 id="dealer-requirements-heading">{content.requirements}</h2>
          <p>{content.requirementsIntro}</p>
        </div>
        <ul className="dealer-requirements-list">
          {content.conditions.map(([title, description], index) => (
            <li key={index} data-sal="slide-up" data-sal-duration="500" data-sal-delay={index * 50}>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="dealer-next" data-sal="slide-up" data-sal-duration="500" aria-labelledby="dealer-next-heading">
        <div>
          <h2 id="dealer-next-heading">{content.next}</h2>
          <p>{content.nextIntro}</p>
        </div>
        <div className="dealer-next-actions">
          <a className="primary" href={contactPhoneHref} aria-label={content.call + ' ' + contactPhone}>
            <bdi dir="ltr">{contactPhone}</bdi>
          </a>
          <a className="secondary" href="#contact">{content.contact} <span aria-hidden="true">{t.arrow}</span></a>
        </div>
      </section>
    </div>
  );
}
