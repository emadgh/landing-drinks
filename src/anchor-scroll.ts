const scrollKeys = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' ', 'Enter', 'Escape']);

export function scrollToAnchor(target: HTMLElement) {
  const root = document.documentElement;
  const headerSpace = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
  const start = scrollY;
  const limit = Math.max(0, root.scrollHeight - root.clientHeight);
  const end = target.id === 'top' ? 0
    : Math.max(0, Math.min(limit, start + target.getBoundingClientRect().top - headerSpace));
  const distance = end - start;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  if (reducedMotion.matches || Math.abs(distance) < 2) {
    window.scrollTo({ top: end, behavior: 'instant' });
    return;
  }

  const duration = 180 + Math.min(160, Math.abs(distance) * .08);
  const listeners = new AbortController();
  const options = { passive: true, signal: listeners.signal };
  let started: number | undefined;
  let frame = requestAnimationFrame(step);

  function stop() {
    cancelAnimationFrame(frame);
    listeners.abort();
  }

  function step(now: number) {
    started ??= now;
    const progress = Math.min(1, (now - started) / duration);
    window.scrollTo({ top: start + distance * (1 - (1 - progress) ** 3), behavior: 'instant' });
    if (progress === 1) stop();
    else frame = requestAnimationFrame(step);
  }

  window.addEventListener('wheel', stop, options);
  window.addEventListener('pointerdown', stop, options);
  window.addEventListener('resize', stop, options);
  window.addEventListener('keydown', event => { if (scrollKeys.has(event.key)) stop(); }, options);
  reducedMotion.addEventListener('change', () => {
    stop();
    window.scrollTo({ top: end, behavior: 'instant' });
  }, options);
  document.addEventListener('visibilitychange', stop, options);
  return stop;
}
