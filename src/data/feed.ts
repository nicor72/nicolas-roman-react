import type { APIRoute } from 'astro';
import { profile } from './profile';
import { postsIn, postPath } from './blog';
import { t, localePath, locales, type Lang } from '../i18n';

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** A plain RSS 2.0 feed of the posts in one language, so the blog needs no extra package. */
export const feed =
  (lang: Lang): APIRoute =>
  async ({ site }) => {
    const blog = t(lang).blog;
    const link = (path: string) => new URL(path, site).href;
    const items = (await postsIn(lang))
      .map((p) => {
        const url = link(postPath(p));
        return `    <item>
      <title>${escape(p.data.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escape(p.data.description)}</description>
      <pubDate>${p.data.date.toUTCString()}</pubDate>
    </item>`;
      })
      .join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escape(`${blog.title} · ${profile.name}`)}</title>
    <link>${link(localePath(lang, '/blog/'))}</link>
    <description>${escape(blog.description)}</description>
    <language>${locales[lang].html}</language>
${items}
  </channel>
</rss>
`;
    return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
  };
