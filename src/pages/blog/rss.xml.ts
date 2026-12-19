import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { profile } from '../../data/profile';
import { blog } from '../../data/blog';

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// A plain RSS 2.0 feed, so the blog needs no extra package.
export const GET: APIRoute = async ({ site }) => {
  const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf(),
  );
  const link = (path: string) => new URL(path, site).href;
  const items = posts
    .map((p) => {
      const url = link(`/blog/${p.id}/`);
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
    <link>${link('/blog/')}</link>
    <description>${escape(blog.description)}</description>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
