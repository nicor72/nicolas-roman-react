/**
 * The music of the timeline: one bar per year, seven parts, no audio files.
 * Each part is a four-bar loop, so what is drawn on a clip is what the clip plays. `loops` holds
 * the notes (the page draws them) and `renderLoop` turns a part into samples (the browser plays them).
 */
export type Part = 'study' | 'sound' | 'nidarbox' | 'eclass' | 'triceps' | 'mercadolibre' | 'music';
export interface Note {
  /** Sixteenths from the start of the loop. */
  step: number;
  length: number;
  midi: number;
}

export const BPM = 132;
export const STEPS_PER_BAR = 16;
export const BARS = 4;
export const STEPS = STEPS_PER_BAR * BARS;
export const BAR_SECONDS = (60 / BPM) * 4;
const STEP_SECONDS = BAR_SECONDS / STEPS_PER_BAR;

// Em, C, G, D: the root of each bar and the notes that go with it.
const roots = [40, 36, 43, 38];
const chords = [
  [52, 59, 64, 67],
  [48, 55, 64, 67],
  [55, 59, 62, 67],
  [50, 57, 62, 66],
];
const bars = (make: (bar: number) => [step: number, length: number, midi: number][]): Note[] =>
  Array.from({ length: BARS }, (_, bar) => make(bar).map(([step, length, midi]) => ({ step: bar * STEPS_PER_BAR + step, length, midi }))).flat();

export const loops: Record<Part, Note[]> = {
  // Practice: a scale in quarter notes, up and back down.
  study: bars((b) => [[64, 67, 69, 71], [72, 71, 67, 64], [67, 71, 74, 71], [69, 66, 62, 66]][b].map((m, i) => [i * 4, 3, m])),
  // Sound: the beat. 36 is a low thump, 42 a brushed noise, 37 a click.
  sound: bars((b) => [[0, 2, 36], [4, 1, 37], [6, 1, 42], [8, 2, 36], ...(b % 2 ? ([[10, 1, 36]] as [number, number, number][]) : []), [12, 1, 37], [14, 1, 42]]),
  nidarbox: bars((b) => [0, 3, 6, 8, 11, 14].map((s, i) => [s, 2, chords[b][[0, 1, 2, 3, 2, 1][i]] + 12])),
  eclass: bars((b) => [[0, 2, 0], [3, 2, 0], [6, 1, 7], [8, 2, 0], [11, 2, 12], [14, 1, 7]].map(([s, l, up]) => [s, l, roots[b] + up])),
  triceps: bars((b) => ([[[4, 5, 83], [10, 5, 79]], [[4, 5, 83], [10, 5, 76]], [[4, 5, 86], [10, 5, 83]], [[4, 5, 81], [10, 3, 78], [14, 2, 81]]] as [number, number, number][][])[b]),
  mercadolibre: bars((b) => [0, 6, 12].flatMap((s) => chords[b].slice(1).map((m) => [s, s === 12 ? 4 : 5, m] as [number, number, number]))),
  // Guitar: open fifths in eighths, with a snare (38) behind it.
  music: bars((b) => [
    ...[0, 2, 4, 6, 8, 10, 12, 14].map((s) => [s, 2, roots[b] + (s === 14 ? 10 : 0)] as [number, number, number]),
    [4, 1, 38 + 100],
    [12, 1, 38 + 100],
  ]),
};
/** Parts that are recordings rather than notes: the page draws them as a waveform. */
export const audioParts: Part[] = ['sound', 'music'];

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** One loop of a part as mono samples between -1 and 1. Tails wrap to the start, so it repeats cleanly. */
export function renderLoop(part: Part, rate: number): Float32Array {
  const size = Math.round(STEPS * STEP_SECONDS * rate);
  const out = new Float32Array(size);
  let seed = 7;
  const noise = () => ((seed = (seed * 16807) % 2147483647) / 1073741823.5) - 1;
  const add = (step: number, seconds: number, sample: (t: number, i: number) => number) => {
    const from = Math.round(step * STEP_SECONDS * rate);
    const count = Math.round(seconds * rate);
    for (let i = 0; i < count; i++) {
      // 3 ms in and 12 ms out, so no note clicks.
      const edge = Math.min(1, i / (rate * 0.003), (count - i) / (rate * 0.012));
      out[(from + i) % size] += sample(i / rate, i) * edge;
    }
  };
  const TAU = Math.PI * 2;
  const thump = (step: number, gain: number) => add(step, 0.28, (t) => gain * Math.sin(TAU * (46 * t + 5.2 * (1 - Math.exp(-t * 32)))) * Math.exp(-t * 11));
  const burst = (step: number, gain: number, fall: number, dark: number) => {
    let low = 0;
    add(step, Math.min(0.3, 5 / fall), (t) => {
      const n = noise();
      low += (n - low) * dark;
      return gain * (n - low) * Math.exp(-t * fall);
    });
  };

  for (const { step, length, midi } of loops[part]) {
    const f = hz(midi);
    const held = length * STEP_SECONDS;
    switch (part) {
      case 'study': // a plain, warm organ tone
        add(step, held, (t) => 0.32 * (Math.sin(TAU * f * t) + 0.35 * Math.sin(TAU * 2 * f * t) + 0.12 * Math.sin(TAU * 3 * f * t)) * Math.exp(-t * 2.2));
        break;
      case 'sound':
        if (midi === 36) thump(step, 0.85);
        else if (midi === 42) burst(step, 0.22, 34, 0.35);
        else burst(step, 0.4, 70, 0.6);
        break;
      case 'nidarbox': // a soft square pluck
        add(step, held + 0.12, (t) => 0.3 * (Math.sin(TAU * f * t) + Math.sin(TAU * 3 * f * t) / 3.4 + Math.sin(TAU * 5 * f * t) / 7) * Math.exp(-t * 9));
        break;
      case 'eclass': { // a round bass
        let y = 0;
        add(step, held, (t) => {
          const saw = 2 * ((f * t) % 1) - 1;
          y += (saw - y) * (0.05 + 0.22 * Math.exp(-t * 14));
          return 0.62 * (y + 0.5 * Math.sin(TAU * f * t)) * Math.exp(-t * 2);
        });
        break;
      }
      case 'triceps': // a small bell
        add(step, held + 0.5, (t) => 0.3 * Math.sin(TAU * f * t + 1.6 * Math.exp(-t * 7) * Math.sin(TAU * 3.01 * f * t)) * Math.exp(-t * 4.2));
        break;
      case 'mercadolibre': { // stacked chords with a filter that closes
        let y = 0;
        add(step, held, (t) => {
          const saw = ((f * t) % 1) + ((f * 1.004 * t) % 1) - 1;
          y += (saw - y) * (0.07 + 0.3 * Math.exp(-t * 8));
          return 0.24 * y * Math.exp(-t * 2.4);
        });
        break;
      }
      case 'music': {
        if (midi > 127) {
          burst(step, 0.5, 20, 0.25);
          add(step, 0.12, (t) => 0.4 * Math.sin(TAU * 185 * t) * Math.exp(-t * 28));
          break;
        }
        // Plucked strings (Karplus-Strong), three of them, pushed until they growl.
        for (const up of [0, 7, 12]) {
          const line = new Float32Array(Math.round(rate / hz(midi + up)));
          for (let i = 0; i < line.length; i++) line[i] = noise();
          let last = 0;
          add(step, held + 0.05, (_, i) => {
            const j = i % line.length;
            const v = line[j];
            line[j] = 0.497 * (v + line[(j + 1) % line.length]);
            last += (v - last) * 0.4;
            return 0.34 * Math.tanh(last * 2.6);
          });
        }
        break;
      }
    }
  }
  if (part === 'mercadolibre') for (let s = 0; s < STEPS; s += 4) thump(s, 0.5);

  // Bring every part to the same peak; the mix sets the rest.
  let peak = 0;
  for (const v of out) peak = Math.max(peak, Math.abs(v));
  for (let i = 0; i < size; i++) out[i] *= 0.8 / peak;
  return out;
}

/** How loud each part sits in the mix. */
export const mix: Record<Part, number> = { study: 0.3, sound: 0.5, nidarbox: 0.26, eclass: 0.5, triceps: 0.24, mercadolibre: 0.4, music: 0.42 };
