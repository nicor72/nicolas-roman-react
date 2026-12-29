/**
 * The sky at the end of every page: stars at night (dark mode) and slow clouds by day (light mode).
 * A cloud is a small stack of clips, like the ones on the timeline of the home page.
 * Both layers are drawn once; CSS shows the one that matches the device's appearance setting.
 * With reduced motion nothing moves: the stars stay lit and the clouds stay where they are.
 */

export interface Star {
  top: number; // % of the sky
  left: number; // %
  /** Seconds per twinkle, or null for a star that stays still at a soft glow. */
  twinkle: number | null;
  /** Negative start offset, so the stars don't twinkle in step. */
  delay: number;
}

export interface Cloud {
  top: number; // % of the sky
  left: number; // % where it sits when nothing moves
  width: number; // vw
  opacity: number;
  /** The clips of the cloud, top to bottom: where each starts and how long it is, in % of its width. */
  clips: [start: number, length: number][];
  /** Seconds to cross the screen. */
  drift: number;
  delay: number;
}

export const STARS = 90;
/** One star in this many twinkles; the rest hold a steady glow. */
export const TWINKLE_EVERY = 3;
export const TWINKLE_SECONDS = [8, 14] as const;
export const CLOUDS = 5;
export const CLOUD_WIDTH_VW = [12, 24] as const;
export const DRIFT_SECONDS = [60, 120] as const;

const between = (rand: () => number, [min, max]: readonly [number, number]) => min + rand() * (max - min);

export function planStars(rand: () => number = Math.random): Star[] {
  return Array.from({ length: STARS }, (_, i) => {
    const twinkle = i % TWINKLE_EVERY === 0 ? between(rand, TWINKLE_SECONDS) : null;
    return {
      top: rand() * 100,
      left: rand() * 100,
      twinkle,
      delay: twinkle ? -rand() * twinkle : 0,
    };
  });
}

export function planClouds(rand: () => number = Math.random): Cloud[] {
  return Array.from({ length: CLOUDS }, (_, i) => {
    const drift = between(rand, DRIFT_SECONDS);
    return {
      // Spread the clouds down the screen in bands, so they don't pile up.
      top: ((i + rand() * 0.8) / CLOUDS) * 55,
      left: rand() * 90,
      width: between(rand, CLOUD_WIDTH_VW),
      opacity: 0.35 + rand() * 0.3,
      // Short on top, long in the middle, a little shorter below.
      clips: [
        [25 + rand() * 20, 25 + rand() * 15],
        [8 + rand() * 12, 60 + rand() * 15],
        [0, 85 + rand() * 15],
        [15 + rand() * 15, 45 + rand() * 20],
      ],
      drift,
      delay: -rand() * drift,
    };
  });
}

export function drawSky(sky: HTMLElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches): void {
  const frag = document.createDocumentFragment();
  for (const star of planStars()) {
    const s = document.createElement('span');
    s.className = 'star';
    s.style.top = `${star.top}%`;
    s.style.left = `${star.left}%`;
    if (star.twinkle && !still) {
      s.classList.add('twinkle');
      s.style.animationDuration = `${star.twinkle}s`;
      s.style.animationDelay = `${star.delay}s`;
    }
    frag.appendChild(s);
  }
  for (const cloud of planClouds()) {
    const c = document.createElement('span');
    c.className = 'cloud';
    c.style.top = `${cloud.top}%`;
    c.style.left = `${cloud.left}%`;
    c.style.width = `${cloud.width}vw`;
    c.style.opacity = `${cloud.opacity}`;
    for (const [start, length] of cloud.clips) {
      const clip = document.createElement('i');
      clip.style.width = `${length}%`;
      clip.style.transform = `translateX(${(start / length) * 100}%)`;
      c.appendChild(clip);
    }
    if (!still) {
      c.classList.add('drift');
      c.style.animationDuration = `${cloud.drift}s`;
      c.style.animationDelay = `${cloud.delay}s`;
    }
    frag.appendChild(c);
  }
  sky.appendChild(frag);
}
