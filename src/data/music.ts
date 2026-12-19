// Music outside work. Awatto facts come from the band's 2026 press kit; videos are as listed on youtube.com/@AwattoBanda (titles kept as published).
// Texts that change with the language (bio, places, poster descriptions) are in src/i18n/, under music.
import type { Dict } from '../i18n/en';

export interface Video {
  id: string;
  title: string;
  length: string;
}

export interface Show {
  key: keyof Dict['music']['shows'];
  /** "YYYY-MM-DD"; end is the last day of a run of dates in the same month. */
  date: string;
  end?: string;
  poster: { src: string; width: number; height: number };
}

export const awatto = {
  name: 'Awatto',
  // Newest first. Posters come from Nicolás (Dec 2026); images are resized copies in public/music/.
  shows: [
    { key: 'lpa-2026-12', date: '2026-12-11', poster: { src: '/music/2026-12-11-la-puerta-amarilla.webp', width: 640, height: 906 } },
    { key: 'buenos-aires-2026-09', date: '2026-09-17', end: '2026-09-20', poster: { src: '/music/2026-09-buenos-aires-tour.webp', width: 640, height: 960 } },
    { key: 'sesiones-clandestinas-2026-08', date: '2026-08-06', poster: { src: '/music/2026-08-06-sesiones-clandestinas.webp', width: 640, height: 853 } },
    { key: 'lpa-2026-06', date: '2026-06-26', poster: { src: '/music/2026-06-26-la-puerta-amarilla.webp', width: 640, height: 640 } },
    { key: 'lpa-2025-12', date: '2025-12-17', poster: { src: '/music/2025-12-17-la-puerta-amarilla.webp', width: 640, height: 960 } },
  ] as Show[],
  youtube: 'https://www.youtube.com/@AwattoBanda',
  instagram: 'https://www.instagram.com/awattobanda/',
};

export const featured: Video[] = [
  { id: 'YBc512WhK0c', title: 'AWATTO - CICLO MUERTO | Teaser Oficial', length: '0:31' },
  { id: 'g2-IgvECzII', title: 'Ciclo Nuevo', length: '2:51' },
  { id: '2n7sPv6bWuc', title: 'Awatto - Me resisto - En vivo LPA', length: '3:25' },
  { id: 'hFQcSXsOUyI', title: 'Awatto - Estrechez de corazón ( cover Los Prisioneros ) - En vivo LPA', length: '6:06' },
];

// Other projects. SoundCloud facts are as listed on soundcloud.com/nicolas-roman-h and soundcloud.com/dugongo_project (titles kept as published).
export interface Project {
  key: keyof Dict['music']['projects'];
  name: string;
  formerly?: string;
  player?: string;
  link?: string;
}

const niko = 'https://soundcloud.com/nicolas-roman-h';

export const otherProjects: Project[] = [
  {
    key: 'dugongo',
    name: 'Dugongo',
    player: 'https://soundcloud.com/dugongo_project/sets/submarine',
    link: 'https://soundcloud.com/dugongo_project',
  },
  { key: 'solo', name: 'La última fiesta de los romanos', formerly: 'Romans Last Party', player: niko, link: niko },
];

export const soundcloudPlayer = (url: string) =>
  `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&color=%23ff5500&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&visual=false`;
