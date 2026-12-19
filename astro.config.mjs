import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://nicolasroman.com',
  integrations: [sitemap({ filter: (page) => !page.includes('/styleguide/') })],
  // Code blocks in blog posts: a dark theme close to the site colors.
  markdown: { shikiConfig: { theme: 'github-dark' } },
});
