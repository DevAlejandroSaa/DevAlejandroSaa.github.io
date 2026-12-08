import type { TabOptionLocale } from '../shared.types';

export type MoreAboutCategory = string;

// --- LO QUE MUESTRA CADA PESTAÑA DE MÁS SOBRE MÍ ---
export interface MoreAboutItem {
  id: string;
  category: MoreAboutCategory;
  tabLabel?: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt?: string;
  description: string;
  bulletPoints?: string[];
  quote?: string;
}

// --- LO QUE MUESTRA LA SECCIÓN MÁS SOBRE MÍ ---
export interface MoreAboutMeSectionUI {
  filterAriaLabel: string;
  tabs: TabOptionLocale<MoreAboutCategory>[];
  keyPointsLabel?: string;
}

export interface MoreAboutMeSectionLocale {
  sectionUI: MoreAboutMeSectionUI;
  items: MoreAboutItem[];
}
