/**
 * Plays the timeline (Timeline.astro): moves the playhead, sounds the parts whose clips are under it
 * and tells what was going on at each date. Nothing sounds, and no sound is made, before the visitor
 * presses play.
 */
import { BAR_SECONDS, loops, mix, renderLoop, type Part } from './session-music';
import { drive } from './stretch';

interface Facts {
  firstYear: number;
  months: string[];
  play: string;
  pause: string;
  quiet: string;
  clips: { lane: Part; start: number; end: number; name: string }[];
}
const MONTH_SECONDS = BAR_SECONDS / 12;
const RATE = 24000;

export function initTimeline(root: HTMLElement): void {
  const facts: Facts = JSON.parse(root.dataset.timeline ?? '{}');
  const $ = <T extends Element>(q: string) => root.querySelector<T>(q)!;
  const button = $<HTMLButtonElement>('.timeline-play');
  const range = $<HTMLInputElement>('input[type="range"]');
  const now = $<HTMLElement>('.timeline-now');
  const hint = $<HTMLElement>('.timeline-hint');
  const date = $<HTMLElement>('[data-date]');
  const active = $<HTMLElement>('[data-active]');
  const clips = [...root.querySelectorAll<HTMLElement>('.clip')];
  const title = document.querySelector<HTMLElement>('h1 [data-stretch]');
  const end = Number(range.max);
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  let at = end;
  let playing = false;
  let frame = 0;
  let context: AudioContext | undefined;
  let analyser: AnalyserNode | undefined;
  let startedAt = 0;
  let startedFrom = 0;
  const muted = new Set<Part>();
  const buffers = new Map<Part, AudioBuffer>();
  const voices = new Map<Part, { source: AudioBufferSourceNode; gate: GainNode; level: GainNode }>();

  const dateAt = (m: number) => {
    const month = Math.min(end - 1, Math.floor(m));
    return `${facts.months[month % 12]} ${facts.firstYear + Math.floor(month / 12)}`;
  };
  const show = (m: number) => {
    at = Math.max(0, Math.min(end, m));
    root.style.setProperty('--at', String(at / end));
    const month = Math.min(end - 1, Math.floor(at));
    const on = facts.clips.filter((c) => month >= c.start && month < c.end);
    const names = on.map((c) => c.name).join(' + ') || facts.quiet;
    if (Number(range.value) !== Math.round(at)) range.value = String(Math.round(at));
    const day = dateAt(at);
    if (date.textContent !== day) {
      date.textContent = day;
      active.textContent = names;
      range.setAttribute('aria-valuetext', `${day}: ${names}`);
      clips.forEach((c) => c.classList.toggle('on', month >= Number(c.dataset.start) && month < Number(c.dataset.end)));
    }
  };

  const silence = () => {
    if (!context) return;
    for (const { source, gate } of voices.values()) {
      gate.gain.cancelScheduledValues(context.currentTime);
      gate.gain.setTargetAtTime(0, context.currentTime, 0.02);
      source.stop(context.currentTime + 0.15);
    }
    voices.clear();
  };

  /** Starts every part at a point of the timeline and opens each one while its clips last. */
  const sound = (from: number) => {
    if (!context || !analyser) return;
    silence();
    const t0 = context.currentTime + 0.06;
    startedAt = t0;
    startedFrom = from;
    for (const part of Object.keys(loops) as Part[]) {
      const source = context.createBufferSource();
      source.buffer = buffers.get(part)!;
      source.loop = true;
      const gate = context.createGain();
      gate.gain.value = 0;
      const level = context.createGain();
      level.gain.value = muted.has(part) ? 0 : mix[part];
      source.connect(gate).connect(level).connect(analyser);
      for (const c of facts.clips) {
        if (c.lane !== part || c.end <= from) continue;
        const open = t0 + Math.max(0, c.start - from) * MONTH_SECONDS;
        const close = t0 + (c.end - from) * MONTH_SECONDS;
        gate.gain.setTargetAtTime(1, open, 0.006);
        gate.gain.setTargetAtTime(0, close, 0.05);
      }
      source.start(t0, (from * MONTH_SECONDS) % source.buffer.duration);
      voices.set(part, { source, gate, level });
    }
  };

  const bands = new Uint8Array(128);
  const tick = () => {
    if (!playing || !context) return;
    const m = startedFrom + (context.currentTime - startedAt) / MONTH_SECONDS;
    show(Math.max(startedFrom, m));
    if (title && analyser && !still.matches) {
      analyser.getByteFrequencyData(bands);
      drive(title, (i, count) => {
        // Low notes on the left letters, high ones on the right, on a rising curve as the ear hears them.
        // Highs carry less energy, so the letters at the right get more gain.
        const x = (i + 0.5) / count;
        const level = Math.min(1, (bands[Math.floor(2 + 60 * x ** 1.8)] / 255) * (0.85 + 0.8 * x));
        return 50 + 100 * level ** 1.6;
      });
    }
    if (m >= end) stop();
    else frame = requestAnimationFrame(tick);
  };

  const stop = () => {
    playing = false;
    cancelAnimationFrame(frame);
    silence();
    root.classList.remove('playing');
    button.setAttribute('aria-label', facts.play);
    if (title) drive(title, null);
  };

  const play = async () => {
    playing = true;
    root.classList.add('playing');
    button.setAttribute('aria-label', facts.pause);
    now.hidden = false;
    hint.hidden = true;
    // On an iPhone, sound as media does: also with the ring switch on silent.
    const session = (navigator as { audioSession?: { type: string } }).audioSession;
    if (session) session.type = 'playback';
    if (!context) {
      context = new AudioContext({ latencyHint: 'playback' });
      analyser = context.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.72;
      const limit = context.createDynamicsCompressor();
      limit.threshold.value = -12;
      analyser.connect(limit).connect(context.destination);
    }
    void context.resume();
    for (const part of Object.keys(loops) as Part[]) {
      if (buffers.has(part)) continue;
      const samples = renderLoop(part, RATE);
      const buffer = context.createBuffer(1, samples.length, RATE);
      buffer.copyToChannel(samples as Float32Array<ArrayBuffer>, 0);
      buffers.set(part, buffer);
      await new Promise((next) => setTimeout(next)); // Let the page breathe between parts.
    }
    if (!playing) return;
    if (at >= end - 1) show(0);
    sound(at);
    frame = requestAnimationFrame(tick);
  };

  button.addEventListener('click', () => (playing ? stop() : void play()));
  const seek = (m: number) => {
    now.hidden = false;
    hint.hidden = true;
    show(m);
    if (playing) sound(at);
  };
  range.addEventListener('input', () => seek(Number(range.value)));
  root.querySelectorAll<HTMLButtonElement>('[data-mute]').forEach((b) => {
    b.disabled = false;
    b.addEventListener('click', () => {
      const part = b.closest<HTMLElement>('[data-lane]')!.dataset.lane as Part;
      const off = !muted.has(part);
      if (off) muted.add(part);
      else muted.delete(part);
      b.setAttribute('aria-pressed', String(off));
      const voice = voices.get(part);
      if (voice && context) voice.level.gain.setTargetAtTime(off ? 0 : mix[part], context.currentTime, 0.015);
    });
  });
  // Leaving the page or the tab stops the music.
  document.addEventListener('visibilitychange', () => document.hidden && playing && stop());

  button.hidden = false;
  range.hidden = false;
  root.classList.add('ready');
  show(end);

  // A first silent pass, so it is clear that the line moves and the letters answer.
  if (!still.matches) {
    const t0 = performance.now();
    show(0);
    let shown = at;
    const pass = (t: number) => {
      if (playing || at !== shown) return;
      const p = Math.min(1, (t - t0) / 1800);
      show(end * (1 - (1 - p) ** 3));
      shown = at;
      if (p < 1) requestAnimationFrame(pass);
    };
    requestAnimationFrame(pass);
  }
}
