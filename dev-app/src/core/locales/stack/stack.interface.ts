import type { TabOptionLocale } from '../shared.types';

export type StackMainCategory =
  | 'all'
  | 'backend'
  | 'frontend'
  | 'databases'
  | 'devops'
  | 'architecture-testing';

export type StackSectionCategory = string;

// --- LO QUE MUESTRA CADA TARJETA DE STACK ---
export interface StackCardItem {
  id: string;
  name: string;
  category: StackSectionCategory;
  categoryLabel: string;
  icon: string;
  iconColor: string;
  versions?: string[];
  complements?: string[];
}

export interface StackSectionUIConfig {
  allTabLabel: string;
  categoryLabels: Record<string, string>;
  labels: {
    masteredVersions: string;
    complementsEcosystem: string;
  };
  emptyState: {
    title: string;
    description: string;
  };
}

// --- LO QUE MUESTRA LA SECCIÓN STACK ---
export interface StackSectionUI extends StackSectionUIConfig {
  tabs: TabOptionLocale[];
}

export interface StackSectionLocale {
  sectionUI: StackSectionUI;
  items: StackCardItem[];
}
