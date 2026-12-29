/**
 * Light and dark mode. With nothing saved the page follows the device (prefers-color-scheme);
 * the switch saves the visitor's choice in localStorage and sets data-theme on <html>.
 * The head of every page runs a small inline copy of `applySaved` before painting, so the page
 * never flashes in the wrong mode.
 */
export type Theme = 'light' | 'dark';
export const STORAGE_KEY = 'theme';
export const THEME_COLORS: Record<Theme, string> = { dark: '#131a26', light: '#d5dce0' };

export function parseTheme(value: string | null | undefined): Theme | null {
  return value === 'light' || value === 'dark' ? value : null;
}

/** The mode on screen now: the saved choice, or else the device's. */
export function currentTheme(saved: Theme | null, deviceIsDark: boolean): Theme {
  return saved ?? (deviceIsDark ? 'dark' : 'light');
}

export function otherTheme(theme: Theme): Theme {
  return theme === 'dark' ? 'light' : 'dark';
}

function readSaved(): Theme | null {
  try {
    return parseTheme(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null; // Storage can be blocked; then the page just follows the device.
  }
}

function apply(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  // Pages with a coloured panel keep its colour in the browser bar in both modes, so their tag has no media.
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"][media]').forEach((m) => {
    m.content = THEME_COLORS[theme];
  });
}

export function initThemeSwitch(button: HTMLButtonElement): void {
  const device = matchMedia('(prefers-color-scheme: dark)');
  const label = () => {
    const shown = currentTheme(readSaved(), device.matches);
    const text = shown === 'dark' ? button.dataset.toLight : button.dataset.toDark;
    if (text) {
      button.setAttribute('aria-label', text);
      button.title = text;
    }
  };
  button.addEventListener('click', () => {
    const next = otherTheme(currentTheme(readSaved(), device.matches));
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* not saved, but the switch still works on this page */
    }
    apply(next);
    label();
  });
  // If the device changes mode and nothing is saved, the page follows; keep the label right.
  device.addEventListener('change', label);
  label();
}
