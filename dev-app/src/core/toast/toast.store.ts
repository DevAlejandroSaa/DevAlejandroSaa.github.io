import { atom } from 'nanostores';
import type { ToastItem, ShowToastOptions, ToastType } from './toast.types';

export const toastsStore = atom<ToastItem[]>([]);

export const showToast = ({
  type,
  message,
  title,
  duration = 5000,
}: ShowToastOptions): string => {
  const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const newItem: ToastItem = {
    id,
    type,
    message,
    title,
    duration,
    createdAt: Date.now(),
  };

  toastsStore.set([...toastsStore.get(), newItem]);

  if (duration > 0) {
    setTimeout(() => {
      dismissToast(id);
    }, duration);
  }

  return id;
};

export const dismissToast = (id: string): void => {
  toastsStore.set(toastsStore.get().filter((t) => t.id !== id));
};

export const clearToasts = (): void => {
  toastsStore.set([]);
};

export const toast = {
  success: (message: string, title?: string, duration?: number) =>
    showToast({ type: 'success', message, title, duration }),
  error: (message: string, title?: string, duration?: number) =>
    showToast({ type: 'error', message, title, duration }),
  info: (message: string, title?: string, duration?: number) =>
    showToast({ type: 'info', message, title, duration }),
  warning: (message: string, title?: string, duration?: number) =>
    showToast({ type: 'warning', message, title, duration }),
  dismiss: dismissToast,
  clear: clearToasts,
};
