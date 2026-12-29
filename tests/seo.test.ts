import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { scale } from '../src/data/spacing';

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
    for (const prop of ['og:title', 'og:description', 'og:url', 'og:type', 'og:image']) {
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

  it('ships little JavaScript, all of it from this site', () => {
    const files = [...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map((m) => m[1]);
    let bytes = 0;
    const seen = new Set<string>();
    const count = (path: string) => {
      if (seen.has(path)) return;
      seen.add(path);
      expect(path).toMatch(/^\/_astro\//);
      const code = readFileSync(new URL(`../dist${path}`, import.meta.url), 'utf8');
      bytes += code.length;
      for (const [, next] of code.matchAll(/from"\.\/([^"]+)"/g)) count(`/_astro/${next}`);
    };
    files.forEach(count);
    expect(seen.size).toBeGreaterThan(0);
    expect(bytes).toBeLessThan(12_000);
  });
});

describe('wording', () => {
  it('names the AI tools in the stack and drops the old AI section', () => {
    expect(html).not.toContain('AI-assisted engineering');
    const ai = html.slice(html.indexOf('<dt>AI</dt>'), html.indexOf('<dt>Frontend</dt>'));
    const tags = [...ai.matchAll(/<li>([^<]+)<\/li>/g)].map((m) => m[1]);
    expect(tags).toEqual(['SDD', 'Skills', 'Claude', 'Codex', 'DeepSeek']);
  });

  it('marks the Triceps MDA and NidarBox roles as freelance, and only those', () => {
    expect(html).toContain('Software Engineer · Freelance');
    expect(html).toContain('Frontend Developer · Freelance');
    expect(html.match(/· Freelance/g)).toHaveLength(2);
  });

  it('lists Astro right after React and TypeScript, and keeps CakePHP and jQuery', () => {
    expect(html).toMatch(/<li>React<\/li><li>TypeScript<\/li><li>Astro<\/li>/);
    expect(html).toContain('<li>CakePHP</li>');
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
    expect(html.slice(section)).toContain('href="/music/"');
  });

  it('has its own title, description and canonical', () => {
    expect(music).toMatch(/<title>Music · Nicolás Román Hernández<\/title>/);
    expect(music).toMatch(/<meta name="description" content="[^"]{80,160}"/);
    expect(music).toContain('<link rel="canonical" href="https://nicolasroman.com/music/"');
  });

  it('loads no player before it is asked for', () => {
    for (const page of [music, readFileSync(new URL('../dist/sound-engineer/index.html', import.meta.url), 'utf8')]) {
      expect(page).not.toContain('<iframe');
      const stills = [...page.matchAll(/<img src="(\/video\/[^"]+)"/g)].map((m) => m[1]);
      expect(stills).toHaveLength(4);
      for (const still of stills) expect(existsSync(new URL(`../dist${still}`, import.meta.url)), still).toBe(true);
    }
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

  it('keeps the band profiles out of its top bar', () => {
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
    expect(music).toMatch(/<h3[^>]*>Dugongo<\/h3><p class="muted"[^>]*>Bass</);
    expect(music).not.toContain('The Maleta');
    const players = music.match(/href="https:\/\/w\.soundcloud\.com\/player\/\?url=[^"]+"/g) ?? [];
    expect(players).toHaveLength(2);
    expect(music).not.toMatch(/href="https:\/\/soundcloud\.com\/nicolas-roman-h\/[\w-]+"/);
    expect(music.match(/More on SoundCloud/g) ?? []).toHaveLength(2);
  });

  it('shows no email address or phone number', () => {
    for (const page of [html, music]) expect(page).not.toMatch(/mailto:|tel:|@gmail\.com/);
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
  const root = new URL('../src/', import.meta.url);
  // The teaser page draws its own window and sets its own space.
  const files = (readdirSync(root, { recursive: true }) as string[]).filter((f) => /\.(css|astro)$/.test(f) && !f.includes('Ficcionautas'));
  const css = files.map((f) => {
    const text = readFileSync(new URL(f, root), 'utf8');
    const styles = f.endsWith('.css') ? text : [...text.matchAll(/<style[^>]*>(.*?)<\/style>/gs)].map((m) => m[1]).join('\n');
    return styles.replace(/\/\*.*?\*\//gs, '');
  }).join('\n');

  it('uses only the spacing tokens for margin, padding and gap', () => {
    const offScale: string[] = [];
    for (const [, prop, value] of css.matchAll(/(?<![\w-])((?:margin|padding|gap|row-gap|column-gap)[a-z-]*)\s*:\s*([^;}]+)/g)) {
      for (const part of value.trim().split(/\s+/)) {
        if (!/^(0|auto|var\(--(space-([1-9]|10)|gutter|section)\))$/.test(part)) offScale.push(`${prop}: ${value.trim()}`);
      }
    }
    // The timeline starts where its lane names end, and the posters start at the page column.
    expect([...new Set(offScale)].filter((o) => o !== 'margin-left: var(--name)' && !/^padding: var\(--space-1\) max\(var\(--gutter\), calc/.test(o))).toEqual([]);
  });

  it('defines the tokens that the guide shows', () => {
    const tokens = readFileSync(new URL('styles/tokens.css', root), 'utf8');
    for (const { token, px } of scale) expect(tokens, token).toMatch(new RegExp(`${token}: ${px / 16}rem;`));
  });

  it('gives menu, language and footer links a 44px tap height', () => {
    for (const rule of ['\\.menu a', '\\.lang > a, \\.lang > \\.current', '\\.end nav a', '\\.brand']) {
      expect(css, rule).toMatch(new RegExp(`${rule} \\{[^}]*min-height: 44px`));
    }
  });

  it('serves its two fonts from the site, small and with their licences', () => {
    const fonts = [...css.matchAll(/url\('(\/fonts\/[^']+)'\)/g)].map((m) => m[1]);
    expect(fonts).toHaveLength(2);
    for (const font of fonts) expect(readFileSync(new URL(`../dist${font}`, import.meta.url)).length, font).toBeLessThan(32_000);
    for (const name of ['Anybody', 'Archivo']) expect(existsSync(new URL(`../dist/fonts/OFL-${name}.txt`, import.meta.url))).toBe(true);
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

  it('opens every page with the same menu, and links home from the name', () => {
    for (const p of pages) {
      const header = page(p).split('</header>')[0];
      expect(header, p).toMatch(/<a class="brand" href="\/"/);
      for (const label of ['Software', 'Sound', 'Music', 'Blog', 'Contact']) expect(header, `${p} ${label}`).toContain(`>${label}</a>`);
    }
  });

  it('starts every page with a link that skips the menu', () => {
    for (const p of pages) {
      expect(page(p), p).toMatch(/<body[^>]*>\s*<a class="skip" href="#content"/);
      expect(page(p), p).toContain('<main id="content" tabindex="-1"');
      // The title is part of the main content, not left between the menu and it.
      expect(page(p).indexOf('<h1'), p).toBeGreaterThan(page(p).indexOf('<main'));
    }
  });

  it('has no link to a page or part of a page that does not exist', () => {
    const dist = new URL('../dist/', import.meta.url);
    const built = (readdirSync(dist, { recursive: true }) as string[]).filter((f) => f.endsWith('.html'));
    expect(built.length).toBeGreaterThan(12);
    const broken: string[] = [];
    for (const file of built) {
      const from = readFileSync(new URL(file, dist), 'utf8');
      for (const [, href] of from.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
        if (!/^[/#]/.test(href)) continue;
        const [path, id] = href.split('#');
        const target = path ? `${path.slice(1)}${path.endsWith('/') ? 'index.html' : ''}` : file;
        if (!existsSync(new URL(target, dist))) broken.push(`${file} → ${href}`);
        else if (id && !readFileSync(new URL(target, dist), 'utf8').includes(`id="${decodeURIComponent(id)}"`)) broken.push(`${file} → ${href}`);
      }
    }
    expect(broken).toEqual([]);
  });

  it('gives every page a social picture that exists', () => {
    for (const p of pages) {
      const image = page(p).match(/property="og:image" content="https:\/\/nicolasroman\.com(\/social\/[\w-]+\.jpg)"/);
      expect(image, p).not.toBeNull();
      expect(existsSync(new URL(`../dist${image![1]}`, import.meta.url)), p).toBe(true);
    }
  });

  it('answers a wrong address in both languages, out of search results', () => {
    const lost = readFileSync(new URL('../dist/404.html', import.meta.url), 'utf8');
    expect(lost).toContain('<meta name="robots" content="noindex"');
    expect(lost).toMatch(/<section lang="es"/);
    expect(lost).not.toContain('rel="canonical"');
  });

  it('keeps the guides out of search results and the sitemap', () => {
    for (const p of pages.slice(3)) expect(page(p)).toContain('<meta name="robots" content="noindex"');
    const sitemap = readFileSync(new URL('../dist/sitemap-0.xml', import.meta.url), 'utf8');
    expect(sitemap).toContain('https://nicolasroman.com/sound-engineer/');
    expect(sitemap).toContain('https://nicolasroman.com/music/');
    expect(sitemap).not.toContain('styleguide');
    expect(sitemap).not.toContain('404');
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

  it('has a start screen that covers the window, titled to watch urgently', () => {
    for (const html of [en, es]) expect(body(html)).toMatch(/<canvas id="teaser-start" class="start[^"]*"[^>]*hidden/);
    expect(es).toContain('&quot;startTitle&quot;:&quot;VER URGENTE&quot;');
    expect(en).toContain('&quot;startTitle&quot;:&quot;URGENT VIEWING&quot;');
  });
});
