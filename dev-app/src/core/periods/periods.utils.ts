import type { Locale } from '@core/types/portfolio.types';
import { MANAGED_PERIODS } from './periods.data';
import type {
  BilingualPeriodTab,
  ExperiencePeriodTarget,
  PeriodDefinition,
  ResolvedPeriodOption,
} from './periods.interface';

const YEAR_REGEX = /\b(19\d{2}|20\d{2})\b/g;
const ONGOING_REGEX = /\b(presente|actualidad|actual|present|current)\b/i;

function buildYearRange(startYear: number, endYear: number): number[] {
  const min = Math.min(startYear, endYear);
  const max = Math.max(startYear, endYear);
  const years: number[] = [];
  for (let y = min; y <= max; y += 1) {
    years.push(y);
  }
  return years;
}

export function extractYearsFromText(text?: string): number[] {
  if (!text) return [];
  const matches = text.match(YEAR_REGEX);
  const unique = new Set<number>();
  if (matches) {
    for (const raw of matches) {
      unique.add(Number(raw));
    }
  }
  if (unique.size > 0 && ONGOING_REGEX.test(text)) {
    unique.add(new Date().getFullYear());
  }
  return Array.from(unique).sort((a, b) => a - b);
}

export function formatPeriodDisplay(periodId: string): string {
  return periodId.replace('-', ' – ');
}

export function extractPeriodSortScore(periodOrId: string | PeriodDefinition): number {
  if (typeof periodOrId === 'string') {
    const years = extractYearsFromText(periodOrId);
    if (years.length === 0) return 0;
    const startYear = years[0];
    const endYear = years[years.length - 1];
    return endYear * 10000 + startYear;
  }

  const bounds = resolvePeriodBounds(periodOrId);
  if (bounds.startYear === undefined || bounds.endYear === undefined) return 0;
  return bounds.endYear * 10000 + bounds.startYear;
}

interface PeriodBounds {
  startYear?: number;
  endYear?: number;
  years: number[];
  isExplicitYears: boolean;
  isSingleYear: boolean;
}

export function resolvePeriodBounds(period: PeriodDefinition): PeriodBounds {
  if (Array.isArray(period.years) && period.years.length > 0) {
    const sorted = Array.from(new Set(period.years)).sort((a, b) => a - b);
    return {
      startYear: sorted[0],
      endYear: sorted[sorted.length - 1],
      years: sorted,
      isExplicitYears: true,
      isSingleYear: sorted.length === 1,
    };
  }

  if (period.startYear !== undefined || period.endYear !== undefined) {
    const start = period.startYear ?? period.endYear!;
    const end = period.endYear ?? period.startYear!;
    const min = Math.min(start, end);
    const max = Math.max(start, end);
    return {
      startYear: min,
      endYear: max,
      years: buildYearRange(min, max),
      isExplicitYears: false,
      isSingleYear: min === max,
    };
  }

  const inferred = extractYearsFromText(period.id);
  if (inferred.length === 0) {
    return { years: [], isExplicitYears: false, isSingleYear: false };
  }
  const min = inferred[0];
  const max = inferred[inferred.length - 1];
  return {
    startYear: min,
    endYear: max,
    years: buildYearRange(min, max),
    isExplicitYears: false,
    isSingleYear: min === max,
  };
}

export function resolveExperiencePeriodInfo(exp: ExperiencePeriodTarget): {
  normalizedId: string;
  years: number[];
  startYear?: number;
  endYear?: number;
} {
  const normalizedId = (exp.periodId ?? '').trim().toLowerCase();

  let years: number[] = [];
  if (Array.isArray(exp.years) && exp.years.length > 0) {
    years = Array.from(new Set(exp.years)).sort((a, b) => a - b);
  } else if (typeof exp.year === 'number' && Number.isFinite(exp.year)) {
    years = [exp.year];
  } else {
    const fromId = extractYearsFromText(exp.periodId);
    years = fromId.length > 0 ? fromId : extractYearsFromText(exp.periodLabel);
  }

  if (years.length === 0) {
    return { normalizedId, years: [] };
  }

  return {
    normalizedId,
    years,
    startYear: years[0],
    endYear: years[years.length - 1],
  };
}

export function doesExperienceMatchPeriod(
  exp: ExperiencePeriodTarget,
  period: PeriodDefinition
): boolean {
  const expInfo = resolveExperiencePeriodInfo(exp);
  const defId = period.id.trim().toLowerCase();

  if (expInfo.normalizedId) {
    if (expInfo.normalizedId === defId) return true;
    if (period.aliases?.some((alias) => alias.trim().toLowerCase() === expInfo.normalizedId)) {
      return true;
    }
  }

  const defBounds = resolvePeriodBounds(period);
  if (
    expInfo.startYear === undefined ||
    expInfo.endYear === undefined ||
    defBounds.startYear === undefined ||
    defBounds.endYear === undefined
  ) {
    return false;
  }

  // Período de un único año (ej. "2022"): coincide con cualquier experiencia que abarque ese año
  if (defBounds.isSingleYear) {
    return expInfo.startYear <= defBounds.startYear && defBounds.startYear <= expInfo.endYear;
  }

  // Experiencia de un único año (ej. "2023"): coincide si cae dentro de los años del período
  if (expInfo.startYear === expInfo.endYear) {
    if (defBounds.isExplicitYears) {
      return defBounds.years.includes(expInfo.startYear);
    }
    return defBounds.startYear <= expInfo.startYear && expInfo.startYear <= defBounds.endYear;
  }

  // Ambos son rangos de años: evita falsos positivos en años frontera (ej. 2021-2022 no entra en 2022-2023),
  // pero permite rangos contenedores (ej. 2021-2022 sí entra dentro de 2020-2022)
  return expInfo.startYear >= defBounds.startYear && expInfo.endYear <= defBounds.endYear;
}

export function sortManagedPeriods(
  registry: readonly PeriodDefinition[] = MANAGED_PERIODS
): PeriodDefinition[] {
  return [...registry].sort((a, b) => {
    const orderA = a.order ?? Number.MAX_SAFE_INTEGER;
    const orderB = b.order ?? Number.MAX_SAFE_INTEGER;
    if (orderA !== orderB) return orderA - orderB;

    const scoreDiff = extractPeriodSortScore(b) - extractPeriodSortScore(a);
    if (scoreDiff !== 0) return scoreDiff;
    return a.id.localeCompare(b.id);
  });
}

export function getMatchingPeriodIdsForExperience(
  exp: ExperiencePeriodTarget,
  registry: readonly PeriodDefinition[] = MANAGED_PERIODS
): string[] {
  return sortManagedPeriods(registry)
    .filter((period) => doesExperienceMatchPeriod(exp, period))
    .map((period) => period.id);
}

export function getActivePeriodsForExperiences(
  experiences: readonly ExperiencePeriodTarget[],
  registry: readonly PeriodDefinition[] = MANAGED_PERIODS
): PeriodDefinition[] {
  if (experiences.length === 0) return [];
  return sortManagedPeriods(registry).filter((period) =>
    experiences.some((exp) => doesExperienceMatchPeriod(exp, period))
  );
}

export function buildPeriodOptionsForLocale(
  experiences: readonly ExperiencePeriodTarget[],
  locale: Locale,
  allPeriodsLabel: string,
  registry: readonly PeriodDefinition[] = MANAGED_PERIODS
): ResolvedPeriodOption[] {
  const active = getActivePeriodsForExperiences(experiences, registry);
  return [
    { id: 'all', label: allPeriodsLabel },
    ...active.map((period) => ({
      id: period.id,
      label: period.label[locale],
    })),
  ];
}

export function buildBilingualPeriodTabs(
  experiences: readonly ExperiencePeriodTarget[],
  allLabels: { es: string; en: string },
  registry: readonly PeriodDefinition[] = MANAGED_PERIODS
): BilingualPeriodTab[] {
  const active = getActivePeriodsForExperiences(experiences, registry);
  return [
    { id: 'all', es: allLabels.es, en: allLabels.en },
    ...active.map((period) => ({
      id: period.id,
      es: period.label['es-CL'],
      en: period.label['en-US'],
    })),
  ];
}
