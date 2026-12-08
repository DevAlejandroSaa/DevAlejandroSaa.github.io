export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  timeout?: number;
  skipErrorToast?: boolean;
  params?: Record<string, string | number | boolean>;
}

export interface ApiResponse<T = unknown> {
  data: T;
  status: number;
  statusText: string;
  ok: boolean;
  headers: Headers;
}

export interface ApiError {
  status: number;
  message: string;
  details?: unknown;
  isNetworkError?: boolean;
  isTimeout?: boolean;
}

export type RequestInterceptorFn = (
  config: RequestInit & { url: string }
) => Promise<RequestInit & { url: string }> | (RequestInit & { url: string });

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ResponseInterceptorFn = (
  response: Response,
  requestConfig: RequestInit & { url: string }
) => Promise<ApiResponse<any>> | ApiResponse<any>;

export type ErrorInterceptorFn = (
  error: ApiError,
  requestConfig: RequestInit & { url: string }
) => Promise<never> | never;
