// The pages of the site in menu order. Texts are in src/i18n/, under header.nav.
import type { Dict } from '../i18n/en';
import type { Track } from './session';

export type NavKey = keyof Dict['header']['nav'];
export const pages: { key: NavKey; href: string; track?: Track }[] = [
  { key: 'software', href: '/#experience', track: 'code' },
  { key: 'sound', href: '/sound-engineer/', track: 'sound' },
  { key: 'music', href: '/music/', track: 'music' },
  { key: 'blog', href: '/blog/', track: 'words' },
  { key: 'contact', href: '/#contact' },
];
