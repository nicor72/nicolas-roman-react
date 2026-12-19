# nicolasroman.com

Personal site of Nicolás Román Hernández, built with [Astro](https://astro.build) and TypeScript as a static site, deployed on Netlify.

## Develop

```sh
npm install
npm run dev
```

## Test and build

```sh
npm test        # builds the site and checks SEO basics on the output
npm run build   # static output in dist/
```

Content lives in `src/data/profile.ts`.

## Blog

Posts are Markdown files in `src/content/blog/`. The file name is the URL (`fooocus-colab-agente.md` → `/blog/fooocus-colab-agente/`). Each post starts with:

```yaml
---
title: Post title
description: 80 to 160 characters for search results and link previews.
date: 2026-12-19
lang: es        # en or es
tags: [Astro, IA]
draft: false    # true keeps it out of the site and the feed
---
```

The blog index is `/blog/` and the feed is `/blog/rss.xml`.
