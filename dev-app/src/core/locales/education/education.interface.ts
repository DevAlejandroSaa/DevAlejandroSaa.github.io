import type { TabOptionLocale } from '../shared.types';

export type EducationCategory = string;

// --- LO QUE MUESTRA CADA TARJETA DE EDUCACIÓN ---
export interface EducationItem {
  id: string;
  category: EducationCategory;
  degree: string;
  institution: string;
  location?: string;
  period?: string;
  status: string;
  badge: string;
  icon: string;
  iconColor: string;
  highlights?: string[];
  certificateImage?: string;
  certificateUrl?: string;
}

// --- LO QUE MUESTRA LA SECCIÓN EDUCACIÓN ---
export interface EducationSectionUIConfig {
  filterAriaLabel: string;
  allTabLabel: string;
  categoryLabels: Record<string, string>;
  recordSingular: string;
  recordPlural: string;
  card: {
    viewDocument: string;
    downloadDocument: string;
    highlightsTitle: string;
    footerLabel: string;
    verifiedBadge: string;
  };
  emptyState: {
    title: string;
    description: string;
  };
}

export interface EducationSectionUI extends EducationSectionUIConfig {
  tabs: TabOptionLocale[];
  recordsCountLabel: string;
}

// --- LO QUE MUESTRA EL MODAL DE DOCUMENTO (Opcional cuando existe imagen) ---
export interface EducationModalUI {
  defaultTitle: string;
  closeAriaLabel: string;
  downloadButton: string;
  closeButton: string;
}

export interface EducationSectionLocale {
  sectionUI: EducationSectionUI;
  modalUI: EducationModalUI;
  items: EducationItem[];
}
