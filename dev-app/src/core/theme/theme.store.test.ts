import { describe, it, expect, beforeEach } from 'vitest';
import { themeStore, setTheme, toggleTheme, applyTheme } from './theme.store';

describe('theme.store', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
    document.documentElement.removeAttribute('data-theme');
    setTheme('dark');
  });

  it('debería inicializarse con tema dark por defecto', () => {
    expect(themeStore.get()).toBe('dark');
  });

  it('debería cambiar el tema a light y sincronizar el DOM', () => {
    setTheme('light');
    expect(themeStore.get()).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(localStorage.getItem('portfolio_theme')).toBe('light');
  });

  it('debería alternar entre dark y light al llamar a toggleTheme()', () => {
    setTheme('dark');
    toggleTheme();
    expect(themeStore.get()).toBe('light');

    toggleTheme();
    expect(themeStore.get()).toBe('dark');
  });

  it('applyTheme debería añadir o quitar la clase dark', () => {
    applyTheme('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    applyTheme('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });
});
