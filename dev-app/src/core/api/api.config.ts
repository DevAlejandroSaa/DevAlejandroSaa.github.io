/**
 * Configuración centralizada de las APIs y endpoints del portafolio.
 * Apunta por defecto a la API en Render especificada en el archivo .env (CONTACT-API).
 */
declare const __CONTACT_API_URL__: string | undefined;

export const API_CONFIG = {
  BASE_URL:
    (typeof __CONTACT_API_URL__ !== 'undefined' && __CONTACT_API_URL__ ? __CONTACT_API_URL__ : '').trim() ||
    'https://portfolio-contact-api-gy64.onrender.com',
  ENDPOINTS: {
    CONTACT: '/api/contact',
  },
  TIMEOUT_MS: 30000,
};
