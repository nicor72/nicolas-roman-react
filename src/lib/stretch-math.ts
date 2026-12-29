// The sums behind the titles that fill their column: how long a line is, in em, and how to give each
// letter another width without changing that length. Shared by the build and the browser.

export type Advances = [number, number, number];
export const MIN = 50;
export const MAX = 150;
export const clamp = (n: number) => Math.min(MAX, Math.max(MIN, n));

/** Advance of a letter, in em, at a width. */
export function advance([narrow, normal, wide]: Advances, w: number): number {
  return w <= 100 ? narrow + ((normal - narrow) * (w - MIN)) / 50 : normal + ((wide - normal) * (w - 100)) / 50;
}
export const total = (letters: { a: Advances; w: number }[]) => letters.reduce((sum, l) => sum + advance(l.a, l.w), 0);

/** The same shift added to every width, so that the line keeps its length. */
export function settle(widths: number[], advances: Advances[], target: number): number[] {
  let low = MIN - MAX;
  let high = MAX - MIN;
  for (let i = 0; i < 18; i++) {
    const mid = (low + high) / 2;
    const sum = widths.reduce((s, w, j) => s + advance(advances[j], clamp(w + mid)), 0);
    if (sum > target) high = mid;
    else low = mid;
  }
  return widths.map((w) => clamp(w + (low + high) / 2));
}

