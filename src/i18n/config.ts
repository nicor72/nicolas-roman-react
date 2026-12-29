// Languages of the site and the helpers to move between them.
// English lives at the root (/music/) and Spanish under /es/ (/es/music/).
export const languages = ['en', 'es'] as const;
export type Lang = (typeof languages)[number];
export const defaultLang: Lang = 'en';

/** The language of a page, from Astro.currentLocale. */
export function langOf(locale: string | undefined): Lang {
  return locale === 'es' ? 'es' : 'en';
}

export const otherLang = (lang: Lang): Lang => (lang === 'es' ? 'en' : 'es');

/** Codes for <html lang>, Open Graph and the sitemap. */
export const locales: Record<Lang, { html: string; og: string; name: string; short: string }> = {
  en: { html: 'en', og: 'en_US', name: 'English', short: 'EN' },
  es: { html: 'es', og: 'es_CL', name: 'Español', short: 'ES' },
};

/** "/music/" in a language: "/music/" for English, "/es/music/" for Spanish. */
export function localePath(lang: Lang, path: string): string {
  const clean = stripLang(path);
  return lang === defaultLang ? clean : `/${lang}${clean === '/' ? '/' : clean}`;
}

/** "/es/music/" → "/music/". */
export function stripLang(path: string): string {
  const stripped = path.replace(/^\/es(?=\/|$)/, '');
  return stripped === '' ? '/' : stripped;
}

/** The same page in every language, for pages whose address only differs by the /es/ prefix. */
export function samePageIn(path: string): Partial<Record<Lang, string>> {
  return { en: localePath('en', path), es: localePath('es', path) };
}

// Dates are written by hand, so both languages read the same on every machine.
export const months: Record<Lang, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
};

const parts = (iso: string) => iso.split('-').map(Number) as [number, number, number?];

/** "2021-12" → "Dec 2021" or "dic 2021". */
export function monthYear(iso: string, lang: Lang): string {
  const [y, m] = parts(iso);
  return `${months[lang][m - 1]} ${y}`;
}

/** "2026-12-11" → "Dec 11, 2026" or "11 dic 2026". With an end in the same month: "Sep 17–20, 2026" or "17–20 sep 2026". */
export function dayDate(iso: string, lang: Lang, endIso?: string): string {
  const [y, m, d] = parts(iso);
  const days = endIso ? `${d}–${parts(endIso)[2]}` : `${d}`;
  return lang === 'es' ? `${days} ${months.es[m - 1]} ${y}` : `${months.en[m - 1]} ${days}, ${y}`;
}

/** A Date (from a blog post) in the same style as dayDate. */
export function formatDate(date: Date, lang: Lang): string {
  return dayDate(date.toISOString().slice(0, 10), lang);
}

/** A span of months in words: 59 → "4 years 11 months" or "4 años 11 meses". */
export function duration(months: number, lang: Lang): string {
  const words = lang === 'es' ? { y: ['año', 'años'], m: ['mes', 'meses'] } : { y: ['year', 'years'], m: ['month', 'months'] };
  const part = (n: number, [one, many]: string[]) => (n ? `${n} ${n === 1 ? one : many}` : '');
  return [part(Math.floor(months / 12), words.y), part(months % 12, words.m)].filter(Boolean).join(' ');
}
