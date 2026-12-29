// Draws on each clip what it plays: notes for the software and study tracks, a waveform for sound and music.
import { audioParts, BARS, loops, STEPS_PER_BAR, type Part } from '../scripts/session-music';

/** Height of the drawing, in its own units. The width is one unit per sixteenth, 16 per year. */
export const ART_HEIGHT = 24;
const r = (n: number) => +n.toFixed(2);

export function clipArt(part: Part, start: number, end: number): { path: string; width: number } {
  const perMonth = STEPS_PER_BAR / 12;
  const from = start * perMonth;
  const to = end * perMonth;
  const loop = BARS * STEPS_PER_BAR;
  const notes = [];
  for (let base = Math.floor(from / loop) * loop; base < to; base += loop) {
    for (const n of loops[part]) {
      const x = base + n.step;
      if (x + n.length > from && x < to) notes.push({ ...n, x0: Math.max(x, from) - from, x1: Math.min(x + n.length, to) - from });
    }
  }
  return { path: audioParts.includes(part) ? waveform(notes, to - from) : pianoRoll(notes, part), width: r(to - from) };
}

type Placed = { x0: number; x1: number; midi: number };

function pianoRoll(notes: Placed[], part: Part): string {
  const pitches = loops[part].map((n) => n.midi);
  const low = Math.min(...pitches);
  const span = Math.max(...pitches) - low || 1;
  const h = 2.5;
  return notes.map((n) => `M${r(n.x0)} ${r((1 - (n.midi - low) / span) * (ART_HEIGHT - h))}h${r(n.x1 - n.x0 - 0.35)}v${h}H${r(n.x0)}z`).join('');
}

/** A bar every half sixteenth, tall where a hit lands and falling after it. */
function waveform(notes: Placed[], width: number): string {
  const loud: Record<number, number> = { 36: 1, 37: 0.5, 42: 0.35, 138: 1 };
  let path = '';
  for (let x = 0; x < width; x += 0.5) {
    let level = 0.06;
    for (const n of notes) if (x >= n.x0 && x < n.x0 + 4) level = Math.max(level, (loud[n.midi] ?? 0.72) * Math.exp(-(x - n.x0) * 0.75));
    level *= 0.78 + 0.22 * Math.abs(Math.sin(x * 12.9898));
    const h = level * ART_HEIGHT;
    path += `M${r(x)} ${r((ART_HEIGHT - h) / 2)}h.3v${r(h)}h-.3z`;
  }
  return path;
}
