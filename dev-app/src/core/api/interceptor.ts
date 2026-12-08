import { toast } from '@core/toast';
import type {
  RequestInterceptorFn,
  ResponseInterceptorFn,
  ErrorInterceptorFn,
  ApiResponse,
  ApiError,
} from './api.types';

class InterceptorManager {
  private requestInterceptors: RequestInterceptorFn[] = [];
  private responseInterceptors: ResponseInterceptorFn[] = [];
  private errorInterceptors: ErrorInterceptorFn[] = [];

  constructor() {
    this.registerDefaults();
  }

  public useRequest(interceptor: RequestInterceptorFn): () => void {
    this.requestInterceptors.push(interceptor);
    return () => {
      this.requestInterceptors = this.requestInterceptors.filter((fn) => fn !== interceptor);
    };
  }

  public useResponse(interceptor: ResponseInterceptorFn): () => void {
    this.responseInterceptors.push(interceptor);
    return () => {
      this.responseInterceptors = this.responseInterceptors.filter((fn) => fn !== interceptor);
    };
  }

  public useError(interceptor: ErrorInterceptorFn): () => void {
    this.errorInterceptors.push(interceptor);
    return () => {
      this.errorInterceptors = this.errorInterceptors.filter((fn) => fn !== interceptor);
    };
  }

  public async applyRequestInterceptors(
    config: RequestInit & { url: string }
  ): Promise<RequestInit & { url: string }> {
    let currentConfig = config;
    for (const interceptor of this.requestInterceptors) {
      currentConfig = await interceptor(currentConfig);
    }
    return currentConfig;
  }

  public async applyResponseInterceptors<T>(
    response: Response,
    requestConfig: RequestInit & { url: string }
  ): Promise<ApiResponse<T>> {
    let currentResponse: ApiResponse<T> | null = null;
    for (const interceptor of this.responseInterceptors) {
      currentResponse = (await interceptor(response, requestConfig)) as ApiResponse<T>;
    }
    if (!currentResponse) {
      const data = (await response.json().catch(() => null)) as T;
      return {
        data,
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        headers: response.headers,
      };
    }
    return currentResponse;
  }

  public async applyErrorInterceptors(
    error: ApiError,
    requestConfig: RequestInit & { url: string }
  ): Promise<never> {
    for (const interceptor of this.errorInterceptors) {
      await interceptor(error, requestConfig);
    }
    throw error;
  }

  private registerDefaults(): void {
    // 1. Interceptor de Solicitud por defecto (Headers y serialización)
    this.useRequest((config) => {
      const headers = new Headers(config.headers || {});
      if (!headers.has('Content-Type') && !(config.body instanceof FormData)) {
        headers.set('Content-Type', 'application/json');
      }
      if (!headers.has('Accept')) {
        headers.set('Accept', 'application/json');
      }

      return {
        ...config,
        headers,
      };
    });

    // 2. Interceptor de Respuesta por defecto (Manejo de códigos HTTP)
    this.useResponse(async (response) => {
      let responseBody: unknown = null;
      const contentType = response.headers.get('content-type');

      if (contentType && contentType.includes('application/json')) {
        try {
          responseBody = await response.json();
        } catch {
          responseBody = null;
        }
      } else {
        responseBody = await response.text().catch(() => null);
      }

      if (!response.ok) {
        let errorMessage = `Error HTTP ${response.status}: ${response.statusText}`;

        if (responseBody && typeof responseBody === 'object') {
          const bodyObj = responseBody as Record<string, unknown>;
          if (typeof bodyObj.message === 'string') {
            errorMessage = bodyObj.message;
          } else if (typeof bodyObj.error === 'string') {
            errorMessage = bodyObj.error;
          } else if (Array.isArray(bodyObj.errors) && bodyObj.errors.length > 0) {
            // Manejo de errores de validación (por ejemplo Zod)
            errorMessage = bodyObj.errors.map((e: { message?: string }) => e.message || JSON.stringify(e)).join(', ');
          }
        }

        const apiError: ApiError = {
          status: response.status,
          message: errorMessage,
          details: responseBody,
        };

        throw apiError;
      }

      return {
        data: responseBody,
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        headers: response.headers,
      };
    });

    // 3. Interceptor de Error por defecto (Notificación Toast y formateo)
    this.useError((error) => {
      if (error.isTimeout) {
        toast.error(
          'El servidor tardó en responder. En servidores gratuitos (Render) puede deberse al arranque inicial (cold-start). Por favor intenta de nuevo en unos segundos.',
          'Tiempo de espera excedido'
        );
      } else if (error.isNetworkError) {
        toast.error(
          'No se pudo conectar con el servidor. Revisa tu conexión a internet o la disponibilidad del servicio.',
          'Error de Conexión'
        );
      }

      throw error;
    });
  }
}

export const apiInterceptor = new InterceptorManager();
