// Music outside work. Awatto facts come from the band's 2026 press kit; videos are as listed on youtube.com/@AwattoBanda (titles kept as published).
export interface Video {
  id: string;
  title: string;
  length: string;
}

export const music = {
  title: 'Music',
  description:
    'In my free time I play guitar: Awatto, Dugongo and my solo project, La última fiesta de los romanos. Live videos, songs and recent shows.',
  intro:
    'In my free time I play guitar. I play in a few bands and have a solo project, La última fiesta de los romanos. The most active band right now is Awatto.',
};

export const awatto = {
  name: 'Awatto',
  tagline: 'Independent rock from Santiago de Chile',
  bio: [
    'Awatto started in 2023 as a power trio and has played as a four-piece since 2025. The band comes from independence, collective work and a punk spirit, and puts out its songs DIY: playing live, producing its own music and filming it.',
    'In September 2026 the band travelled to Buenos Aires to record live sessions at Estudio ION and Estudios Unísono, produced by Nicolás Parker Pucci, and played Mitos Argentinos in San Telmo.',
  ],
  shows: [
    { date: 'Dec 17, 2025', venue: 'La Puerta Amarilla', place: 'La Reina, Santiago' },
    { date: 'Jun 26, 2026', venue: 'La Puerta Amarilla', place: 'La Reina, Santiago' },
    { date: 'Aug 6, 2026', venue: 'Sesiones Clandestinas', place: 'Cocina Clandestina, Santiago, with Group Therapy' },
    { date: 'Sep 18, 2026', venue: 'Mitos Argentinos', place: 'San Telmo, Buenos Aires' },
  ],
  youtube: 'https://www.youtube.com/@AwattoBanda',
  instagram: 'https://www.instagram.com/awattobanda/',
};

export const featured: Video[] = [
  { id: 'g2-IgvECzII', title: 'Ciclo Nuevo', length: '2:51' },
  { id: '2n7sPv6bWuc', title: 'Awatto - Me resisto - En vivo LPA', length: '3:25' },
  { id: 'hFQcSXsOUyI', title: 'Awatto - Estrechez de corazón ( cover Los Prisioneros ) - En vivo LPA', length: '6:06' },
  { id: '-T0mrAKDMEQ', title: 'Awatto - en vivo LPA 26 Junio 2026 ( Full concert)', length: '1:01:01' },
];

// Other projects. SoundCloud facts are as listed on soundcloud.com/nicolas-roman-h and soundcloud.com/dugongo_project (titles kept as published).
export interface Project {
  name: string;
  formerly?: string;
  role: string;
  text?: string;
  player?: string;
  link?: { label: string; href: string };
}

const niko = 'https://soundcloud.com/nicolas-roman-h';

export const otherProjects: Project[] = [
  {
    name: 'Dugongo',
    role: 'Guitar',
    text: 'Alternative rock from Santiago, Chile. Our album Submarine came out in 2018.',
    player: 'https://soundcloud.com/dugongo_project/sets/submarine',
    link: { label: 'More on SoundCloud', href: 'https://soundcloud.com/dugongo_project' },
  },
  {
    name: 'La última fiesta de los romanos',
    formerly: 'Romans Last Party',
    role: 'Solo project',
    player: niko,
    link: { label: 'More on SoundCloud', href: niko },
  },
];

export const soundcloudPlayer = (url: string) =>
  `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&color=%23ff5500&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&visual=false`;
