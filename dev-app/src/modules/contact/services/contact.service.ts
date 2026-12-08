import { httpClient, API_CONFIG } from '@core/api';
import type { ContactRequestDto, ContactResponseDto } from '../types/contact.types';

export class ContactService {
  /**
   * Envía la solicitud de contacto al backend REST en Render
   * Endpoint: POST /api/contact
   */
  public async sendContact(data: ContactRequestDto): Promise<ContactResponseDto> {
    const response = await httpClient.post<ContactResponseDto, ContactRequestDto>(
      API_CONFIG.ENDPOINTS.CONTACT,
      data
    );
    return response.data;
  }
}

export const contactService = new ContactService();
