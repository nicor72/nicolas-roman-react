import { en, type Dict } from './en';
import { es } from './es';
import type { Lang } from './config';

export * from './config';
export type { Dict };

const dicts: Record<Lang, Dict> = { en, es };

/** The texts of one language: t('es').music.title */
export const t = (lang: Lang): Dict => dicts[lang];
