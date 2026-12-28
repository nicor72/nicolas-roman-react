/**
 * Ficcionautas #1 teaser: pixel art drawn with code only (no images) on a canvas, with sound
 * synthesized in the page with Web Audio. Copied from the teaser made for the comic; only the
 * set-up changed, so the page passes in its canvas, its button and the texts in its language.
 * The story text inside the teaser stays in Spanish, like the comic.
 *
 * @param {HTMLCanvasElement} cv  540×540 canvas.
 * @param {HTMLButtonElement} btn Button around the canvas; a click plays the teaser.
 * @param {{ startTitle: string, tapToReplay: string, play: string, playing: string, replay: string }} labels
 *   Texts drawn on the first and last frames, and the button's accessible name in each state.
 * @param {HTMLCanvasElement} [bg] Optional canvas that covers the whole window: the start screen
 *   (flashing red glow, title, play triangle) is drawn on it edge to edge, at the same pixel size, until play.
 * @param {HTMLButtonElement} [soundBtn] Optional sound on / off switch. With it, a speaker is drawn
 *   beside the title on the start screen and the button is laid over it; the sound starts off.
 *   Without it, the teaser always plays with sound. While the teaser plays it stays, smaller, at
 *   the bottom of the frame, to turn the sound off and on at any point.
 * @param {HTMLButtonElement} [nextBtn] Optional "next" button. On each report card a double
 *   triangle is drawn under the text, with this button over it; it ends the card early, and the
 *   teaser goes on from what follows it (the flash, or the eyes after the last card).
 */
export function initTeaser(cv, btn, labels, bg, soundBtn, nextBtn) {
// Ficcionautas #1 · teaser dibujado solo con código (sin imágenes).
// Todo se pinta en un búfer de 540×540; el arte vive en una grilla de 180×180 (cada punto = 3×3).
const S = 540, A = 180, FPS = 30, END = 31.97;

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dith = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
function shade(level, x, y, pal) {
  level = clamp(level, 0, pal.length - 1);
  const i = Math.floor(level), f = clamp((level - i - 0.5) * 2.6 + 0.5, 0, 1);
  return f > dith(x, y) && i < pal.length - 1 ? pal[i + 1] : pal[i];
}
function hash2(x, y, s) { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y, sc, s = 0) {
  x /= sc; y /= sc; const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const mix = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];

// ---------- búfer de píxeles ----------
class Buf {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); this.d.fill(0); for (let i = 3; i < this.d.length; i += 4) this.d[i] = 255; }
  set(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 4; this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2];
  }
  get(x, y) { const i = (y * this.w + x) * 4; return [this.d[i], this.d[i + 1], this.d[i + 2]]; }
  rect(x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, c); }
  dot(x, y, c, t = 1) { for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) this.set(x + i, y + j, c); }
  line(x0, y0, x1, y1, c, t = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      this.dot(x0, y0, c, t);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  poly(pts, c) {
    let y0 = Infinity, y1 = -Infinity;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) this.set(x, y, typeof c === 'function' ? c(x, y) : c);
    }
  }
  ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) this.set(x, y, typeof c === 'function' ? c(x, y) : c);
      }
  }
}

// ---------- paletas ----------
const SKP = [[242, 222, 198], [226, 200, 174], [206, 176, 150], [178, 144, 122], [140, 106, 90]];
const HR = [24, 20, 22], HR2 = [60, 52, 54];
const WH = [236, 232, 222], WH2 = [192, 186, 178];

// ---------- rostro de Jimmy (franja 180×100) ----------
function eyeGeo(open) {
  const xo = 27, xi = 73, yo = 60, yi = 63;
  const hU = open ? 6.6 : 2.2, hL = open ? 5 : 3.6;
  const u = x => clamp((x - xo) / (xi - xo), 0, 1);
  const mid = x => yo + (yi - yo) * u(x);
  return {
    xo, xi, yo, yi, u, mid,
    up: x => mid(x) - hU * Math.pow(Math.sin(Math.PI * u(x)), 0.7) * (1 - 0.25 * u(x)),
    lo: x => mid(x) + hL * Math.sin(Math.PI * u(x)),
  };
}
const IRIS_C = [50, 61];

function face(o) {
  const b = new Buf(A, 100);
  // piel con sombras (solo mitad izquierda; luego se espeja)
  for (let y = 0; y < 100; y++) for (let x = 0; x < 90; x++) {
    let s = 1.0;
    const dx = Math.abs(x - 89.5) / 90;
    s += 1.9 * dx * dx * dx;
    const ex = (Math.abs(x - 89.5) - 40) / 30, ey = (y - 61) / 15, de = ex * ex + ey * ey;
    if (de < 1) s += 1.3 * (1 - de) ** 0.8;
    if (y < 22) s += 0.9 * (1 - y / 22);
    const fd = ((x - 89.5) / 42) ** 2 + ((y - 27) / 13) ** 2;
    if (fd < 1) s -= 0.75 * (1 - fd);
    const nx = Math.abs(x - 89.5);
    if (y > 54) {
      const k = Math.min(1, (y - 54) / 12);
      if (nx < 4) s -= 0.8 * k; else if (nx < 12) s += 1.3 * k * (1 - (nx - 4) / 8);
    }
    if (y > 80) s += 0.5 * (y - 80) / 20;
    b.set(x, y, shade(s, x, y, SKP));
  }
  // arrugas de la frente
  for (let j = 0; j < 3; j++) {
    const y0 = 16 + j * 6;
    for (let x = 20 + j * 4; x < 90; x++) {
      if (((x * 7 + j * 13) % 29) < 3) continue;
      const y = y0 - 2.2 * Math.cos((x - 89.5) / 24) + 1.2 * Math.sin(x / 9 + j);
      b.set(x, y, j === 1 ? SKP[4] : SKP[3]); b.set(x, y + 1, SKP[0]);
    }
  }
  // ceño
  b.line(86, 35, 84, 49, SKP[4]); b.line(87, 36, 86, 48, SKP[1]);
  b.line(80, 40, 82, 47, SKP[3]);
  // nariz
  b.line(81, 58, 79, 99, SKP[3]);
  b.line(84, 70, 83, 99, SKP[2]);
  // ojo
  const g = eyeGeo(o.open);
  if (o.open) {
    for (let x = g.xo; x <= g.xi; x++) {
      const ya = g.up(x), yb = g.lo(x);
      for (let y = Math.ceil(ya); y <= Math.floor(yb); y++) b.set(x, y, y < ya + 1.6 ? WH2 : WH);
    }
    const ir = o.iris, dk = ir.map(v => v * 0.45), lt = ir.map(v => Math.min(255, v * 1.25 + 12));
    for (let y = 50; y < 72; y++) for (let x = 40; x < 62; x++) {
      if (y <= g.up(x) || y >= g.lo(x) + 0.5) continue;
      const d = Math.hypot(x - IRIS_C[0], y - IRIS_C[1]);
      if (d > 7.2) continue;
      let c = d > 6.1 ? dk : (y > IRIS_C[1] + 1 && d > 2.8 ? lt : ir);
      if (o.glow && d > 2.2 && d < 3.8) c = mix(c, [255, 196, 90], o.glow);
      if (d <= 2.6) c = [18, 14, 14];
      if (y < g.up(x) + 1.6 && d > 2.6) c = c.map(v => v * 0.7);
      b.set(x, y, c);
    }
    b.set(g.xi - 1, g.yi, [208, 146, 136]); b.set(g.xi - 2, g.yi, [218, 168, 156]);
    for (let x = g.xo - 4; x <= g.xi; x++) {
      const y = x < g.xo ? g.yo - (g.xo - x) * 0.7 : g.up(x);
      b.dot(x, Math.round(y) - 1, HR, 2);
    }
    for (let x = g.xo + 4; x < g.xi - 5; x++) b.set(x, Math.round(g.up(x)) - 4, SKP[3]);
    for (let x = g.xo + 3; x < g.xi - 1; x++) b.set(x, Math.round(g.lo(x)) + 1, SKP[3]);
  } else {
    // párpados bajos: mira hacia abajo
    for (let x = g.xo; x <= g.xi; x++) {
      const u = g.u(x), yl = g.mid(x) + 3.4 * Math.sin(Math.PI * u), yc = g.mid(x) - 4 - 1.5 * Math.sin(Math.PI * u);
      for (let y = Math.ceil(yc); y < yl; y++) b.set(x, y, shade(0.6 + (y - yc) / 6, x, y, SKP));
      b.set(x, yc, SKP[3]);
      b.dot(x, Math.round(yl) - 1, HR, 2);
      if (x % 3 === 0 && u > 0.15 && u < 0.95) b.set(x - 1, Math.round(yl) + 1, HR);
    }
    b.line(g.xo, g.yo, g.xo - 4, g.yo - 1, HR, 2);
  }
  // ojeras y patas de gallo
  for (let x = g.xo + 5; x < g.xi - 4; x++) {
    const u = g.u(x), y = g.mid(x) + 9 + 2.5 * Math.sin(Math.PI * u);
    if ((x * 5) % 11 > 1) b.set(x, y, SKP[3]);
    if (x > g.xo + 11 && x < g.xi - 10 && dith(x, 3) > 0.35) b.set(x, y + 4, SKP[3]);
  }
  b.line(g.xo - 2, g.yo + 2, g.xo - 8, g.yo + 1, SKP[3]);
  b.line(g.xo - 1, g.yo + 4, g.xo - 7, g.yo + 7, SKP[3]);
  b.line(g.xo + 1, g.yo + 6, g.xo - 4, g.yo + 11, SKP[3]);
  // ceja
  const brow = [[84, 53], [82, 46], [70, 42], [54, 39], [38, 39], [27, 44], [24, 48], [36, 44.5], [52, 44.5], [68, 47.5], [79, 52.5]];
  b.poly(brow, HR);
  for (let x = 30; x < 80; x += 3) b.set(x, 40 + Math.abs(x - 50) * 0.04 + (x > 70 ? (x - 70) * 0.3 : 0), HR2);
  // pelo
  b.poly([[0, 0], [90, 0], [90, 5], [80, 8], [72, 5], [62, 11], [54, 6], [44, 12], [34, 7], [24, 13], [16, 12], [12, 30], [8, 48], [0, 54]],
    HR);
  for (const [x0, x1] of [[8, 20], [22, 30], [38, 44], [64, 70], [82, 86]]) b.line(x0, 1, x1, 9, HR2);
  b.line(60, 2, 54, 19, HR, 2); b.line(54, 19, 50, 24, HR);
  b.line(74, 3, 79, 15, HR, 2);
  b.line(30, 4, 26, 17, HR2);
  // espejo
  for (let y = 0; y < 100; y++) for (let x = 0; x < 90; x++) b.set(179 - x, y, b.get(x, y));
  // detalles asimétricos
  b.line(118, 2, 125, 17, HR, 2); b.line(125, 17, 128, 21, HR);
  if (o.open) {
    b.set(IRIS_C[0] - 2, IRIS_C[1] - 2, [255, 255, 255]); b.set(179 - IRIS_C[0] - 2, IRIS_C[1] - 2, [255, 255, 255]);
    b.set(IRIS_C[0] - 1, IRIS_C[1] - 2, [250, 250, 240]); b.set(179 - IRIS_C[0] - 1, IRIS_C[1] - 2, [250, 250, 240]);
  }
  if (o.glasses) glasses(b, o.glint || 0, o.shine || 0, o.lift || 0);
  return b;
}

function glasses(b, glint, shine, dy = 0) {
  const R = 24, cy = 61 - dy, FR = [86, 60, 36], FRH = [192, 144, 74];
  for (const cx of [52, 127]) {
    for (let y = cy - R - 2; y <= cy + R + 2; y++) for (let x = cx - R - 2; x <= cx + R + 2; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d < R - 0.8) {
        const ly = (y - (cy - R)) / (2 * R) + Math.sin(x / 4 + cx) * 0.03;
        let c;
        if (ly < 0.56) c = shade(ly / 0.56 * 2, x, y, [[253, 238, 160], [250, 220, 104], [244, 196, 64]]);
        else if (ly < 0.66) c = [232, 152, 54];
        else if (ly < 0.8) c = shade(0.4 + (ly - 0.66) * 6, x, y, [[214, 128, 44], [190, 106, 40]]);
        else c = [154, 86, 38];
        const gd = (x - cx) + (y - cy) - (glint * 5 * R - 2.5 * R);
        if (Math.abs(gd) < 1.5 || Math.abs(gd - 7) < 0.7) c = [255, 250, 228];
        if ((x - cx + 9) ** 2 + (y - cy + 10) ** 2 < 20) c = mix(c, [255, 252, 236], 0.7);
        if (shine) c = mix(c, [255, 240, 180], shine * 0.35);
        b.set(x, y, c);
      } else if (d < R + 1.3) {
        const hi = (x - cx) + (y - cy) < -R * 0.6;
        b.set(x, y, hi ? FRH : FR);
      }
    }
  }
  for (let x = 76; x <= 103; x++) b.dot(x, Math.round(56 - dy - 3 * Math.sin(Math.PI * (x - 76) / 27)), FR, 1);
  for (let x = 76; x <= 103; x++) b.set(x, Math.round(55 - dy - 3 * Math.sin(Math.PI * (x - 76) / 27)), FRH);
  b.line(27, 57 - dy, 0, 55, FR, 2); b.line(152, 57 - dy, 179, 55, FR, 2);
}

function band(fb) { const s = new Buf(A, A); for (let y = 0; y < 100; y++) for (let x = 0; x < A; x++) s.set(x, y + 40, fb.get(x, y)); return s; }

// ---------- colina nocturna con nieve ----------
function hill(fr) {
  const b = new Buf(A, A), R = rng(77);
  const SKY = [[26, 30, 44], [38, 44, 60], [54, 58, 76], [70, 74, 90]];
  for (let y = 0; y < A; y++) for (let x = 0; x < A; x++) b.set(x, y, shade(0.5 + 2.2 * y / 120, x, y, SKY));
  const clouds = [[30, 26, 34, 7], [70, 18, 30, 5], [110, 34, 40, 6], [20, 52, 30, 6], [90, 58, 46, 7], [160, 70, 30, 6]];
  for (const [cx, cy, rx, ry] of clouds) {
    b.ell(cx, cy, rx, ry, (x, y) => shade(2.2 - (y - cy + ry) / (2 * ry) * 1.4, x, y, SKY));
    b.ell(cx - rx * 0.4, cy - ry * 0.6, rx * 0.5, ry * 0.7, (x, y) => shade(2.6, x, y, SKY));
  }
  const OR = [[150, 88, 58], [204, 122, 62], [240, 170, 90]];
  for (const [cx, cy, rx, ry] of [[150, 30, 30, 6], [128, 42, 22, 4], [168, 47, 16, 4], [140, 16, 18, 3]])
    b.ell(cx, cy, rx, ry, (x, y) => shade(2 - (y - cy + ry) / (2 * ry) * 2.2, x, y, OR));
  b.set(40, 12, [236, 236, 244]);
  b.set(128, 6, [255, 255, 255]); b.set(127, 6, [170, 170, 190]); b.set(129, 6, [170, 170, 190]); b.set(128, 5, [170, 170, 190]); b.set(128, 7, [170, 170, 190]);
  const yh = x => 60 + 0.34 * x + 3 * Math.sin(x / 11) + 2 * Math.sin(x / 4.3);
  const GR = [[50, 58, 58], [72, 82, 78], [96, 104, 96], [122, 126, 116]];
  for (let x = 0; x < A; x++) for (let y = Math.ceil(yh(x)); y < A; y++) {
    const depth = (y - yh(x)) / 90;
    const sl = y - 0.34 * x, wv = Math.sin(sl / 3.2 + Math.sin(x / 7) * 1.4);
    let l = 1.6 + wv * 0.9 - depth * 0.9 + (R() - 0.5) * 0.3;
    let c = shade(l, x, y, GR);
    const patch = vnoise(x, sl * 2.2, 9, 3) * 0.75 + vnoise(x, y, 3.5, 4) * 0.35 + depth * 0.35 - x / 500;
    if (patch > 0.78) c = (patch > 0.86 || dith(x, y) < 0.5) ? [214, 218, 226] : [170, 176, 188];
    else if (R() < 0.025) c = [190, 194, 204];
    b.set(x, y, c);
  }
  // en la cima: el que dispara y el que está de rodillas
  const SIL = [26, 28, 36], RIM = [104, 100, 112];
  const g = Math.round(yh(50));
  b.poly([[45, g + 1], [46, g - 14], [45, g - 25], [47, g - 31], [55, g - 31], [57, g - 25], [57, g - 14], [59, g + 1]], SIL);
  b.ell(51, g - 34, 3, 3, SIL);
  b.rect(46, g - 37, 11, 1, SIL); b.rect(48, g - 40, 7, 3, SIL);
  b.line(56, g - 27, 66, g - 26, SIL, 2); b.rect(66, g - 28, 3, 2, SIL);
  b.line(45, g - 25, 46, g - 3, RIM);
  const g2 = Math.round(yh(74));
  b.poly([[70, g2 + 1], [70, g2 - 9], [72, g2 - 14], [77, g2 - 13], [78, g2 - 6], [83, g2 + 1]], SIL);
  b.ell(72, g2 - 17, 2.5, 2.5, SIL);
  b.line(77, g2 - 12, 78, g2 - 5, RIM);
  if (fr === 5 || fr === 6) {
    b.set(70, g - 27, [255, 230, 150]); b.set(71, g - 27, [255, 180, 80]); b.set(70, g - 28, [255, 170, 70]); b.set(70, g - 26, [255, 170, 70]); b.set(72, g - 27, [230, 120, 50]);
  }
  // en primer plano: el cuerpo en la nieve y una pierna que entra por la derecha
  const CO = [34, 38, 50], COH = [70, 76, 92];
  b.poly([[34, 154], [58, 145], [98, 141], [132, 139], [150, 142], [151, 151], [122, 155], [82, 159], [42, 162]], (x, y) => (y < 145 && dith(x, y) > 0.4 ? COH : CO));
  b.line(58, 145, 132, 139, COH);
  b.line(112, 153, 98, 168, CO, 3); b.ell(97, 170, 2.5, 2, [150, 118, 100]);
  b.ell(157, 146, 6, 5, (x, y) => (y < 144 ? HR : shade(1 + (x - 151) / 6, x, y, [[176, 140, 118], [146, 112, 96], [112, 84, 74]])));
  b.poly([[180, 92], [166, 96], [161, 118], [157, 136], [151, 149], [167, 153], [176, 145], [180, 139]], (x, y) => ((x + y) % 5 === 0 ? [40, 42, 52] : [28, 30, 38]));
  b.line(166, 96, 157, 136, [76, 78, 90]);
  b.rect(150, 149, 18, 4, [20, 20, 26]);
  // copos que caen
  const P = rng(5);
  for (let k = 0; k < 70; k++) {
    const x = Math.floor(P() * A), y = Math.floor(P() * A + fr * (1 + P() * 1.5)) % A;
    b.set(x, y, P() < 0.5 ? [230, 232, 240] : [160, 166, 180]);
  }
  return b;
}

// ---------- fuente pixel 5×7 (con tildes y comillas latinas) ----------
const GL = {
  A: '.###./#...#/#...#/#####/#...#/#...#/#...#', B: '####./#...#/#...#/####./#...#/#...#/####.', C: '.###./#...#/#..../#..../#..../#...#/.###.',
  D: '####./#...#/#...#/#...#/#...#/#...#/####.', E: '#####/#..../#..../####./#..../#..../#####', F: '#####/#..../#..../####./#..../#..../#....',
  G: '.###./#...#/#..../#.###/#...#/#...#/.####', H: '#...#/#...#/#...#/#####/#...#/#...#/#...#', I: '###/.#./.#./.#./.#./.#./###',
  J: '..###/...#./...#./...#./#..#./#..#./.##..', K: '#...#/#..#./#.#../##.../#.#../#..#./#...#', L: '#..../#..../#..../#..../#..../#..../#####',
  M: '#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#', N: '#...#/##..#/#.#.#/#..##/#...#/#...#/#...#', O: '.###./#...#/#...#/#...#/#...#/#...#/.###.',
  P: '####./#...#/#...#/####./#..../#..../#....', Q: '.###./#...#/#...#/#...#/#.#.#/#..#./.##.#', R: '####./#...#/#...#/####./#.#../#..#./#...#',
  S: '.####/#..../#..../.###./....#/....#/####.', T: '#####/..#../..#../..#../..#../..#../..#..', U: '#...#/#...#/#...#/#...#/#...#/#...#/.###.',
  V: '#...#/#...#/#...#/#...#/#...#/.#.#./..#..', W: '#...#/#...#/#...#/#.#.#/#.#.#/##.##/#...#', X: '#...#/#...#/.#.#./..#../.#.#./#...#/#...#',
  Y: '#...#/#...#/.#.#./..#../..#../..#../..#..', Z: '#####/....#/...#./..#../.#.../#..../#####',
  0: '.###./#...#/#..##/#.#.#/##..#/#...#/.###.', 1: '..#../.##../..#../..#../..#../..#../.###.', 2: '.###./#...#/....#/...#./..#../.#.../#####',
  3: '####./....#/....#/.###./....#/....#/####.', 4: '...#./..##./.#.#./#..#./#####/...#./...#.', 5: '#####/#..../####./....#/....#/#...#/.###.',
  6: '.###./#..../#..../####./#...#/#...#/.###.', 7: '#####/....#/...#./..#../.#.../.#.../.#...', 8: '.###./#...#/#...#/.###./#...#/#...#/.###.',
  9: '.###./#...#/#...#/.####/....#/....#/.###.',
  a: '...../...../.###./....#/.####/#...#/.####', b: '#..../#..../####./#...#/#...#/#...#/####.', c: '...../...../.###./#..../#..../#..../.###.',
  d: '....#/....#/.####/#...#/#...#/#...#/.####', e: '...../...../.###./#...#/#####/#..../.###.', f: '..##/.#../###./.#../.#../.#../.#..',
  g: '...../...../.####/#...#/#...#/#...#/.####/....#/.###.', h: '#..../#..../####./#...#/#...#/#...#/#...#', i: '.#./.../##./.#./.#./.#./###',
  j: '...#/..../..##/...#/...#/...#/...#/#..#/.##.', k: '#..../#..../#..#./#.#../##.../#.#../#..#.', l: '##./.#./.#./.#./.#./.#./###',
  m: '...../...../##.#./#.#.#/#.#.#/#.#.#/#.#.#', n: '...../...../####./#...#/#...#/#...#/#...#', o: '...../...../.###./#...#/#...#/#...#/.###.',
  p: '...../...../####./#...#/#...#/#...#/####./#..../#....', q: '...../...../.####/#...#/#...#/#...#/.####/....#/....#',
  r: '...../...../#.##./##..#/#..../#..../#....', s: '...../...../.####/#..../.###./....#/####.', t: '.#../.#../###./.#../.#../.#../..##',
  u: '...../...../#...#/#...#/#...#/#...#/.####', v: '...../...../#...#/#...#/#...#/.#.#./..#..', w: '...../...../#...#/#...#/#.#.#/#.#.#/.#.#.',
  x: '...../...../#...#/.#.#./..#../.#.#./#...#', y: '...../...../#...#/#...#/#...#/#...#/.####/....#/.###.', z: '...../...../#####/...#./..#../.#.../#####',
  '.': '././././././/#', ',': '../../../../../.#/.#/#.', ':': './././#/./././#', '·': '././././#', '!': '#/#/#/#/#/./#',
  '«': '...../...../..#.#/.#.#./#.#../.#.#./..#.#', '»': '...../...../#.#../.#.#./..#.#/.#.#./#.#..',
  '(': '..#/.#./#../#../#../.#./..#', ')': '#../.#./..#/..#/..#/.#./#..', '#': '.#.#./.#.#./#####/.#.#./#####/.#.#./.#.#.',
  '-': '..../..../..../####', ' ': '.../.../...', '>': '#.../.#../..#./...#/..#./.#../#...',
};
GL['.'] = '././././././#';
const ACC = { 'Á': 'A', 'É': 'E', 'Í': 'I', 'Ó': 'O', 'Ú': 'U', 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u' };
const GLY = {};
// The slash of the card count (1/4): '/' separates the rows in GL, so it is set here.
GLY['/'] = { w: 5, rows: ['....#', '...#.', '...#.', '..#..', '.#...', '.#...', '#....'].map(r => r.split('').map(c => c === '#')), acc: null };
function glyph(ch) {
  if (GLY[ch]) return GLY[ch];
  let base = ACC[ch] || ch, rows = (GL[base] || GL[' ']).split('/').map(r => r.split('').map(c => c === '#'));
  const w = rows[0].length;
  let acc = null;
  if (ACC[ch]) {
    const c = Math.floor(w / 2);
    if (base === base.toUpperCase()) acc = [[-2, c + 1], [-1, c]];
    else { rows[0] = rows[0].map(() => false); rows[1] = rows[1].map(() => false); acc = [[0, c + 1], [1, c]]; }
  }
  return (GLY[ch] = { w, rows, acc });
}
function textW(str, s) { let w = 0; for (const ch of str) w += (glyph(ch).w + 1) * s; return w - s; }

// ---------- búfer de salida y efectos ----------
const out = new Uint8ClampedArray(S * S * 4);
function clear() { out.fill(0); for (let i = 3; i < out.length; i += 4) out[i] = 255; }
function px(x, y, c) { if (x < 0 || y < 0 || x >= S || y >= S) return; const i = (y * S + x) * 4; out[i] = c[0]; out[i + 1] = c[1]; out[i + 2] = c[2]; }
function fill(x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, c); }
function text(str, cx, y, s, col) {
  let x = Math.round(cx - textW(str, s) / 2);
  for (const ch of str) {
    const g = glyph(ch);
    g.rows.forEach((r, ry) => r.forEach((on, rx) => { if (on) fill(x + rx * s, y + (ry + 2) * s, s, s, col); }));
    if (g.acc) for (const [ry, rx] of g.acc) fill(x + rx * s, y + (ry + 2) * s, s, s, col);
    x += (g.w + 1) * s;
  }
}
function blit(src, zoom = 1, alpha = 1) {
  const map = new Int16Array(S);
  for (let i = 0; i < S; i++) map[i] = clamp(Math.floor(90 + ((i + 0.5) / 3 - 90) / zoom), 0, A - 1);
  const d = src.d;
  for (let Y = 0; Y < S; Y++) {
    const sy = map[Y], row = sy * A;
    for (let X = 0; X < S; X++) {
      const si = (row + map[X]) * 4, o = (Y * S + X) * 4;
      out[o] = d[si] * alpha; out[o + 1] = d[si + 1] * alpha; out[o + 2] = d[si + 2] * alpha;
    }
  }
}
function scan(every, f, from = 0) { for (let y = from; y < S; y += every) for (let x = 0; x < S; x++) { const o = (y * S + x) * 4; out[o] *= f; out[o + 1] *= f; out[o + 2] *= f; } }
function rollRow(y, h, dx) {
  const tmp = new Uint8ClampedArray(S * 4);
  for (let j = y; j < Math.min(S, y + h); j++) {
    const o = j * S * 4; tmp.set(out.subarray(o, o + S * 4));
    for (let x = 0; x < S; x++) { const sx = ((x - dx) % S + S) % S; out[o + x * 4] = tmp[sx * 4]; out[o + x * 4 + 1] = tmp[sx * 4 + 1]; out[o + x * 4 + 2] = tmp[sx * 4 + 2]; }
  }
}
function chroma(dx) {
  const src = out.slice();
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const o = (y * S + x) * 4, r = (y * S + clamp(x - dx, 0, S - 1)) * 4, b = (y * S + clamp(x + dx, 0, S - 1)) * 4;
    out[o] = src[r]; out[o + 2] = src[b + 2];
  }
}
// interferencia fuerte (como glitch de la v10): color corrido, tiras desplazadas, líneas de escaneo
function glitch(k, seed, y0 = 0, y1 = S) {
  const R = rng(seed);
  chroma(3 * k);
  for (let n = 0; n < 5 * k; n++) { const y = y0 + Math.floor(R() * (y1 - y0 - 12)); rollRow(y - y % 3, 3 + 3 * Math.floor(R() * 4), 3 * Math.round((R() - 0.5) * 20)); }
  scan(3, 0.75);
}
// interferencia sutil (cortes del final)
function sutil(seed) {
  const R = rng(seed);
  chroma(2);
  for (let n = 0; n < 3; n++) rollRow(160 + Math.floor(R() * 220), 3 + 3 * Math.floor(R() * 2), 3 * Math.round((R() - 0.5) * 6));
  scan(4, 0.9);
}
function fade(f) { if (f >= 1) return; for (let i = 0; i < out.length; i += 4) { out[i] *= f; out[i + 1] *= f; out[i + 2] *= f; } }

// pantalla roja de alerta: viñeta en bloques de la grilla de arte
const VIG = new Float32Array(A * A);
for (let y = 0; y < A; y++) for (let x = 0; x < A; x++) VIG[y * A + x] = 1 - 0.55 * clamp(((x - 90) ** 2 + (y - 90) ** 2) / 135 ** 2, 0, 1);
function red(level) {
  for (let Y = 0; Y < S; Y++) for (let X = 0; X < S; X++) {
    const ax = (X / 3) | 0, ay = (Y / 3) | 0, lv = VIG[ay * A + ax] * level * 6, v = (Math.floor(lv) + (lv % 1 > dith(ax, ay) ? 1 : 0)) / 6, o = (Y * S + X) * 4;
    out[o] = 205 * v * (Y % 3 === 2 ? 0.85 : 1); out[o + 1] = 8 * v; out[o + 2] = 12 * v;
  }
}

// ---------- tarjetas ----------
const WHITE = [255, 255, 255], SEC = [201, 212, 221];
function layout(lines) {
  // lines: [texto, escala, color, tiempo, avance]
  let total = 0; lines.forEach((l, i) => { total += i < lines.length - 1 ? l[4] : 9 * l[1]; });
  let y = Math.round((S - total) / 2) - 6;
  return lines.map(l => { const r = { t: l[3], txt: l[0], s: l[1], col: l[2], y }; y += l[4]; return r; });
}
const W3 = 30, S2 = 22;
const CARDS = [
  layout([['POST MORTEM', 3, WHITE, 0, W3], ['OPERACIÓN «TURBIN CITY»', 3, WHITE, 0, W3 + 20], ['Programa Ficcionautas · Confidencial', 2, SEC, 0, S2], ['Antártica, 2084', 2, SEC, 0, S2]]),
  layout([['ACCIÓN INMEDIATA', 3, WHITE, 0.25, W3], ['REQUERIDA', 3, WHITE, 0.65, W3 + 20], ['Paradero desconocido.', 2, SEC, 1.15, S2], ['Se confirma una baja.', 2, SEC, 1.55, S2]]),
  layout([['Accionables:', 3, WHITE, 0.25, W3 + 20], ['Localización y eliminación', 2, SEC, 1.0, S2], ['inmediata del agente.', 2, SEC, 1.0, 35],
    ['Resguardar al mando superior.', 2, SEC, 2.0, 35], ['Activar protocolo de revisión', 2, SEC, 3.0, S2], ['de todos los agentes.', 2, SEC, 3.0, S2]]),
  layout([['Agente:', 3, WHITE, 0.25, W3], ['NEUMAN, JIMMY (37)', 3, WHITE, 0.65, W3 + 20], ['Identidad asignada: fanático religioso', 2, SEC, 1.15, S2]]),
];

// ---------- línea de tiempo (segundos, como la v10) ----------
const SEG = [
  [0, 1.25, 'intro'], [1.25, 3.05, 'card', 0], [3.05, 3.55, 'flash', 'down'], [3.55, 7.75, 'card', 1],
  [7.75, 8.25, 'flash', 'hill'], [8.25, 13.85, 'card', 2], [13.85, 14.35, 'flash', 'green'], [14.35, 18.65, 'card', 3],
  [18.65, 19.15, 'black'], [19.15, 23.97, 'eyes'], [23.97, 24.97, 'black'], [24.97, END + 10, 'title'],
];
const GREEN = [104, 156, 116], AMBER = [218, 122, 28];
const cache = {};
const memo = (k, f) => cache[k] || (cache[k] = f());
const scene = {
  down: () => memo('down', () => band(face({ open: false }))),
  green: () => memo('green', () => band(face({ open: true, iris: GREEN }))),
};

function flash(name, i, seed) {
  // 15 cuadros: 2 negros, 11 de imagen (con interferencia al entrar y al salir), 2 negros
  if (i < 2 || i > 12) return;
  const j = i - 2, isHill = name === 'hill';
  const src = isHill ? hill(j) : scene[name]();
  const hard = j < 2 || j === 10;
  blit(src, hard ? 1 : 1 + (isHill ? 0.01 : 0.012) * j);
  if (hard) glitch(isHill ? (j === 1 ? 1 : 3) : (j === 1 ? 1 : 2), seed + j, isHill ? 0 : 120, isHill ? S : 420);
  else scan(3, 0.85);
}

// ---------- dedos, humo de cigarro y bocanada (final de la v13) ----------
function blend(b, x, y, c, a) {
  x = Math.round(x); y = Math.round(y);
  if (x < 0 || y < 0 || x >= b.w || y >= b.h) return;
  const o = b.get(x, y); b.set(x, y, mix(o, c, a));
}
function fingers(b, off) {
  // índice y medio que suben desde abajo, un poco inclinados, y empujan el puente de los lentes
  const SKF = [[226, 194, 166], [204, 170, 144], [170, 134, 112]], OL = [84, 58, 50];
  b.ell(96, 112 + off * 0.6, 26, 16, (x, y) => shade(1.2 + (x - 80) / 30, x, y, SKF));
  for (const [x0, top, lean] of [[79, 55, 0.2], [90, 54, 0.08]]) {
    const ty = top + off;
    for (let y = ty; y < 100; y++) {
      const cx = x0 + 4.5 + (y - ty) * lean;
      for (let x = Math.floor(cx - 6); x <= cx + 6; x++) {
        const r = y - ty < 4 ? Math.hypot(x - cx, y - (ty + 4)) : Math.abs(x - cx);
        if (r > 5) continue;
        if (r > 4) { b.set(x, y, OL); continue; }
        let c = shade(0.3 + (x - cx + 4) / 5 + (y - ty) / 40, x, y, SKF);
        if (y < ty + 6 && y > ty + 1 && Math.abs(x - cx) < 2.5) c = [238, 204, 192];
        b.set(x, y, c);
      }
      if (y === ty + 13 || y === ty + 27) { b.set(cx - 2, y, OL); b.set(cx, y, OL); b.set(cx + 1, y - 1, OL); }
    }
  }
}
const SMK = [[176, 174, 176], [206, 204, 204], [234, 232, 230]];
function wisps(b, t) {
  // humo que sube desde abajo a la derecha (el cigarro nunca se ve): cintas suaves que se ondulan y se abren
  for (let k = 0; k < 2; k++) {
    const st = t - k * 0.18; if (st <= 0) continue;
    const top = 100 - st * 140, bx = 150 + k * 9;
    for (let y = 99; y > Math.max(0, top); y--) {
      const h = 100 - y, x = bx - h * 0.4 + Math.sin(y / 7 + t * 4 + k * 2.5) * (1.5 + h / 14);
      const fadeTop = clamp((y - top) / 14, 0, 1), fadeUp = clamp(1 - h / 115, 0, 1);
      const w = 1.5 + h / 16;
      for (let xx = Math.floor(x - w); xx <= x + w; xx++) {
        const e = 1 - Math.abs(xx - x) / w, a = (0.4 + 0.6 * e) * fadeTop * fadeUp;
        if (a > dith(xx, y) * 0.9) blend(b, xx, y, SMK[e > 0.6 ? 2 : 1], e > 0.6 ? 0.85 : 0.6);
      }
    }
  }
}
function puff(b, t) {
  // bocanada grande que sube y se abre por delante de los lentes
  const R = rng(31), bl = [];
  for (let k = 0; k < 16; k++) bl.push({ ts: k * 0.07, x: 90 + (R() - 0.5) * 50, vy: 26 + R() * 26, vx: (R() - 0.5) * 22, r0: 5 + R() * 4 });
  for (let y = 0; y < 100; y++) for (let x = 0; x < A; x++) {
    const jx = x + (vnoise(x, y + t * 30, 7, 9) - 0.5) * 10, jy = y + (vnoise(x + 50, y + t * 25, 7, 10) - 0.5) * 8;
    let f = 0;
    for (const p of bl) {
      const age = t - p.ts; if (age <= 0) continue;
      const cx = p.x + p.vx * age, cy = 108 - p.vy * age, r = p.r0 + age * 15;
      const d2 = ((jx - cx) ** 2 + (jy - cy) ** 2) / (r * r);
      if (d2 < 1) f += (1 - d2) * Math.max(0, 1 - age / 3.2);
    }
    if (f < 0.25) continue;
    const a = f > 1.2 ? 0.82 : f > 0.75 ? 0.62 : (f - 0.25) * 2 > dith(x, y) ? 0.4 : 0;
    if (a) blend(b, x, y, SMK[f > 1.2 ? 2 : f > 0.6 ? 1 : 0], a);
  }
}

function eyes(te, fi) {
  // verde → ámbar → corte a los lentes puestos (dos dedos los acomodan, sube humo) → bocanada
  const z = 1 + 0.03 * te / 4.82;
  let fb, gk = 0;
  const two = (a, k1, k2) => (te >= a && te < a + 0.034 ? k1 : te >= a + 0.034 && te < a + 0.067 ? k2 : 0);
  if (te < 0.515) fb = memo('g', () => face({ open: true, iris: GREEN }));
  else if (te < 1.68) {
    const k = clamp((te - 0.55) / 0.45, 0, 1), q = Math.round(k * 8) / 8;
    fb = te < 1.25 ? memo('c' + q, () => face({ open: true, iris: mix(GREEN, AMBER, q), glow: q * 0.6 }))
      : memo('a', () => face({ open: true, iris: AMBER, glow: 0.75 }));
  } else if (te < 2.785) {
    const s = te - 1.75, lift = s > 0.15 && s < 0.55 ? 2 : s > 0.08 && s < 0.65 ? 1 : 0;
    fb = face({ open: true, iris: AMBER, glasses: true, glint: clamp(Math.round(s / 1.0 * 20) / 20, 0, 1), lift });
    if (s < 0.7) fingers(fb, s < 0.15 ? Math.round((0.15 - s) * 120) : s > 0.5 ? Math.round((s - 0.5) * 260) - lift : -lift);
    if (s > 0.4) wisps(fb, s - 0.4);
  } else {
    const s = te - 2.82;
    fb = face({ open: true, iris: AMBER, glasses: true, glint: 1 });
    wisps(fb, 0.6 + Math.max(0, s));
    puff(fb, Math.max(0, s) + 0.05);
  }
  gk = two(0.48, 2, 3) || two(1.68, 2, 3) || two(2.75, 2, 3);
  if (!gk) for (const tt of [2.32, 3.45, 3.92]) if (te >= tt && te < tt + 0.034) gk = 1;
  blit(band(fb), z);
  if (gk) glitch(gk, fi * 7 + 3, 120, 420);
  let a = 1;
  if (te < 0.47) a = te / 0.47; else if (te > 4.22) a = Math.max(0, 1 - (te - 4.22) / 0.6);
  fade(Math.round(a * 12) / 12);
}

function render(t) {
  const fi = Math.floor(Math.max(0, t) * FPS);
  t = fi / FPS;
  clear();
  const seg = SEG.find(s => t >= s[0] && t < s[1]) || SEG[SEG.length - 1];
  const [a, , kind, arg] = seg, lt = t - a;
  if (kind === 'intro') {
    let lv = 0;
    for (const p of [0.1, 0.5, 0.9]) if (t >= p && t < p + 0.4) lv = Math.max(lv, Math.exp(-(t - p) / 0.12));
    red(lv);
  } else if (kind === 'card') {
    const f = arg === 3 && t > 17.85 ? Math.max(0, 1 - (t - 17.85) / 0.8) : 1;
    for (const l of CARDS[arg]) if (lt >= l.t - 1e-6) text(l.txt, S / 2, l.y, l.s, l.col.map(v => v * f));
  } else if (kind === 'flash') flash(arg, Math.min(14, Math.floor(lt * FPS + 1e-6)), Math.round(a * 100));
  else if (kind === 'eyes') eyes(lt, fi);
  else if (kind === 'title') {
    text('FICCIONAUTAS #1', S / 2, 226, 5, WHITE);
    if (lt >= 1.5) text('Pronto', S / 2, 300, 3, SEC);
  }
  return out;
}

// ---------- sonido: versión 8 bits (chiptune) del audio v16 ----------
// The song, analysed from the audio v16 file: 160 BPM in C. A C / Db vamp (two bars each), a
// chromatic fall from B to Gb with a chord a bar, a stop on F, a fall from E to Db, and a drop on
// C7. Here it is squeezed from about 51 s into the teaser's 32 s, at the same tempo, so that the
// drop lands on the title: the bars start at 0.97 s, the vamp covers the report cards, the falls
// run over the eyes, and the drop starts with "FICCIONAUTAS #1" at 24.97 s. Sounds of an 8-bit
// console: two pulse waves for the chords, a stepped triangle for the bass, a noise channel for
// the drums, the three alarm blips and the static of the flash cuts.
// With bed set, the music alone: no alarm blips and no static (the loop a card plays while it waits).
function genAudio(sr, bed = false) {
  const n = Math.ceil(END * sr), au = new Float32Array(n);
  const BPM = 160, BEAT = 60 / BPM, BAR = 4 * BEAT, SIX = BEAT / 4, T0 = 0.97, DROP = T0 + 16 * BAR;
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  // One note on one channel: pulse (duty), triangle or noise, with a short attack and a decay.
  function note(kind, t, dur, midi, vol, opts = {}) {
    const i0 = Math.max(0, Math.round(t * sr)), L = Math.round(dur * sr), f = midi ? hz(midi) : 0;
    const duty = opts.duty ?? 0.25, decay = opts.decay ?? 0, rel = Math.min(0.012, dur / 3);
    let ph = 0, lfsr = 1, hold = 0, nv = 1, per = opts.noisePeriod ?? 1;
    for (let i = 0; i < L && i0 + i < n; i++) {
      const k = i / sr;
      let v;
      if (kind === 'pulse') { ph = (ph + f / sr) % 1; v = ph < duty ? 1 : -1; }
      else if (kind === 'tri') { ph = (ph + f / sr) % 1; v = (Math.floor(Math.abs(ph * 2 - 1) * 16) / 7.5) - 1; }
      else {
        if (--hold <= 0) { hold = per; const bit = (lfsr ^ (lfsr >> 1)) & 1; lfsr = (lfsr >> 1) | (bit << 14); nv = lfsr & 1 ? 1 : -1; }
        v = nv;
      }
      let env = Math.min(1, k / 0.003) * Math.min(1, (dur - k) / rel);
      if (decay) env *= Math.exp(-k / decay);
      au[i0 + i] += v * env * vol;
    }
  }
  // The alarm before the music: three blips with the three red flashes.
  if (!bed) for (const p of [0.1, 0.5, 0.9]) { note('pulse', p, 0.11, 84, 0.16, { duty: 0.5 }); note('pulse', p + 0.11, 0.11, 79, 0.16, { duty: 0.5 }); }
  // Chords, one per stretch of time: [start beat, length in beats, root midi, seventh?]
  const C = 60, Db = 61, chords = [];
  for (let b = 0; b < 12; b++) chords.push([b * 4, 4, (b % 4) < 2 ? C : Db]);
  [71, 70, 69, 68, 67, 66].forEach((r, i) => chords.push([48 + i * 2, 2, r - 12]));
  chords.push([60, 2, 65 - 12]);
  [64, 63, 62, 61].forEach((r, i) => chords.push([62 + i * 0.5, 0.5, r - 12]));
  for (let b = 0; b < 4; b++) chords.push([64 + b * 4, 4, C, true]);
  // Rhythm of the chord stabs and bass, in sixteenths of a bar (measured on the audio): the bass
  // and kick play 3-3-2 (0, 3, 6 / 8, 11, 14); the stabs hit 0, 4, 6, 8, 11 and 14.
  const BASS = [0, 3, 6, 8, 11, 14], STAB = [0, 4, 6, 8, 11, 14];
  for (const [b0, len, root, seventh] of chords) {
    const t = T0 + b0 * BEAT, end = t + len * BEAT, drop = t >= DROP - 1e-6;
    const fast = len < 1;
    for (let s = 0; s < Math.round(len * 4); s++) {
      const pos = Math.round((t - T0) / SIX + s) % 16, at = t + s * SIX;
      if (at >= END - 0.05) break;
      if (fast ? s === 0 : STAB.includes(pos)) {
        const d = Math.min(SIX * 1.6, end - at);
        note('pulse', at, d, root, 0.07, { duty: 0.25 });
        note('pulse', at, d, root + 7, 0.06, { duty: 0.25 });
        if (seventh) note('pulse', at, d, root + 10, 0.04, { duty: 0.125 });
      }
      if (fast ? s === 0 : BASS.includes(pos)) {
        // On the drop the fifth jumps an octave on the off-hits of the bass.
        const m = drop && (pos === 3 || pos === 11) ? root - 12 + 7 : drop && pos === 14 ? root + 7 : root - 12;
        note('tri', at, Math.min(SIX * 2.5, end - at), m, 0.22);
        note('noise', at, 0.06, 0, drop ? 0.16 : 0.1, { decay: 0.02, noisePeriod: 12 });
      }
      // Hi-hats on the offbeat eighths, a snare on 2 and 4 in the drop.
      if (pos % 2 === 0 && pos % 4 === 2) note('noise', at, 0.03, 0, 0.035, { decay: 0.012, noisePeriod: 1 });
      if (drop && (pos === 4 || pos === 12)) note('noise', at, 0.14, 0, 0.12, { decay: 0.05, noisePeriod: 3 });
    }
  }
  // An inner voice that climbs D, Eb, E to F across each C-C-Db-Db round of the vamp.
  for (let r = 0; r < 3; r++) {
    const b = T0 + r * 4 * BAR;
    [[2, 2, 62], [4, 2, 63], [6, 2, 64], [8, 8, 65]].forEach(([s, l, m]) => note('pulse', b + s * BEAT, l * BEAT - 0.02, m, 0.035, { duty: 0.125 }));
  }
  // The last C7 chord rings out to the end.
  const last = T0 + 80 * BEAT;
  note('pulse', last, END - last, C, 0.07, { duty: 0.25, decay: 0.5 });
  note('pulse', last, END - last, C + 7, 0.06, { duty: 0.25, decay: 0.5 });
  note('pulse', last, END - last, C + 10, 0.04, { duty: 0.125, decay: 0.5 });
  note('tri', last, END - last, C - 12, 0.22, { decay: 0.6 });
  // Static on the noise channel during the three flash cuts.
  if (!bed) for (const [a, b] of [[3.05, 3.55], [7.75, 8.25], [13.85, 14.35]]) note('noise', a + 0.06, b - a - 0.08, 0, 0.09, { noisePeriod: 2 });
  for (let i = 0; i < n; i++) au[i] = clamp(au[i], -1, 1);
  return au;
}

if (typeof module !== 'undefined') module.exports = { render, genAudio, S, END, idle: null, text, clear, out, fill, red };

// arranque en el navegador: un toque reproduce (el teléfono exige un toque para el sonido)
const g2 = cv.getContext('2d'), img = new ImageData(out, S, S);
let state = 'idle', ac = null, abuf = null, adata = null, t0 = 0, p0 = 0, last = -1;
const show = () => g2.putImageData(img, 0, 0);
function tri(cx, cy, h, col) { for (let r = 0; r < h; r++) { const w = Math.round((h - Math.abs(r - h / 2) * 2) * 0.9); fill(cx - Math.round(h * 0.35), cy - Math.round(h / 2) + r, w, 1, col); } }
// The speaker beside the title, 10×7 cells: with sound waves when on, with a cross when off.
const SPK = {
  on: ['...#....#.', '..##..#..#', '####...#.#', '####...#.#', '####...#.#', '..##..#..#', '...#....#.'],
  off: ['...#......', '..##.#...#', '####..#.#.', '####...#..', '####..#.#.', '..##.#...#', '...#......'],
};
let sound = !soundBtn, spk = null;
function startScreen() {
  text(labels.startTitle, S / 2, 150, 4, WHITE);
  tri(S / 2, 290, 66, WHITE);
  if (!soundBtn) return;
  // The speaker, smaller than the title, centred under the play triangle.
  spk = drawSpeaker(S / 2, 348, 3, WHITE);
}
function drawSpeaker(cx, y, s, col) {
  const w = 10 * s, x = Math.round(cx - w / 2);
  (sound ? SPK.on : SPK.off).forEach((row, ry) => [...row].forEach((c, rx) => { if (c === '#') fill(x + rx * s, y + ry * s, s, s, col); }));
  return { x, y, w, h: 7 * s };
}
// With the sound on at the start screen, the alarm of the opening (two blips, «tu-cut», with each
// of the three red flashes) plays in a loop in time with the flashing, until the teaser starts.
let alarm = null;
function alarmBuffer(sr) {
  const L = Math.round(2.4 * sr), b = new Float32Array(L);
  for (const p of [0.1, 0.5, 0.9]) for (const [d, m] of [[0, 84], [0.11, 79]]) {
    const f = 440 * 2 ** ((m - 69) / 12), i0 = Math.round((p + d) * sr), n = Math.round(0.11 * sr);
    for (let i = 0; i < n; i++) { const k = i / sr; b[i0 + i] += ((f * k) % 1 < 0.5 ? 1 : -1) * 0.16 * Math.min(1, k / 0.003, (0.11 - k) / 0.012); }
  }
  return b;
}
function startAlarm() {
  try {
    mediaMode();
    if (!ac) { const AC = window.AudioContext || window.webkitAudioContext; ac = new AC(); }
    if (ac.state !== 'running') ac.resume().catch(() => {});
    const data = alarmBuffer(24000), buf = ac.createBuffer(1, data.length, 24000);
    buf.getChannelData(0).set(data);
    alarm = ac.createBufferSource(); alarm.buffer = buf; alarm.loop = true; alarm.connect(ac.destination);
    alarm.start();
  } catch (e) { alarm = null; }
}
function stopAlarm() { if (alarm) { try { alarm.stop(); } catch (e) {} alarm = null; } }
function idle() {
  clear(); red(0.18);
  startScreen();
  show();
  idleFull();
}
// The start screen across the whole window, on bg: the red glow stretched to the window's shape,
// flashing like the opening alert, with the title and triangle of the square frame in the middle,
// at the same size. Without motion (the system's reduce-motion setting) the glow stays still.
const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
let full = null, flashing = false;
function idleFull() {
  if (!bg || state !== 'idle') return;
  // bg covers the window, and is hidden (so it has no size) until drawn: measure the window.
  const vw = document.documentElement.clientWidth || window.innerWidth, vh = window.innerHeight, side = cv.getBoundingClientRect().width;
  if (!vw || !vh || !side) return;
  const k = S / side, cw = Math.max(A, Math.ceil(vw * k / 3)), ch = Math.max(A, Math.ceil(vh * k / 3));
  const W = cw * 3, H = ch * 3, R = 135 * Math.max(cw, ch) / A;
  const vig = new Float32Array(cw * ch), dth = new Float32Array(cw * ch);
  for (let ay = 0; ay < ch; ay++) for (let ax = 0; ax < cw; ax++) {
    vig[ay * cw + ax] = 1 - 0.55 * clamp(((ax - cw / 2) ** 2 + (ay - ch / 2) ** 2) / R ** 2, 0, 1);
    dth[ay * cw + ax] = dith(ax, ay);
  }
  // Draw the title and triangle on black in the square buffer, and keep their pixels to lay on top.
  clear(); startScreen();
  const ox = Math.round((cw - A) / 2) * 3, oy = Math.round((ch - A) / 2) * 3, ink = [];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4;
    if (out[i] || out[i + 1] || out[i + 2]) ink.push(((y + oy) * W + x + ox) * 4, out[i], out[i + 1], out[i + 2]);
  }
  full = { W, H, cw, vig, dth, ink, data: new Uint8ClampedArray(W * H * 4), ctx: null, lv: -1, t0: performance.now() };
  bg.width = W; bg.height = H; full.ctx = bg.getContext('2d');
  drawFull(0.18);
  bg.hidden = false;
  if (soundBtn && spk) {
    // Lay the switch over the drawn speaker, at least 44 px square so it is easy to tap.
    const sx = vw / W, sy = vh / H, cx = (spk.x + ox + spk.w / 2) * sx, cy = (spk.y + oy + spk.h / 2) * sy;
    const w = Math.max(44, spk.w * sx + 16), h = Math.max(44, spk.h * sy + 16);
    Object.assign(soundBtn.style, { left: `${cx - w / 2}px`, top: `${cy - h / 2}px`, width: `${w}px`, height: `${h}px` });
    soundBtn.hidden = false;
  }
  if (!calm && !flashing) { flashing = true; requestAnimationFrame(flashLoop); }
}
function drawFull(level) {
  const { W, H, cw, vig, dth, ink, data } = full;
  for (let Y = 0; Y < H; Y++) {
    const ay = (Y / 3) | 0, row = Y % 3 === 2 ? 0.85 : 1;
    for (let X = 0; X < W; X++) {
      const c = ay * cw + ((X / 3) | 0), lv = vig[c] * level * 6, v = (Math.floor(lv) + (lv % 1 > dth[c] ? 1 : 0)) / 6, o = (Y * W + X) * 4;
      data[o] = 205 * v * row; data[o + 1] = 8 * v; data[o + 2] = 12 * v; data[o + 3] = 255;
    }
  }
  for (let j = 0; j < ink.length; j += 4) { const o = ink[j]; data[o] = ink[j + 1]; data[o + 1] = ink[j + 2]; data[o + 2] = ink[j + 3]; }
  full.ctx.putImageData(new ImageData(data, W, H), 0, 0);
  full.lv = level;
}
// Three quick flashes, as at the start of the teaser, then a pause; the loop repeats every 2.4 s.
function flashLoop() {
  if (state !== 'idle' || !full) { flashing = false; return; }
  const t = ((performance.now() - full.t0) / 1000) % 2.4;
  let lv = 0.18;
  for (const p of [0.1, 0.5, 0.9]) if (t >= p && t < p + 0.4) lv = Math.max(lv, Math.exp(-(t - p) / 0.12));
  lv = Math.round(lv * 24) / 24;
  if (lv !== full.lv) drawFull(lv);
  requestAnimationFrame(flashLoop);
}
// While the teaser plays: "next" (two triangles) under each report card, and the speaker, smaller,
// at the bottom of the frame. Both are drawn on the frame, with the real buttons laid over them.
// Far enough apart that their 44 px tap areas don't overlap on a phone.
const DIM = [150, 158, 166], NEXT = { x: S / 2 - 30, y: 428, w: 60, h: 30 }, SPK_PLAY = [S / 2, 500, 2];
const segAt = t => SEG.find(g => t >= g[0] && t < g[1]) || SEG[SEG.length - 1];
function overlay(t) {
  const card = nextBtn && state === 'play' && segAt(t)[2] === 'card';
  if (card) {
    tri(S / 2 - 14, NEXT.y + 15, 30, DIM); tri(S / 2 + 14, NEXT.y + 15, 30, DIM);
    // Which card this is, of how many, beside the arrows.
    text(`${segAt(t)[3] + 1}/${CARDS.length}`, S / 2 + 66, NEXT.y + 4, 2, DIM);
  }
  if (nextBtn) { if (card) placeOver(nextBtn, NEXT); else nextBtn.hidden = true; }
  if (soundBtn) placeOver(soundBtn, drawSpeaker(...SPK_PLAY, DIM));
}
// Lay a button over a box of the square frame, at least 44 px square so it is easy to tap.
function placeOver(el, box) {
  const r = cv.getBoundingClientRect(), k = r.width / S, cx = r.left + (box.x + box.w / 2) * k, cy = r.top + (box.y + box.h / 2) * k;
  const w = Math.max(44, box.w * k + 12), h = Math.max(44, box.h * k + 12);
  Object.assign(el.style, { left: `${cx - w / 2}px`, top: `${cy - h / 2}px`, width: `${w}px`, height: `${h}px` });
  el.hidden = false;
}
function ended() {
  render(END - 0.05);
  text(labels.tapToReplay, S / 2, 430, 2, [120, 128, 136]);
  overlay(END);
  show(); btn.setAttribute('aria-label', labels.replay);
}
// The music is one buffer; it starts at any point of the teaser, so it can follow a "next" or a
// sound switched on halfway. Without it the clock is the page's own.
let music = null, held = null, bedBuf = null, prevT = 0, musicAt = 0;
// Each report card waits for "next" once its text is all on screen: the teaser holds still just
// before the card ends (before the last card starts to fade).
const holdTime = g => (g[3] === 3 ? 17.85 : g[1]) - 0.02;
// The music's clock counts only once the music has really started; before that (it starts 50 ms
// after the call) the page clock runs, so the time never steps back.
const now = () => held !== null ? held : (music && ac && ac.state === 'running' && ac.currentTime >= musicAt) ? ac.currentTime - t0 : (performance.now() - p0) / 1000;
function startMusic(at) {
  stopMusic();
  try {
    mediaMode();
    if (!ac) { const AC = window.AudioContext || window.webkitAudioContext; ac = new AC(); }
    if (ac.state !== 'running') ac.resume().catch(() => {});
    if (!adata) adata = genAudio(24000);
    if (!abuf) { abuf = ac.createBuffer(1, adata.length, 24000); abuf.getChannelData(0).set(adata); }
    music = ac.createBufferSource(); music.buffer = abuf; music.connect(ac.destination);
    const when = ac.currentTime + 0.05; music.start(when, Math.max(0, at)); t0 = when - at; musicAt = when;
  } catch (e) { music = null; }
}
function stopMusic() { if (music) { try { music.stop(); } catch (e) {} music = null; } }
// While a card waits, the music keeps going around one round of the C / Db vamp (four bars, 6 s,
// which repeats itself from 0.97 s to 18.97 s), taken from the music alone without the static.
// The loop takes over from the music on the very sample it has reached, so nothing stops.
const ROUND = 6, BEAT = 60 / 160, VAMP = 0.97;
const mod = (a, b) => ((a % b) + b) % b;
let bed = { at: 0, off: 0, ls: 0 };
// Where the song is, at audio-clock time T: in the loop while a card waits, otherwise on its clock.
const songAt = T => music && music.loop ? bed.ls + mod(bed.off - bed.ls + T - bed.at, ROUND) : T - t0;
function audio() {
  mediaMode();
  if (!ac) { const AC = window.AudioContext || window.webkitAudioContext; ac = new AC(); }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
function holdMusic(h) {
  try {
    audio();
    if (!bedBuf) { const d = genAudio(24000, true); bedBuf = ac.createBuffer(1, d.length, 24000); bedBuf.getChannelData(0).set(d); }
    const when = ac.currentTime + 0.03, sounding = music && !music.loop && when >= musicAt;
    const ls = VAMP + ROUND * Math.min(2, Math.max(0, Math.floor((h - VAMP) / ROUND)));
    const off = ls + mod((sounding ? songAt(when) : h) - ls, ROUND);
    const old = music;
    if (old) { try { sounding ? old.stop(when) : old.stop(); } catch (e) {} }
    music = ac.createBufferSource(); music.buffer = bedBuf; music.loop = true; music.loopStart = ls; music.loopEnd = ls + ROUND;
    music.connect(ac.destination); music.start(when, off); musicAt = Infinity; bed = { at: when, off, ls };
  } catch (e) { music = null; }
}
// "Next" with the music on: the song carries on to the next beat, and from that beat it plays
// from the end of the card, in time, so the beat never stops. The picture runs to the same point.
function jump(v) {
  try {
    audio();
    if (!adata) adata = genAudio(24000);
    if (!abuf) { abuf = ac.createBuffer(1, adata.length, 24000); abuf.getChannelData(0).set(adata); }
    const a = ac.currentTime + 0.04, at = a + mod(v - songAt(a), BEAT), old = music;
    if (old) { try { old.stop(at); } catch (e) {} }
    music = ac.createBufferSource(); music.buffer = abuf; music.connect(ac.destination);
    music.start(at, v); t0 = at - v; musicAt = at;
    held = null; prevT = v; p0 = performance.now() + (at - ac.currentTime) * 1000 - v * 1000; last = -1;
  } catch (e) { seek(v); }
}
// Go on from teaser time t: the page clock, and the music when it is on.
function seek(t) {
  held = null; prevT = t; p0 = performance.now() - t * 1000; last = -1;
  if (sound) startMusic(t); else stopMusic();
}
function loop() {
  if (state !== 'play') return;
  const t = Math.max(0, now());
  if (t >= END) { state = 'end'; stopMusic(); if (hush) hush.pause(); if (nextBtn) nextBtn.hidden = true; ended(); return; }
  // Stop at a card's hold point when this frame reaches or passes it, even after a slow frame.
  if (nextBtn && held === null) {
    const g = SEG.find(x => x[2] === 'card' && prevT < holdTime(x) && t >= holdTime(x));
    if (g) { held = holdTime(g); if (sound) holdMusic(held); }
  }
  // Only forward: a step back can't reach a hold point a second time.
  prevT = held !== null ? held : Math.max(prevT, t);
  // Never draw a time before 0: there is no segment there, and the last one (the title) would show.
  const tn = Math.max(0, now()), fi = Math.floor(tn * FPS);
  if (fi !== last) { last = fi; render(tn); overlay(tn); show(); }
  requestAnimationFrame(loop);
}
// On iPhone, Web Audio stays mute while the ring / silent switch is on silent. Two things, both
// started inside the tap, make it play like media: the audio session type where Safari offers
// it, and otherwise a silent <audio> loop (made here, no file), which switches the phone to
// media playback for the page.
let hush = null;
function mediaMode() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  try {
    if (!hush) {
      const L = 4000, b = new Uint8Array(44 + L * 2), v = new DataView(b.buffer), w = (o, t) => { for (let i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i); };
      w(0, 'RIFF'); v.setUint32(4, 36 + L * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, L * 2, true);
      let bin = ''; for (let i = 0; i < b.length; i++) bin += String.fromCharCode(b[i]);
      hush = new Audio('data:audio/wav;base64,' + btoa(bin));
      hush.loop = true; hush.setAttribute('playsinline', '');
    }
    const p = hush.play(); if (p && p.catch) p.catch(() => {});
  } catch (e) { hush = null; }
}
function play() {
  stopAlarm();
  held = null; prevT = 0;
  if (sound) startMusic(0);
  p0 = performance.now() + 50; last = -1; state = 'play';
  if (bg) bg.hidden = true;
  btn.setAttribute('aria-label', labels.playing);
  requestAnimationFrame(loop);
}
btn.addEventListener('click', () => { if (state !== 'play') play(); });
if (soundBtn) {
  soundBtn.setAttribute('aria-pressed', 'false');
  soundBtn.addEventListener('click', () => {
    sound = !sound;
    soundBtn.setAttribute('aria-pressed', String(sound));
    if (state === 'play') {
      // Turn the music off or on where the teaser is now, and redraw the speaker.
      const t = Math.max(0, now());
      p0 = performance.now() - t * 1000;
      if (!sound) { stopMusic(); if (hush) hush.pause(); }
      else if (held !== null) holdMusic(held); else startMusic(t);
      last = -1;
      return;
    }
    if (state === 'end') { if (!sound && hush) hush.pause(); ended(); return; }
    stopAlarm();
    if (!sound && hush) hush.pause();
    // Redrawing restarts the flash cycle, so the alarm loop starts with it, in time.
    idle();
    if (sound) startAlarm();
  });
}
idle();
if (nextBtn) nextBtn.addEventListener('click', () => {
  if (state !== 'play') return;
  const t = Math.max(0, now()), g = segAt(t);
  // Once a card is passed (the music waits for the beat), more taps do nothing.
  if (g[2] !== 'card' || prevT >= g[1]) return;
  if (sound && music && ac && ac.state === 'running') jump(g[1]); else seek(g[1]);
});
window.addEventListener('resize', () => {
  if (state === 'idle') { if (bg) idle(); }
  else { last = -1; if (state === 'end') ended(); }
});
setTimeout(() => { if (!adata) adata = genAudio(24000); }, 300);

}
