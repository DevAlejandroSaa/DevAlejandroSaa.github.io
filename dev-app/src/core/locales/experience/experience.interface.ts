import type { TabOptionLocale } from '../shared.types';
import type { ProjectMediaItem } from '../projects/projects.interface';

export type ExperienceProjectSectionKind =
  | 'details'
  | 'problems'
  | 'blockers'
  | 'solutions'
  | 'architecture'
  | 'achievements'
  | 'stack'
  | 'multimedia'
  | 'custom';

export interface ExperienceSectionMetric {
  label: string;
  value: string;
  context?: string;
}

export interface ExperienceSectionDiagram {
  title: string;
  nodes?: string[];
  image?: string;
  imageAlt?: string;
  caption?: string;
}

export interface ExperienceSectionStackGroup {
  section: string;
  icon?: string;
  description?: string;
  technologies: string[];
}

export interface ExperienceSectionCallout {
  title: string;
  description: string;
  tone?: 'amber' | 'rose' | 'emerald' | 'blue';
}

// --- PLANTILLA DINÁMICA DE SECCIÓN DENTRO DE UN PROYECTO DE EXPERIENCIA ---
export interface ExperienceProjectSection {
  id: string;
  label: string;
  kind: ExperienceProjectSectionKind;
  icon?: string;
  title?: string;
  summary?: string;
  paragraphs?: string[];
  bullets?: string[];
  callout?: ExperienceSectionCallout;
  metrics?: ExperienceSectionMetric[];
  diagrams?: ExperienceSectionDiagram[];
  technologies?: string[];
  stackGroups?: ExperienceSectionStackGroup[];
  multimedia?: ProjectMediaItem[];
}

// --- PLANTILLA DE PROYECTO DENTRO DE LA CARPETA DE UNA EMPRESA ---
export interface ExperienceProjectTemplate {
  id: string;
  periodId?: string;
  order?: number;
  tabLabel: string;
  title: string;
  roleContext?: string;
  sections: ExperienceProjectSection[];
}

// Formato legacy opcional por compatibilidad con JSONs anteriores
export interface ExperienceLegacyProjectRaw {
  id: string;
  periodId?: string;
  order?: number;
  tabLabel: string;
  title: string;
  roleContext?: string;
  objective?: string;
  whatYouDid?: string[];
  specialCallout?: {
    title: string;
    description: string;
  };
  achievements?: string[];
  metrics?: ExperienceSectionMetric[];
  stack?: string[];
  sections?: ExperienceProjectSection[];
}

export type ExperienceModalProject = ExperienceProjectTemplate;

// --- LO QUE MUESTRA LA CARD Y DATOS DEL PERÍODO ---
export interface ExperienceCardData {
  id: string;
  periodId: string;
  periodLabel: string;
  year?: number;
  years?: number[];
  companyName: string;
  logo?: string;
  role: string;
  location: string;
  cardSummary?: string;
  mainLabor: string;
  mainAchievement: string;
  mainStack: string[];
}

export interface ExperienceSectionUIConfig {
  filterAriaLabel: string;
  allPeriodsLabel: string;
  card: {
    roleLabel: string;
    mainLaborLabel: string;
    mainAchievementLabel: string;
    mainStackLabel: string;
    projectSingular: string;
    projectPlural: string;
    viewDetails: string;
  };
}

export interface ExperienceSectionUI extends ExperienceSectionUIConfig {
  periods: TabOptionLocale[];
}

export interface ExperienceModalUI {
  defaultTitle: string;
  defaultSubtitle: string;
  closeAriaLabel: string;
  projectsNavTitle: string;
  selectProjectHint?: string;
  emptySectionsTitle?: string;
  projectSingular: string;
  projectPlural: string;
  objectiveTitle: string;
  activitiesTitle: string;
  achievementsTitle: string;
  stackTitle: string;
  multimediaTitle?: string;
}

// --- CONTRATO COMPLETO DE EXPERIENCIA ---
export interface ExperienceItem extends ExperienceCardData {
  matchedPeriods?: string[];
  projects: ExperienceModalProject[];
}

export interface ExperienceSectionLocale {
  sectionUI: ExperienceSectionUI;
  modalUI: ExperienceModalUI;
  items: ExperienceItem[];
}
