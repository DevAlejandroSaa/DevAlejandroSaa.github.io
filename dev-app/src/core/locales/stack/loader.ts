import path from 'node:path';
import type { Locale } from '@core/types/portfolio.types';
import {
  listSubdirectoriesSync,
  readJsonFileSync,
  resolveContentDir,
  type TabOptionLocale,
} from '../shared.types';
import type {
  StackCardItem,
  StackSectionLocale,
  StackSectionUIConfig,
} from './stack.interface';

interface StackUIJson {
  sectionUI: StackSectionUIConfig;
}

const CATEGORY_ORDER = [
  'backend',
  'frontend',
  'databases',
  'devops',
  'architecture-testing',
];

const PREFERRED_ITEM_ORDER = [
  'java',
  'spring-boot',
  'security',
  'apis-integration',
  'maven',
  'python-automation',
  'javascript',
  'typescript',
  'angular',
  'vue',
  'react',
  'astro',
  'svelte',
  'html-css',
  'postgresql',
  'mongodb',
  'oracle',
  'sql-server',
  'advanced-sql',
  'docker-jenkins',
  'cloud',
  'linux-bash',
  'git',
  'agile-tools',
  'architecture',
  'observability-logging',
  'resilience-config',
  'junit',
  'testcontainers',
  'playwright',
  'sonarqube',
];

function formatCategoryFallback(slug: string): string {
  return slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function isValidStackItem(value: unknown): value is StackCardItem {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.trim().length > 0 &&
    typeof candidate.name === 'string' &&
    candidate.name.trim().length > 0 &&
    typeof candidate.icon === 'string'
  );
}

export function loadStackLocale(
  customContentRoot?: string
): Record<Locale, StackSectionLocale> {
  const dir = resolveContentDir('stack', customContentRoot);
  const esUi = readJsonFileSync<StackUIJson>(path.join(dir, 'es-CL.json'));
  const enUi = readJsonFileSync<StackUIJson>(path.join(dir, 'en-US.json'));

  const categoryFolders = listSubdirectoriesSync(dir).sort((a, b) => {
    const idxA = CATEGORY_ORDER.indexOf(a);
    const idxB = CATEGORY_ORDER.indexOf(b);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.localeCompare(b);
  });

  const esMap = new Map<string, StackCardItem>();
  const enMap = new Map<string, StackCardItem>();

  for (const categoryFolder of categoryFolders) {
    const categoryPath = path.join(dir, categoryFolder);
    const techFolders = listSubdirectoriesSync(categoryPath);

    for (const techFolder of techFolders) {
      const techPath = path.join(categoryPath, techFolder);
      const esRaw = readJsonFileSync<StackCardItem>(path.join(techPath, 'es-CL.json'));
      const enRaw = readJsonFileSync<StackCardItem>(path.join(techPath, 'en-US.json'));

      const esValid = isValidStackItem(esRaw)
        ? { ...esRaw, category: esRaw.category || categoryFolder }
        : null;
      const enValid = isValidStackItem(enRaw)
        ? { ...enRaw, category: enRaw.category || categoryFolder }
        : null;

      const resolvedEs = esValid ?? enValid;
      const resolvedEn = enValid ?? esValid;
      if (resolvedEs && resolvedEn) {
        const key = `${categoryFolder}/${techFolder}`;
        esMap.set(key, resolvedEs);
        enMap.set(key, resolvedEn);
      }
    }
  }

  const allKeys = Array.from(new Set([...esMap.keys(), ...enMap.keys()])).sort((a, b) => {
    const itemA = esMap.get(a)!;
    const itemB = esMap.get(b)!;

    const catIdxA = CATEGORY_ORDER.indexOf(itemA.category);
    const catIdxB = CATEGORY_ORDER.indexOf(itemB.category);
    if (catIdxA !== catIdxB) {
      if (catIdxA === -1) return 1;
      if (catIdxB === -1) return -1;
      return catIdxA - catIdxB;
    }

    const orderA = PREFERRED_ITEM_ORDER.indexOf(itemA.id);
    const orderB = PREFERRED_ITEM_ORDER.indexOf(itemB.id);
    if (orderA !== -1 && orderB !== -1) return orderA - orderB;
    if (orderA !== -1) return -1;
    if (orderB !== -1) return 1;
    return a.localeCompare(b);
  });

  const esItems = allKeys.map((k) => esMap.get(k)!);
  const enItems = allKeys.map((k) => enMap.get(k)!);

  const fallbackUi: StackUIJson = esUi ?? enUi ?? {
    sectionUI: {
      allTabLabel: 'Todos',
      categoryLabels: {
        backend: 'Backend',
        frontend: 'Frontend',
        databases: 'Bases de Datos',
        devops: 'DevOps & Cloud',
        'architecture-testing': 'Arquitectura, Calidad & Testing',
      },
      labels: {
        masteredVersions: 'Versiones',
        complementsEcosystem: 'Complementos & Ecosistema',
      },
      emptyState: {
        title: 'Sin tecnologías registradas',
        description: 'No hay tecnologías publicadas.',
      },
    },
  };

  const resolvedEsUi = esUi ?? fallbackUi;
  const resolvedEnUi = enUi ?? fallbackUi;

  function buildTabs(items: StackCardItem[], ui: StackSectionUIConfig): TabOptionLocale[] {
    const present = Array.from(new Set(items.map((item) => item.category)));
    return [
      { id: 'all', label: ui.allTabLabel },
      ...present.map((cat) => ({
        id: cat,
        label: ui.categoryLabels[cat] ?? formatCategoryFallback(cat),
      })),
    ];
  }

  return {
    'es-CL': {
      sectionUI: {
        ...resolvedEsUi.sectionUI,
        tabs: buildTabs(esItems, resolvedEsUi.sectionUI),
      },
      items: esItems,
    },
    'en-US': {
      sectionUI: {
        ...resolvedEnUi.sectionUI,
        tabs: buildTabs(enItems, resolvedEnUi.sectionUI),
      },
      items: enItems,
    },
  };
}
