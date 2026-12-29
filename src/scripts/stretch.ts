/**
 * Makes the letters of a live title (Stretch.astro) swell and narrow while the line keeps its width.
 * The pointer pulls the nearest letters wider; the timeline can drive them with the music.
 */
import { settle, advance, type Advances } from '../lib/stretch-math';

interface Group {
  letters: HTMLElement[];
  advances: Advances[];
  rest: number[];
  now: number[];
  goal: number[];
  length: number;
}
const titles = new WeakMap<HTMLElement, { groups: Group[]; run: () => void }>();

const parse = (el: HTMLElement) => (el.dataset.a ?? '').split(',').map(Number) as Advances;

function setup(title: HTMLElement) {
  // Lines that sit side by side share one length; stacked lines (phones) keep one each.
  const lines = [...title.querySelectorAll<HTMLElement>('.stretch-line')];
  const stacked = lines.length > 1 && getComputedStyle(lines[0]).display === 'block';
  const groups = (stacked ? lines.map((l) => [...l.querySelectorAll<HTMLElement>('.l')]) : [[...title.querySelectorAll<HTMLElement>('.l')]]).map((letters): Group => {
    const advances = letters.map(parse);
    const rest = letters.map((l) => (Number(l.dataset.rest) || Number.parseFloat(l.style.fontStretch)));
    letters.forEach((l, i) => (l.dataset.rest = String(rest[i])));
    return { letters, advances, rest, now: [...rest], goal: [...rest], length: rest.reduce((s, w, i) => s + advance(advances[i], w), 0) };
  });
  let frame = 0;
  const step = () => {
    let moving = false;
    for (const g of groups) {
      const next = settle(g.now.map((w, i) => w + (g.goal[i] - w) * 0.2), g.advances, g.length);
      next.forEach((w, i) => {
        if (Math.abs(w - g.now[i]) > 0.15) moving = true;
        g.letters[i].style.fontStretch = `${w.toFixed(1)}%`;
      });
      g.now = next;
    }
    frame = moving ? requestAnimationFrame(step) : 0;
  };
  return { groups, run: () => (frame ||= requestAnimationFrame(step)) };
}

/** Sets the width each letter tends to, from 50 to 150; null brings back the shape at rest. */
export function drive(title: HTMLElement, width: ((index: number, count: number) => number) | null): void {
  const live = titles.get(title);
  if (!live) return;
  for (const g of live.groups) g.goal = width ? settle(g.letters.map((_, i) => width(i, g.letters.length)), g.advances, g.length) : [...g.rest];
  live.run();
}

export function initStretch(title: HTMLElement): void {
  titles.set(title, setup(title));
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  matchMedia('(max-width: 47.99rem)').addEventListener('change', () => titles.set(title, setup(title)));
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  title.addEventListener('pointermove', (e) => {
    if (still.matches) return;
    const box = title.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    drive(title, (i, count) => {
      const far = Math.abs(x - (i + 0.5) / count) * count;
      return 58 + 92 * Math.exp(-(far * far) / 3.2);
    });
  });
  title.addEventListener('pointerleave', () => drive(title, null));
}
