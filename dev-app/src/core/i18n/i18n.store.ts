import { atom } from 'nanostores';
import type { Locale } from '@core/types/portfolio.types';

const STORAGE_KEY = 'portfolio_locale';

function getInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'es-CL';
  const saved = localStorage.getItem(STORAGE_KEY) as Locale | null;
  if (saved === 'es-CL' || saved === 'en-US') {
    return saved;
  }
  const browserLang = navigator.language || '';
  if (browserLang.startsWith('en')) {
    return 'en-US';
  }
  return 'es-CL';
}

export const localeStore = atom<Locale>(getInitialLocale());

export function setLocale(locale: Locale) {
  localeStore.set(locale);
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, locale);
    document.documentElement.lang = locale.startsWith('es') ? 'es' : 'en';
  }
}

export function toggleLocale() {
  const current = localeStore.get();
  const next = current === 'es-CL' ? 'en-US' : 'es-CL';
  setLocale(next);
}
