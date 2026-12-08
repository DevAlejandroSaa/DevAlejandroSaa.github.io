import fs from 'node:fs';
import path from 'node:path';
import type { Locale } from '@core/types/portfolio.types';
import { listFilesSync, readJsonFileSync, resolveContentDir } from '../shared.types';
import { loadSiteConfig, loadSiteLocale } from '../site/loader';
import { ABOUT_TRANSVERSAL } from './about.constants';
import type {
  AboutContentTemplate,
  AboutLocale,
} from './about.interface';

export { ABOUT_TRANSVERSAL };

function detectCvFileInFolder(folderWebPath: string): string {
  const cleanRel = folderWebPath.replace(/^\/+/, '').replace(/\/+$/, '');
  if (!cleanRel) return '';
  const diskDir = path.resolve(process.cwd(), 'public', cleanRel);
  if (!fs.existsSync(diskDir)) return '';
  const files = listFilesSync(diskDir);
  const pdf = files.find((f) => f.toLowerCase().endsWith('.pdf'));
  return pdf ?? files[0] ?? '';
}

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

  const resolveCvFromFolder = (
    filePath?: string,
    explicitName?: string,
    fallbackPath = ''
  ): { cvFilePath: string; cvFileName: string } => {
    const rawPath = (filePath || fallbackPath).trim();
    if (!rawPath) return { cvFilePath: '', cvFileName: explicitName?.trim() || '' };

    if (rawPath.endsWith('/')) {
      const detected = explicitName?.trim() || detectCvFileInFolder(rawPath);
      return {
        cvFilePath: detected ? `${rawPath}${detected}` : rawPath,
        cvFileName: detected,
      };
    }

    const basename = path.posix.basename(rawPath);
    return {
      cvFilePath: rawPath,
      cvFileName: explicitName?.trim() || basename,
    };
  };

  const buildTransversal = (loc: Locale) => {
    const { cvFilePath, cvFileName } = resolveCvFromFolder(
      siteConfig.cv[loc].filePath,
      siteConfig.cv[loc].fileName,
      ABOUT_TRANSVERSAL[loc].social.cvFilePath
    );
    return {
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
        cvFilePath,
        cvFileName,
      },
    };
  };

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
