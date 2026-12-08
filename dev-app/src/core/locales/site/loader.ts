import path from 'node:path';
import type { Locale } from '@core/types/portfolio.types';
import { readJsonFileSync, resolveSiteConfigDir } from '../shared.types';
import { DEFAULT_SITE_CONFIG, DEFAULT_SITE_LOCALE } from './site.defaults';
import type { SiteConfigJson, SiteLocaleJson } from './site.interface';

export function loadSiteConfig(customContentRoot?: string): SiteConfigJson {
  const dir = resolveSiteConfigDir(customContentRoot);
  const raw = readJsonFileSync<Partial<SiteConfigJson>>(path.join(dir, 'config.json'));
  if (!raw) return DEFAULT_SITE_CONFIG;

  return {
    urls: {
      ...DEFAULT_SITE_CONFIG.urls,
      ...(raw.urls ?? {}),
    },
    contact: {
      ...DEFAULT_SITE_CONFIG.contact,
      ...(raw.contact ?? {}),
    },
    media: {
      avatarImage: raw.media?.avatarImage ?? DEFAULT_SITE_CONFIG.media.avatarImage,
      ogImage: raw.media?.ogImage ?? DEFAULT_SITE_CONFIG.media.ogImage,
      companyLogos: {
        ...DEFAULT_SITE_CONFIG.media.companyLogos,
        ...(raw.media?.companyLogos ?? {}),
      },
    },
    cv: {
      'es-CL': {
        filePath: raw.cv?.['es-CL']?.filePath ?? DEFAULT_SITE_CONFIG.cv['es-CL'].filePath,
        ...(raw.cv?.['es-CL']?.fileName ? { fileName: raw.cv['es-CL'].fileName } : {}),
      },
      'en-US': {
        filePath: raw.cv?.['en-US']?.filePath ?? DEFAULT_SITE_CONFIG.cv['en-US'].filePath,
        ...(raw.cv?.['en-US']?.fileName ? { fileName: raw.cv['en-US'].fileName } : {}),
      },
    },
  };
}

function mergeSiteLocale(base: SiteLocaleJson, override?: Partial<SiteLocaleJson> | null): SiteLocaleJson {
  if (!override) return base;
  return {
    seo: { ...base.seo, ...(override.seo ?? {}) },
    identity: { ...base.identity, ...(override.identity ?? {}) },
    social: { ...base.social, ...(override.social ?? {}) },
    header: {
      ...base.header,
      ...(override.header ?? {}),
      nav: { ...base.header.nav, ...(override.header?.nav ?? {}) },
    },
    sections: {
      experience: { ...base.sections.experience, ...(override.sections?.experience ?? {}) },
      education: { ...base.sections.education, ...(override.sections?.education ?? {}) },
      projects: { ...base.sections.projects, ...(override.sections?.projects ?? {}) },
      stack: { ...base.sections.stack, ...(override.sections?.stack ?? {}) },
      moreAboutMe: { ...base.sections.moreAboutMe, ...(override.sections?.moreAboutMe ?? {}) },
      contact: { ...base.sections.contact, ...(override.sections?.contact ?? {}) },
    },
    footer: { ...base.footer, ...(override.footer ?? {}) },
  };
}

export function loadSiteLocale(customContentRoot?: string): Record<Locale, SiteLocaleJson> {
  const dir = resolveSiteConfigDir(customContentRoot);
  const esRaw = readJsonFileSync<Partial<SiteLocaleJson>>(path.join(dir, 'es-CL.json'));
  const enRaw = readJsonFileSync<Partial<SiteLocaleJson>>(path.join(dir, 'en-US.json'));

  return {
    'es-CL': mergeSiteLocale(DEFAULT_SITE_LOCALE['es-CL'], esRaw ?? enRaw),
    'en-US': mergeSiteLocale(DEFAULT_SITE_LOCALE['en-US'], enRaw ?? esRaw),
  };
}
