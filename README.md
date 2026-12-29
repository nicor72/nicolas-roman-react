# nicolasroman.com

Personal site of Nicolás Román Hernández, built with [Astro](https://astro.build) and TypeScript as a static site, deployed on Netlify.

## Develop

```sh
npm install
npm run dev
```

## Test and build

```sh
npm test        # builds the site and checks the output: links, metadata, contrast, spacing, music
npm run build   # static output in dist/
```

Facts that read the same in every language (names, links, dates, video ids) live in `src/data/`. The texts live in `src/i18n/`, one file per language.

## Design

The site is a recording session: every kind of work is a track with its own colour, and time runs from left to right. The living guides are `/styleguide/spacing/` and `/styleguide/components/`.

- **Tokens** (`src/styles/tokens.css`): track colours, day and night, type and the ten steps of space. A test fails on any margin, padding or gap off the scale.
- **Timeline** (`src/components/Timeline.astro`): the career as seven tracks, one bar per year. `src/data/session.ts` places the clips from the dates in `src/data/profile.ts`; `src/scripts/session-music.ts` holds the notes, draws them on the clips and turns them into sound in the browser. There are no audio files, and nothing sounds before the play button.
- **Stretch** (`src/components/Stretch.astro`): titles that fill their column. The widths of the letters are worked out when the site is built, from `src/data/type-metrics.json`, which holds the advance and side space of each letter of Anybody 800 at widths 50, 100 and 150. Changing the font means measuring it again.
- **Embed** (`src/components/Embed.astro`): videos and songs are stills in `public/video/`, named after the video id, and load their player only when clicked. A new video needs its still there.
- **Fonts** (`public/fonts/`): Anybody and Archivo, both under the Open Font License, cut down to Latin letters.
- **Pictures for shared links** are in `public/social/`, 1200 by 630.

## English and Spanish

The site uses Astro's built-in i18n. English is at the root (`/music/`) and Spanish under `/es/` (`/es/music/`). The EN / ES switch in the top bar goes to the same page in the other language.

- `src/i18n/en.ts` and `src/i18n/es.ts` hold every text, under the same keys. A test fails if they drift apart.
- Each page lives in `src/views/`. `src/pages/` and `src/pages/es/` only hold two short files per page that show it.
- The spacing and components guides are only in English.

## Blog

Posts are Markdown files in `src/content/blog/`. The file name is the URL: `/blog/<file>/` for English posts and `/es/blog/<file>/` for Spanish ones (`fooocus-colab-agente.md` → `/es/blog/fooocus-colab-agente/`). Two posts with the same `key` are translations of each other, and the EN / ES switch moves between them. Each post starts with:

```yaml
---
title: Post title
description: 80 to 160 characters for search results and link previews.
date: 2026-12-19
lang: es        # en or es
key: my-post    # optional: the same key on the English and Spanish versions
tags: [Astro, IA]
draft: false    # true keeps it out of the site and the feed
---
```

The blog index is `/blog/` (`/es/blog/` in Spanish) and the feeds are `/blog/rss.xml` and `/es/blog/rss.xml`.
