import type { Locale } from '@core/types/portfolio.types';

export type PeriodLabelMap = Record<Locale, string>;

export interface PeriodDefinition {
  /** Identificador único del período (ej. "2022-2023", "2023", "2024-actualidad") */
  id: string;
  /** Etiquetas visibles por idioma en los filtros de Experiencia */
  label: PeriodLabelMap;
  /** Año de inicio o año único del período (opcional; si se omite se deduce desde `id`) */
  startYear?: number;
  /** Año de término del período (opcional; si se omite se iguala a `startYear` o se deduce desde `id`) */
  endYear?: number;
  /** Lista explícita de años individuales que identifican este período */
  years?: number[];
  /** Identificadores `periodId` adicionales que deben asociarse a este período */
  aliases?: string[];
  /** Orden manual opcional (menor valor aparece primero; por defecto ordena del más reciente al más antiguo) */
  order?: number;
}

export interface ExperiencePeriodTarget {
  periodId?: string;
  periodLabel?: string;
  year?: number;
  years?: number[];
}

export interface ResolvedPeriodOption {
  id: string;
  label: string;
}

export interface BilingualPeriodTab {
  id: string;
  es: string;
  en: string;
}
