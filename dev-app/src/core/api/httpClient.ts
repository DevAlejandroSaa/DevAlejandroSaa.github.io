import { API_CONFIG } from './api.config';
import { apiInterceptor } from './interceptor';
import type { RequestOptions, ApiResponse, ApiError } from './api.types';

export class HttpClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_CONFIG.BASE_URL) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
  }

  public setBaseUrl(newUrl: string): void {
    this.baseUrl = newUrl.replace(/\/$/, '');
  }

  public getBaseUrl(): string {
    return this.baseUrl;
  }

  private resolveUrl(endpoint: string, params?: Record<string, string | number | boolean>): string {
    let fullUrl = endpoint;
    if (!endpoint.startsWith('http://') && !endpoint.startsWith('https://')) {
      const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
      fullUrl = `${this.baseUrl}${cleanEndpoint}`;
    }

    if (params) {
      const urlObj = new URL(fullUrl);
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null) {
          urlObj.searchParams.append(key, String(val));
        }
      });
      return urlObj.toString();
    }

    return fullUrl;
  }

  public async request<T = unknown>(
    endpoint: string,
    options: RequestOptions = {}
  ): Promise<ApiResponse<T>> {
    const { timeout = API_CONFIG.TIMEOUT_MS, params, body, ...fetchOptions } = options;
    const resolvedUrl = this.resolveUrl(endpoint, params);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    let rawBody: BodyInit | undefined = undefined;
    if (body !== undefined && body !== null) {
      if (typeof body === 'string' || body instanceof FormData || body instanceof Blob) {
        rawBody = body;
      } else {
        rawBody = JSON.stringify(body);
      }
    }

    const initialConfig: RequestInit & { url: string } = {
      ...fetchOptions,
      url: resolvedUrl,
      body: rawBody,
      signal: controller.signal,
    };

    let processedConfig: RequestInit & { url: string };
    try {
      processedConfig = await apiInterceptor.applyRequestInterceptors(initialConfig);
    } catch (err) {
      clearTimeout(timeoutId);
      throw err;
    }

    try {
      const response = await fetch(processedConfig.url, {
        method: processedConfig.method || 'GET',
        headers: processedConfig.headers,
        body: processedConfig.body,
        signal: processedConfig.signal,
        mode: processedConfig.mode || 'cors',
        credentials: processedConfig.credentials,
      });

      clearTimeout(timeoutId);
      return await apiInterceptor.applyResponseInterceptors<T>(response, processedConfig);
    } catch (error: unknown) {
      clearTimeout(timeoutId);

      const errObj = error as { name?: string; message?: string };
      const isTimeout = errObj.name === 'AbortError';
      const isNetworkError = errObj.name === 'TypeError' || !isTimeout;

      const normalizedError: ApiError = {
        status: isTimeout ? 408 : 0,
        message: isTimeout
          ? 'Tiempo de espera agotado al conectar con el servidor (timeout)'
          : errObj.message || 'Error de red o conexión al servidor',
        isTimeout,
        isNetworkError,
        details: error,
      };

      return await apiInterceptor.applyErrorInterceptors(normalizedError, processedConfig);
    }
  }

  public get<T = unknown>(endpoint: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  public post<T = unknown, B = unknown>(
    endpoint: string,
    body?: B,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'POST', body });
  }

  public put<T = unknown, B = unknown>(
    endpoint: string,
    body?: B,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'PUT', body });
  }

  public delete<T = unknown>(endpoint: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  }
}

export const httpClient = new HttpClient();
