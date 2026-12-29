// Sound work, as listed on vimeo.com/nicor72. Titles are kept as published, in Spanish.
// Dates are "YYYY-MM"; the page texts and group headings are in src/i18n/, under sound.
import type { Dict } from '../i18n/en';
export interface Clip {
  id: string;
  title: string;
  date: string;
  length: string;
}

export const sound = {
  vimeo: 'https://vimeo.com/nicor72',
};

export const featured: Clip[] = [
  { id: '135477508', title: 'Diseño sonoro escena de ficción', date: '2015-08', length: '0:43' },
  { id: '129723053', title: 'Cine negro (grabación y mezcla de Foleys y ambientes)', date: '2015-06', length: '1:30' },
  { id: '131906367', title: 'Extracto Alejandro Yaques en Boris Club (Sonido directo y Postproducción )', date: '2015-06', length: '1:35' },
  { id: '97950452', title: 'LaNacion (Ambientes, Foleys y FXs)', date: '2014-06', length: '1:17' },
];

export const groups: { key: keyof Dict['sound']['groups']; clips: Clip[] }[] = [
  {
    key: 'post',
    clips: [
      { id: '137640181', title: 'subtes con musica', date: '2015-08', length: '2:32' },
      { id: '137281585', title: 'subtes solo ambientes', date: '2015-08', length: '2:32' },
      { id: '136053367', title: 'Arpa y armónica', date: '2015-08', length: '1:21' },
      { id: '133861010', title: '1406 Tinturas Fantasía - Buenos Aires', date: '2015-07', length: '0:35' },
      { id: '97658312', title: 'Bicicleta (Ambientes y Foleys)', date: '2014-06', length: '0:23' },
      { id: '97657941', title: 'Billar (Ambientes,Foleys y FXs)', date: '2014-06', length: '0:22' },
      { id: '97653739', title: 'Jeep (Solo Ambientes)', date: '2014-06', length: '0:34' },
    ],
  },
  {
    key: 'location',
    clips: [
      { id: '132843250', title: 'Extracto 2 Alejandro Yaques en Boris Club (Sonido directo y Post-producción)', date: '2015-07', length: '2:17' },
      { id: '129783776', title: 'Extracto boda Paula e Ivan (Sonido Directo)', date: '2015-06', length: '1:52' },
    ],
  },
  {
    key: 'radio',
    clips: [
      { id: '129691204', title: 'Locucion Radial ocupación Israeli en Palestina.', date: '2015-06', length: '1:44' },
      { id: '129686312', title: 'Locucion Radial asesinato de estudiante Manuel Gutierrez.', date: '2015-06', length: '1:44' },
      { id: '77564199', title: 'Entrevista Acampe malvinas cordoba contra monsanto', date: '2013-10', length: '7:55' },
      { id: '75343174', title: 'Vuelve motin', date: '2013-09', length: '1:03' },
      { id: '75343173', title: 'Spot motin en el aula 1', date: '2013-09', length: '0:24' },
      { id: '75343171', title: 'Spot motin en el aula 2', date: '2013-09', length: '0:54' },
      { id: '73960483', title: 'Resumen jornada Criminalización de la pobreza: Gatillo Fácil en Latinoamérica', date: '2013-09', length: '6:42' },
      { id: '73155354', title: 'Criminalización de la pobreza', date: '2013-08', length: '35:15' },
    ],
  },
];

/** "35:15" → 2115 */
export const seconds = (length: string) => length.split(':').reduce((sum, n) => sum * 60 + Number(n), 0);
