import { describe, it, expect } from 'vitest';
import { EXPERIENCE_LOCALE } from '@core/locales/experience';

describe('EXPERIENCE_LOCALE Data Integrity', () => {
  it('debe contener las 3 experiencias de Alejandro Saa en orden cronológico inverso con fechas del CV', () => {
    const listEs = EXPERIENCE_LOCALE['es-CL'].items;
    expect(listEs.length).toBe(3);
    expect(listEs[0].companyName).toBe('ACTIS');
    expect(listEs[0].periodLabel).toBe('Septiembre 2022 – Diciembre 2023');
    expect(listEs[1].companyName).toBe('Everis Centers Chile LTDA. (NTT DATA)');
    expect(listEs[1].periodLabel).toBe('Marzo 2021 – Febrero 2022');
    expect(listEs[2].companyName).toBe('Everis Centers Chile LTDA.');
    expect(listEs[2].periodLabel).toBe('Diciembre 2020 – Febrero 2021');
  });

  it('debe calcular los períodos transversales automáticamente a partir de las experiencias cargadas', () => {
    const periods = EXPERIENCE_LOCALE['es-CL'].sectionUI.periods;
    expect(periods.map((p) => p.id)).toEqual(['all', '2022-2023', '2021-2022', '2020-2021']);
  });

  it('cada experiencia debe contener rol, empresa, periodo, labor principal, logro y proyectos', () => {
    ['es-CL', 'en-US'].forEach((localeKey) => {
      const list = EXPERIENCE_LOCALE[localeKey as 'es-CL' | 'en-US'].items;
      list.forEach((exp) => {
        expect(exp.id).toBeTruthy();
        expect(exp.role).toBeTruthy();
        expect(exp.companyName).toBeTruthy();
        expect(exp.periodLabel).toBeTruthy();
        expect(exp.periodId).toBeTruthy();
        expect(exp.mainLabor).toBeTruthy();
        expect(exp.mainAchievement).toBeTruthy();
        expect(exp.mainStack.length).toBeGreaterThan(0);
        expect(exp.projects.length).toBeGreaterThan(0);
        exp.projects.forEach((proj) => {
          expect(proj.id).toBeTruthy();
          expect(proj.tabLabel).toBeTruthy();
          expect(proj.sections.length).toBeGreaterThan(0);
        });
      });
    });
  });

  it('cada proyecto de ACTIS debe exponer sus secciones dinámicas independientes (detalles, problemas/bloqueos, soluciones, stack)', () => {
    const actis = EXPERIENCE_LOCALE['es-CL'].items[0];
    expect(actis.projects).toHaveLength(5);
    const recovery = actis.projects.find((p) => p.id === 'actis-p5-api-recovery');
    expect(recovery?.sections.map((s) => s.kind)).toEqual([
      'details',
      'problems',
      'blockers',
      'solutions',
      'achievements',
      'stack',
    ]);
  });

  it('la práctica profesional debe reflejar Python 2.7 y consolidación de scripts según CV', () => {
    const internship = EXPERIENCE_LOCALE['es-CL'].items[2];
    expect(internship.mainLabor).toContain('Python 2.7');
    expect(internship.mainLabor).not.toContain('KSH');
  });
});
