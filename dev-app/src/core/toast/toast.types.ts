export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
  title?: string;
  duration?: number;
  createdAt: number;
}

export interface ShowToastOptions {
  type: ToastType;
  message: string;
  title?: string;
  duration?: number;
}
