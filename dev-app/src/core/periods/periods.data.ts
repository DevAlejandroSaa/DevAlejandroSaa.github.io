import type { PeriodDefinition } from './periods.interface';

/**
 * Registro centralizado de todos los períodos de experiencia.
 * Desde aquí puedes añadir, modificar o eliminar períodos.
 *
 * Comportamiento:
 * - Cada experiencia identifica su año o período (`periodId`, `periodLabel`, `year`, `years`).
 * - Una experiencia solo se carga en los períodos definidos aquí que correspondan.
 * - En la interfaz solo se muestran los períodos que tienen al menos una experiencia coincidente.
 */
export const MANAGED_PERIODS: PeriodDefinition[] = [
  {
    id: '2022-2023',
    label: {
      'es-CL': '2022 – 2023',
      'en-US': '2022 – 2023',
    },
    startYear: 2022,
    endYear: 2023,
  },
  {
    id: '2021-2022',
    label: {
      'es-CL': '2021 – 2022',
      'en-US': '2021 – 2022',
    },
    startYear: 2021,
    endYear: 2022,
  },
  {
    id: '2020-2021',
    label: {
      'es-CL': '2020 – 2021',
      'en-US': '2020 – 2021',
    },
    startYear: 2020,
    endYear: 2021,
  },
];
