import { describe, it, expect, beforeEach, vi } from 'vitest';
import { toastsStore, toast, clearToasts, dismissToast } from './toast.store';

describe('toast.store', () => {
  beforeEach(() => {
    clearToasts();
  });

  it('debería inicializarse con un array vacío de toasts', () => {
    expect(toastsStore.get()).toEqual([]);
  });

  it('debería registrar un toast de éxito con su mensaje y título', () => {
    const id = toast.success('Operación completada', 'Éxito', 0);
    const list = toastsStore.get();
    expect(list.length).toBe(1);
    expect(list[0].id).toBe(id);
    expect(list[0].type).toBe('success');
    expect(list[0].message).toBe('Operación completada');
    expect(list[0].title).toBe('Éxito');
  });

  it('debería permitir descartar un toast específico por su ID', () => {
    const id1 = toast.info('Primer mensaje', undefined, 0);
    const id2 = toast.warning('Segundo mensaje', undefined, 0);
    expect(toastsStore.get().length).toBe(2);

    dismissToast(id1);
    const list = toastsStore.get();
    expect(list.length).toBe(1);
    expect(list[0].id).toBe(id2);
  });

  it('debería limpiar todos los toasts con clear()', () => {
    toast.error('Error 1', undefined, 0);
    toast.error('Error 2', undefined, 0);
    expect(toastsStore.get().length).toBe(2);

    toast.clear();
    expect(toastsStore.get().length).toBe(0);
  });
});
