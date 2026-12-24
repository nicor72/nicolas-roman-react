import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { en } from '../src/i18n/en';
import { es } from '../src/i18n/es';
import { dayDate, localePath, monthYear, stripLang } from '../src/i18n/config';

const read = (path: string) => readFileSync(new URL(`../dist/${path}`, import.meta.url), 'utf8');
const page = (path: string) => read(`${path}index.html`);
const body = (html: string) => html.slice(html.indexOf('<body'));
const header = (html: string) => html.slice(html.indexOf('<header'), html.indexOf('</header>'));

// Pages with the same address in both languages, apart from the /es/ prefix.
const pages = ['', 'music/', 'sound-engineer/', 'blog/', 'ficcionautas/'];
const posts = { en: 'blog/fooocus-colab-agent/', es: 'es/blog/fooocus-colab-agente/' };

/** The shape of a dictionary: its keys and the length of its lists, without the texts. */
function shape(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]));
  }
  return typeof value;
}

describe('dictionaries', () => {
  it('have the same keys and list lengths in English and Spanish', () => {
    expect(shape(es)).toEqual(shape(en));
  });

  it('keep page descriptions between 80 and 160 characters in both languages', () => {
    for (const dict of [en, es]) {
      for (const d of [dict.site.description, dict.music.description, dict.sound.description, dict.blog.description, dict.ficcionautas.description]) {
        expect(d.length, d).toBeGreaterThanOrEqual(80);
        expect(d.length, d).toBeLessThanOrEqual(160);
      }
    }
  });
});

describe('language helpers', () => {
  it('add and remove the /es/ prefix', () => {
    expect(localePath('es', '/')).toBe('/es/');
    expect(localePath('es', '/music/')).toBe('/es/music/');
    expect(localePath('en', '/es/music/')).toBe('/music/');
    expect(stripLang('/es/')).toBe('/');
    expect(stripLang('/estudio/')).toBe('/estudio/');
  });

  it('write dates the same way on every machine', () => {
    expect(monthYear('2021-12', 'en')).toBe('Dec 2021');
    expect(monthYear('2021-12', 'es')).toBe('dic 2021');
    expect(dayDate('2026-12-11', 'en')).toBe('Dec 11, 2026');
    expect(dayDate('2026-12-11', 'es')).toBe('11 dic 2026');
    expect(dayDate('2026-09-17', 'en', '2026-09-20')).toBe('Sep 17–20, 2026');
    expect(dayDate('2026-09-17', 'es', '2026-09-20')).toBe('17–20 sep 2026');
  });
});

describe('Spanish pages under /es/', () => {
  it('exist for every page, in Spanish, with their own canonical', () => {
    for (const p of pages) {
      const html = page(`es/${p}`);
      expect(html, p).toMatch(/<html lang="es"/);
      expect(html, p).toContain('<meta property="og:locale" content="es_CL"');
      expect(html, p).toContain(`<link rel="canonical" href="https://nicolasroman.com/es/${p}"`);
      expect(html, p).toMatch(/<meta name="description" content="[^"]{80,160}"/);
      expect(html.match(/<h1[\s>]/g), p).toHaveLength(1);
    }
  });

  it('show Spanish text', () => {
    expect(page('es/')).toContain('Experiencia');
    expect(page('es/')).toContain('Ingeniero de software con 10 años');
    expect(page('es/')).toContain('dic 2021 – oct 2026');
    expect(page('es/music/')).toContain('<title>Música · Nicolás Román Hernández</title>');
    expect(page('es/music/')).toContain('17–20 sep 2026');
    expect(page('es/music/')).toContain('Dugongo<span class="muted"> · Bajo<');
    expect(page('es/music/')).not.toContain('Romans Last Party');
    expect(page('es/sound-engineer/')).toContain('Ingeniero en Sonido');
    expect(page('es/blog/')).toContain('Entradas');
  });

  it('keep the English pages in English', () => {
    for (const p of pages) expect(page(p), p).toMatch(/<html lang="en"/);
    expect(page('')).toContain('Dec 2021 – Oct 2026');
    expect(page('music/')).toContain('Sep 17–20, 2026');
  });

  it('link only to other Spanish pages, apart from the English guides and the EN switch', () => {
    for (const p of [...pages.map((x) => `es/${x}`), posts.es]) {
      const links = [...body(page(p)).matchAll(/<a href="(\/[^"]*)"([^>]*)>/g)];
      for (const [, href, rest] of links) {
        if (href.startsWith('/es/') || href.startsWith('/styleguide/')) continue;
        expect(rest, `${p} → ${href}`).toContain('hreflang="en"');
      }
    }
  });

  it('point the Home link at the Spanish home', () => {
    for (const p of ['es/music/', 'es/sound-engineer/', 'es/blog/']) {
      expect(header(page(p)), p).toMatch(/<a class="back"[^>]*href="\/es\/"/);
    }
  });
});

describe('language switch and hreflang', () => {
  it('pairs each page with its other-language version, both ways', () => {
    for (const p of pages) {
      for (const html of [page(p), page(`es/${p}`)]) {
        expect(html, p).toContain(`<link rel="alternate" hreflang="en" href="https://nicolasroman.com/${p}"`);
        expect(html, p).toContain(`<link rel="alternate" hreflang="es" href="https://nicolasroman.com/es/${p}"`);
        expect(html, p).toContain(`<link rel="alternate" hreflang="x-default" href="https://nicolasroman.com/${p}"`);
      }
    }
  });

  it('shows EN / ES in the top bar and links the same page in the other language', () => {
    for (const p of pages) {
      const enBar = header(page(p));
      const esBar = header(page(`es/${p}`));
      expect(enBar, p).toMatch(new RegExp(`<a href="/es/${p}" hreflang="es"[^>]*>ES</a>`));
      expect(enBar, p).toMatch(/<span class="current" aria-current="true"[^>]*>EN<\/span>/);
      expect(esBar, p).toMatch(new RegExp(`<a href="/${p}" hreflang="en"[^>]*>EN</a>`));
      expect(esBar, p).toMatch(/<span class="current" aria-current="true"[^>]*>ES<\/span>/);
      expect(esBar, p).not.toContain('target="_blank" hreflang');
    }
  });

  it('opens in the same tab', () => {
    const lang = header(page('')).split('class="lang"')[1];
    expect(lang).not.toContain('target=');
  });

  it('links each blog post to its translation', () => {
    const enPost = page(posts.en);
    const esPost = page(posts.es);
    expect(enPost).toMatch(/<html lang="en"/);
    expect(header(enPost)).toContain('<a href="/es/blog/fooocus-colab-agente/" hreflang="es"');
    expect(header(esPost)).toContain('<a href="/blog/fooocus-colab-agent/" hreflang="en"');
    for (const html of [enPost, esPost]) {
      expect(html).toContain('<link rel="alternate" hreflang="en" href="https://nicolasroman.com/blog/fooocus-colab-agent/"');
      expect(html).toContain('<link rel="alternate" hreflang="es" href="https://nicolasroman.com/es/blog/fooocus-colab-agente/"');
    }
  });

  it('is hidden on the guides, which are only in English', () => {
    for (const p of ['styleguide/spacing/', 'styleguide/components/']) {
      expect(page(p), p).not.toContain('class="lang"');
      expect(page(p), p).not.toContain('hreflang="es"');
      expect(existsSync(new URL(`../dist/es/${p}`, import.meta.url)), p).toBe(false);
    }
  });

  it('lists every page with its alternate in the sitemap', () => {
    const sitemap = read('sitemap-0.xml');
    for (const p of pages) {
      expect(sitemap, p).toContain(`<loc>https://nicolasroman.com/es/${p}</loc>`);
    }
    expect(sitemap).toContain('<xhtml:link rel="alternate" hreflang="es" href="https://nicolasroman.com/es/music/"/>');
  });
});

describe('English Fooocus guide', () => {
  const post = page(posts.en);

  it('renders the translated guide with its steps and the same skill link', () => {
    expect(post).toContain('<title>How to run Fooocus for free on Google Colab and use it with an agent · Nicolás Román Hernández</title>');
    for (const heading of ['Step 1', 'Step 2', 'Step 3', 'Common problems']) expect(post).toContain(heading);
    expect(post).toContain('id="optional-drive-colab-from-claude-code"');
    expect(post).toContain('href="#optional-drive-colab-from-claude-code"');
    expect(post).toContain('href="https://github.com/nicor72/nicolas-roman-react/tree/master/skills/fooocus-colab"');
  });

  it('is listed in the English index, and the Spanish one in the Spanish index', () => {
    expect(page('blog/')).not.toContain('fooocus-colab-agente');
    expect(page('es/blog/')).toContain('href="/es/blog/fooocus-colab-agente/"');
    expect(page('es/blog/')).not.toContain('href="/blog/fooocus-colab-agent/"');
  });

  it('sends the old address of the Spanish guide to its new one', () => {
    const netlify = readFileSync(new URL('../netlify.toml', import.meta.url), 'utf8');
    expect(netlify).toMatch(/from = "\/blog\/fooocus-colab-agente\/"\s+to = "\/es\/blog\/fooocus-colab-agente\/"\s+status = 301/);
  });
});

describe('star background', () => {
  it('is on every page in both languages, drawn by a small inline script', () => {
    for (const p of [...pages, ...pages.map((x) => `es/${x}`), posts.en, posts.es, 'styleguide/spacing/', 'styleguide/components/']) {
      const html = page(p);
      expect(html, p).toContain('<div class="sky" id="sky" aria-hidden="true"></div>');
      // The Ficcionautas page also loads its teaser, as one bundled script of its own.
      const scripts = (html.match(/<script(?![^>]*application\/ld\+json)[^>]*>/g) ?? []).filter(
        (sc) => !(p.endsWith('ficcionautas/') && /src="\/_astro\/Ficcionautas\.[^"]+\.js"/.test(sc)),
      );
      expect(scripts, p).toHaveLength(2);
      for (const sc of scripts) expect(sc, p).not.toContain('src=');
      expect(html, p).toContain("prefers-reduced-motion: reduce");
    }
  });

  it('stays fixed behind the content', () => {
    const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');
    expect(css).toMatch(/\.sky \{[^}]*position: fixed;[^}]*z-index: -1;/);
  });
});

describe('testing experience on the home page', () => {
  const stack = (html: string) => html.slice(html.indexOf('id="stack"'), html.indexOf('id="education"'));
  const tags = {
    '': ['Unit', 'Integration', 'E2E', 'Jest', 'Vitest', 'Playwright'],
    'es/': ['Unitarios', 'Integración', 'E2E', 'Jest', 'Vitest', 'Playwright'],
  };

  it('shows a Testing group with its tags in both languages', () => {
    for (const [p, items] of Object.entries(tags)) {
      const html = stack(page(p));
      expect(html, p).toContain('<dt>Testing</dt>');
      for (const item of items) expect(html, `${p} ${item}`).toContain(`<span class="tag">${item}</span>`);
      expect(html, p).not.toMatch(/Postman|API tests|Tests de API/);
    }
  });

  it('names testing in the summary', () => {
    expect(page('')).toContain('Building, testing, shipping and monitoring in production.');
    expect(page('es/')).toContain('Construir, probar, publicar y monitorear en producción.');
  });
});

describe('More about me section', () => {
  it('holds Music as a subsection in both languages, after Contact', () => {
    for (const [p, title, music] of [['', 'More about me', 'Music'], ['es/', 'Más sobre mí', 'Música']]) {
      const html = page(p);
      const about = html.indexOf('id="about"');
      expect(about, p).toBeGreaterThan(html.indexOf('id="contact"'));
      const section = html.slice(about, html.indexOf('</section>', about));
      expect(section, p).toContain(`<h2>${title}</h2>`);
      expect(section, p).toMatch(new RegExp(`<div class="sub" id="music"[^>]*>\\s*<h3>${music}</h3>`));
      expect(section, p).toContain(`href="/${p}music/"`);
    }
  });
});
