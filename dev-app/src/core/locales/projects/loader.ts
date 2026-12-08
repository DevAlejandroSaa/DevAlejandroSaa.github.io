import path from 'node:path';
import type { Locale } from '@core/types/portfolio.types';
import {
  listSubdirectoriesSync,
  readJsonFileSync,
  resolveContentDir,
  type TabOptionLocale,
} from '../shared.types';
import type {
  ProjectCardData,
  ProjectDetailsTemplate,
  ProjectItem,
  ProjectMediaItem,
  ProjectStackGroup,
  ProjectStackTemplate,
  ProjectsModalUI,
  ProjectsSectionLocale,
  ProjectsSectionUIConfig,
  ProjectTechnicalTemplate,
} from './projects.interface';

interface ProjectsUIJson {
  sectionUI: ProjectsSectionUIConfig;
  modalUI: ProjectsModalUI;
}

interface LegacyProjectRaw extends ProjectCardData {
  fullDescription?: string;
  details?: Partial<ProjectDetailsTemplate>;
  technicalBreakdown?: Partial<ProjectTechnicalTemplate>;
  stackTemplate?: Partial<ProjectStackTemplate>;
  stackSections?: ProjectStackGroup[];
}

interface CategoryLabelJson {
  es?: string;
  en?: string;
}

const PREFERRED_PROJECT_ORDER = ['personal-property-manager', 'tech-store'];

function formatCategoryFallback(slug: string): string {
  return slug
    .split(/[-_]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function isValidProjectCard(value: unknown): value is LegacyProjectRaw {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.trim().length > 0 &&
    typeof candidate.title === 'string' &&
    candidate.title.trim().length > 0 &&
    typeof candidate.description === 'string' &&
    Array.isArray(candidate.stack)
  );
}

function sanitizeMediaList(list: unknown): ProjectMediaItem[] {
  if (!Array.isArray(list)) return [];
  return list.filter(
    (item): item is ProjectMediaItem =>
      Boolean(item && typeof item === 'object' && typeof (item as ProjectMediaItem).url === 'string' && (item as ProjectMediaItem).url.trim().length > 0)
  );
}

function normalizeProject(
  rawCard: LegacyProjectRaw,
  detailsTpl: Partial<ProjectDetailsTemplate> | null,
  technicalTpl: Partial<ProjectTechnicalTemplate> | null,
  stackTpl: Partial<ProjectStackTemplate> | null,
  categorySlug: string,
  categoryLabel: string
): ProjectItem {
  const details: ProjectDetailsTemplate = {
    heroImage: detailsTpl?.heroImage || rawCard.details?.heroImage || rawCard.image,
    title: detailsTpl?.title || rawCard.details?.title || rawCard.title,
    fullDescription:
      detailsTpl?.fullDescription ||
      rawCard.details?.fullDescription ||
      rawCard.fullDescription ||
      rawCard.description,
    multimedia: sanitizeMediaList(detailsTpl?.multimedia ?? rawCard.details?.multimedia),
  };

  const rawDiagrams = technicalTpl?.diagrams ?? rawCard.technicalBreakdown?.diagrams ?? [];
  const technicalBreakdown: ProjectTechnicalTemplate = {
    paragraphs: Array.isArray(technicalTpl?.paragraphs)
      ? technicalTpl.paragraphs
      : Array.isArray(rawCard.technicalBreakdown?.paragraphs)
      ? rawCard.technicalBreakdown.paragraphs
      : [],
    diagrams: Array.isArray(rawDiagrams)
      ? rawDiagrams.map((d) => ({
          title: d.title,
          nodes: Array.isArray(d.nodes) ? d.nodes : undefined,
          image: d.image,
          imageAlt: d.imageAlt,
          caption: d.caption,
        }))
      : [],
    multimedia: sanitizeMediaList(technicalTpl?.multimedia ?? rawCard.technicalBreakdown?.multimedia),
  };

  const rawSections =
    stackTpl?.sections ??
    rawCard.stackTemplate?.sections ??
    rawCard.stackSections ??
    [{ section: 'Stack', technologies: rawCard.stack }];

  const stackTemplate: ProjectStackTemplate = {
    sections: Array.isArray(rawSections) && rawSections.length > 0
      ? rawSections
      : [{ section: 'Stack', technologies: rawCard.stack }],
    multimedia: sanitizeMediaList(stackTpl?.multimedia ?? rawCard.stackTemplate?.multimedia),
  };

  return {
    id: rawCard.id,
    category: rawCard.category?.trim() || categorySlug,
    categoryLabel: rawCard.categoryLabel || categoryLabel,
    status: rawCard.status,
    image: rawCard.image,
    title: rawCard.title,
    description: rawCard.description,
    stack: rawCard.stack,
    githubUrl: rawCard.githubUrl,
    liveUrl: rawCard.liveUrl,
    details,
    technicalBreakdown,
    stackTemplate,
    fullDescription: details.fullDescription,
    stackSections: stackTemplate.sections,
  };
}

export function loadProjectsLocale(
  customContentRoot?: string
): Record<Locale, ProjectsSectionLocale> {
  const dir = resolveContentDir('projects', customContentRoot);
  const esUi = readJsonFileSync<ProjectsUIJson>(path.join(dir, 'es-CL.json'));
  const enUi = readJsonFileSync<ProjectsUIJson>(path.join(dir, 'en-US.json'));

  const defaultModalMediaLabels = {
    image: 'Imagen',
    diagram: 'Diagrama',
    schema: 'Esquema',
    video: 'Video',
  };

  const fallbackUi: ProjectsUIJson = esUi ?? enUi ?? {
    sectionUI: {
      filterAriaLabel: 'Filtrar proyectos por categoría',
      allTabLabel: 'Todos',
      categoryLabels: {},
      emptyState: {
        title: 'Sin proyectos publicados',
        description: 'Actualmente no hay proyectos registrados en esta sección.',
      },
      card: {
        inDevelopmentRibbon: 'En desarrollo',
        stackLabel: 'Stack Principal',
        detailsButton: 'Detalles',
        repoButton: 'Repo',
        demoButton: 'Demo',
        demoDisabledTitle: 'Demo no disponible',
      },
    },
    modalUI: {
      defaultTitle: 'Detalle del Proyecto',
      defaultDescription: '',
      closeAriaLabel: 'Cerrar modal',
      navTitle: 'Vistas',
      tabs: {
        details: 'Detalles',
        technical: 'Desglose Técnico',
        stack: 'Stack',
      },
      fullDescriptionTitle: 'Descripción del Proyecto',
      technicalParagraphsTitle: 'Arquitectura',
      diagramsTitle: 'Diagramas',
      stackSectionsTitle: 'Stack Completo',
      allStackSectionsLabel: 'Todas',
      multimediaTitle: 'Imágenes, Esquemas & Multimedia',
      mediaTypeLabels: defaultModalMediaLabels,
      linksTitle: 'Enlaces',
      repoButton: 'Repositorio',
      demoButton: 'Demo',
      demoUnavailable: 'Demo no disponible',
    },
  };

  const resolvedEsUi: ProjectsUIJson = {
    ...(esUi ?? fallbackUi),
    modalUI: {
      ...fallbackUi.modalUI,
      ...(esUi ?? fallbackUi).modalUI,
      mediaTypeLabels: {
        ...defaultModalMediaLabels,
        ...(esUi ?? fallbackUi).modalUI.mediaTypeLabels,
      },
    },
  };

  const resolvedEnUi: ProjectsUIJson = {
    ...(enUi ?? fallbackUi),
    modalUI: {
      ...fallbackUi.modalUI,
      ...(enUi ?? fallbackUi).modalUI,
      mediaTypeLabels: {
        image: 'Image',
        diagram: 'Diagram',
        schema: 'Schema',
        video: 'Video',
        ...(enUi ?? fallbackUi).modalUI.mediaTypeLabels,
      },
    },
  };

  const categoryFolders = listSubdirectoriesSync(dir);
  const categoryLabelsEs: Record<string, string> = { ...resolvedEsUi.sectionUI.categoryLabels };
  const categoryLabelsEn: Record<string, string> = { ...resolvedEnUi.sectionUI.categoryLabels };

  const esMap = new Map<string, ProjectItem>();
  const enMap = new Map<string, ProjectItem>();

  for (const categoryFolder of categoryFolders) {
    const categoryPath = path.join(dir, categoryFolder);
    const catMeta = readJsonFileSync<CategoryLabelJson>(path.join(categoryPath, '_category.json'));

    const labelEs =
      catMeta?.es ||
      categoryLabelsEs[categoryFolder] ||
      formatCategoryFallback(categoryFolder);
    const labelEn =
      catMeta?.en ||
      categoryLabelsEn[categoryFolder] ||
      formatCategoryFallback(categoryFolder);

    categoryLabelsEs[categoryFolder] = labelEs;
    categoryLabelsEn[categoryFolder] = labelEn;

    const projectFolders = listSubdirectoriesSync(categoryPath);
    for (const projectFolder of projectFolders) {
      const projectPath = path.join(categoryPath, projectFolder);
      const esCardRaw = readJsonFileSync<LegacyProjectRaw>(path.join(projectPath, 'es-CL.json'));
      const enCardRaw = readJsonFileSync<LegacyProjectRaw>(path.join(projectPath, 'en-US.json'));

      const esValid = isValidProjectCard(esCardRaw) ? esCardRaw : null;
      const enValid = isValidProjectCard(enCardRaw) ? enCardRaw : null;
      const resolvedEsCard = esValid ?? enValid;
      const resolvedEnCard = enValid ?? esValid;

      if (resolvedEsCard && resolvedEnCard) {
        const esDetails =
          readJsonFileSync<ProjectDetailsTemplate>(path.join(projectPath, 'details', 'es-CL.json')) ??
          readJsonFileSync<ProjectDetailsTemplate>(path.join(projectPath, 'details.es-CL.json'));
        const enDetails =
          readJsonFileSync<ProjectDetailsTemplate>(path.join(projectPath, 'details', 'en-US.json')) ??
          readJsonFileSync<ProjectDetailsTemplate>(path.join(projectPath, 'details.en-US.json'));
        const esTechnical =
          readJsonFileSync<ProjectTechnicalTemplate>(path.join(projectPath, 'technical', 'es-CL.json')) ??
          readJsonFileSync<ProjectTechnicalTemplate>(path.join(projectPath, 'technical.es-CL.json'));
        const enTechnical =
          readJsonFileSync<ProjectTechnicalTemplate>(path.join(projectPath, 'technical', 'en-US.json')) ??
          readJsonFileSync<ProjectTechnicalTemplate>(path.join(projectPath, 'technical.en-US.json'));
        const esStack =
          readJsonFileSync<ProjectStackTemplate>(path.join(projectPath, 'stack', 'es-CL.json')) ??
          readJsonFileSync<ProjectStackTemplate>(path.join(projectPath, 'stack.es-CL.json'));
        const enStack =
          readJsonFileSync<ProjectStackTemplate>(path.join(projectPath, 'stack', 'en-US.json')) ??
          readJsonFileSync<ProjectStackTemplate>(path.join(projectPath, 'stack.en-US.json'));

        const key = `${categoryFolder}/${projectFolder}`;
        esMap.set(
          key,
          normalizeProject(
            resolvedEsCard,
            esDetails ?? enDetails,
            esTechnical ?? enTechnical,
            esStack ?? enStack,
            categoryFolder,
            labelEs
          )
        );
        enMap.set(
          key,
          normalizeProject(
            resolvedEnCard,
            enDetails ?? esDetails,
            enTechnical ?? esTechnical,
            enStack ?? esStack,
            categoryFolder,
            labelEn
          )
        );
      }
    }
  }

  const allKeys = Array.from(new Set([...esMap.keys(), ...enMap.keys()])).sort((a, b) => {
    const slugA = a.split('/')[1] ?? a;
    const slugB = b.split('/')[1] ?? b;
    const orderA = PREFERRED_PROJECT_ORDER.indexOf(slugA);
    const orderB = PREFERRED_PROJECT_ORDER.indexOf(slugB);
    if (orderA !== -1 && orderB !== -1) return orderA - orderB;
    if (orderA !== -1) return -1;
    if (orderB !== -1) return 1;
    return a.localeCompare(b);
  });

  const esItems = allKeys.map((k) => esMap.get(k)!);
  const enItems = allKeys.map((k) => enMap.get(k)!);

  function buildTabs(items: ProjectItem[], ui: ProjectsSectionUIConfig, labels: Record<string, string>): TabOptionLocale[] {
    const presentCategories = Array.from(new Set(items.map((item) => item.category)));
    return [
      { id: 'all', label: ui.allTabLabel },
      ...presentCategories.map((cat) => ({
        id: cat,
        label: labels[cat] ?? formatCategoryFallback(cat),
      })),
    ];
  }

  return {
    'es-CL': {
      sectionUI: {
        ...resolvedEsUi.sectionUI,
        categoryLabels: categoryLabelsEs,
        tabs: buildTabs(esItems, resolvedEsUi.sectionUI, categoryLabelsEs),
      },
      modalUI: resolvedEsUi.modalUI,
      items: esItems,
    },
    'en-US': {
      sectionUI: {
        ...resolvedEnUi.sectionUI,
        categoryLabels: categoryLabelsEn,
        tabs: buildTabs(enItems, resolvedEnUi.sectionUI, categoryLabelsEn),
      },
      modalUI: resolvedEnUi.modalUI,
      items: enItems,
    },
  };
}
