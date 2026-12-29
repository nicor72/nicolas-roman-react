// Helpers the blog pages share. The blog texts are in src/i18n/, under blog.
import { getCollection, type CollectionEntry } from 'astro:content';
import { localePath, type Lang } from '../i18n';

export type Post = CollectionEntry<'blog'>;

/** /blog/<file-name>/ for English posts, /es/blog/<file-name>/ for Spanish ones. */
export const postPath = (post: Post) => localePath(post.data.lang, `/blog/${post.id}/`);

const newestFirst = (a: Post, b: Post) => b.data.date.valueOf() - a.data.date.valueOf();

export const publishedPosts = async () => (await getCollection('blog', ({ data }) => !data.draft)).sort(newestFirst);

/** Posts written in a language, newest first. */
export const postsIn = async (lang: Lang) => (await publishedPosts()).filter((p) => p.data.lang === lang);

/**
 * What the blog index in a language lists: its own posts, plus posts in the other
 * language that have no translation yet (shown with their language next to the date).
 */
export async function postsListedIn(lang: Lang) {
  const all = await publishedPosts();
  return all.filter((p) => p.data.lang === lang || !hasTwin(p, all, lang));
}

function hasTwin(post: Post, all: Post[], lang: Lang) {
  return !!post.data.key && all.some((p) => p.data.lang === lang && p.data.key === post.data.key);
}

/** The same post in each language it exists in, for the language switch and hreflang. */
export function translationsOf(post: Post, all: Post[]): Partial<Record<Lang, string>> {
  const twins = post.data.key ? all.filter((p) => p.data.key === post.data.key) : [post];
  return Object.fromEntries(twins.map((p) => [p.data.lang, postPath(p)]));
}

/** Whole minutes to read a post at 200 words a minute, at least one. Code counts as words. */
export const minutesToRead = (post: Post) => Math.max(1, Math.round((post.body ?? '').split(/\s+/).length / 200));
