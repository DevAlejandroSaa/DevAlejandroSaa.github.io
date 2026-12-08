import path from 'node:path';
import type { Locale } from '@core/types/portfolio.types';
import { readJsonFileSync, resolveContentDir } from '../shared.types';
import type { ContactSectionLocale } from './contact.interface';

export function loadContactLocale(
  customContentRoot?: string
): Record<Locale, ContactSectionLocale> {
  const dir = resolveContentDir('contact', customContentRoot);
  const esJson = readJsonFileSync<ContactSectionLocale>(path.join(dir, 'es-CL.json'));
  const enJson = readJsonFileSync<ContactSectionLocale>(path.join(dir, 'en-US.json'));

  const fallback = esJson ?? enJson;
  return {
    'es-CL': esJson ?? (fallback as ContactSectionLocale),
    'en-US': enJson ?? (fallback as ContactSectionLocale),
  };
}
