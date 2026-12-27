import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');

describe('built home page', () => {
  it('declares the language', () => {
    expect(html).toMatch(/<html lang="en"/);
  });

  it('has a title and a meta description', () => {
    expect(html).toMatch(/<title>Nicolás Román Hernández · Senior Software Engineer<\/title>/);
    expect(html).toMatch(/<meta name="description" content="[^"]{80,160}"/);
  });

  it('has canonical and Open Graph tags', () => {
    expect(html).toContain('<link rel="canonical" href="https://nicolasroman.com/"');
    for (const prop of ['og:title', 'og:description', 'og:url', 'og:type']) {
      expect(html).toContain(`property="${prop}"`);
    }
  });

  it('ships Person structured data', () => {
    const match = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s);
    expect(match).not.toBeNull();
    const data = JSON.parse(match![1]);
    expect(data['@type']).toBe('Person');
    expect(data.sameAs).toContain('https://github.com/nicor72');
  });

  it('renders the content as HTML, with one h1', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(html).toContain('Mercado Libre');
    expect(html).not.toContain('<div id="root"></div>');
  });

  it('ships only two small inline scripts (saved mode, then sky and switch), no external JavaScript', () => {
    const scripts = html.match(/<script(?![^>]*application\/ld\+json)[^>]*>/g) ?? [];
    expect(scripts).toHaveLength(2);
    for (const sc of scripts) expect(sc).not.toContain('src=');
  });
});

describe('wording', () => {
  it('names the AI tools in the stack and drops the old AI section', () => {
    expect(html).not.toContain('AI-assisted engineering');
    const ai = html.slice(html.indexOf('<dt>AI</dt>'), html.indexOf('<dt>Frontend</dt>'));
    const tags = [...ai.matchAll(/<span class="tag">([^<]+)<\/span>/g)].map((m) => m[1]);
    expect(tags).toEqual(['SDD', 'Skills', 'Claude', 'Codex', 'DeepSeek']);
  });

  it('marks the Triceps MDA and NidarBox roles as freelance, and only those', () => {
    expect(html).toContain('Software Engineer · Freelance');
    expect(html).toContain('Frontend Developer · Freelance');
    expect(html.match(/· Freelance/g)).toHaveLength(2);
  });

  it('lists Astro right after React and TypeScript, and keeps CakePHP and jQuery', () => {
    expect(html).toMatch(/<span class="tag">TypeScript<\/span>\s*<span class="tag">Astro<\/span>/);
    expect(html).toContain('<span class="tag">CakePHP</span>');
    expect(html).toContain('jQuery');
  });

  it('links the audio background to the sound page', () => {
    expect(html).toContain('href="/sound-engineer/"');
  });
});

describe('sound engineer page', () => {
  const sound = readFileSync(new URL('../dist/sound-engineer/index.html', import.meta.url), 'utf8');

  it('has its own title, description and canonical', () => {
    expect(sound).toMatch(/<title>Sound Engineer · Nicolás Román Hernández<\/title>/);
    expect(sound).toMatch(/<meta name="description" content="[^"]{80,160}"/);
    expect(sound).toContain('<link rel="canonical" href="https://nicolasroman.com/sound-engineer/"');
  });

  it('lists all 21 Vimeo clips, four of them embedded', () => {
    const embeds = sound.match(/player\.vimeo\.com\/video\/\d+/g) ?? [];
    const links = sound.match(/href="https:\/\/vimeo\.com\/\d+"/g) ?? [];
    expect(embeds).toHaveLength(4);
    expect(embeds.length + links.length).toBe(21);
  });
});

describe('music page', () => {
  const music = readFileSync(new URL('../dist/music/index.html', import.meta.url), 'utf8');

  it('is linked from its own section at the end of the home page, after Contact', () => {
    const contact = html.indexOf('id="contact"');
    const section = html.indexOf('id="music"');
    expect(contact).toBeGreaterThan(-1);
    expect(section).toBeGreaterThan(contact);
    expect(html.indexOf('href="/music/"')).toBeGreaterThan(section);
  });

  it('has its own title, description and canonical', () => {
    expect(music).toMatch(/<title>Music · Nicolás Román Hernández<\/title>/);
    expect(music).toMatch(/<meta name="description" content="[^"]{80,160}"/);
    expect(music).toContain('<link rel="canonical" href="https://nicolasroman.com/music/"');
  });

  it('embeds four Awatto videos without tracking cookies and no longer lists the rest', () => {
    const embeds = music.match(/youtube-nocookie\.com\/embed\/[\w-]+/g) ?? [];
    expect(embeds).toHaveLength(4);
    expect(embeds[0]).toContain('YBc512WhK0c');
    expect(music).not.toContain('-T0mrAKDMEQ');
    expect(music).not.toContain('LPA is La Puerta Amarilla');
    expect(music).not.toMatch(/youtube\.com\/watch\?v=/);
    expect(music).not.toContain('www.youtube.com/embed/');
    expect(music).not.toContain('More on YouTube');
    expect(music).toMatch(/Follow Awatto on <a[^>]*>YouTube<\/a> and <a[^>]*>Instagram<\/a>/);
  });

  it('has only the Home link in its top bar', () => {
    const header = music.slice(music.indexOf('<header'), music.indexOf('</header>'));
    expect(header).toContain('href="/"');
    expect(header).not.toContain('youtube.com');
    expect(header).not.toContain('instagram.com');
  });

  it('shows five show posters, newest first, each with alt text and no ticket price', () => {
    const imgs = [...music.matchAll(/<img src="\/music\/([\w-]+)\.webp"[^>]*alt="([^"]+)"/g)];
    expect(imgs.map((m) => m[1])).toEqual([
      '2026-12-11-la-puerta-amarilla',
      '2026-09-buenos-aires-tour',
      '2026-08-06-sesiones-clandestinas',
      '2026-06-26-la-puerta-amarilla',
      '2025-12-17-la-puerta-amarilla',
    ]);
    for (const [, , alt] of imgs) {
      expect(alt.length).toBeGreaterThan(20);
      expect(alt).not.toMatch(/\$|passline/i);
    }
    for (const [, name] of imgs) {
      expect(existsSync(new URL(`../dist/music/${name}.webp`, import.meta.url))).toBe(true);
    }
  });

  it('leaves out the line-up', () => {
    expect(music).not.toContain('Guitar and backing vocals');
  });

  it('links the band on YouTube and Instagram', () => {
    expect(music).toContain('href="https://www.youtube.com/@AwattoBanda"');
    expect(music).toContain('href="https://www.instagram.com/awattobanda/"');
  });

  it('shows Dugongo above the solo project, each with its SoundCloud, and no track list', () => {
    const others = music.indexOf('Other projects');
    const dugongo = music.indexOf('Dugongo', others);
    const solo = music.indexOf('La última fiesta de los romanos', others);
    expect(dugongo).toBeGreaterThan(others);
    expect(solo).toBeGreaterThan(dugongo);
    expect(music).not.toContain('Romans Last Party');
    expect(music).toContain('Dugongo<span class="muted"> · Bass<');
    expect(music).not.toContain('The Maleta');
    const players = music.match(/src="https:\/\/w\.soundcloud\.com\/player\/\?url=[^"]+"/g) ?? [];
    expect(players).toHaveLength(2);
    expect(music).not.toMatch(/href="https:\/\/soundcloud\.com\/nicolas-roman-h\/[\w-]+"/);
    expect(music.match(/More on SoundCloud/g) ?? []).toHaveLength(2);
  });

  it('shows no email address or phone number', () => {
    expect(music).not.toMatch(/mailto:|tel:|@gmail\.com/);
  });
});

describe('profile links', () => {
  it('shows the GitLab, GitHub and LinkedIn icons with accessible names', () => {
    for (const label of ['LinkedIn', 'GitHub', 'GitLab']) {
      expect(html).toMatch(new RegExp(`aria-label="${label}"[^>]*>\\s*<svg[^>]*aria-hidden="true"`));
    }
  });
});

describe('spacing scale', () => {
  const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');

  it('uses only the spacing tokens for margin, padding and gap', () => {
    const offScale: string[] = [];
    for (const [, prop, value] of css.matchAll(/(?<![\w-])((?:margin|padding|gap|row-gap|column-gap)[a-z-]*)\s*:\s*([^;}]+)/g)) {
      for (const part of value.trim().split(/\s+/)) {
        if (!/^(0|auto|var\(--space-[1-8]\))$/.test(part)) offScale.push(`${prop}: ${value.trim()}`);
      }
    }
    expect(offScale).toEqual([]);
  });

  it('gives menu, language, back and footer links a 44px tap height and uses the system font', () => {
    expect(css).toMatch(/nav a, \.lang \.current, \.back \{[^}]*min-height: 44px/);
    expect(css).toMatch(/:active \{[^}]*transform/);
    expect(css).not.toMatch(/\bInter\b/);
  });
});

describe('navigation and guides', () => {
  const page = (path: string) => readFileSync(new URL(`../dist/${path}index.html`, import.meta.url), 'utf8');
  const pages = ['', 'sound-engineer/', 'music/', 'styleguide/spacing/', 'styleguide/components/'];

  it('links both guides at the bottom of every page', () => {
    for (const p of pages) {
      const footer = page(p).split('<footer')[1] ?? '';
      expect(footer, p).toContain('href="/styleguide/spacing/"');
      expect(footer, p).toContain('href="/styleguide/components/"');
    }
  });

  it('shows a Home link at the top of inner pages', () => {
    for (const p of pages.slice(1)) {
      const header = page(p).split('</header>')[0];
      expect(header, p).toMatch(/<a class="back"[^>]*href="\/"/);
    }
  });

  it('keeps the guides out of search results and the sitemap', () => {
    for (const p of pages.slice(3)) expect(page(p)).toContain('<meta name="robots" content="noindex"');
    const sitemap = readFileSync(new URL('../dist/sitemap-0.xml', import.meta.url), 'utf8');
    expect(sitemap).toContain('https://nicolasroman.com/sound-engineer/');
    expect(sitemap).toContain('https://nicolasroman.com/music/');
    expect(sitemap).not.toContain('styleguide');
  });
});

describe('Ficcionautas #1 teaser page', () => {
  const read = (path: string) => readFileSync(new URL(`../dist/${path}`, import.meta.url), 'utf8');
  const en = read('ficcionautas/index.html');
  const es = read('es/ficcionautas/index.html');
  const body = (html: string) => html.slice(html.indexOf('<body'), html.indexOf('</body>'));

  it('has its own title, description, canonical and language in both languages', () => {
    for (const [path, lang, html] of [['ficcionautas/', 'en', en], ['es/ficcionautas/', 'es', es]]) {
      expect(html, path).toMatch(new RegExp(`<html lang="${lang}`));
      expect(html, path).toContain('<title>Ficcionautas #1 · Nicolás Román Hernández</title>');
      expect(html, path).toMatch(/<meta name="description" content="[^"]{80,160}"/);
      expect(html, path).toContain(`<link rel="canonical" href="https://nicolasroman.com/${path}"`);
      expect(html, path).toContain('<link rel="alternate" hreflang="en" href="https://nicolasroman.com/ficcionautas/"');
      expect(html, path).toContain('<link rel="alternate" hreflang="es" href="https://nicolasroman.com/es/ficcionautas/"');
    }
    const sitemap = read('sitemap-0.xml');
    expect(sitemap).toContain('<loc>https://nicolasroman.com/ficcionautas/</loc>');
    expect(sitemap).toContain('<loc>https://nicolasroman.com/es/ficcionautas/</loc>');
  });

  it('is only the teaser: no top bar, footer, sky or visible text', () => {
    for (const html of [en, es]) {
      const b = body(html);
      expect(b).toContain('<body class="bare"');
      for (const tag of ['<header', '<footer', 'class="sky"', '<p', '<img']) expect(b).not.toContain(tag);
      // One h1, hidden from view, so the page still has a name for screen readers.
      expect(b.match(/<h1[\s>]/g)).toHaveLength(1);
      expect(b).toMatch(/<h1 class="visually-hidden[^"]*"[^>]*>Ficcionautas #1<\/h1>/);
      expect(b).toMatch(/<canvas id="teaser-canvas" width="540" height="540"/);
    }
  });

  it('labels the teaser button in the page language', () => {
    expect(en).toContain('aria-label="Play the teaser"');
    expect(es).toContain('aria-label="Reproducir el teaser"');
  });

  it('has a sound switch that starts off, named in the page language', () => {
    expect(en).toMatch(/<button id="teaser-sound" class="sound[^"]*" type="button" aria-label="Sound" aria-pressed="false" hidden/);
    expect(es).toMatch(/<button id="teaser-sound" class="sound[^"]*" type="button" aria-label="Sonido" aria-pressed="false" hidden/);
  });

  it('has a next button, hidden until a report card shows, named in the page language', () => {
    expect(en).toMatch(/<button id="teaser-next" class="sound[^"]*" type="button" aria-label="Next" hidden/);
    expect(es).toMatch(/<button id="teaser-next" class="sound[^"]*" type="button" aria-label="Siguiente" hidden/);
  });

  it('has a start screen that covers the window, titled to watch urgently', () => {
    for (const html of [en, es]) expect(body(html)).toMatch(/<canvas id="teaser-start" class="start[^"]*"[^>]*hidden/);
    expect(es).toContain('&quot;startTitle&quot;:&quot;VER URGENTE&quot;');
    expect(en).toContain('&quot;startTitle&quot;:&quot;URGENT VIEWING&quot;');
  });
});
