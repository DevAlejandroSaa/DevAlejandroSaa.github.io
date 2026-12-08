import path from 'node:path';
import { readJsonFileSync, resolveSiteConfigDir } from '@core/locales/shared.types';
import { MANAGED_PERIODS } from './periods.data';
import type { PeriodDefinition } from './periods.interface';

export function loadManagedPeriods(customContentRoot?: string): PeriodDefinition[] {
  const configDir = resolveSiteConfigDir(customContentRoot);
  const raw = readJsonFileSync<PeriodDefinition[]>(path.join(configDir, 'periods.json'));
  if (!Array.isArray(raw)) {
    return MANAGED_PERIODS;
  }

  const valid = raw.filter(
    (entry): entry is PeriodDefinition =>
      Boolean(entry && typeof entry.id === 'string' && entry.id.trim().length > 0 && entry.label)
  );
  return valid;
}
