// Fits words to a width with the width axis of the display font (Anybody, 50 to 150).
// type-metrics.json holds, for each letter, its advance and the empty space at its left and right, in
// em, at widths 50, 100 and 150; in between they are straight lines, so the page fits its titles at build time, with no measuring and no script.
import metrics from '../data/type-metrics.json';
import { advance, clamp, settle, type Advances } from './stretch-math';
export { total } from './stretch-math';

export interface Letter {
  ch: string;
  /** Width axis, 50 to 150. */
  w: number;
  a: Advances;
}
type Metrics = [advance: Advances, left: Advances, right: Advances];
const table = metrics as unknown as Record<string, Metrics>;
const of = (ch: string): Metrics => table[ch] ?? table.o;
export const advancesOf = (ch: string): Advances => of(ch)[0];

/** The empty space before the first letter and after the last, in em, so a title can touch both edges. */
export function margins(letters: Letter[]): { left: number; right: number } {
  const first = letters[0];
  const last = letters[letters.length - 1];
  return { left: advance(of(first.ch)[1], first.w), right: advance(of(last.ch)[2], last.w) };
}

/** A word whose letters swell and narrow like a waveform. The same text always gives the same shape. */
export function wave(text: string, phase = 0): Letter[] {
  return [...text].map((ch, i) => {
    const w = 100 + 46 * Math.sin(i * 0.92 + phase) + 14 * Math.sin(i * 2.3 + phase * 2);
    return { ch, w: Math.round(ch === ' ' ? 70 : clamp(w)), a: advancesOf(ch) };
  });
}

/** A word at one even width, as close as the font allows to a length in em. */
export function even(text: string, em: number): Letter[] {
  const chars = [...text];
  const advances = chars.map(advancesOf);
  const widths = settle(chars.map(() => 100), advances, em);
  return chars.map((ch, i) => ({ ch, w: Math.round(widths[i]), a: advances[i] }));
}
