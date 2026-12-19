import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://nicolasroman.com',
  // English at the root, Spanish under /es/. src/i18n/ holds the text for each language.
  i18n: {
    locales: ['en', 'es'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/styleguide/'),
      // Links each page to its other-language version in the sitemap.
      i18n: { defaultLocale: 'en', locales: { en: 'en', es: 'es' } },
    }),
  ],
  // Code blocks in blog posts: a dark theme close to the site colors.
  markdown: { shikiConfig: { theme: 'github-dark' } },
});
