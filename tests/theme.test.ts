import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { THEME_COLORS } from '../src/scripts/theme';
import { planClouds, planStars, STARS, TWINKLE_EVERY, TWINKLE_SECONDS, CLOUDS, DRIFT_SECONDS } from '../src/scripts/sky';

const style = (name: string) => readFileSync(new URL(`../src/styles/${name}.css`, import.meta.url), 'utf8');
const css = style('tokens');
const chrome = style('chrome');

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
function palette(block: string) {
  const vars: Record<string, string> = {};
  for (const [, name, value] of block.matchAll(/--(bg|surface|text|muted):\s*(#[0-9a-f]{6})/gi)) vars[name] = value;
  return vars;
}

describe('colors', () => {
  const dark = palette(css.slice(0, css.indexOf('@media (prefers-color-scheme: light)')));
  const light = palette(css.slice(css.indexOf('@media (prefers-color-scheme: light)')));

  it('has a dark and a light palette', () => {
    expect(Object.keys(dark).sort()).toEqual(['bg', 'muted', 'surface', 'text']);
    expect(Object.keys(light).sort()).toEqual(['bg', 'muted', 'surface', 'text']);
  });

  for (const [mode, p] of [['dark', dark], ['light', light]] as const) {
    it(`keeps text and quiet text at 4.5:1 or more on the page and on surfaces in ${mode} mode`, () => {
      for (const fg of [p.text, p.muted]) {
        for (const bg of [p.bg, p.surface]) expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
      }
    });
  }

  it('keeps ink at 7:1 or more on every track, whole and softened', () => {
    const track = (name: string) => css.match(new RegExp(`--${name}: (#[0-9a-f]{6})`))![1];
    const ink = track('ink');
    const over = (fg: string, bg: string, alpha: number) =>
      '#' + [1, 3, 5].map((i) => Math.round(parseInt(fg.slice(i, i + 2), 16) * alpha + parseInt(bg.slice(i, i + 2), 16) * (1 - alpha)).toString(16).padStart(2, '0')).join('');
    for (const name of ['code', 'sound', 'music', 'words', 'study']) {
      expect(contrast(ink, track(name)), name).toBeGreaterThanOrEqual(7);
      expect(contrast(over(ink, track(name), 0.8), track(name)), name).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('gives the browser bar the colour of the page', () => {
    expect(THEME_COLORS.dark).toBe(dark.bg);
    expect(THEME_COLORS.light).toBe(light.bg);
  });
});

describe('sky', () => {
  // A fixed sequence, so the plan is the same on every run.
  const seq = () => {
    let x = 0.123;
    return () => (x = (x * 9301 + 0.49297) % 1);
  };

  it('twinkles one star in three, softly and slowly', () => {
    const stars = planStars(seq());
    expect(stars).toHaveLength(STARS);
    const twinkling = stars.filter((s) => s.twinkle !== null);
    expect(twinkling).toHaveLength(Math.ceil(STARS / TWINKLE_EVERY));
    for (const s of twinkling) {
      expect(s.twinkle).toBeGreaterThanOrEqual(TWINKLE_SECONDS[0]);
      expect(s.twinkle).toBeLessThanOrEqual(TWINKLE_SECONDS[1]);
    }
    expect(chrome).toMatch(/0%, 100% \{ opacity: \.25; \}/);
    expect(chrome).toMatch(/45% \{ opacity: \.8;/);
  });

  it('draws a few slow clouds for light mode', () => {
    const clouds = planClouds(seq());
    expect(clouds).toHaveLength(CLOUDS);
    for (const c of clouds) {
      expect(c.drift).toBeGreaterThanOrEqual(DRIFT_SECONDS[0]);
      expect(c.drift).toBeLessThanOrEqual(DRIFT_SECONDS[1]);
      expect(c.top).toBeGreaterThanOrEqual(0);
      expect(c.top).toBeLessThanOrEqual(85);
    }
  });

  it('keeps the sky still with reduced motion', () => {
    const sky = readFileSync(new URL('../src/scripts/sky.ts', import.meta.url), 'utf8');
    expect(sky).toMatch(/prefers-reduced-motion: reduce/);
    expect(sky).toMatch(/twinkle && !still/);
  });
});

describe('sky layers', () => {
  it('shows the clouds in light mode after the rule that hides them', () => {
    const hide = chrome.indexOf('.cloud { display: none;');
    const show = chrome.indexOf('.cloud { display: block; }');
    expect(hide).toBeGreaterThan(-1);
    expect(show).toBeGreaterThan(hide);
  });
});

describe('light / dark switch', async () => {
  const { currentTheme, otherTheme, parseTheme } = await import('../src/scripts/theme');
  const page = (path: string) => readFileSync(new URL(`../dist/${path}index.html`, import.meta.url), 'utf8');

  it('follows the device until the visitor picks a mode', () => {
    expect(currentTheme(null, true)).toBe('dark');
    expect(currentTheme(null, false)).toBe('light');
    expect(currentTheme('light', true)).toBe('light');
    expect(currentTheme('dark', false)).toBe('dark');
    expect(otherTheme('dark')).toBe('light');
    expect(parseTheme('blue')).toBeNull();
  });

  it('uses the same light colors for the device setting and for the switch', () => {
    const media = palette(css.slice(css.indexOf('@media (prefers-color-scheme: light)')));
    const picked = palette(css.slice(css.indexOf(':root[data-theme="light"] {')));
    expect(picked).toEqual(media);
  });

  it('shows a labeled 44px switch in the top bar, in English and Spanish', () => {
    expect(page('')).toMatch(/class="theme-switch"[^>]*aria-label="Switch to light mode"/);
    expect(page('es/')).toMatch(/class="theme-switch"[^>]*aria-label="Cambiar a modo claro"/);
    expect(chrome).toMatch(/\.theme-switch \{[^}]*width: 44px; (min-)?height: 44px;/);
  });

  it('applies a saved choice before the page paints', () => {
    const head = page('').split('</head>')[0];
    expect(head).toMatch(/localStorage\.getItem\('theme'\)/);
  });
});
