import { describe, it, expect, vi, beforeEach } from 'vitest';
import { contactService } from './contact.service';
import { httpClient } from '@core/api';

describe('ContactService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('debería enviar correctamente la solicitud de contacto con httpClient', async () => {
    const mockPayload = {
      name: 'Alejandro Test',
      email: 'test@example.com',
      subject: 'Oportunidad Java',
      message: 'Hola, te escribo para una oportunidad laboral.',
    };

    const mockResponse = {
      data: {
        success: true,
        message: 'Mensaje recibido correctamente',
      },
      status: 200,
      statusText: 'OK',
      ok: true,
      headers: new Headers(),
    };

    const postSpy = vi.spyOn(httpClient, 'post').mockResolvedValue(mockResponse);

    const result = await contactService.sendContact(mockPayload);

    expect(postSpy).toHaveBeenCalledWith('/api/contact', mockPayload);
    expect(result.success).toBe(true);
    expect(result.message).toBe('Mensaje recibido correctamente');
  });
});
