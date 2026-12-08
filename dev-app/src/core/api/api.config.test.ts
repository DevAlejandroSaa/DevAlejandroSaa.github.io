import { describe, it, expect } from 'vitest';
import { API_CONFIG } from './api.config';

describe('API_CONFIG', () => {
  it('debería apuntar por defecto al endpoint base en Render', () => {
    expect(API_CONFIG.BASE_URL).toContain('portfolio-contact-api-gy64.onrender.com');
  });

  it('debería definir el endpoint correcto para el formulario de contacto', () => {
    expect(API_CONFIG.ENDPOINTS.CONTACT).toBe('/api/contact');
  });

  it('debería tener un timeout razonable de 30 segundos', () => {
    expect(API_CONFIG.TIMEOUT_MS).toBe(30000);
  });
});
