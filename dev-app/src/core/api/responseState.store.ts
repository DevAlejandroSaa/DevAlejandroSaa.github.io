import { atom } from 'nanostores';
import { toast } from '@core/toast';
import type { ApiError } from './api.types';

export type ResponseStatus = 'idle' | 'loading' | 'success' | 'error';

export interface ResponseState<T = unknown> {
  status: ResponseStatus;
  data: T | null;
  error: string | null;
  statusCode: number | null;
  isLoading: boolean;
  isSuccess: boolean;
  isError: boolean;
  isIdle: boolean;
  timestamp: number | null;
}

export interface ExecuteOptions<T> {
  successMessage?: string;
  successTitle?: string;
  errorMessage?: string;
  errorTitle?: string;
  onSuccess?: (data: T) => void;
  onError?: (error: Error | ApiError) => void;
}

export function createResponseStateStore<T = unknown>(initialData: T | null = null) {
  const initial: ResponseState<T> = {
    status: 'idle',
    data: initialData,
    error: null,
    statusCode: null,
    isLoading: false,
    isSuccess: false,
    isError: false,
    isIdle: true,
    timestamp: null,
  };

  const store = atom<ResponseState<T>>(initial);

  const setLoading = (): void => {
    store.set({
      ...store.get(),
      status: 'loading',
      isLoading: true,
      isSuccess: false,
      isError: false,
      isIdle: false,
      error: null,
    });
  };

  const setSuccess = (data: T, statusCode: number = 200): void => {
    store.set({
      status: 'success',
      data,
      error: null,
      statusCode,
      isLoading: false,
      isSuccess: true,
      isError: false,
      isIdle: false,
      timestamp: Date.now(),
    });
  };

  const setError = (error: string, statusCode: number = 500): void => {
    store.set({
      ...store.get(),
      status: 'error',
      error,
      statusCode,
      isLoading: false,
      isSuccess: false,
      isError: true,
      isIdle: false,
      timestamp: Date.now(),
    });
  };

  const reset = (): void => {
    store.set(initial);
  };

  const execute = async (
    asyncAction: () => Promise<T>,
    options: ExecuteOptions<T> = {}
  ): Promise<{ data: T | null; error: string | null; ok: boolean }> => {
    setLoading();

    try {
      const result = await asyncAction();
      setSuccess(result);

      if (options.successMessage) {
        toast.success(options.successMessage, options.successTitle);
      }

      options.onSuccess?.(result);
      return { data: result, error: null, ok: true };
    } catch (err: unknown) {
      const apiErr = err as ApiError;
      const errorMsg =
        options.errorMessage ||
        apiErr.message ||
        (err instanceof Error ? err.message : 'Error inesperado al procesar la solicitud');

      const statusCode = apiErr.status || 500;
      setError(errorMsg, statusCode);

      if (options.errorMessage || !apiErr.isTimeout) {
        toast.error(errorMsg, options.errorTitle || 'Error en la solicitud');
      }

      options.onError?.(apiErr);
      return { data: null, error: errorMsg, ok: false };
    }
  };

  return {
    store,
    setLoading,
    setSuccess,
    setError,
    reset,
    execute,
  };
}

/**
 * Gestor de estado de respuestas global para envíos de contacto
 */
export const contactResponseState = createResponseStateStore<{
  message?: string;
  success?: boolean;
}>();
