import { readFileSync } from 'node:fs';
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
    expect(html).toContain('AI-assisted engineering');
    expect(html).toContain('Mercado Libre');
    expect(html).not.toContain('<div id="root"></div>');
  });

  it('ships only the small inline star script, no external JavaScript', () => {
    const scripts = html.match(/<script(?![^>]*application\/ld\+json)[^>]*>/g) ?? [];
    expect(scripts).toHaveLength(1);
    expect(scripts[0]).not.toContain('src=');
  });
});

describe('profile links', () => {
  it('shows the GitLab, GitHub and LinkedIn icons with accessible names', () => {
    for (const label of ['LinkedIn', 'GitHub', 'GitLab']) {
      expect(html).toMatch(new RegExp(`aria-label="${label}"[^>]*>\\s*<svg[^>]*aria-hidden="true"`));
    }
  });
});
