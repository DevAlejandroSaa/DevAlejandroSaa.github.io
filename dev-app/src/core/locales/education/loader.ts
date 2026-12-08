import path from 'node:path';
import type { Locale } from '@core/types/portfolio.types';
import {
  listSubdirectoriesSync,
  readJsonFileSync,
  resolveContentDir,
  type TabOptionLocale,
} from '../shared.types';
import type {
  EducationItem,
  EducationModalUI,
  EducationSectionLocale,
  EducationSectionUIConfig,
} from './education.interface';

interface EducationUIJson {
  sectionUI: EducationSectionUIConfig;
  modalUI: EducationModalUI;
}

const PREFERRED_CATEGORY_ORDER = ['university', 'diplomas-certifications'];

function formatCategoryFallback(slug: string): string {
  return slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function isValidEducationItem(value: unknown): value is EducationItem {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.trim().length > 0 &&
    typeof candidate.degree === 'string' &&
    candidate.degree.trim().length > 0 &&
    typeof candidate.institution === 'string'
  );
}

export function loadEducationLocale(
  customContentRoot?: string
): Record<Locale, EducationSectionLocale> {
  const dir = resolveContentDir('education', customContentRoot);
  const esUi = readJsonFileSync<EducationUIJson>(path.join(dir, 'es-CL.json'));
  const enUi = readJsonFileSync<EducationUIJson>(path.join(dir, 'en-US.json'));

  const categoryFolders = listSubdirectoriesSync(dir).sort((a, b) => {
    const idxA = PREFERRED_CATEGORY_ORDER.indexOf(a);
    const idxB = PREFERRED_CATEGORY_ORDER.indexOf(b);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.localeCompare(b);
  });

  const esItems: EducationItem[] = [];
  const enItems: EducationItem[] = [];

  for (const categoryFolder of categoryFolders) {
    const catPath = path.join(dir, categoryFolder);
    const studyFolders = listSubdirectoriesSync(catPath);

    for (const studyFolder of studyFolders) {
      const studyPath = path.join(catPath, studyFolder);
      const esRaw = readJsonFileSync<EducationItem>(path.join(studyPath, 'es-CL.json'));
      const enRaw = readJsonFileSync<EducationItem>(path.join(studyPath, 'en-US.json'));

      const esValid = isValidEducationItem(esRaw) ? { ...esRaw, category: esRaw.category || categoryFolder } : null;
      const enValid = isValidEducationItem(enRaw) ? { ...enRaw, category: enRaw.category || categoryFolder } : null;

      const resolvedEs = esValid ?? enValid;
      const resolvedEn = enValid ?? esValid;
      if (resolvedEs && resolvedEn) {
        esItems.push(resolvedEs);
        enItems.push(resolvedEn);
      }
    }
  }

  const fallbackUi: EducationUIJson = esUi ?? enUi ?? {
    sectionUI: {
      filterAriaLabel: 'Filtrar formación',
      allTabLabel: 'Todos',
      categoryLabels: {
        university: 'Universidad',
        'diplomas-certifications': 'Diplomados & Certificaciones',
      },
      recordSingular: 'registro de formación',
      recordPlural: 'registros de formación',
      card: {
        viewDocument: 'Ver documento',
        downloadDocument: 'Descargar documento',
        highlightsTitle: 'Áreas de formación clave:',
        footerLabel: 'Formación Profesional',
        verifiedBadge: 'Validado',
      },
      emptyState: {
        title: 'Sin registros académicos',
        description: 'No hay registros publicados.',
      },
    },
    modalUI: {
      defaultTitle: 'Documento de Respaldo',
      closeAriaLabel: 'Cerrar',
      downloadButton: 'Descargar',
      closeButton: 'Cerrar',
    },
  };

  const resolvedEsUi = esUi ?? fallbackUi;
  const resolvedEnUi = enUi ?? fallbackUi;

  function buildTabs(items: EducationItem[], ui: EducationSectionUIConfig): TabOptionLocale[] {
    const cats = Array.from(new Set(items.map((item) => item.category)));
    return [
      { id: 'all', label: ui.allTabLabel },
      ...cats.map((cat) => ({
        id: cat,
        label: ui.categoryLabels[cat] ?? formatCategoryFallback(cat),
      })),
    ];
  }

  function formatCount(count: number, ui: EducationSectionUIConfig): string {
    return `${count} ${count === 1 ? ui.recordSingular : ui.recordPlural}`;
  }

  return {
    'es-CL': {
      sectionUI: {
        ...resolvedEsUi.sectionUI,
        tabs: buildTabs(esItems, resolvedEsUi.sectionUI),
        recordsCountLabel: formatCount(esItems.length, resolvedEsUi.sectionUI),
      },
      modalUI: resolvedEsUi.modalUI,
      items: esItems,
    },
    'en-US': {
      sectionUI: {
        ...resolvedEnUi.sectionUI,
        tabs: buildTabs(enItems, resolvedEnUi.sectionUI),
        recordsCountLabel: formatCount(enItems.length, resolvedEnUi.sectionUI),
      },
      modalUI: resolvedEnUi.modalUI,
      items: enItems,
    },
  };
}
