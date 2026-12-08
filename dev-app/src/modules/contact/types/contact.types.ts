/**
 * DTO exacto esperado por el backend Express:
 * export interface ContactRequestDto {
 *     name: string;
 *     email: string;
 *     subject: string;
 *     message: string;
 * }
 */
export interface ContactRequestDto {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactResponseDto {
  success?: boolean;
  message?: string;
  id?: string;
  [key: string]: unknown;
}
