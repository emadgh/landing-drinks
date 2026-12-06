import { useEffect, useRef } from 'react';
import { isProductTravelActive, productTravelChange } from './product-travel-state';

type Point = { x: number; y: number };
type Target = Point & { response?: number };
const center: Point = { x: 0, y: 0 };
const scope = '[data-pointer-art]';
const xProperty = '--pointer-x';
const yProperty = '--pointer-y';
const heroSwayPeriod = 8_000;
const cardSwayPeriod = 10_000;

function normalized(value: number, start: number, size: number) {
  return size > 0 ? Math.max(-.5, Math.min(.5, (value - start) / size - .5)) : 0;
}

function approach(value: number, target: number, amount: number) {
  const next = value + (target - value) * amount;
  return Math.abs(target - next) < .001 ? target : next;
}

function heroProximity(hero: HTMLElement, pointer: Point) {
  const packs = Array.from(hero.querySelectorAll<HTMLElement>('.hero-pack'));
  let closest = -1;
  let nearest = 1;
  packs.forEach((pack, index) => {
    const box = pack.getBoundingClientRect();
    const distance = Math.hypot(
      (pointer.x - box.left - box.width / 2) / Math.max(100, box.width * .9),
      (pointer.y - box.top - box.height / 2) / Math.max(100, box.height * .66),
    );
    if (distance < nearest) {
      nearest = distance;
      closest = index;
    }
  });
  const influence = 1 - nearest * nearest * (3 - 2 * nearest);
  return new Map(packs.map((pack, index) => {
    const distance = index - closest;
    const spread = Math.sign(distance) * influence * (Math.abs(distance) === 1 ? 1 : .45);
    return [pack, { x: spread, y: index === closest ? influence : 0 }];
  }));
}

export function usePointerParallax(routeHash: string) {
  const refresh = useRef<() => void>(null);

  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const positions = new Map<HTMLElement, Point>();
    const targets = new Map<HTMLElement, Target>();
    const packPositions = new Map<HTMLElement, Point>();
    let packTargets = new Map<HTMLElement, Point>();
    let nearestPack: HTMLElement | undefined;
    let pointer: Point | null = null;
    let swayingHero: HTMLElement | null = null;
    let swayingCards: HTMLElement[] = [];
    let heroSwayStart: number | null = null;
    let cardSwayStart: number | null = null;
    let measure = false;
    let frame = 0;
    let lastTime: number | null = null;
    let resumeTime: number | null = null;

    function render(time: number) {
      frame = 0;
      if (isProductTravelActive()) return;
      if (measure) {
        measure = false;
        targets.clear();
        const hit = pointer && document.elementFromPoint(pointer.x, pointer.y);
        const detail = hit ? document.querySelector<HTMLElement>('.detail-art[data-pointer-art]') : null;
        const local = hit?.closest<HTMLElement>(scope);
        const hero = document.querySelector<HTMLElement>('.hero[data-pointer-art]');
        const heroBounds = hero?.getBoundingClientRect();
        swayingHero = heroBounds && heroBounds.top < innerHeight && heroBounds.bottom > 0 && local !== hero
          ? hero : null;
        swayingCards = Array.from(document.querySelectorAll<HTMLElement>('.product-card[data-pointer-art]'))
          .filter(card => {
            if (card === local) return false;
            const box = card.getBoundingClientRect();
            return box.top < innerHeight && box.bottom > 0;
          });

        for (const element of new Set([detail, local])) {
          if (!element || !pointer) continue;
          const box = element.getBoundingClientRect();
          const isDetail = element === detail;
          const gap = isDetail ? Math.hypot(
            Math.max(box.left - pointer.x, pointer.x - box.right, 0),
            Math.max(box.top - pointer.y, pointer.y - box.bottom, 0),
          ) : 0;
          const influence = 1 / (1 + (gap / 220) ** 2);
          targets.set(element, {
            x: normalized(pointer.x, box.left, box.width) * influence,
            y: normalized(pointer.y, box.top, box.height) * influence,
            response: isDetail ? 23 + (1 - influence) * 92 : 34,
          });
        }
        packTargets = hero && local === hero && pointer ? heroProximity(hero, pointer) : new Map();
        const nextPack = [...packTargets].find(([, goal]) => goal.y > 0)?.[0];
        if (nearestPack !== nextPack) {
          nearestPack?.removeAttribute('data-hero-near');
          nextPack?.setAttribute('data-hero-near', '');
          nearestPack = nextPack;
        }
        for (const [pack, goal] of packTargets) {
          if (!packPositions.has(pack) && (goal.x || goal.y)) packPositions.set(pack, center);
        }
      }

      if (swayingHero?.isConnected) {
        heroSwayStart ??= time;
        const phase = ((time - heroSwayStart) / heroSwayPeriod) * 2 * Math.PI;
        targets.set(swayingHero, { x: Math.sin(phase) * .75, y: 0, response: 130 });
      } else {
        heroSwayStart = null;
      }

      if (swayingCards.length) {
        cardSwayStart ??= time;
        const phase = ((time - cardSwayStart) / cardSwayPeriod) * 2 * Math.PI;
        const x = Math.sin(phase) * .34;
        for (const card of swayingCards) {
          if (card.isConnected) targets.set(card, { x, y: 0, response: 130 });
          else measure = true;
        }
      } else {
        cardSwayStart = null;
      }

      for (const element of targets.keys()) {
        if (!positions.has(element)) positions.set(element, center);
      }
      const resume = resumeTime === null ? 1 : Math.max(0, Math.min(1, (time - resumeTime) / 160));
      if (resume === 1) resumeTime = null;
      const elapsed = (lastTime === null ? 16 : time - lastTime) * resume;
      const amount = 1 - Math.exp(-elapsed / 34);
      let moving = Boolean(swayingHero?.isConnected) || swayingCards.length > 0;
      for (const [element, position] of positions) {
        if (!element.isConnected) {
          positions.delete(element);
          continue;
        }
        const destination = targets.get(element);
        const progress = destination?.response ? 1 - Math.exp(-elapsed / destination.response) : amount;
        const goal = destination ?? center;
        const x = approach(position.x, goal.x, progress);
        const y = approach(position.y, goal.y, progress);
        if (x === 0 && y === 0 && !destination) {
          element.style.removeProperty(xProperty);
          element.style.removeProperty(yProperty);
          positions.delete(element);
        } else if (position.x !== x || position.y !== y) {
          if (position.x !== x) element.style.setProperty(xProperty, String(x));
          if (position.y !== y) element.style.setProperty(yProperty, String(y));
          positions.set(element, { x, y });
        }
        moving ||= x !== goal.x || y !== goal.y;
      }
      for (const [pack, position] of packPositions) {
        const destination = packTargets.get(pack) ?? center;
        const x = approach(position.x, destination.x, amount);
        const y = approach(position.y, destination.y, amount);
        if (!pack.isConnected || (x === 0 && y === 0)) {
          pack.style.removeProperty('--hero-spread');
          pack.style.removeProperty('--hero-nearby');
          packPositions.delete(pack);
        } else {
          if (position.x !== x) pack.style.setProperty('--hero-spread', String(x));
          if (position.y !== y) pack.style.setProperty('--hero-nearby', String(y));
          packPositions.set(pack, { x, y });
          moving ||= x !== destination.x || y !== destination.y;
        }
      }
      lastTime = moving ? time : null;
      if (moving) frame = requestAnimationFrame(render);
    }

    function update() {
      if (preference.matches || document.hidden || isProductTravelActive()) return;
      measure = true;
      if (!frame) frame = requestAnimationFrame(render);
    }

    function move(event: PointerEvent) {
      if (event.pointerType === 'touch') {
        if (pointer) leave();
        return;
      }
      if (preference.matches || document.hidden) return;
      pointer = { x: event.clientX, y: event.clientY };
      update();
    }

    function leave() {
      pointer = null;
      update();
    }

    function pointerOut(event: PointerEvent) {
      if (event.relatedTarget === null && event.pointerType !== 'touch') leave();
    }

    function cancel(event: PointerEvent) {
      if (event.pointerType !== 'touch') leave();
    }

    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = null;
      resumeTime = null;
      pointer = swayingHero = null;
      swayingCards = [];
      cardSwayStart = null;
      heroSwayStart = null;
      measure = false;
      targets.clear();
      for (const element of positions.keys()) {
        element.style.removeProperty(xProperty);
        element.style.removeProperty(yProperty);
      }
      positions.clear();
      for (const pack of packPositions.keys()) {
        pack.style.removeProperty('--hero-spread');
        pack.style.removeProperty('--hero-nearby');
      }
      packPositions.clear();
      packTargets.clear();
      nearestPack?.removeAttribute('data-hero-near');
      nearestPack = undefined;
    }

    function refreshAfterPreferenceChange() {
      reset();
      update();
    }

    function syncTravelMotion() {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = null;
      if (isProductTravelActive()) return;
      resumeTime = performance.now();
      update();
    }

    const listeners = new AbortController();
    const options = { passive: true, signal: listeners.signal };
    window.addEventListener('pointermove', move, options);
    window.addEventListener('pointerover', move, options);
    window.addEventListener('pointerdown', move, options);
    window.addEventListener('pointerout', pointerOut, options);
    window.addEventListener('pointercancel', cancel, options);
    window.addEventListener('blur', leave, options);
    window.addEventListener('scroll', update, options);
    window.addEventListener('resize', update, options);
    document.addEventListener('focusin', update, options);
    document.addEventListener('focusout', update, options);
    document.addEventListener('visibilitychange', refreshAfterPreferenceChange, options);
    document.addEventListener(productTravelChange, syncTravelMotion, options);
    preference.addEventListener('change', refreshAfterPreferenceChange, options);
    refresh.current = update;
    update();
    return () => {
      listeners.abort();
      refresh.current = null;
      reset();
    };
  }, []);

  useEffect(() => { refresh.current?.(); }, [routeHash]);
}
