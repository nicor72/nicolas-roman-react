/** Swaps a still (Embed.astro) for its player when it is clicked, already playing. */
const autoplay = (href: string) => {
  const url = new URL(href);
  url.searchParams.set(url.hostname.includes('soundcloud') ? 'auto_play' : 'autoplay', url.hostname.includes('soundcloud') ? 'true' : '1');
  return url.href;
};

export function initEmbeds(): void {
  document.querySelectorAll<HTMLAnchorElement>('a[data-embed]').forEach((link) => {
    link.addEventListener('click', (event) => {
      // Open in a new tab or window as with any other link.
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const frame = document.createElement('iframe');
      frame.className = link.className;
      frame.src = autoplay(link.href);
      frame.title = link.dataset.title ?? '';
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.allowFullscreen = true;
      link.replaceWith(frame);
      frame.focus();
    });
  });
}
