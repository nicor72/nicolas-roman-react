import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FIRST_YEAR, lanes, MONTHS, monthsFrom, YEARS } from '../src/data/session';
import { roles } from '../src/data/profile';
import { en } from '../src/i18n/en';
import { BAR_SECONDS, BARS, loops, renderLoop, STEPS, type Part } from '../src/scripts/session-music';
import { clipArt } from '../src/lib/clip-art';
import { even, margins, total, wave } from '../src/lib/stretch';
import { settle, MAX, MIN } from '../src/lib/stretch-math';

const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
const parts = Object.keys(loops) as Part[];

describe('timeline', () => {
  it('has one clip per job, with the dates of the profile', () => {
    for (const role of roles) {
      const clip = lanes.find((l) => l.key === role.key)?.clips[0];
      expect(clip, role.key).toBeDefined();
      expect(clip!.start).toBe(monthsFrom(role.start));
      expect(clip!.end).toBe(monthsFrom(role.end) + 1);
    }
  });

  it('fits every clip between the first and the last year', () => {
    for (const lane of lanes) {
      for (const clip of lane.clips) {
        expect(clip.start, clip.key).toBeGreaterThanOrEqual(0);
        expect(clip.end, clip.key).toBeGreaterThan(clip.start);
        expect(clip.end, clip.key).toBeLessThanOrEqual(MONTHS);
      }
    }
  });

  it('can be read without sound, sight or script: every clip is a link with its name and years', () => {
    const lanesHtml = html.slice(html.indexOf('class="lanes"'), html.indexOf('class="playhead"'));
    for (const lane of lanes) {
      expect(lanesHtml).toContain(en.session.lanes[lane.key]);
      for (const clip of lane.clips) expect(lanesHtml).toContain(en.session.clips[clip.key]);
    }
    expect(lanesHtml.match(/<a class="clip"/g)).toHaveLength(lanes.flatMap((l) => l.clips).length);
    // The controls that need the script stay out until it runs.
    expect(html).toMatch(/class="timeline-play"[^>]*hidden/);
    expect(html).toMatch(/<input type="range"[^>]*aria-label="[^"]+"[^>]*hidden/);
  });

  it('never hides the name of a clip from screen readers', () => {
    const css = readFileSync(new URL('../src/styles/timeline.css', import.meta.url), 'utf8');
    expect(css).not.toMatch(/\.clip-name \{[^}]*(display: none|visibility: hidden)/);
  });

  it('places the jobs of the experience section on a scale that starts with the first one', () => {
    const first = Math.min(...roles.map((r) => Number(r.start.slice(0, 4))));
    expect(html).toContain(`<p class="jobs-years" aria-hidden="true"><span>${first}</span>`);
    expect(FIRST_YEAR + YEARS - 1).toBe(Math.max(...roles.map((r) => Number(r.end.slice(0, 4)))));
  });
});

describe('music', () => {
  it('has one part for each lane, inside its loop', () => {
    expect(parts.sort()).toEqual(lanes.map((l) => l.key).sort());
    for (const part of parts) {
      for (const note of loops[part]) {
        expect(note.step).toBeGreaterThanOrEqual(0);
        expect(note.step).toBeLessThan(STEPS);
      }
    }
  });

  it('renders every part at a healthy level, without clipping or offset', () => {
    for (const part of parts) {
      const samples = renderLoop(part, 24000);
      expect(samples.length, part).toBe(Math.round(BARS * BAR_SECONDS * 24000));
      let peak = 0;
      let sum = 0;
      for (const x of samples) {
        peak = Math.max(peak, Math.abs(x));
        sum += x;
      }
      expect(peak, part).toBeGreaterThan(0.5);
      expect(peak, part).toBeLessThanOrEqual(0.95);
      expect(Math.abs(sum / samples.length), part).toBeLessThan(0.02);
    }
  });

  it('plays the whole timeline in 40 seconds', () => {
    expect(YEARS * BAR_SECONDS).toBeCloseTo(40, 1);
  });

  it('draws something on every clip', () => {
    for (const lane of lanes) {
      for (const clip of lane.clips) {
        const art = clipArt(lane.key, clip.start, clip.end);
        expect(art.path.length, clip.key).toBeGreaterThan(20);
        expect(art.width).toBeCloseTo(((clip.end - clip.start) / 12) * 16, 2);
      }
    }
  });
});

describe('titles that fill their column', () => {
  it('writes the length of each title for the CSS to divide by', () => {
    const letters = wave('Nicolás Román', 0);
    const { left, right } = margins(letters);
    expect(total(letters) - left - right).toBeGreaterThan(5);
    expect(html).toMatch(/<h1 class="stretch[^"]*"[^>]*><span class="visually-hidden">Nicolás Román<\/span><span class="stretch-fit" aria-hidden="true" style="--sum:[\d.]+;/);
  });

  it('meets a length in em with one even width', () => {
    for (const [word, em] of [['eClass', 4], ['Mercado Libre', 7]] as const) expect(total(even(word, em))).toBeCloseTo(em, 1);
  });

  it('keeps the length while the letters move', () => {
    const letters = wave('Awatto', 1);
    const before = total(letters);
    const widths = settle(letters.map((l, i) => l.w + (i % 2 ? 30 : -20)), letters.map((l) => l.a), before);
    expect(total(letters.map((l, i) => ({ ...l, w: widths[i] })))).toBeCloseTo(before, 2);
    for (const w of widths) {
      expect(w).toBeGreaterThanOrEqual(MIN);
      expect(w).toBeLessThanOrEqual(MAX);
    }
  });
});
