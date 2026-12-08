import { describe, expect, it } from 'vitest';
import {
  MANAGED_PERIODS,
  buildBilingualPeriodTabs,
  buildPeriodOptionsForLocale,
  doesExperienceMatchPeriod,
  getActivePeriodsForExperiences,
  getMatchingPeriodIdsForExperience,
  type PeriodDefinition,
} from './index';

describe('Core Periods Management', () => {
  it('identifica exactamente cada experiencia en su período correspondiente sin falsos positivos por año frontera', () => {
    const actis = { periodId: '2022-2023', periodLabel: 'Septiembre 2022 – Diciembre 2023' };
    const everisFullstack = { periodId: '2021-2022', periodLabel: 'Marzo 2021 – Febrero 2022' };
    const everisIntern = { periodId: '2020-2021', periodLabel: 'Diciembre 2020 – Febrero 2021' };

    expect(getMatchingPeriodIdsForExperience(actis, MANAGED_PERIODS)).toEqual(['2022-2023']);
    expect(getMatchingPeriodIdsForExperience(everisFullstack, MANAGED_PERIODS)).toEqual(['2021-2022']);
    expect(getMatchingPeriodIdsForExperience(everisIntern, MANAGED_PERIODS)).toEqual(['2020-2021']);
  });

  it('solo carga períodos del registro que tengan al menos una experiencia coincidente', () => {
    const registryWithUnused: PeriodDefinition[] = [
      { id: '2025-2026', label: { 'es-CL': '2025 – 2026', 'en-US': '2025 – 2026' }, startYear: 2025, endYear: 2026 },
      ...MANAGED_PERIODS,
      { id: '2018-2019', label: { 'es-CL': '2018 – 2019', 'en-US': '2018 – 2019' }, startYear: 2018, endYear: 2019 },
    ];

    const experiences = [
      { periodId: '2022-2023', periodLabel: 'Septiembre 2022 – Diciembre 2023' },
      { periodId: '2020-2021', periodLabel: 'Diciembre 2020 – Febrero 2021' },
    ];

    const activeIds = getActivePeriodsForExperiences(experiences, registryWithUnused).map((p) => p.id);
    expect(activeIds).toEqual(['2022-2023', '2020-2021']);
  });

  it('asocia experiencias identificando el año en periodLabel o año único dentro de un período configurado', () => {
    const singleYearPeriod: PeriodDefinition = {
      id: '2022',
      label: { 'es-CL': 'Año 2022', 'en-US': 'Year 2022' },
      startYear: 2022,
      endYear: 2022,
    };
    const rangePeriod: PeriodDefinition = {
      id: 'etapa-cloud',
      label: { 'es-CL': 'Etapa Cloud (2022-2023)', 'en-US': 'Cloud Era (2022-2023)' },
      startYear: 2022,
      endYear: 2023,
    };

    const expOnlyLabel = { periodId: 'custom-actis', periodLabel: 'Marzo 2023 – Octubre 2023' };
    const expSpanning2022 = { periodId: '2021-2022', periodLabel: 'Marzo 2021 – Febrero 2022' };

    expect(doesExperienceMatchPeriod(expOnlyLabel, rangePeriod)).toBe(true);
    expect(doesExperienceMatchPeriod(expSpanning2022, singleYearPeriod)).toBe(true);
    expect(doesExperienceMatchPeriod(expOnlyLabel, singleYearPeriod)).toBe(false);
  });

  it('construye opciones por idioma y tabs bilingües respetando etiquetas personalizadas y eliminaciones', () => {
    const customRegistry: PeriodDefinition[] = [
      {
        id: '2022-2023',
        label: { 'es-CL': '2022 – 2023 (ACTIS)', 'en-US': '2022 – 2023 (ACTIS)' },
        startYear: 2022,
        endYear: 2023,
      },
    ];
    const experiences = [
      { periodId: '2022-2023', periodLabel: 'Septiembre 2022 – Diciembre 2023' },
      { periodId: '2020-2021', periodLabel: 'Diciembre 2020 – Febrero 2021' },
    ];

    expect(buildPeriodOptionsForLocale(experiences, 'es-CL', 'Todos los Períodos', customRegistry)).toEqual([
      { id: 'all', label: 'Todos los Períodos' },
      { id: '2022-2023', label: '2022 – 2023 (ACTIS)' },
    ]);

    expect(
      buildBilingualPeriodTabs(experiences, { es: 'Todos los Períodos', en: 'All Periods' }, customRegistry)
    ).toEqual([
      { id: 'all', es: 'Todos los Períodos', en: 'All Periods' },
      { id: '2022-2023', es: '2022 – 2023 (ACTIS)', en: '2022 – 2023 (ACTIS)' },
    ]);
  });
});
