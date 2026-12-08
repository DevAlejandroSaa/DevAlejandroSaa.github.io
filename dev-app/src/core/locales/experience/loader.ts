import path from 'node:path';
import type { Locale } from '@core/types/portfolio.types';
import {
  listFilesSync,
  listSubdirectoriesSync,
  readJsonFileSync,
  resolveContentDir,
  type TabOptionLocale,
} from '../shared.types';
import {
  MANAGED_PERIODS,
  buildPeriodOptionsForLocale,
  extractPeriodSortScore,
  formatPeriodDisplay,
  getMatchingPeriodIdsForExperience,
  type PeriodDefinition,
} from '@core/periods';
import { loadManagedPeriods } from '@core/periods/periods.loader';
import type {
  ExperienceCardData,
  ExperienceItem,
  ExperienceLegacyProjectRaw,
  ExperienceModalUI,
  ExperienceProjectSection,
  ExperienceProjectTemplate,
  ExperienceSectionLocale,
  ExperienceSectionUIConfig,
} from './experience.interface';

interface ExperienceUIJson {
  sectionUI: ExperienceSectionUIConfig;
  modalUI: ExperienceModalUI;
}

interface ExperiencePeriodRaw extends ExperienceCardData {
  projects?: ExperienceLegacyProjectRaw[];
}

const EXPERIENCE_FILE_REGEX = /^(es-CL|en-US)-(.+)\.json$/;

function isValidExperiencePeriod(value: unknown): value is ExperiencePeriodRaw {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.trim().length > 0 &&
    typeof candidate.companyName === 'string' &&
    candidate.companyName.trim().length > 0
  );
}

function isValidProjectTemplate(value: unknown): value is ExperienceLegacyProjectRaw {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.trim().length > 0 &&
    typeof candidate.title === 'string' &&
    candidate.title.trim().length > 0 &&
    (Array.isArray(candidate.sections) || Array.isArray(candidate.whatYouDid))
  );
}

export function normalizeExperienceProject(
  raw: ExperienceLegacyProjectRaw,
  locale: Locale,
  fallbackPeriodId?: string
): ExperienceProjectTemplate {
  if (Array.isArray(raw.sections) && raw.sections.length > 0) {
    return {
      id: raw.id,
      periodId: raw.periodId || fallbackPeriodId,
      order: raw.order,
      tabLabel: raw.tabLabel || raw.title,
      title: raw.title,
      roleContext: raw.roleContext,
      sections: raw.sections,
    };
  }

  const isEs = locale === 'es-CL';
  const sections: ExperienceProjectSection[] = [];

  if (raw.objective || (raw.whatYouDid && raw.whatYouDid.length > 0) || raw.specialCallout) {
    sections.push({
      id: 'details',
      label: isEs ? 'Detalles' : 'Details',
      kind: 'details',
      title: isEs ? 'Detalles & Actividades' : 'Details & Responsibilities',
      summary: raw.objective,
      bullets: raw.whatYouDid,
      callout: raw.specialCallout
        ? {
            title: raw.specialCallout.title,
            description: raw.specialCallout.description,
            tone: 'amber',
          }
        : undefined,
    });
  }

  if ((raw.achievements && raw.achievements.length > 0) || (raw.metrics && raw.metrics.length > 0)) {
    sections.push({
      id: 'achievements',
      label: isEs ? 'Logros & Métricas' : 'Achievements & Metrics',
      kind: 'achievements',
      title: isEs ? 'Logros & Métricas Destacadas' : 'Key Achievements & Metrics',
      metrics: raw.metrics,
      bullets: raw.achievements,
    });
  }

  if (raw.stack && raw.stack.length > 0) {
    sections.push({
      id: 'stack',
      label: 'Stack',
      kind: 'stack',
      title: isEs ? 'Stack Tecnológico' : 'Technology Stack',
      technologies: raw.stack,
    });
  }

  return {
    id: raw.id,
    periodId: raw.periodId || fallbackPeriodId,
    order: raw.order,
    tabLabel: raw.tabLabel || raw.title,
    title: raw.title,
    roleContext: raw.roleContext,
    sections,
  };
}

export { extractPeriodSortScore, formatPeriodDisplay };

export function buildTransversalPeriods(
  items: ExperienceItem[],
  allLabel: string,
  locale: Locale = 'es-CL',
  periodsRegistry: readonly PeriodDefinition[] = MANAGED_PERIODS
): TabOptionLocale[] {
  return buildPeriodOptionsForLocale(items, locale, allLabel, periodsRegistry);
}

interface DiscoveredCompanyProject {
  slug: string;
  folderPeriodId?: string;
  es: ExperienceLegacyProjectRaw;
  en: ExperienceLegacyProjectRaw;
}

function discoverCompanyProjects(companyPath: string): DiscoveredCompanyProject[] {
  const collected: DiscoveredCompanyProject[] = [];
  const subdirs = listSubdirectoriesSync(companyPath);

  for (const sub of subdirs) {
    const subPath = path.join(companyPath, sub);
    const directEs = readJsonFileSync<ExperienceLegacyProjectRaw>(path.join(subPath, 'es-CL.json'));
    const directEn = readJsonFileSync<ExperienceLegacyProjectRaw>(path.join(subPath, 'en-US.json'));
    const validEs = isValidProjectTemplate(directEs) ? directEs : null;
    const validEn = isValidProjectTemplate(directEn) ? directEn : null;

    if (validEs || validEn) {
      collected.push({
        slug: sub,
        es: (validEs ?? validEn)!,
        en: (validEn ?? validEs)!,
      });
      continue;
    }

    // Soporta subcarpetas por período dentro de la carpeta de la empresa: <Empresa>/<periodo>/<proyecto>/
    const nestedDirs = listSubdirectoriesSync(subPath);
    for (const nested of nestedDirs) {
      const nestedPath = path.join(subPath, nested);
      const nestEs = readJsonFileSync<ExperienceLegacyProjectRaw>(path.join(nestedPath, 'es-CL.json'));
      const nestEn = readJsonFileSync<ExperienceLegacyProjectRaw>(path.join(nestedPath, 'en-US.json'));
      const nValidEs = isValidProjectTemplate(nestEs) ? nestEs : null;
      const nValidEn = isValidProjectTemplate(nestEn) ? nestEn : null;
      if (nValidEs || nValidEn) {
        collected.push({
          slug: `${sub}/${nested}`,
          folderPeriodId: sub,
          es: (nValidEs ?? nValidEn)!,
          en: (nValidEn ?? nValidEs)!,
        });
      }
    }
  }

  return collected.sort((a, b) => {
    const oA = a.es.order ?? a.en.order ?? Number.MAX_SAFE_INTEGER;
    const oB = b.es.order ?? b.en.order ?? Number.MAX_SAFE_INTEGER;
    if (oA !== oB) return oA - oB;
    return a.slug.localeCompare(b.slug);
  });
}

export function loadExperienceLocale(
  customContentRoot?: string,
  periodsRegistry: readonly PeriodDefinition[] = loadManagedPeriods(customContentRoot)
): Record<Locale, ExperienceSectionLocale> {
  const dir = resolveContentDir('experience', customContentRoot);
  const esUi = readJsonFileSync<ExperienceUIJson>(path.join(dir, 'es-CL.json'));
  const enUi = readJsonFileSync<ExperienceUIJson>(path.join(dir, 'en-US.json'));

  const companyFolders = listSubdirectoriesSync(dir);
  const esMap = new Map<string, ExperienceItem>();
  const enMap = new Map<string, ExperienceItem>();

  for (const companyFolder of companyFolders) {
    const companyPath = path.join(dir, companyFolder);
    const files = listFilesSync(companyPath);

    const periodEsMap = new Map<string, ExperiencePeriodRaw>();
    const periodEnMap = new Map<string, ExperiencePeriodRaw>();

    for (const file of files) {
      const match = file.match(EXPERIENCE_FILE_REGEX);
      if (!match) continue;

      const [, fileLocale, periodFromName] = match;
      const parsed = readJsonFileSync<ExperiencePeriodRaw>(path.join(companyPath, file));
      if (!isValidExperiencePeriod(parsed)) continue;

      const normalized: ExperiencePeriodRaw = {
        ...parsed,
        periodId: parsed.periodId || periodFromName,
      };
      if (fileLocale === 'es-CL') periodEsMap.set(periodFromName, normalized);
      else periodEnMap.set(periodFromName, normalized);
    }

    const periodKeys = Array.from(new Set([...periodEsMap.keys(), ...periodEnMap.keys()]));
    const folderProjects = discoverCompanyProjects(companyPath);

    for (const periodKey of periodKeys) {
      const rawEs = periodEsMap.get(periodKey) ?? periodEnMap.get(periodKey)!;
      const rawEn = periodEnMap.get(periodKey) ?? periodEsMap.get(periodKey)!;
      const effectivePeriodId = rawEs.periodId || periodKey;

      const matchingFolderProjects = folderProjects.filter((proj) => {
        const explicitPeriod = proj.folderPeriodId || proj.es.periodId || proj.en.periodId;
        if (explicitPeriod) {
          return explicitPeriod === effectivePeriodId || explicitPeriod === periodKey;
        }
        // Si la empresa solo tiene 1 período, los proyectos directos de la carpeta pertenecen a ese período
        return periodKeys.length === 1;
      });

      const resolvedProjectsEs: ExperienceProjectTemplate[] =
        matchingFolderProjects.length > 0
          ? matchingFolderProjects.map((p) => normalizeExperienceProject(p.es, 'es-CL', effectivePeriodId))
          : (rawEs.projects ?? []).map((p) => normalizeExperienceProject(p, 'es-CL', effectivePeriodId));

      const resolvedProjectsEn: ExperienceProjectTemplate[] =
        matchingFolderProjects.length > 0
          ? matchingFolderProjects.map((p) => normalizeExperienceProject(p.en, 'en-US', effectivePeriodId))
          : (rawEn.projects ?? []).map((p) => normalizeExperienceProject(p, 'en-US', effectivePeriodId));

      const uniqueMapKey = `${companyFolder}/${periodKey}`;
      const matchedPeriodsEs = getMatchingPeriodIdsForExperience(
        {
          periodId: effectivePeriodId,
          periodLabel: rawEs.periodLabel,
          year: rawEs.year,
          years: rawEs.years,
        },
        periodsRegistry
      );
      const matchedPeriodsEn = getMatchingPeriodIdsForExperience(
        {
          periodId: effectivePeriodId,
          periodLabel: rawEn.periodLabel,
          year: rawEn.year,
          years: rawEn.years,
        },
        periodsRegistry
      );

      esMap.set(uniqueMapKey, {
        id: rawEs.id,
        periodId: effectivePeriodId,
        periodLabel: rawEs.periodLabel,
        year: rawEs.year,
        years: rawEs.years,
        matchedPeriods: matchedPeriodsEs,
        companyName: rawEs.companyName,
        logo: rawEs.logo,
        role: rawEs.role,
        location: rawEs.location,
        cardSummary: rawEs.cardSummary,
        mainLabor: rawEs.mainLabor,
        mainAchievement: rawEs.mainAchievement,
        mainStack: rawEs.mainStack,
        projects: resolvedProjectsEs,
      });
      enMap.set(uniqueMapKey, {
        id: rawEn.id,
        periodId: effectivePeriodId,
        periodLabel: rawEn.periodLabel,
        year: rawEn.year,
        years: rawEn.years,
        matchedPeriods: matchedPeriodsEn,
        companyName: rawEn.companyName,
        logo: rawEn.logo ?? rawEs.logo,
        role: rawEn.role,
        location: rawEn.location,
        cardSummary: rawEn.cardSummary,
        mainLabor: rawEn.mainLabor,
        mainAchievement: rawEn.mainAchievement,
        mainStack: rawEn.mainStack,
        projects: resolvedProjectsEn,
      });
    }
  }

  const allKeys = Array.from(new Set([...esMap.keys(), ...enMap.keys()])).sort((a, b) => {
    const itemA = esMap.get(a) ?? enMap.get(a)!;
    const itemB = esMap.get(b) ?? enMap.get(b)!;
    const scoreDiff =
      extractPeriodSortScore(itemB.periodId) - extractPeriodSortScore(itemA.periodId);
    if (scoreDiff !== 0) return scoreDiff;
    return a.localeCompare(b);
  });

  const esItems: ExperienceItem[] = [];
  const enItems: ExperienceItem[] = [];

  for (const key of allKeys) {
    const esItem = esMap.get(key) ?? enMap.get(key);
    const enItem = enMap.get(key) ?? esMap.get(key);
    if (esItem && enItem) {
      esItems.push(esItem);
      enItems.push(enItem);
    }
  }

  const fallbackUi: ExperienceUIJson = esUi ?? enUi ?? {
    sectionUI: {
      filterAriaLabel: 'Filtrar experiencia por período',
      allPeriodsLabel: 'Todos los Períodos',
      card: {
        roleLabel: 'Puesto:',
        mainLaborLabel: 'Principal Labor: ',
        mainAchievementLabel: 'Principal Logro: ',
        mainStackLabel: 'Stack Principal:',
        projectSingular: 'proyecto',
        projectPlural: 'proyectos',
        viewDetails: 'Ver desglose',
      },
    },
    modalUI: {
      defaultTitle: 'Desglose de Experiencia',
      defaultSubtitle: 'Selecciona un proyecto para explorar sus secciones técnicas',
      closeAriaLabel: 'Cerrar modal',
      projectsNavTitle: 'Proyectos',
      selectProjectHint: 'Selecciona una sección debajo del proyecto activo',
      emptySectionsTitle: 'Este proyecto no tiene secciones registradas aún.',
      projectSingular: 'Proyecto',
      projectPlural: 'Proyectos',
      objectiveTitle: 'Objetivo',
      activitiesTitle: 'Actividades',
      achievementsTitle: 'Logros',
      stackTitle: 'Stack',
      multimediaTitle: 'Imágenes, Esquemas & Multimedia',
    },
  };

  const resolvedEsUi = esUi ?? fallbackUi;
  const resolvedEnUi = enUi ?? fallbackUi;

  return {
    'es-CL': {
      sectionUI: {
        ...resolvedEsUi.sectionUI,
        periods: buildTransversalPeriods(
          esItems,
          resolvedEsUi.sectionUI.allPeriodsLabel,
          'es-CL',
          periodsRegistry
        ),
      },
      modalUI: resolvedEsUi.modalUI,
      items: esItems,
    },
    'en-US': {
      sectionUI: {
        ...resolvedEnUi.sectionUI,
        periods: buildTransversalPeriods(
          enItems,
          resolvedEnUi.sectionUI.allPeriodsLabel,
          'en-US',
          periodsRegistry
        ),
      },
      modalUI: resolvedEnUi.modalUI,
      items: enItems,
    },
  };
}
