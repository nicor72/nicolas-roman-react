import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(new URL(`../dist/${path}`, import.meta.url), 'utf8');
const home = read('index.html');
const index = read('blog/index.html');
const post = read('es/blog/fooocus-colab-agente/index.html');

describe('blog navigation', () => {
  it('links the blog from a notebook icon beside the profile links, in the same tab, in both languages', () => {
    for (const [html, href] of [[home, '/blog/'], [read('es/index.html'), '/es/blog/']]) {
      const intro = html.slice(html.indexOf('<main'), html.indexOf('id="experience"'));
      const links = intro.slice(intro.indexOf('<ul class="links"'), intro.indexOf('</ul>', intro.indexOf('<ul class="links"')));
      const blog = links.match(/<a class="icon" href="([^"]+)"([^>]*)>\s*<svg[^>]*aria-hidden="true"/g)?.find((a) => a.includes('aria-label="Blog"'));
      expect(blog, href).toBeDefined();
      expect(blog, href).toContain(`href="${href}"`);
      expect(blog, href).not.toContain('target=');
    }
  });

  it('links the blog from the home page menu', () => {
    const header = home.split('</header>')[0];
    expect(header).toContain('href="/blog/"');
  });

  it('marks Blog in the menu and links home and the guides from the blog pages', () => {
    for (const page of [index, post]) {
      const header = page.split('</header>')[0];
      expect(header).toMatch(/<a class="brand" href="\/(es\/)?"/);
      expect(header).toMatch(/<a href="\/(es\/)?blog\/"[^>]*aria-current="(page|true)"/);
      const footer = page.split('<footer')[1] ?? '';
      expect(footer).toContain('href="/styleguide/spacing/"');
      expect(footer).toContain('href="/styleguide/components/"');
    }
  });

  it('links the English post from the English index and the Spanish post back to the Spanish index', () => {
    expect(index).toContain('href="/blog/fooocus-colab-agent/"');
    expect(post).toContain('href="/es/blog/"');
  });
});

describe('blog index', () => {
  it('has its own title, description and canonical', () => {
    expect(index).toMatch(/<title>Blog · Nicolás Román Hernández<\/title>/);
    expect(index).toMatch(/<meta name="description" content="[^"]{80,160}"/);
    expect(index).toContain('<link rel="canonical" href="https://nicolasroman.com/blog/"');
    expect(index.match(/<h1[\s>]/g)).toHaveLength(1);
  });
});

describe('first post', () => {
  it('is marked as Spanish', () => {
    expect(post).toMatch(/<html lang="es"/);
    expect(post).toContain('content="es_CL"');
  });

  it('has its own title, description, canonical and article type', () => {
    expect(post).toMatch(/<title>Cómo correr Fooocus gratis en Google Colab y usarlo con un agente · Nicolás Román Hernández<\/title>/);
    expect(post).toMatch(/<meta name="description" content="[^"]{80,160}"/);
    expect(post).toContain('<link rel="canonical" href="https://nicolasroman.com/es/blog/fooocus-colab-agente/"');
    expect(post).toContain('<meta property="og:type" content="article"');
    expect(post.match(/<h1[\s>]/g)).toHaveLength(1);
  });

  it('ships BlogPosting structured data with its date and author', () => {
    const blocks = [...post.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
    const article = blocks.find((b) => b['@type'] === 'BlogPosting');
    expect(article).toBeDefined();
    expect(article.inLanguage).toBe('es');
    expect(article.datePublished).toBe('2026-12-19');
    expect(article.author.name).toBe('Nicolás Román Hernández');
  });

  it('renders the guide with its steps and code', () => {
    for (const heading of ['Paso 1', 'Paso 2', 'Paso 3', 'Problemas comunes']) expect(post).toContain(heading);
    expect(post).toContain('gradio.app/guides/getting-started-with-the-python-client');
    expect(post).toContain('href="https://github.com/nicor72/nicolas-roman-react/tree/master/skills/fooocus-colab"');
    expect(post).not.toContain('pip install websockets');
    expect(post).toContain('<table');
    expect(post).toContain('id="opcional-manejar-colab-desde-claude-code"');
  });

  it('lists its chapters, each linked to a heading of the post', () => {
    const list = post.slice(post.indexOf('class="chapters'), post.indexOf('</nav>', post.indexOf('class="chapters')));
    const ids = [...list.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
    expect(ids.length).toBeGreaterThan(4);
    for (const id of ids) expect(post).toContain(`<h2 id="${id}"`);
  });

  it('says how long it takes to read, in both languages', () => {
    expect(post).toMatch(/\d+ min de lectura/);
    expect(read('blog/fooocus-colab-agent/index.html')).toMatch(/\d+ min read/);
  });

  it('shows no email address or phone number', () => {
    expect(post).not.toMatch(/mailto:|tel:|@gmail\.com/);
  });
});

describe('feed and sitemap', () => {
  it('keeps the feed out of the menu but announces it in the head', () => {
    expect(index.split('</header>')[0].split('<header')[1]).not.toContain('rss.xml');
    expect(index).toContain('<link rel="alternate" type="application/rss+xml"');
  });

  it('lists each post in the feed of its language', () => {
    const rss = read('blog/rss.xml');
    expect(rss).toContain('<rss version="2.0">');
    expect(rss).toContain('<link>https://nicolasroman.com/blog/fooocus-colab-agent/</link>');
    expect(rss).not.toContain('fooocus-colab-agente');
    const rssEs = read('es/blog/rss.xml');
    expect(rssEs).toContain('<language>es</language>');
    expect(rssEs).toContain('<link>https://nicolasroman.com/es/blog/fooocus-colab-agente/</link>');
  });

  it('puts the blog pages in the sitemap', () => {
    const sitemap = read('sitemap-0.xml');
    expect(sitemap).toContain('https://nicolasroman.com/blog/');
    expect(sitemap).toContain('https://nicolasroman.com/blog/fooocus-colab-agent/');
    expect(sitemap).toContain('https://nicolasroman.com/es/blog/fooocus-colab-agente/');
  });
});

describe('fooocus skill', () => {
  const skill = readFileSync(new URL('../skills/fooocus-colab/SKILL.md', import.meta.url), 'utf8');

  it('has Agent Skills frontmatter with a name and description', () => {
    expect(skill).toMatch(/^---\nname: fooocus-colab\ndescription: .{40,}\n---/);
  });

  it('ships its script', () => {
    expect(readFileSync(new URL('../skills/fooocus-colab/scripts/fooocus.py', import.meta.url), 'utf8')).toContain('def generate');
  });
});
