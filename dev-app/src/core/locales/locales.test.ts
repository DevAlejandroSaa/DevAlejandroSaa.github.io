import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  ABOUT_LOCALE,
  CONTACT_LOCALE,
  EDUCATION_LOCALE,
  EXPERIENCE_LOCALE,
  MORE_ABOUT_ME_LOCALE,
  PROJECTS_LOCALE,
  SITE_CONFIG,
  SITE_LOCALE,
  STACK_LOCALE,
  loadEducationLocale,
  loadExperienceLocale,
  loadMoreAboutMeLocale,
  loadProjectsLocale,
  loadSiteConfig,
  loadSiteLocale,
  loadStackLocale,
} from './index';
import { SOCIAL_LINKS } from '@core/constants/portfolio.data';
import { loadManagedPeriods } from '@core/periods/periods.loader';

const tempDirs: string[] = [];

function makeTempContentRoot(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-content-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('Core Locales & public/site JSON Loader Integrity', () => {
  it('mantiene únicamente contenido y UI interna en los JSON de locale (sin nombres ni títulos de secciones)', () => {
    const bundles = [
      ABOUT_LOCALE,
      EXPERIENCE_LOCALE,
      EDUCATION_LOCALE,
      PROJECTS_LOCALE,
      STACK_LOCALE,
      MORE_ABOUT_ME_LOCALE,
      CONTACT_LOCALE,
    ];

    for (const bundle of bundles) {
      expect((bundle['es-CL'] as unknown as Record<string, unknown>).section).toBeUndefined();
      expect((bundle['en-US'] as unknown as Record<string, unknown>).section).toBeUndefined();
    }
  });

  it('ABOUT_LOCALE combina elementos transversales con la plantilla editable en es-CL y en-US', () => {
    expect(ABOUT_LOCALE['es-CL'].greeting).toBe('Hola, soy');
    expect(ABOUT_LOCALE['en-US'].greeting).toBe('Hello, I am');
    expect(ABOUT_LOCALE['es-CL'].fullName).toBe('Alejandro Saa Silva');
    expect(ABOUT_LOCALE['es-CL'].avatarImage).toBe('/assets/images/profile-avatar.jpg');
    expect(SITE_CONFIG.cv['es-CL'].filePath).toBe('/cv/es-CL/');
    expect(SITE_CONFIG.cv['en-US'].filePath).toBe('/cv/en-US/');
    expect(SITE_CONFIG.cv['es-CL'].fileName).toBeUndefined();
    expect(SITE_CONFIG.cv['en-US'].fileName).toBeUndefined();
    expect(ABOUT_LOCALE['es-CL'].social.cvFilePath).toMatch(/^\/cv\/es-CL\/.+\.pdf$/);
    expect(ABOUT_LOCALE['en-US'].social.cvFilePath).toMatch(/^\/cv\/en-US\/.+\.pdf$/);
    expect(ABOUT_LOCALE['es-CL'].social.cvFileName).toBe(ABOUT_LOCALE['en-US'].social.cvFileName);
    expect(ABOUT_LOCALE['es-CL'].kicker).toBe('Acerca de mí');
    expect(ABOUT_LOCALE['es-CL'].bio).toContain('más de dos años');
    expect(ABOUT_LOCALE['es-CL'].highlights).toHaveLength(3);
    expect(ABOUT_LOCALE['en-US'].highlights).toHaveLength(3);
  });

  it('EXPERIENCE_LOCALE carga 3 empresas desde carpetas con archivos idioma-periodo y calcula periodos transversales', () => {
    const es = EXPERIENCE_LOCALE['es-CL'];
    const en = EXPERIENCE_LOCALE['en-US'];

    expect(es.items).toHaveLength(3);
    expect(en.items).toHaveLength(3);
    expect(es.items.map((i) => i.periodId)).toEqual(['2022-2023', '2021-2022', '2020-2021']);
    expect(es.sectionUI.periods.map((p) => p.id)).toEqual([
      'all',
      '2022-2023',
      '2021-2022',
      '2020-2021',
    ]);

    const tmpRoot = makeTempContentRoot();
    const expRoot = path.join(tmpRoot, 'experience', 'NuevaEmpresa');
    fs.mkdirSync(expRoot, { recursive: true });
    fs.writeFileSync(
      path.join(expRoot, 'es-CL-2024-2025.json'),
      JSON.stringify({
        id: 'exp-new',
        periodId: '2024-2025',
        periodLabel: '2024 – 2025',
        companyName: 'NuevaEmpresa',
        role: 'Backend Java',
        location: 'Remoto',
        mainLabor: 'Microservicios Java',
        mainAchievement: 'Alta disponibilidad',
        mainStack: ['Java', 'Spring Boot'],
        projects: [],
      })
    );

    const unregisteredExp = loadExperienceLocale(tmpRoot);
    expect(unregisteredExp['es-CL'].items).toHaveLength(1);
    expect(unregisteredExp['es-CL'].sectionUI.periods.map((p) => p.id)).toEqual(['all']);

    const customPeriods = [
      {
        id: '2026-2027',
        label: { 'es-CL': '2026 – 2027', 'en-US': '2026 – 2027' },
        startYear: 2026,
        endYear: 2027,
      },
      {
        id: '2024-2025',
        label: { 'es-CL': '2024 – 2025', 'en-US': '2024 – 2025' },
        startYear: 2024,
        endYear: 2025,
      },
      {
        id: '2099-2100',
        label: { 'es-CL': '2099 – 2100', 'en-US': '2099 – 2100' },
        startYear: 2099,
        endYear: 2100,
      },
    ];

    const dynamicExp = loadExperienceLocale(tmpRoot, customPeriods);
    expect(dynamicExp['es-CL'].items).toHaveLength(1);
    expect(dynamicExp['es-CL'].items[0].matchedPeriods).toEqual(['2024-2025']);
    expect(dynamicExp['es-CL'].sectionUI.periods.map((p) => p.id)).toEqual(['all', '2024-2025']);

    // Regreso a la misma empresa en otro período separado
    fs.writeFileSync(
      path.join(expRoot, 'es-CL-2026-2027.json'),
      JSON.stringify({
        id: 'exp-new-return',
        periodId: '2026-2027',
        periodLabel: '2026 – 2027',
        companyName: 'NuevaEmpresa',
        role: 'Tech Lead Java',
        location: 'Remoto',
        mainLabor: 'Arquitectura',
        mainAchievement: 'Escalabilidad',
        mainStack: ['Java 21', 'Spring Boot'],
      })
    );
    const projV1 = path.join(expRoot, 'proyecto-etapa-1');
    const projV2 = path.join(expRoot, '2026-2027', 'proyecto-etapa-2');
    fs.mkdirSync(projV1, { recursive: true });
    fs.mkdirSync(projV2, { recursive: true });
    fs.writeFileSync(
      path.join(projV1, 'es-CL.json'),
      JSON.stringify({
        id: 'p-v1',
        periodId: '2024-2025',
        tabLabel: 'Etapa 1',
        title: 'Proyecto Etapa 1',
        sections: [{ id: 'details', label: 'Detalles', kind: 'details', bullets: ['A'] }],
      })
    );
    fs.writeFileSync(
      path.join(projV2, 'es-CL.json'),
      JSON.stringify({
        id: 'p-v2',
        tabLabel: 'Etapa 2',
        title: 'Proyecto Etapa 2',
        sections: [{ id: 'problems', label: 'Problemas', kind: 'problems', bullets: ['B'] }],
      })
    );

    const multiPeriodExp = loadExperienceLocale(tmpRoot);
    expect(multiPeriodExp['es-CL'].items).toHaveLength(2);
    expect(multiPeriodExp['es-CL'].items[0].periodId).toBe('2026-2027');
    expect(multiPeriodExp['es-CL'].items[0].projects.map((p) => p.id)).toEqual(['p-v2']);
    expect(multiPeriodExp['es-CL'].items[1].periodId).toBe('2024-2025');
    expect(multiPeriodExp['es-CL'].items[1].projects.map((p) => p.id)).toEqual(['p-v1']);
  });

  it('EDUCATION_LOCALE carga carpetas por categoría y refleja carpetas vacías', () => {
    expect(EDUCATION_LOCALE['es-CL'].items.length).toBeGreaterThanOrEqual(2);
    expect(EDUCATION_LOCALE['es-CL'].items.length).toBe(EDUCATION_LOCALE['en-US'].items.length);

    const tmpRoot = makeTempContentRoot();
    fs.mkdirSync(path.join(tmpRoot, 'education', 'university', 'vacio'), { recursive: true });
    const emptyEdu = loadEducationLocale(tmpRoot);
    expect(emptyEdu['es-CL'].items).toEqual([]);
    expect(emptyEdu['en-US'].items).toEqual([]);
  });

  it('PROJECTS_LOCALE genera tabs dinámicos según subcarpetas de categoría y maneja carpetas vacías', () => {
    const es = PROJECTS_LOCALE['es-CL'];
    const en = PROJECTS_LOCALE['en-US'];
    expect(es.items.length).toBe(en.items.length);
    expect(es.sectionUI.tabs.map((t) => t.id)).toContain('fullstack');
    const ppm = es.items.find((p) => p.id === 'personal-property-manager');
    expect(ppm).toBeDefined();
    expect(ppm?.details.fullDescription).toBeTruthy();
    expect(ppm?.technicalBreakdown.paragraphs.length).toBeGreaterThan(0);
    expect(ppm?.stackTemplate.sections.length).toBeGreaterThan(0);
    expect(SITE_CONFIG.urls.siteUrl).toBe('https://devalejandrosaa.github.io/');
    expect(SITE_CONFIG.media.ogImage).toBe('/assets/images/og-preview.jpg');
    expect(fs.existsSync(path.resolve(process.cwd(), 'public', 'assets/images/og-preview.jpg'))).toBe(true);
    expect(fs.existsSync(path.resolve(process.cwd(), 'public', 'assets/images/projects/personal-property-manager.jpg'))).toBe(true);

    const tmpRoot = makeTempContentRoot();
    const customCat = path.join(tmpRoot, 'projects', 'ia-rag', 'rag-engine');
    fs.mkdirSync(customCat, { recursive: true });
    fs.writeFileSync(
      path.join(tmpRoot, 'projects', 'ia-rag', '_category.json'),
      JSON.stringify({ es: 'IA & RAG', en: 'AI & RAG' })
    );
    fs.writeFileSync(
      path.join(customCat, 'es-CL.json'),
      JSON.stringify({
        id: 'rag-engine',
        status: 'in-development',
        image: '/assets/images/more-about-me/ai-rag.jpg',
        title: 'Motor RAG',
        description: 'Motor RAG empresarial',
        fullDescription: 'Descripción completa RAG',
        stack: ['Java', 'Spring Boot'],
      })
    );

    const customProjects = loadProjectsLocale(tmpRoot);
    expect(customProjects['es-CL'].sectionUI.tabs.map((t) => t.id)).toEqual(['all', 'ia-rag']);
    expect(customProjects['es-CL'].sectionUI.tabs[1].label).toBe('IA & RAG');
    expect(customProjects['en-US'].sectionUI.tabs[1].label).toBe('AI & RAG');
  });

  it('STACK_LOCALE incluye las 31 tecnologías (incluyendo Astro, Svelte, Testcontainers y Playwright) y maneja carpetas vacías', () => {
    const ids = STACK_LOCALE['es-CL'].items.map((item) => item.id);
    expect(STACK_LOCALE['es-CL'].items).toHaveLength(31);
    expect(STACK_LOCALE['en-US'].items).toHaveLength(31);
    expect(STACK_LOCALE['es-CL'].sectionUI.labels.masteredVersions).toBe('Versiones');
    expect(STACK_LOCALE['en-US'].sectionUI.labels.masteredVersions).toBe('Versions');
    expect(ids).toContain('observability-logging');
    expect(ids).toContain('resilience-config');
    expect(ids).toContain('astro');
    expect(ids).toContain('svelte');
    expect(ids).toContain('testcontainers');
    expect(ids).toContain('playwright');

    const tmpRoot = makeTempContentRoot();
    fs.mkdirSync(path.join(tmpRoot, 'stack', 'backend', 'vacio'), { recursive: true });
    const emptyStack = loadStackLocale(tmpRoot);
    expect(emptyStack['es-CL'].items).toEqual([]);
  });

  it('MORE_ABOUT_ME_LOCALE tiene 5 pestañas sin duplicar RAG e incluye la pestaña dedicada IA, RAG & Agentes con imagen por tab', () => {
    const es = MORE_ABOUT_ME_LOCALE['es-CL'];
    const en = MORE_ABOUT_ME_LOCALE['en-US'];

    expect(es.items).toHaveLength(5);
    expect(en.items).toHaveLength(5);

    const ragTab = es.items.find((i) => i.category === 'ai-rag');
    expect(ragTab).toBeDefined();
    expect(ragTab?.description.toLowerCase()).toContain('rag');
    expect(ragTab?.description.toLowerCase()).toContain('skills');

    const learningTab = es.items.find((i) => i.category === 'learning');
    expect(learningTab).toBeDefined();
    expect(learningTab?.description).not.toContain('RAG');

    es.items.forEach((item) => {
      expect(item.image).toMatch(/^\/assets\/images\/more-about-me\/.+\.jpg$/);
      const diskImage = path.resolve(process.cwd(), 'public', item.image.replace(/^\//, ''));
      expect(fs.existsSync(diskImage)).toBe(true);
    });

    const tmpRoot = makeTempContentRoot();
    fs.mkdirSync(path.join(tmpRoot, 'more-about-me', 'empty'), { recursive: true });
    expect(loadMoreAboutMeLocale(tmpRoot)['es-CL'].items).toEqual([]);
  });

  it('CONTACT_LOCALE expone tarjeta profesional, formulario y mensajes completos en ambos idiomas', () => {
    ['es-CL', 'en-US'].forEach((loc) => {
      const data = CONTACT_LOCALE[loc as 'es-CL' | 'en-US'];
      expect(data.infoCard.title).toBeTruthy();
      expect(data.infoCard.directChannelTitle).toBeTruthy();
      expect(data.form.submitButton).toBeTruthy();
      expect(data.successView.title).toBeTruthy();
      expect(data.messages.toastSuccessTitle).toBeTruthy();
    });
  });

  it('SITE_CONFIG, SITE_LOCALE y periods.json permiten modificar URLs, textos, imágenes y períodos desde public/site/config sin incluir datos telefónicos', () => {
    expect(SITE_CONFIG.urls.github).toContain('github.com/DevAlejandroSaa');
    expect(SITE_CONFIG.urls.linkedin).toContain('linkedin.com');
    expect(SITE_CONFIG.urls.contactApiBaseUrl).toContain('http');
    expect(SITE_CONFIG.media.avatarImage).toBe('/assets/images/profile-avatar.jpg');
    expect((SITE_CONFIG.contact as Record<string, unknown>).phone).toBeUndefined();
    expect((SOCIAL_LINKS as unknown as Record<string, unknown>).phone).toBeUndefined();
    expect(SITE_LOCALE['es-CL'].header.nav.projects).toBe('Proyectos');
    expect(SITE_LOCALE['en-US'].header.nav.projects).toBe('Projects');
    expect(loadManagedPeriods().map((p) => p.id)).toEqual(['2022-2023', '2021-2022', '2020-2021']);

    const tmpRoot = makeTempContentRoot();
    fs.mkdirSync(path.join(tmpRoot, 'site', 'config'), { recursive: true });
    fs.mkdirSync(path.join(tmpRoot, 'site', 'content'), { recursive: true });
    fs.writeFileSync(
      path.join(tmpRoot, 'site', 'config', 'config.json'),
      JSON.stringify({
        urls: {
          github: 'https://github.com/CustomUser',
          linkedin: 'https://linkedin.com/in/custom-user',
          contactApiBaseUrl: 'https://api.custom.dev',
          contactApiEndpoint: '/v2/contact',
        },
        media: { avatarImage: '/assets/images/custom-avatar.png' },
        cv: {
          'es-CL': { filePath: '/cv/es-CL/custom-es.pdf', fileName: 'Custom_ES.pdf' },
          'en-US': { filePath: '/cv/en-US/custom-en.pdf', fileName: 'Custom_EN.pdf' },
        },
      })
    );
    fs.writeFileSync(
      path.join(tmpRoot, 'site', 'config', 'es-CL.json'),
      JSON.stringify({
        identity: { brandName: 'Custom Brand', fullName: 'Custom Full Name', greeting: 'Bienvenido,' },
      })
    );
    fs.writeFileSync(
      path.join(tmpRoot, 'site', 'config', 'periods.json'),
      JSON.stringify([
        { id: '2024-2025', label: { 'es-CL': '2024 – 2025', 'en-US': '2024 – 2025' }, startYear: 2024, endYear: 2025 },
      ])
    );

    const customCfg = loadSiteConfig(tmpRoot);
    const customLoc = loadSiteLocale(tmpRoot);
    const customPeriods = loadManagedPeriods(tmpRoot);

    expect(customCfg.urls.github).toBe('https://github.com/CustomUser');
    expect(customCfg.urls.contactApiBaseUrl).toBe('https://api.custom.dev');
    expect(customCfg.media.avatarImage).toBe('/assets/images/custom-avatar.png');
    expect(customCfg.cv['es-CL'].filePath).toBe('/cv/es-CL/custom-es.pdf');
    expect(customLoc['es-CL'].identity.brandName).toBe('Custom Brand');
    expect(customPeriods.map((p) => p.id)).toEqual(['2024-2025']);
  });
});
