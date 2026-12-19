// Text for the blog index and the helpers its pages share.
export const blog = {
  title: 'Blog',
  description:
    'Guides and notes by Nicolás Román Hernández on web development, AI tools and the side projects built along the way.',
  intro: 'Guides and notes on web development, AI tools and the side projects I build along the way.',
};

export const languageName = { en: 'English', es: 'Español' } as const;

export function formatDate(date: Date, lang: 'en' | 'es' = 'en') {
  return date.toLocaleDateString(lang === 'es' ? 'es-CL' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
