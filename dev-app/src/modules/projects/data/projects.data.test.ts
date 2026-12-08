import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, it, expect } from 'vitest';
import { PROJECTS_LOCALE } from '@core/locales/projects';
import { loadProjectsLocale } from '@core/locales/projects/loader';
import type { ProjectCardData, ProjectItem } from '@core/locales/projects/projects.interface';
import { getStackSectionIconMeta, getTechIconMeta } from '@core/locales/tech-icon';

const tempRoots: string[] = [];

function createTempProjectsRoot(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'projects-loader-'));
  tempRoots.push(dir);
  return dir;
}

function createSampleCard(id: string, category: string, status?: ProjectItem['status']): ProjectCardData {
  return {
    id,
    category,
    status,
    title: `Title ${id}`,
    description: `Description ${id}`,
    image: 'https://example.com/image.png',
    stack: ['Java', 'Spring Boot'],
    githubUrl: `https://github.com/DevAlejandroSaa/${id}`,
    liveUrl: status === 'in-development' ? '' : `https://demo.example.com/${id}`,
  };
}

afterEach(() => {
  while (tempRoots.length > 0) {
    const dir = tempRoots.pop()!;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('PROJECTS Data & Dynamic Category Folder Loader', () => {
  it('mantiene paridad entre es-CL y en-US y carga las 3 plantillas independientes del modal', () => {
    const listEs = PROJECTS_LOCALE['es-CL'].items;
    const listEn = PROJECTS_LOCALE['en-US'].items;

    expect(Array.isArray(listEs)).toBe(true);
    expect(Array.isArray(listEn)).toBe(true);
    expect(listEs.length).toBe(listEn.length);
    expect(listEs.map((p) => p.id)).toEqual(listEn.map((p) => p.id));

    ['es-CL', 'en-US'].forEach((localeKey) => {
      const list = PROJECTS_LOCALE[localeKey as 'es-CL' | 'en-US'].items;
      list.forEach((project) => {
        expect(project.id).toBeTruthy();
        expect(project.title).toBeTruthy();
        expect(project.description).toBeTruthy();
        expect(project.details.fullDescription).toBeTruthy();
        expect(Array.isArray(project.details.multimedia)).toBe(true);
        expect(project.image).toBeTruthy();
        expect(project.stack.length).toBeGreaterThan(0);
        expect(project.technicalBreakdown).toBeDefined();
        expect(Array.isArray(project.technicalBreakdown.multimedia)).toBe(true);
        expect(project.stackTemplate.sections.length).toBeGreaterThan(0);
        expect(Array.isArray(project.stackTemplate.multimedia)).toBe(true);
      });
    });
  });

  it('refleja listas vacías cuando las subcarpetas están vacías o no contienen JSON válidos', () => {
    const tmpRoot = createTempProjectsRoot();
    fs.mkdirSync(path.join(tmpRoot, 'projects', 'fullstack', 'empty-proj'), { recursive: true });
    fs.writeFileSync(path.join(tmpRoot, 'projects', 'fullstack', 'empty-proj', 'es-CL.json'), '{}');

    const emptyResult = loadProjectsLocale(tmpRoot);
    expect(emptyResult['es-CL'].items).toEqual([]);
    expect(emptyResult['en-US'].items).toEqual([]);
    expect(emptyResult['es-CL'].sectionUI.tabs.map((t) => t.id)).toEqual(['all']);
  });

  it('genera tabs automáticamente y carga plantillas separadas de detalles, técnico y stack con multimedia', () => {
    const tmpRoot = createTempProjectsRoot();
    const fullstackDir = path.join(tmpRoot, 'projects', 'fullstack', 'new-fullstack');
    const customCatDir = path.join(tmpRoot, 'projects', 'cloud-native', 'new-cloud');
    fs.mkdirSync(fullstackDir, { recursive: true });
    fs.mkdirSync(customCatDir, { recursive: true });

    fs.writeFileSync(
      path.join(tmpRoot, 'projects', 'cloud-native', '_category.json'),
      JSON.stringify({ es: 'Cloud Native', en: 'Cloud Native' })
    );
    fs.writeFileSync(
      path.join(fullstackDir, 'es-CL.json'),
      JSON.stringify(createSampleCard('new-fullstack', 'fullstack', 'in-development'))
    );
    fs.writeFileSync(
      path.join(fullstackDir, 'details.es-CL.json'),
      JSON.stringify({
        heroImage: 'https://example.com/hero-custom.png',
        title: 'Detalle Custom Fullstack',
        fullDescription: 'Descripción extendida desde details.es-CL.json',
        multimedia: [
          {
            type: 'image',
            url: 'https://example.com/screen1.png',
            title: 'Captura principal',
            caption: 'Panel principal de métricas',
          },
        ],
      })
    );
    fs.writeFileSync(
      path.join(fullstackDir, 'technical.es-CL.json'),
      JSON.stringify({
        paragraphs: ['Arquitectura hexagonal desacoplada.'],
        diagrams: [
          {
            title: 'Diagrama C4',
            image: 'https://example.com/c4.png',
            imageAlt: 'Diagrama C4 del sistema',
            nodes: ['SPA', 'API', 'PostgreSQL'],
            caption: 'Flujo principal',
          },
        ],
        multimedia: [
          {
            type: 'schema',
            url: 'https://example.com/erd.png',
            title: 'Esquema ERD',
          },
        ],
      })
    );
    fs.writeFileSync(
      path.join(fullstackDir, 'stack.es-CL.json'),
      JSON.stringify({
        sections: [{ section: 'Backend', technologies: ['Java', 'Spring Boot'] }],
        multimedia: [
          {
            type: 'diagram',
            url: 'https://example.com/infra-stack.png',
            title: 'Mapa de dependencias',
          },
        ],
      })
    );

    fs.writeFileSync(
      path.join(customCatDir, 'es-CL.json'),
      JSON.stringify(createSampleCard('new-cloud', 'cloud-native', 'production'))
    );

    const loaded = loadProjectsLocale(tmpRoot);
    expect(loaded['es-CL'].items.map((p) => p.id)).toEqual(['new-cloud', 'new-fullstack']);
    expect(loaded['en-US'].items.map((p) => p.id)).toEqual(['new-cloud', 'new-fullstack']);
    expect(loaded['es-CL'].sectionUI.tabs.map((t) => t.id)).toEqual([
      'all',
      'cloud-native',
      'fullstack',
    ]);

    const fullstackProj = loaded['es-CL'].items.find((p) => p.id === 'new-fullstack')!;
    expect(fullstackProj.details.heroImage).toBe('https://example.com/hero-custom.png');
    expect(fullstackProj.details.fullDescription).toBe('Descripción extendida desde details.es-CL.json');
    expect(fullstackProj.details.multimedia).toHaveLength(1);
    expect(fullstackProj.technicalBreakdown.diagrams[0].image).toBe('https://example.com/c4.png');
    expect(fullstackProj.technicalBreakdown.multimedia).toHaveLength(1);
    expect(fullstackProj.stackTemplate.sections[0].section).toBe('Backend');
    expect(fullstackProj.stackTemplate.multimedia).toHaveLength(1);

    const cloudProj = loaded['es-CL'].items.find((p) => p.id === 'new-cloud')!;
    expect(cloudProj.details.fullDescription).toBe('Description new-cloud');
    expect(cloudProj.stackTemplate.sections[0].technologies).toEqual(['Java', 'Spring Boot']);
  });

  it('soporta múltiples categorías en Stack (Monitoreo, Cloud, Seguridad) con detección de iconos', () => {
    const tmpRoot = createTempProjectsRoot();
    const obsDir = path.join(tmpRoot, 'projects', 'microservicios', 'obs-platform');
    fs.mkdirSync(obsDir, { recursive: true });
    fs.writeFileSync(path.join(obsDir, 'es-CL.json'), JSON.stringify(createSampleCard('obs-platform', 'microservicios')));
    fs.writeFileSync(
      path.join(obsDir, 'stack.es-CL.json'),
      JSON.stringify({
        sections: [
          { section: 'Backend', technologies: ['Java', 'Spring Boot'] },
          { section: 'Cloud & AWS', description: 'Infraestructura declarativa', technologies: ['AWS', 'Terraform'] },
          { section: 'Monitoreo & Observabilidad', description: 'Métricas y trazas', technologies: ['Prometheus', 'Grafana', 'OpenTelemetry'] },
          { section: 'Seguridad', technologies: ['Keycloak', 'OAuth2'] },
          { section: 'Base de Datos', technologies: ['PostgreSQL'] },
        ],
      })
    );

    const loaded = loadProjectsLocale(tmpRoot);
    const sections = loaded['es-CL'].items[0].stackTemplate.sections;
    expect(sections).toHaveLength(5);
    expect(sections[2].description).toBe('Métricas y trazas');

    expect(getStackSectionIconMeta('Monitoreo & Observabilidad').icon).toContain('fa-chart-line');
    expect(getStackSectionIconMeta('Cloud & AWS').icon).toContain('fa-cloud');
    expect(getTechIconMeta('Prometheus').icon).not.toBe('fa-solid fa-code');
    expect(getTechIconMeta('OpenTelemetry').icon).not.toBe('fa-solid fa-code');
    expect(getTechIconMeta('AWS').icon).toBe('fa-brands fa-aws');
  });

  it('carga plantillas de proyecto desde subcarpetas ordenadas details/, technical/ y stack/', () => {
    const tmpRoot = createTempProjectsRoot();
    const projDir = path.join(tmpRoot, 'projects', 'fullstack', 'ordered-proj');
    fs.mkdirSync(path.join(projDir, 'details'), { recursive: true });
    fs.mkdirSync(path.join(projDir, 'technical'), { recursive: true });
    fs.mkdirSync(path.join(projDir, 'stack'), { recursive: true });

    fs.writeFileSync(path.join(projDir, 'es-CL.json'), JSON.stringify(createSampleCard('ordered-proj', 'fullstack')));
    fs.writeFileSync(
      path.join(projDir, 'details', 'es-CL.json'),
      JSON.stringify({ fullDescription: 'Detalle desde subcarpeta details/', multimedia: [] })
    );
    fs.writeFileSync(
      path.join(projDir, 'technical', 'es-CL.json'),
      JSON.stringify({ paragraphs: ['Arquitectura desde subcarpeta technical/'], diagrams: [], multimedia: [] })
    );
    fs.writeFileSync(
      path.join(projDir, 'stack', 'es-CL.json'),
      JSON.stringify({ sections: [{ section: 'Backend', technologies: ['Java', 'Spring Boot'] }], multimedia: [] })
    );

    const loaded = loadProjectsLocale(tmpRoot);
    const item = loaded['es-CL'].items[0];
    expect(item.details.fullDescription).toBe('Detalle desde subcarpeta details/');
    expect(item.technicalBreakdown.paragraphs).toEqual(['Arquitectura desde subcarpeta technical/']);
    expect(item.stackTemplate.sections[0].section).toBe('Backend');
  });
});
