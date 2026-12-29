// The timeline on the home page: every job, study and band as a clip on a track, by real dates.
// Work comes from profile.ts. Studies, sound and music are known by year only, so those clips fill
// their first and last year. The texts are in src/i18n/, under session.
import type { Dict } from '../i18n/en';
import { roles } from './profile';

/** The colour families of the site: each one marks a kind of work, everywhere it appears. */
export type Track = 'code' | 'sound' | 'music' | 'words' | 'study';
export type LaneKey = keyof Dict['session']['lanes'];
export type ClipKey = keyof Dict['session']['clips'];

export interface Clip {
  key: ClipKey;
  /** Months since the start of the timeline; end is not included. */
  start: number;
  end: number;
  /** Where the clip leads: a page of the site, or a part of the home page. */
  href: string;
}
export interface Lane {
  key: LaneKey;
  track: Track;
  clips: Clip[];
}

export const FIRST_YEAR = 2005;
export const YEARS = 22; // 2005 to the end of 2026
export const MONTHS = YEARS * 12;

/** "2021-12" → months since January of a year. */
export const monthsFrom = (iso: string, year = FIRST_YEAR) => {
  const [y, m] = iso.split('-').map(Number);
  return (y - year) * 12 + (m - 1);
};
/** Whole years, both included: years(2010, 2017). */
const years = (from: number, to: number) => ({ start: (from - FIRST_YEAR) * 12, end: (to - FIRST_YEAR + 1) * 12 });
/** A job, last month included. */
const role = (key: (typeof roles)[number]['key']) => {
  const r = roles.find((x) => x.key === key)!;
  return { key, start: monthsFrom(r.start), end: monthsFrom(r.end) + 1, href: `#${key}` } satisfies Clip;
};

export const lanes: Lane[] = [
  {
    key: 'study',
    track: 'study',
    clips: [
      { key: 'duoc', ...years(2005, 2010), href: '#education' },
      { key: 'una', ...years(2014, 2016), href: '#education' },
    ],
  },
  { key: 'sound', track: 'sound', clips: [{ key: 'sound', ...years(2010, 2017), href: '/sound-engineer/' }] },
  { key: 'nidarbox', track: 'code', clips: [role('nidarbox')] },
  { key: 'eclass', track: 'code', clips: [role('eclass')] },
  { key: 'triceps', track: 'code', clips: [role('triceps')] },
  { key: 'mercadolibre', track: 'code', clips: [role('mercadolibre')] },
  {
    key: 'music',
    track: 'music',
    clips: [
      { key: 'dugongo', ...years(2018, 2018), href: '/music/' },
      { key: 'awatto', ...years(2023, 2026), href: '/music/' },
    ],
  },
];
