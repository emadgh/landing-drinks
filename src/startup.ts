import { applyLanguage, copy } from './language';
import type { Language } from './language';

const maxWait = 8_000;
const minimumVisible = 560;

function decodeImage(url: string) {
  const image = new Image();
  image.src = url;
  return image.decode();
}

function delay(ms: number) {
  return new Promise<void>(resolve => window.setTimeout(resolve, ms));
}

export async function playStartup(language: Language, urls: string[]) {
  applyLanguage(language);
  const loader = document.getElementById('startup');
  if (!loader) return true;

  const label = copy[language].loading;
  const progress = loader.querySelector<HTMLElement>('[role="progressbar"]');
  progress?.setAttribute('aria-label', label);
  const caption = loader.querySelector<HTMLElement>('.startup-caption');
  if (caption) caption.textContent = label;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const assets = [...new Set(urls)].map(decodeImage);
  if (language === 'fa') assets.push(document.fonts.load('700 1rem Dastkhat').then(() => {}));

  let complete = 0;
  let active = true;
  let timeout = 0;
  const update = (value: number) => {
    loader.style.setProperty('--fill', value + '%');
    progress?.setAttribute('aria-valuenow', String(value));
  };

  const loading = Promise.allSettled(assets.map(asset => asset.finally(() => {
    complete += 1;
    if (active) update(Math.round(12 + 80 * complete / assets.length));
  })));
  const deadline = new Promise<false>(resolve => { timeout = window.setTimeout(() => resolve(false), maxWait); });
  let ready: boolean;

  try {
    const [result] = await Promise.all([Promise.race([loading, deadline]), delay(reduced ? 0 : minimumVisible)]);
    ready = result !== false && result.every(asset => asset.status === 'fulfilled');
  } finally {
    active = false;
    window.clearTimeout(timeout);
  }

  update(100);
  if (!reduced) await delay(310);
  loader.dataset.complete = '';
  if (!reduced) await delay(165);
  return ready;
}

