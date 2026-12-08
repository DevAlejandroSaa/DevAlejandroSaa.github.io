import { atom } from 'nanostores';
import type { Theme } from '@core/types/portfolio.types';

const STORAGE_KEY = 'portfolio_theme';

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'dark';
  const saved = localStorage.getItem(STORAGE_KEY) as Theme | null;
  if (saved === 'light' || saved === 'dark') {
    return saved;
  }
  return 'dark'; // Defaulting to dark as requested with signature amber typography
}

export const themeStore = atom<Theme>(getInitialTheme());

export function applyTheme(theme: Theme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const body = document.body;

  if (theme === 'dark') {
    root.classList.add('dark');
    if (body) body.classList.add('dark');
    root.setAttribute('data-theme', 'dark');
  } else {
    root.classList.remove('dark');
    if (body) body.classList.remove('dark');
    root.setAttribute('data-theme', 'light');
  }
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch (e) {
    // ignore
  }
}

export function setTheme(theme: Theme) {
  themeStore.set(theme);
  applyTheme(theme);
}

export function toggleTheme() {
  const current = themeStore.get();
  const next = current === 'dark' ? 'light' : 'dark';
  setTheme(next);
}

// Initial sync on mount and reactive subscriber
if (typeof window !== 'undefined') {
  applyTheme(themeStore.get());
  themeStore.subscribe((val) => {
    applyTheme(val);
  });
}

