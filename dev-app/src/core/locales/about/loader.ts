import path from 'node:path';
import type { Locale } from '@core/types/portfolio.types';
import { readJsonFileSync, resolveContentDir } from '../shared.types';
import { loadSiteConfig, loadSiteLocale } from '../site/loader';
import { ABOUT_TRANSVERSAL } from './about.constants';
import type {
  AboutContentTemplate,
  AboutLocale,
} from './about.interface';

export { ABOUT_TRANSVERSAL };

export function loadAboutLocale(customContentRoot?: string): Record<Locale, AboutLocale> {
  const dir = resolveContentDir('about', customContentRoot);
  const esJson = readJsonFileSync<AboutContentTemplate>(path.join(dir, 'es-CL.json'));
  const enJson = readJsonFileSync<AboutContentTemplate>(path.join(dir, 'en-US.json'));
  const siteConfig = loadSiteConfig(customContentRoot);
  const siteLocale = loadSiteLocale(customContentRoot);

  const fallback: AboutContentTemplate = {
    kicker: 'Acerca de mí',
    role: 'Desarrollador Fullstack Java | Spring Boot',
    location: 'Temuco, Chile',
    bio: '',
    highlights: [],
    avatar: { alt: 'Alejandro Saa', caption: 'Spring Boot', cityTag: 'Temuco, CL' },
  };

  const esContent = esJson ?? enJson ?? fallback;
  const enContent = enJson ?? esJson ?? fallback;

  const buildTransversal = (loc: Locale) => ({
    greeting: siteLocale[loc].identity.greeting || ABOUT_TRANSVERSAL[loc].greeting,
    fullName: siteLocale[loc].identity.fullName || ABOUT_TRANSVERSAL[loc].fullName,
    avatarImage: siteConfig.media.avatarImage || ABOUT_TRANSVERSAL[loc].avatarImage,
    social: {
      linkedin: siteLocale[loc].social.linkedinLabel || ABOUT_TRANSVERSAL[loc].social.linkedin,
      linkedinAriaLabel:
        siteLocale[loc].social.linkedinAriaLabel || ABOUT_TRANSVERSAL[loc].social.linkedinAriaLabel,
      github: siteLocale[loc].social.githubLabel || ABOUT_TRANSVERSAL[loc].social.github,
      githubAriaLabel:
        siteLocale[loc].social.githubAriaLabel || ABOUT_TRANSVERSAL[loc].social.githubAriaLabel,
      downloadCv:
        siteLocale[loc].social.downloadCvLabel || ABOUT_TRANSVERSAL[loc].social.downloadCv,
      downloadCvAriaLabel:
        siteLocale[loc].social.downloadCvAriaLabel ||
        ABOUT_TRANSVERSAL[loc].social.downloadCvAriaLabel,
      cvFilePath: siteConfig.cv[loc].filePath || ABOUT_TRANSVERSAL[loc].social.cvFilePath,
      cvFileName: siteConfig.cv[loc].fileName || ABOUT_TRANSVERSAL[loc].social.cvFileName,
    },
  });

  return {
    'es-CL': {
      ...buildTransversal('es-CL'),
      ...esContent,
      avatarImage: esContent.avatarImage || siteConfig.media.avatarImage || ABOUT_TRANSVERSAL['es-CL'].avatarImage,
    },
    'en-US': {
      ...buildTransversal('en-US'),
      ...enContent,
      avatarImage: enContent.avatarImage || siteConfig.media.avatarImage || ABOUT_TRANSVERSAL['en-US'].avatarImage,
    },
  };
}
