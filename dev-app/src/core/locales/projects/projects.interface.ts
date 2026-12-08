import type { TabOptionLocale } from '../shared.types';

export type ProjectStatus = 'in-development' | 'completed' | 'production';
export type ProjectMediaType = 'image' | 'diagram' | 'schema' | 'video';

// --- BLOQUE MULTIMEDIA REUTILIZABLE EN CUALQUIER PLANTILLA ---
export interface ProjectMediaItem {
  type: ProjectMediaType;
  url: string;
  title?: string;
  caption?: string;
  alt?: string;
}

// --- PLANTILLA CARD (es-CL.json / en-US.json) ---
export interface ProjectCardData {
  id: string;
  category: string;
  categoryLabel?: string;
  status?: ProjectStatus;
  image: string;
  title: string;
  description: string;
  stack: string[];
  githubUrl?: string;
  liveUrl?: string;
}

// --- PLANTILLA 1 MODAL: DETALLES (details.es-CL.json / details.en-US.json) ---
export interface ProjectDetailsTemplate {
  heroImage?: string;
  title?: string;
  fullDescription: string;
  multimedia?: ProjectMediaItem[];
}

// --- PLANTILLA 2 MODAL: DESGLOSE TÉCNICO (technical.es-CL.json / technical.en-US.json) ---
export interface ProjectDiagram {
  title: string;
  nodes?: string[];
  image?: string;
  imageAlt?: string;
  caption?: string;
}

export interface ProjectTechnicalTemplate {
  paragraphs: string[];
  diagrams: ProjectDiagram[];
  multimedia?: ProjectMediaItem[];
}

export type ProjectTechnicalBreakdown = ProjectTechnicalTemplate;

// --- PLANTILLA 3 MODAL: STACK (stack.es-CL.json / stack.en-US.json) ---
export interface ProjectStackGroup {
  section: string;
  icon?: string;
  description?: string;
  technologies: string[];
}

export interface ProjectStackTemplate {
  sections: ProjectStackGroup[];
  multimedia?: ProjectMediaItem[];
}

// --- MODELO RESUELTO DE PROYECTO (Card + 3 Plantillas del Modal) ---
export interface ProjectItem extends ProjectCardData {
  details: ProjectDetailsTemplate;
  technicalBreakdown: ProjectTechnicalTemplate;
  stackTemplate: ProjectStackTemplate;
  // Accesos directos de conveniencia
  fullDescription: string;
  stackSections: ProjectStackGroup[];
}

export interface ProjectsSectionUIConfig {
  filterAriaLabel: string;
  allTabLabel: string;
  categoryLabels: Record<string, string>;
  emptyState: {
    title: string;
    description: string;
  };
  card: {
    inDevelopmentRibbon: string;
    stackLabel: string;
    detailsButton: string;
    repoButton: string;
    demoButton: string;
    demoDisabledTitle: string;
  };
}

export interface ProjectsSectionUI extends ProjectsSectionUIConfig {
  tabs: TabOptionLocale[];
}

export interface ProjectsModalUI {
  defaultTitle: string;
  defaultDescription: string;
  closeAriaLabel: string;
  navTitle: string;
  tabs: {
    details: string;
    technical: string;
    stack: string;
  };
  fullDescriptionTitle: string;
  technicalParagraphsTitle: string;
  diagramsTitle: string;
  stackSectionsTitle: string;
  allStackSectionsLabel?: string;
  multimediaTitle?: string;
  mediaTypeLabels?: Record<ProjectMediaType, string>;
  linksTitle: string;
  repoButton: string;
  demoButton: string;
  demoUnavailable: string;
}

export interface ProjectsSectionLocale {
  sectionUI: ProjectsSectionUI;
  modalUI: ProjectsModalUI;
  items: ProjectItem[];
}
