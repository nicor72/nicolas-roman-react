// Music outside work. Awatto facts come from the band's 2026 press kit; videos are as listed on youtube.com/@AwattoBanda (titles kept as published).
export interface Video {
  id: string;
  title: string;
  length: string;
}

export const music = {
  title: 'Music',
  description:
    'In my free time I play guitar: Awatto, Dugongo, The Maleta and my solo project, La última fiesta de los romanos. Videos, songs and shows.',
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
  members: [
    { name: 'Nicolás Román', role: 'Guitar and backing vocals' },
    { name: 'Rodrigo Mira', role: 'Guitar and vocals' },
    { name: 'Paul Maynard', role: 'Drums' },
    { name: 'Juan Pablo Mira', role: 'Bass and vocals' },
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

export const moreVideos: Video[] = [
  { id: 'YBc512WhK0c', title: 'AWATTO - CICLO MUERTO | Teaser Oficial', length: '0:31' },
  { id: 'mLLEWzfVr0s', title: 'Awatto - Déjame - En vivo LPA', length: '4:32' },
  { id: 'tQATiTaAGZ0', title: 'Awatto - Ven - En vivo LPA', length: '4:06' },
  { id: 'umu1HUpgoWs', title: 'Awatto - Respira y recuerda - En vivo LPA', length: '5:02' },
  { id: 'RTOIXtGcrrk', title: 'Awatto - No mires atrás - En vivo LPA', length: '4:28' },
  { id: '2kmxINEHvJE', title: 'Awatto - Arcos de piedra pt1 - En vivo LPA', length: '3:37' },
  { id: '-GM9sXMexn8', title: 'Awatto - Instinto - En vivo LPA', length: '4:30' },
  { id: 'g-KrTfMTi6U', title: 'Awatto - Pantera - En vivo LPA', length: '5:33' },
  { id: 'v0kv2fcwU4o', title: 'Awatto - Ya es tarde - En vivo LPA', length: '4:31' },
];

// Other projects. SoundCloud facts are as listed on soundcloud.com/nicolas-roman-h and soundcloud.com/dugongo_project (titles kept as published).
export interface Track {
  title: string;
  href: string;
}

export interface Project {
  name: string;
  formerly?: string;
  role: string;
  text: string;
  player?: string;
  link?: { label: string; href: string };
  tracks?: Track[];
}

const niko = 'https://soundcloud.com/nicolas-roman-h';

export const otherProjects: Project[] = [
  {
    name: 'La última fiesta de los romanos',
    formerly: 'Romans Last Party',
    role: 'Solo project',
    text: 'My own songs. It started in English as Romans Last Party and now goes by its Spanish name. New songs are on the way. My older home recordings are on SoundCloud as NiKo´S.',
    player: niko,
    link: { label: 'NiKo´S on SoundCloud', href: niko },
    tracks: [
      ['Through The Eye', 'through-the-eye'],
      ['Tormenta Calma', 'tormenta-calma'],
      ['Caja De Auroras', 'caja-de-auroras'],
      ['Nacemos Muertos', 'nacemos-muertos'],
      ['Alicia', 'alicia'],
      ['IRA', 'ira'],
      ['Raices', 'raices'],
      ['Dolar Blue', 'kastro'],
      ['Vaca Muerta', 'vaca-muerta'],
    ].map(([title, slug]) => ({ title, href: `${niko}/${slug}` })),
  },
  {
    name: 'Dugongo',
    role: 'Guitar',
    text: 'Alternative rock from Santiago, Chile. Our album Submarine came out in 2018.',
    player: 'https://soundcloud.com/dugongo_project/sets/submarine',
    link: { label: 'Dugongo on SoundCloud', href: 'https://soundcloud.com/dugongo_project' },
  },
  {
    name: 'The Maleta',
    role: 'Guitar',
    text: 'A rock band from 2017. We recorded a set of demos, which are not published yet.',
  },
];

export const soundcloudPlayer = (url: string) =>
  `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&color=%23ff5500&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&visual=false`;
