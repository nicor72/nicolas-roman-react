// Sound work, as listed on vimeo.com/nicor72. Titles are kept as published.
export interface Clip {
  id: string;
  title: string;
  date: string;
  length: string;
}

export const sound = {
  title: 'Sound Engineer',
  description:
    'Sound work by Nicolás Román Hernández: location sound, sound design and audio post-production in Buenos Aires, 2013 to 2015.',
  intro: 'Location sound and audio post-production, based in Buenos Aires at the time.',
  vimeo: 'https://vimeo.com/nicor72',
};

export const featured: Clip[] = [
  { id: '135477508', title: 'Diseño sonoro escena de ficción', date: 'Aug 2015', length: '0:43' },
  { id: '129723053', title: 'Cine negro (grabación y mezcla de Foleys y ambientes)', date: 'Jun 2015', length: '1:30' },
  { id: '131906367', title: 'Extracto Alejandro Yaques en Boris Club (Sonido directo y Postproducción )', date: 'Jun 2015', length: '1:35' },
  { id: '97950452', title: 'LaNacion (Ambientes, Foleys y FXs)', date: 'Jun 2014', length: '1:17' },
];

export const groups: { heading: string; clips: Clip[] }[] = [
  {
    heading: 'Sound design and post-production',
    clips: [
      { id: '137640181', title: 'subtes con musica', date: 'Aug 2015', length: '2:32' },
      { id: '137281585', title: 'subtes solo ambientes', date: 'Aug 2015', length: '2:32' },
      { id: '136053367', title: 'Arpa y armónica', date: 'Aug 2015', length: '1:21' },
      { id: '133861010', title: '1406 Tinturas Fantasía - Buenos Aires', date: 'Jul 2015', length: '0:35' },
      { id: '97658312', title: 'Bicicleta (Ambientes y Foleys)', date: 'Jun 2014', length: '0:23' },
      { id: '97657941', title: 'Billar (Ambientes,Foleys y FXs)', date: 'Jun 2014', length: '0:22' },
      { id: '97653739', title: 'Jeep (Solo Ambientes)', date: 'Jun 2014', length: '0:34' },
    ],
  },
  {
    heading: 'Location sound',
    clips: [
      { id: '132843250', title: 'Extracto 2 Alejandro Yaques en Boris Club (Sonido directo y Post-producción)', date: 'Jul 2015', length: '2:17' },
      { id: '129783776', title: 'Extracto boda Paula e Ivan (Sonido Directo)', date: 'Jun 2015', length: '1:52' },
    ],
  },
  {
    heading: 'Radio, spots and documentary',
    clips: [
      { id: '129691204', title: 'Locucion Radial ocupación Israeli en Palestina.', date: 'Jun 2015', length: '1:44' },
      { id: '129686312', title: 'Locucion Radial asesinato de estudiante Manuel Gutierrez.', date: 'Jun 2015', length: '1:44' },
      { id: '77564199', title: 'Entrevista Acampe malvinas cordoba contra monsanto', date: 'Oct 2013', length: '7:55' },
      { id: '75343174', title: 'Vuelve motin', date: 'Sep 2013', length: '1:03' },
      { id: '75343173', title: 'Spot motin en el aula 1', date: 'Sep 2013', length: '0:24' },
      { id: '75343171', title: 'Spot motin en el aula 2', date: 'Sep 2013', length: '0:54' },
      { id: '73960483', title: 'Resumen jornada Criminalización de la pobreza: Gatillo Fácil en Latinoamérica', date: 'Sep 2013', length: '6:42' },
      { id: '73155354', title: 'Criminalización de la pobreza', date: 'Aug 2013', length: '35:15' },
    ],
  },
];
