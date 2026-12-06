import { useLayoutEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { setProductTravelActive } from './product-travel-state';
import { scrollArt } from './scroll-parallax';

type Slot = 'hero' | 'featured' | 'catalog';
type Origin = {
  id: string;
  slot: Slot;
  hash: string;
  scroll: number;
  filter?: string;
};

type Route = { hash: string; origin?: Origin; restore?: Origin; smoothAnchor?: boolean };
type Pose = { x: number; y: number; height: number; angle: number };
const hidden = 'data-product-travel-hidden';
const scrollAnchors = new Set(['#top', '#products', '#partnership']);
const companyPages = new Set(['#about', '#contact', '#dealership']);

function currentRoute(): Route {
  return { hash: location.hash, origin: history.state?.bismarkProduct };
}

function productId(hash: string) {
  return hash.startsWith('#product/') ? hash.slice(9) : '';
}

function findImage(id: string, slot?: Slot | 'detail') {
  const matches = [...document.querySelectorAll<HTMLImageElement>('img[data-product-image]')]
    .filter(img => img.dataset.productImage === id);
  return slot
    ? matches.find(img => img.closest('[data-product-slot]')?.getAttribute('data-product-slot') === slot)
    : matches.find(onScreen) ?? matches[0];
}

function pose(img: HTMLImageElement): Pose {
  const rect = img.getBoundingClientRect();
  const matrix = new DOMMatrixReadOnly(getComputedStyle(img).transform);
  const angle = Math.atan2(matrix.b, matrix.a);
  const ratio = img.naturalWidth / img.naturalHeight;
  const sin = Math.abs(Math.sin(angle));
  const cos = Math.abs(Math.cos(angle));
  return {
    x: rect.x + rect.width / 2,
    y: rect.y + rect.height / 2,
    height: Math.min(rect.height / (cos + ratio * sin), rect.width / (ratio * cos + sin)),
    angle,
  };
}

function onScreen(image: HTMLImageElement) {
  const box = image.getBoundingClientRect();
  return box.width > 0 && box.height > 0 && box.bottom > 0 && box.top < innerHeight &&
    box.right > 0 && box.left < document.documentElement.clientWidth;
}

function settleLanding(image: HTMLImageElement) {
  const card = image.closest('.product-card');
  card?.classList.add('shown');
  const art = card ?? image.closest('.hero-scene');
  for (const animation of art?.getAnimations({ subtree: true }) ?? []) {
    if (Number.isFinite(animation.effect?.getComputedTiming().endTime)) animation.finish();
  }
}

async function travel(source: HTMLImageElement, commit: () => HTMLImageElement | undefined, signal: AbortSignal, visible: boolean) {
  const ratio = source.naturalWidth / source.naturalHeight;
  const width = document.documentElement.clientWidth;
  const height = Math.min(innerHeight * .82, width * .75 / ratio, 850);
  const middle: Pose = { x: width / 2, y: innerHeight / 2, height, angle: 0 };
  const initial = visible ? pose(source) : { ...middle, height: middle.height * .92 };
  const layer = document.createElement('div');
  layer.className = 'product-travel';
  layer.setAttribute('aria-hidden', 'true');
  const scrim = document.createElement('div');
  scrim.className = 'product-travel-scrim';
  const image = new Image();
  image.src = source.currentSrc || source.src;
  image.alt = '';
  image.width = Math.round(height * ratio);
  image.height = Math.round(height);
  layer.append(scrim, image);

  const transform = (box: Pose) =>
    `translate3d(${box.x - image.width / 2}px, ${box.y - image.height / 2}px, 0) rotate(${box.angle}rad) scale(${box.height / height})`;
  const animations: Animation[] = [];
  let destination: HTMLImageElement | undefined;
  let timeout = 0;
  let cleaned = false;
  function cleanup() {
    if (cleaned) return;
    cleaned = true;
    window.clearTimeout(timeout);
    source.removeAttribute(hidden);
    destination?.removeAttribute(hidden);
    layer.remove();
    for (const animation of animations) animation.cancel();
    setProductTravelActive(false);
  }
  function animate(element: HTMLElement, keyframes: Keyframe[], duration: number, easing: string) {
    const animation = element.animate(keyframes, { duration, easing, fill: 'both' });
    animations.push(animation);
    return animation.finished.catch(() => undefined);
  }

  signal.addEventListener('abort', cleanup, { once: true });
  try {
    setProductTravelActive(true);
    source.setAttribute(hidden, '');
    document.body.append(layer);
    void animate(scrim, [{ opacity: 0 }, { opacity: 1 }], 300, 'ease-out');
    await animate(image, [
      { transform: transform(initial), opacity: visible ? 1 : 0 },
      { transform: transform(middle), opacity: 1 },
    ], visible ? 340 : 260, 'cubic-bezier(.2,.72,.21,1)');
    if (signal.aborted) return;

    destination = commit();
    if (destination) {
      settleLanding(destination);
      scrollArt();
      if (onScreen(destination)) destination.setAttribute(hidden, '');
      else destination = undefined;
    }
    if (destination && !destination.complete) {
      await Promise.race([
        destination.decode().catch(() => undefined),
        new Promise(resolve => { timeout = window.setTimeout(resolve, 180); }),
      ]);
    }
    if (signal.aborted) return;

    const clear = animate(scrim, [{ opacity: 1 }, { opacity: 0 }], 385, 'ease-in-out');
    if (destination?.naturalHeight) {
      await Promise.all([
        clear,
        animate(image, [{ transform: transform(middle) }, { transform: transform(pose(destination)) }], 460, 'cubic-bezier(.23,.71,.24,1)'),
      ]);
      if (!signal.aborted) {
        destination.removeAttribute(hidden);
        await animate(image, [{ opacity: 1 }, { opacity: 0 }], 90, 'ease-out');
      }
    } else {
      await Promise.all([clear, animate(image, [{ opacity: 1 }, { opacity: 0 }], 230, 'ease-out')]);
    }
  } finally {
    signal.removeEventListener('abort', cleanup);
    cleanup();
  }
}

export function useProductNavigation() {
  const [route, setRoute] = useState(currentRoute);

  useLayoutEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const restoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    let observed = currentRoute();
    let pending: { controller: AbortController; commit: () => HTMLImageElement | undefined } | undefined;

    function run(source: HTMLImageElement | undefined, update: () => HTMLImageElement | undefined, allowOffscreen = false) {
      pending?.controller.abort();
      pending = undefined;
      const visible = Boolean(source && onScreen(source));
      if (!source?.naturalHeight || (!visible && !allowOffscreen) || motion.matches || document.hidden || !source.animate) {
        update();
        return;
      }

      const controller = new AbortController();
      let committed = false;
      const commit = () => {
        if (committed) return;
        committed = true;
        return update();
      };
      pending = { controller, commit };
      void travel(source, commit, controller.signal, visible).catch(() => {
        if (!controller.signal.aborted) commit();
      }).finally(() => {
        if (pending?.controller === controller) pending = undefined;
      });
    }

    function show(next: Route, id?: string, slot?: Slot | 'detail') {
      observed = next;
      flushSync(() => setRoute(next));
      const destination = id ? findImage(id, slot) : undefined;
      if (destination && next.restore) {
        settleLanding(destination);
        if (!onScreen(destination)) destination.scrollIntoView({ block: 'center' });
        destination.closest('a')?.focus({ preventScroll: true });
      }
      return destination;
    }

    function historyChange() {
      const next = currentRoute();
      if (next.hash === observed.hash) return;
      const prev = observed;
      observed = next;
      const leaving = productId(prev.hash);
      const entering = productId(next.hash);
      const restore = leaving && prev.origin?.hash === next.hash ? prev.origin : undefined;
      if (leaving && !entering && !companyPages.has(next.hash)) {
        run(findImage(leaving, 'detail'), () => show({ ...next, restore }, leaving, restore?.slot), Boolean(restore));
      } else if (entering && !leaving) {
        run(findImage(entering, next.origin?.slot), () => show(next, entering, 'detail'));
      } else {
        run(undefined, () => show(next, entering));
      }
    }

    function click(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a');
      if (!link || link.target || link.hasAttribute('download')) return;
      if (link.hasAttribute('data-product-back') && observed.origin?.id === productId(observed.hash)) {
        event.preventDefault();
        history.back();
        return;
      }
      if (link.getAttribute('href') === link.hash && scrollAnchors.has(link.hash)) {
        event.preventDefault();
        run(undefined, () => {
          if (location.hash !== link.hash) history.pushState(null, '', link.hash);
          return show({ hash: link.hash, smoothAnchor: true });
        });
        return;
      }
      const slot = link.dataset.productSlot as Slot | undefined;
      const id = productId(link.hash);
      if (!slot || !id) return;

      event.preventDefault();
      const origin: Origin = {
        id, slot, hash: observed.hash, scroll: window.scrollY,
        filter: link.closest<HTMLElement>('#catalog')?.dataset.catalogFilter,
      };
      run(link.querySelector<HTMLImageElement>('img[data-product-image]') ?? undefined, () => {
        history.pushState({ bismarkProduct: origin }, '', link.hash);
        return show({ hash: link.hash, origin }, id, 'detail');
      });
    }

    function skip() {
      if (!pending) return;
      const { controller, commit } = pending;
      pending = undefined;
      controller.abort();
      commit();
    }

    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') skip();
    }

    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    document.addEventListener('click', click, options);
    window.addEventListener('popstate', historyChange, options);
    window.addEventListener('hashchange', historyChange, options);
    window.addEventListener('resize', skip, options);
    document.addEventListener('keydown', onKey, options);
    document.addEventListener('visibilitychange', skip, options);
    motion.addEventListener('change', skip, options);
    return () => {
      listeners.abort();
      pending?.controller.abort();
      history.scrollRestoration = restoration;
    };
  }, []);

  return route;
}
