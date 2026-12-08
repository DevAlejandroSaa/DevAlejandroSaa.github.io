import { describe, it, expect, beforeEach } from 'vitest';
import { localeStore, setLocale, toggleLocale } from './i18n.store';

describe('i18n.store', () => {
  beforeEach(() => {
    localStorage.clear();
    setLocale('es-CL');
  });

  it('debería establecer el locale en es-CL por defecto', () => {
    expect(localeStore.get()).toBe('es-CL');
  });

  it('debería permitir cambiar el idioma a en-US y persistirlo en localStorage', () => {
    setLocale('en-US');
    expect(localeStore.get()).toBe('en-US');
    expect(localStorage.getItem('portfolio_locale')).toBe('en-US');
    expect(document.documentElement.lang).toBe('en');
  });

  it('toggleLocale() debería alternar correctamente entre idiomas', () => {
    setLocale('es-CL');
    toggleLocale();
    expect(localeStore.get()).toBe('en-US');

    toggleLocale();
    expect(localeStore.get()).toBe('es-CL');
  });
});
