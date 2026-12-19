// Facts that read the same in every language. The texts are in src/i18n/en.ts and src/i18n/es.ts.
import type { Dict } from '../i18n/en';

export interface Role {
  key: keyof Dict['home']['roles'];
  company: string;
  /** "YYYY-MM" */
  start: string;
  end: string;
}

export const profile = {
  name: 'Nicolás Román Hernández',
  url: 'https://nicolasroman.com',
  links: [
    { label: 'LinkedIn', icon: 'linkedin', href: 'https://www.linkedin.com/in/nicolasromanhernandez' },
    { label: 'GitHub', icon: 'github', href: 'https://github.com/nicor72' },
    { label: 'GitLab', icon: 'gitlab', href: 'https://gitlab.com/nicor72' },
  ],
} as const;

export const roles: Role[] = [
  { key: 'mercadolibre', company: 'Mercado Libre', start: '2021-12', end: '2026-10' },
  { key: 'triceps', company: 'Triceps MDA', start: '2020-11', end: '2023-12' },
  { key: 'eclass', company: 'eClass', start: '2017-03', end: '2021-12' },
  { key: 'nidarbox', company: 'NidarBox', start: '2016-01', end: '2019-03' },
];
