/** On a blog post: marks the chapter being read in the side list and adds a copy button to each code block. */
export function initPost(): void {
  const prose = document.querySelector<HTMLElement>('.prose');
  if (!prose) return;

  const links = [...document.querySelectorAll<HTMLAnchorElement>('.chapters a')];
  const heads = links.map((l) => document.getElementById(decodeURIComponent(l.hash.slice(1))));
  const mark = () => {
    let current = -1;
    heads.forEach((h, i) => h && h.getBoundingClientRect().top < innerHeight * 0.35 && (current = i));
    links.forEach((l, i) => (i === current ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')));
  };
  let waiting = false;
  addEventListener('scroll', () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => {
      waiting = false;
      mark();
    });
  }, { passive: true });
  mark();

  const { copy = '', copied = '' } = prose.dataset;
  prose.querySelectorAll('pre').forEach((pre) => {
    const box = document.createElement('div');
    box.className = 'code';
    pre.replaceWith(box);
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = copy;
    const said = document.createElement('span');
    said.className = 'visually-hidden';
    said.setAttribute('role', 'status');
    box.append(pre, button, said);
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(pre.innerText);
      } catch {
        return; // Without permission to copy, the text can still be selected.
      }
      button.textContent = said.textContent = copied;
      setTimeout(() => {
        button.textContent = copy;
        said.textContent = '';
      }, 1800);
    });
  });
}
