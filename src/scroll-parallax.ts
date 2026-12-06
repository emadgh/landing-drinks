export function scrollArt() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const viewport = window.innerHeight;
  const hero = document.querySelector<HTMLElement>('.hero');
  const heroOffset = hero ? Math.max(0, Math.min(hero.offsetHeight, -hero.getBoundingClientRect().top)) + 'px' : '0px';
  const offsets: { element: HTMLElement; property: string; value: string }[] = [];
  for (const element of document.querySelectorAll<HTMLElement>('.product-card.shown, [data-scroll-art]')) {
    const bounds = element.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top >= viewport) continue;
    const distance = viewport / 2 - bounds.top - bounds.height / 2;
    if (element.matches('.partnership')) {
      const travel = distance / ((viewport + bounds.height) / 2);
      offsets.push({ element, property: '--partnership-scroll', value: String(travel) });
    } else {
      const offset = Math.max(-9, Math.min(9, distance * .03));
      offsets.push({ element, property: '--sy', value: offset + 'px' });
    }
  }
  if (hero && hero.style.getPropertyValue('--hero-scroll') !== heroOffset) {
    hero.style.setProperty('--hero-scroll', heroOffset);
  }
  for (const { element, property, value } of offsets) {
    if (element.style.getPropertyValue(property) !== value) element.style.setProperty(property, value);
  }
}
