export interface AboutHighlight {
  value: string;
  label: string;
}

// --- PLANTILLA EDITABLE (public/site/content/about/*.json) ---
export interface AboutContentTemplate {
  kicker: string;
  role: string;
  location: string;
  bio: string;
  highlights: AboutHighlight[];
  avatarImage?: string;
  avatar: {
    alt: string;
    caption: string;
    cityTag: string;
  };
}

// --- ELEMENTOS TRANSVERSALES (No editables en el JSON de contenido) ---
export interface AboutTransversalConfig {
  greeting: string;
  fullName: string;
  avatarImage: string;
  social: {
    linkedin: string;
    linkedinAriaLabel: string;
    github: string;
    githubAriaLabel: string;
    downloadCv: string;
    downloadCvAriaLabel: string;
    cvFilePath: string;
    cvFileName: string;
  };
}

export interface AboutLocale extends Omit<AboutContentTemplate, 'avatarImage'>, AboutTransversalConfig {}
