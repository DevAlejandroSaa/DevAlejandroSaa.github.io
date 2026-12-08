import path from 'node:path';
import type { Locale } from '@core/types/portfolio.types';
import {
  listSubdirectoriesSync,
  readJsonFileSync,
  resolveContentDir,
  type TabOptionLocale,
} from '../shared.types';
import type {
  MoreAboutItem,
  MoreAboutMeSectionLocale,
  MoreAboutMeSectionUI,
} from './more-about-me.interface';

interface MoreAboutUIJson {
  sectionUI: MoreAboutMeSectionUI;
}

const PREFERRED_TAB_ORDER = [
  'learning',
  'problem-solving',
  'philosophy',
  'collaboration',
  'ai-rag',
];

function isValidMoreAboutItem(value: unknown): value is MoreAboutItem {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.trim().length > 0 &&
    typeof candidate.title === 'string' &&
    typeof candidate.description === 'string' &&
    candidate.description.trim().length > 0
  );
}

export function loadMoreAboutMeLocale(
  customContentRoot?: string
): Record<Locale, MoreAboutMeSectionLocale> {
  const dir = resolveContentDir('more-about-me', customContentRoot);
  const esUi = readJsonFileSync<MoreAboutUIJson>(path.join(dir, 'es-CL.json'));
  const enUi = readJsonFileSync<MoreAboutUIJson>(path.join(dir, 'en-US.json'));

  const tabFolders = listSubdirectoriesSync(dir).sort((a, b) => {
    const idxA = PREFERRED_TAB_ORDER.indexOf(a);
    const idxB = PREFERRED_TAB_ORDER.indexOf(b);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.localeCompare(b);
  });

  const esItems: MoreAboutItem[] = [];
  const enItems: MoreAboutItem[] = [];

  for (const folder of tabFolders) {
    const tabPath = path.join(dir, folder);
    const esRaw = readJsonFileSync<MoreAboutItem>(path.join(tabPath, 'es-CL.json'));
    const enRaw = readJsonFileSync<MoreAboutItem>(path.join(tabPath, 'en-US.json'));

    const esValid = isValidMoreAboutItem(esRaw) ? { ...esRaw, category: esRaw.category || folder } : null;
    const enValid = isValidMoreAboutItem(enRaw) ? { ...enRaw, category: enRaw.category || folder } : null;

    const resolvedEs = esValid ?? enValid;
    const resolvedEn = enValid ?? esValid;

    if (resolvedEs && resolvedEn) {
      esItems.push(resolvedEs);
      enItems.push(resolvedEn);
    }
  }

  const fallbackUi: MoreAboutUIJson = esUi ?? enUi ?? {
    sectionUI: {
      filterAriaLabel: 'Filtrar aspectos de Más Sobre Mí',
      tabs: [],
      keyPointsLabel: 'Puntos clave:',
    },
  };

  const resolvedEsUi = esUi ?? fallbackUi;
  const resolvedEnUi = enUi ?? fallbackUi;

  function buildTabs(items: MoreAboutItem[], uiTabs: TabOptionLocale[]): TabOptionLocale[] {
    const uiMap = new Map(uiTabs.map((t) => [t.id, t.label]));
    return items.map((item) => ({
      id: item.category,
      label: item.tabLabel || uiMap.get(item.category) || item.title,
    }));
  }

  return {
    'es-CL': {
      sectionUI: {
        ...resolvedEsUi.sectionUI,
        tabs: buildTabs(esItems, resolvedEsUi.sectionUI.tabs),
      },
      items: esItems,
    },
    'en-US': {
      sectionUI: {
        ...resolvedEnUi.sectionUI,
        tabs: buildTabs(enItems, resolvedEnUi.sectionUI.tabs),
      },
      items: enItems,
    },
  };
}
