import type { AboutContentTemplate } from './about/about.interface';
import { ABOUT_TRANSVERSAL } from './about/about.constants';
import type { ContactSectionLocale } from './contact/contact.interface';
import type { EducationItem, EducationSectionUIConfig, EducationModalUI } from './education/education.interface';
import type {
  ExperienceCardData,
  ExperienceItem,
  ExperienceLegacyProjectRaw,
  ExperienceModalUI,
  ExperienceProjectSection,
  ExperienceProjectSectionKind,
  ExperienceProjectTemplate,
  ExperienceSectionUIConfig,
} from './experience/experience.interface';
import {
  MANAGED_PERIODS,
  buildBilingualPeriodTabs,
  extractPeriodSortScore,
  getMatchingPeriodIdsForExperience,
  type PeriodDefinition,
} from '../periods';
import {
  DEFAULT_SITE_CONFIG,
  DEFAULT_SITE_LOCALE,
  resolveCompanyLogoPath,
} from './site/site.defaults';
import type { SiteConfigJson, SiteLocaleJson } from './site/site.interface';
import type { MoreAboutItem, MoreAboutMeSectionUI } from './more-about-me/more-about-me.interface';
import type {
  ProjectCardData,
  ProjectDetailsTemplate,
  ProjectItem,
  ProjectMediaItem,
  ProjectMediaType,
  ProjectStackGroup,
  ProjectStackTemplate,
  ProjectsModalUI,
  ProjectsSectionUIConfig,
  ProjectTechnicalTemplate,
} from './projects/projects.interface';
import type { StackCardItem, StackSectionUIConfig } from './stack/stack.interface';
import { getExperienceSectionIconMeta, getStackSectionIconMeta, getTechIconMeta } from './tech-icon';

interface ContentManifest {
  config?: string[];
  site?: string[];
  cv?: Record<string, string[]>;
  about: string[];
  contact: string[];
  experience: {
    ui: string[];
    companies: Record<string, string[]>;
    companyProjects?: Record<string, Record<string, string[]>>;
  };
  education: {
    ui: string[];
    categories: Record<string, Record<string, string[]>>;
  };
  projects: {
    ui: string[];
    categories: Record<string, { hasMeta?: boolean; projects: Record<string, string[]> }>;
  };
  stack: {
    ui: string[];
    categories: Record<string, Record<string, string[]>>;
  };
  moreAboutMe: {
    ui: string[];
    tabs: Record<string, string[]>;
  };
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getAssetBasePrefix(): string {
  if (typeof document === 'undefined') return './';
  const meta = document.querySelector('meta[name="portfolio-asset-base"]');
  const content = meta?.getAttribute('content')?.trim();
  if (!content) return './';
  return content.endsWith('/') ? content : `${content}/`;
}

function resolvePublicUrl(url: string): string {
  const trimmed = String(url ?? '').trim();
  if (!trimmed) return trimmed;
  if (/^(https?:)?\/\//i.test(trimmed) || trimmed.startsWith('data:') || trimmed.startsWith('blob:') || trimmed.startsWith('./') || trimmed.startsWith('#')) {
    return trimmed;
  }
  return trimmed.startsWith('/') ? `${getAssetBasePrefix()}${trimmed.slice(1)}` : trimmed;
}

function resolveCvEntry(
  filePath?: string,
  explicitName?: string,
  manifestCv: Record<string, string[]> = {}
): { href: string; fileName: string } {
  const rawPath = String(filePath ?? '').trim();
  if (!rawPath) return { href: '', fileName: explicitName?.trim() || '' };

  if (rawPath.endsWith('/')) {
    const folderKey = rawPath.replace(/^\/+|\/+$/g, '').split('/').pop() || '';
    const files = manifestCv[folderKey] ?? [];
    const detected =
      explicitName?.trim() || files.find((f) => f.toLowerCase().endsWith('.pdf')) || files[0] || '';
    return {
      href: resolvePublicUrl(detected ? `${rawPath}${detected}` : rawPath),
      fileName: detected,
    };
  }

  const baseName = rawPath.split('/').pop() || '';
  return {
    href: resolvePublicUrl(rawPath),
    fileName: explicitName?.trim() || baseName,
  };
}

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(resolvePublicUrl(url), { cache: 'no-store' });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function renderTechBadge(name: string, nameEn?: string, size: 'xs' | 'sm' | 'md' = 'sm'): string {
  const tech = getTechIconMeta(name);
  const sizeClass =
    size === 'md'
      ? 'text-sm px-3.5 py-1.5 gap-2'
      : size === 'xs'
      ? 'text-xs px-2.5 py-1 gap-1.5'
      : 'text-xs sm:text-sm px-3 py-1 gap-2';
  const iconSize = size === 'md' ? 'text-base' : size === 'xs' ? 'text-xs sm:text-sm' : 'text-sm sm:text-base';
  const hasLocalized = Boolean(nameEn && nameEn !== name);
  return `<span class="inline-flex items-center rounded-lg font-mono font-medium bg-stone-100 dark:bg-stone-800/95 text-stone-700 dark:text-stone-100 border border-stone-200/90 dark:border-amber-500/25 shadow-2xs hover:border-amber-400 dark:hover:border-amber-400/50 transition-colors ${sizeClass}">
    <i class="${escapeHtml(tech.icon)} ${escapeHtml(tech.color)} ${iconSize}" aria-hidden="true"></i>
    ${
      hasLocalized
        ? `<span data-i18n-es>${escapeHtml(name)}</span><span data-i18n-en>${escapeHtml(nameEn)}</span>`
        : `<span>${escapeHtml(name)}</span>`
    }
  </span>`;
}

function companyLogoHtml(
  companyName: string,
  companyLogos: Record<string, string> = DEFAULT_SITE_CONFIG.media.companyLogos,
  explicitLogo?: string
): string {
  const logoPath = resolveCompanyLogoPath(companyName, companyLogos, explicitLogo);
  if (logoPath) {
    return `<img src="${escapeHtml(resolvePublicUrl(logoPath))}" alt="Logo ${escapeHtml(companyName)}" referrerpolicy="no-referrer" class="w-full h-full object-contain" loading="lazy" />`;
  }
  return '<i class="fa-solid fa-briefcase text-amber-500 text-xl" aria-hidden="true"></i>';
}

function formatFallbackCategory(slug: string): string {
  return slug
    .split(/[-_]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function getProjectCatIcon(cat: string): string {
  const lower = cat.toLowerCase();
  if (lower.includes('saas') || lower.includes('cloud')) return 'fa-solid fa-cloud text-[#38BDF8]';
  if (lower.includes('fullstack')) return 'fa-solid fa-laptop-code text-[#A78BFA]';
  if (lower.includes('micro')) return 'fa-solid fa-network-wired text-[#34D399]';
  if (lower.includes('api')) return 'fa-solid fa-server text-[#FBBF24]';
  if (lower.includes('ia') || lower.includes('ai') || lower.includes('rag')) return 'fa-solid fa-brain text-[#C084FC]';
  return 'fa-solid fa-folder-open text-amber-400';
}

function getMoreCatIcon(cat: string): string {
  switch (cat) {
    case 'learning':
      return 'fa-solid fa-graduation-cap text-[#0284C7]';
    case 'problem-solving':
      return 'fa-solid fa-brain text-[#8B5CF6]';
    case 'philosophy':
      return 'fa-solid fa-users-gear text-[#F59E0B]';
    case 'collaboration':
      return 'fa-solid fa-handshake-angle text-[#10B981]';
    case 'ai-rag':
      return 'fa-solid fa-microchip text-[#A855F7]';
    default:
      return 'fa-solid fa-circle-info text-amber-500';
  }
}

function setAllText(selector: string, val?: string) {
  if (val === undefined) return;
  document.querySelectorAll(selector).forEach((el) => {
    el.textContent = val;
  });
}

function syncSeoForLocale(esSite: SiteLocaleJson, enSite: SiteLocaleJson) {
  const locale = document.documentElement.getAttribute('data-locale') || 'es-CL';
  const active = locale === 'en-US' ? enSite : esSite;
  if (active.seo?.title) {
    document.title = active.seo.title;
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', active.seo.title);
    const twTitle = document.querySelector('meta[name="twitter:title"]');
    if (twTitle) twTitle.setAttribute('content', active.seo.title);
  }
  if (active.seo?.description) {
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', active.seo.description);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', active.seo.description);
    const twDesc = document.querySelector('meta[name="twitter:description"]');
    if (twDesc) twDesc.setAttribute('content', active.seo.description);
  }
  if (active.seo?.ogImageAlt) {
    const ogImgAlt = document.querySelector('meta[property="og:image:alt"]');
    if (ogImgAlt) ogImgAlt.setAttribute('content', active.seo.ogImageAlt);
    const twImgAlt = document.querySelector('meta[name="twitter:image:alt"]');
    if (twImgAlt) twImgAlt.setAttribute('content', active.seo.ogImageAlt);
  }
}

async function hydrateSite(
  siteFiles: string[] = [],
  manifestCv: Record<string, string[]> = {}
): Promise<{
  config: SiteConfigJson;
  esSite: SiteLocaleJson;
  enSite: SiteLocaleJson;
  periods: PeriodDefinition[];
}> {
  const [rawCfg, rawEs, rawEn, rawPeriods] = await Promise.all([
    siteFiles.includes('config.json') ? fetchJson<Partial<SiteConfigJson>>('/site/config/config.json') : null,
    siteFiles.includes('es-CL.json') ? fetchJson<Partial<SiteLocaleJson>>('/site/config/es-CL.json') : null,
    siteFiles.includes('en-US.json') ? fetchJson<Partial<SiteLocaleJson>>('/site/config/en-US.json') : null,
    siteFiles.includes('periods.json') ? fetchJson<PeriodDefinition[]>('/site/config/periods.json') : null,
  ]);

  const config: SiteConfigJson = {
    urls: { ...DEFAULT_SITE_CONFIG.urls, ...(rawCfg?.urls ?? {}) },
    contact: { ...DEFAULT_SITE_CONFIG.contact, ...(rawCfg?.contact ?? {}) },
    media: {
      avatarImage: rawCfg?.media?.avatarImage ?? DEFAULT_SITE_CONFIG.media.avatarImage,
      companyLogos: {
        ...DEFAULT_SITE_CONFIG.media.companyLogos,
        ...(rawCfg?.media?.companyLogos ?? {}),
      },
    },
    cv: {
      'es-CL': {
        filePath: rawCfg?.cv?.['es-CL']?.filePath ?? DEFAULT_SITE_CONFIG.cv['es-CL'].filePath,
        ...(rawCfg?.cv?.['es-CL']?.fileName ? { fileName: rawCfg.cv['es-CL'].fileName } : {}),
      },
      'en-US': {
        filePath: rawCfg?.cv?.['en-US']?.filePath ?? DEFAULT_SITE_CONFIG.cv['en-US'].filePath,
        ...(rawCfg?.cv?.['en-US']?.fileName ? { fileName: rawCfg.cv['en-US'].fileName } : {}),
      },
    },
  };

  const mergeLoc = (base: SiteLocaleJson, ov?: Partial<SiteLocaleJson> | null): SiteLocaleJson => ({
    seo: { ...base.seo, ...(ov?.seo ?? {}) },
    identity: { ...base.identity, ...(ov?.identity ?? {}) },
    social: { ...base.social, ...(ov?.social ?? {}) },
    header: {
      ...base.header,
      ...(ov?.header ?? {}),
      nav: { ...base.header.nav, ...(ov?.header?.nav ?? {}) },
    },
    sections: {
      experience: { ...base.sections.experience, ...(ov?.sections?.experience ?? {}) },
      education: { ...base.sections.education, ...(ov?.sections?.education ?? {}) },
      projects: { ...base.sections.projects, ...(ov?.sections?.projects ?? {}) },
      stack: { ...base.sections.stack, ...(ov?.sections?.stack ?? {}) },
      moreAboutMe: { ...base.sections.moreAboutMe, ...(ov?.sections?.moreAboutMe ?? {}) },
      contact: { ...base.sections.contact, ...(ov?.sections?.contact ?? {}) },
    },
    footer: { ...base.footer, ...(ov?.footer ?? {}) },
  });

  const esSite = mergeLoc(DEFAULT_SITE_LOCALE['es-CL'], rawEs ?? rawEn);
  const enSite = mergeLoc(DEFAULT_SITE_LOCALE['en-US'], rawEn ?? rawEs);
  const periods = Array.isArray(rawPeriods)
    ? rawPeriods.filter((p) => Boolean(p && typeof p.id === 'string' && p.id.trim().length > 0 && p.label))
    : MANAGED_PERIODS;

  // SEO dinámico
  syncSeoForLocale(esSite, enSite);
  if (document.documentElement.dataset.siteSeoBound !== '1') {
    document.documentElement.dataset.siteSeoBound = '1';
    window.addEventListener('portfolio:locale-change', () => syncSeoForLocale(esSite, enSite));
  }

  // Enlaces sociales globales (LinkedIn, GitHub)
  document.querySelectorAll<HTMLAnchorElement>('a[data-social-href="linkedin"]').forEach((el) => {
    el.href = config.urls.linkedin;
    el.setAttribute('aria-label', esSite.social.linkedinAriaLabel);
    el.setAttribute('title', esSite.social.linkedinLabel);
  });
  document.querySelectorAll<HTMLAnchorElement>('a[data-social-href="github"]').forEach((el) => {
    el.href = config.urls.github;
    el.setAttribute('aria-label', esSite.social.githubAriaLabel);
    el.setAttribute('title', esSite.social.githubLabel);
  });

  // CV descargable por idioma (descubierto desde carpeta en manifest.cv)
  const cvBtn = document.getElementById('download-cv-btn') as HTMLAnchorElement | null;
  if (cvBtn) {
    const cvEs = resolveCvEntry(config.cv['es-CL'].filePath, config.cv['es-CL'].fileName, manifestCv);
    const cvEn = resolveCvEntry(config.cv['en-US'].filePath, config.cv['en-US'].fileName, manifestCv);
    cvBtn.setAttribute('data-href-es', cvEs.href);
    cvBtn.setAttribute('data-href-en', cvEn.href);
    cvBtn.setAttribute('data-download-es', cvEs.fileName);
    cvBtn.setAttribute('data-download-en', cvEn.fileName);
    const isEs = (document.documentElement.getAttribute('data-locale') || 'es-CL') !== 'en-US';
    cvBtn.href = isEs ? cvEs.href : cvEn.href;
    cvBtn.download = isEs ? cvEs.fileName : cvEn.fileName;
  }

  // Endpoint API de contacto
  const contactForm = document.getElementById('contact-form') as HTMLFormElement | null;
  if (contactForm) {
    contactForm.dataset.apiBase = config.urls.contactApiBaseUrl;
    contactForm.dataset.apiEndpoint = config.urls.contactApiEndpoint;
  }

  // Header & marca
  setAllText('[data-site-brand-es]', esSite.identity.brandName);
  setAllText('[data-site-brand-en]', enSite.identity.brandName);
  setAllText('[data-site-contact-btn-es]', esSite.header.contactButtonLabel);
  setAllText('[data-site-contact-btn-en]', enSite.header.contactButtonLabel);
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  if (mobileToggle) mobileToggle.setAttribute('aria-label', esSite.header.mobileMenuAriaLabel);
  (Object.keys(esSite.header.nav) as Array<keyof SiteLocaleJson['header']['nav']>).forEach((navKey) => {
    setAllText(`[data-site-nav-es="${navKey}"]`, esSite.header.nav[navKey]);
    setAllText(`[data-site-nav-en="${navKey}"]`, enSite.header.nav[navKey]);
  });

  // Identidad & botones sociales
  setAllText('[data-site-greeting-es]', esSite.identity.greeting);
  setAllText('[data-site-greeting-en]', enSite.identity.greeting);
  setAllText('[data-site-fullname]', esSite.identity.fullName);
  setAllText('[data-site-initials]', esSite.identity.initials);
  setAllText('[data-site-linkedin-label-es]', esSite.social.linkedinLabel);
  setAllText('[data-site-linkedin-label-en]', enSite.social.linkedinLabel);
  setAllText('[data-site-github-label-es]', esSite.social.githubLabel);
  setAllText('[data-site-github-label-en]', enSite.social.githubLabel);
  setAllText('[data-site-cv-label-es]', esSite.social.downloadCvLabel);
  setAllText('[data-site-cv-label-en]', enSite.social.downloadCvLabel);

  // Títulos y kickers de secciones
  (Object.keys(esSite.sections) as Array<keyof SiteLocaleJson['sections']>).forEach((secKey) => {
    setAllText(`[data-section-kicker-es="${secKey}"]`, esSite.sections[secKey].kicker);
    setAllText(`[data-section-kicker-en="${secKey}"]`, enSite.sections[secKey].kicker);
    setAllText(`[data-section-title-es="${secKey}"]`, esSite.sections[secKey].title);
    setAllText(`[data-section-title-en="${secKey}"]`, enSite.sections[secKey].title);
  });

  // Footer
  setAllText('[data-site-footer-brand-es]', esSite.footer.brandTitle);
  setAllText('[data-site-footer-brand-en]', enSite.footer.brandTitle);
  setAllText('[data-site-footer-tagline-es]', esSite.footer.tagline);
  setAllText('[data-site-footer-tagline-en]', enSite.footer.tagline);
  setAllText('[data-site-footer-clock-es]', esSite.footer.clockLabel);
  setAllText('[data-site-footer-clock-en]', enSite.footer.clockLabel);
  setAllText('[data-site-copyright-owner-es]', esSite.footer.copyrightOwner);
  setAllText('[data-site-copyright-owner-en]', enSite.footer.copyrightOwner);
  setAllText('[data-site-copyright-suffix-es]', esSite.footer.copyrightSuffix);
  setAllText('[data-site-copyright-suffix-en]', enSite.footer.copyrightSuffix);
  const topBtn = document.getElementById('back-to-top-btn');
  if (topBtn) topBtn.setAttribute('aria-label', esSite.footer.scrollToTopAriaLabel);

  return { config, esSite, enSite, periods };
}

async function hydrateAbout(files: string[], siteConfig: SiteConfigJson = DEFAULT_SITE_CONFIG) {
  if (!files.includes('es-CL.json') && !files.includes('en-US.json')) return;
  const [es, en] = await Promise.all([
    files.includes('es-CL.json') ? fetchJson<AboutContentTemplate>('/site/content/about/es-CL.json') : null,
    files.includes('en-US.json') ? fetchJson<AboutContentTemplate>('/site/content/about/en-US.json') : null,
  ]);
  const esData = es ?? en;
  const enData = en ?? es;
  if (!esData || !enData) return;

  const setText = (sel: string, val: string) => {
    document.querySelectorAll(sel).forEach((el) => {
      el.textContent = val;
    });
  };
  setText('[data-about-kicker-es]', esData.kicker);
  setText('[data-about-kicker-en]', enData.kicker);
  setText('[data-about-role-es]', esData.role);
  setText('[data-about-role-en]', enData.role);
  setText('[data-about-location-es]', esData.location);
  setText('[data-about-location-en]', enData.location);
  setText('[data-about-bio-es]', esData.bio);
  setText('[data-about-bio-en]', enData.bio);
  setText('[data-about-avatar-caption-es]', esData.avatar.caption);
  setText('[data-about-avatar-caption-en]', enData.avatar.caption);
  setText('[data-about-avatar-city-es]', esData.avatar.cityTag);
  setText('[data-about-avatar-city-en]', enData.avatar.cityTag);

  const hlContainer = document.querySelector('[data-about-highlights]');
  if (hlContainer) {
    hlContainer.innerHTML = esData.highlights
      .map((hl, idx) => {
        const hlEn = enData.highlights[idx] ?? hl;
        return `<div class="flex flex-col items-center justify-center text-center px-2">
          <div class="text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-amber-300 font-heading text-center">
            <span data-i18n-es>${escapeHtml(hl.value)}</span>
            <span data-i18n-en>${escapeHtml(hlEn.value)}</span>
          </div>
          <div class="text-xs sm:text-sm text-stone-600 dark:text-amber-300/80 font-medium text-center mt-0.5">
            <span data-i18n-es>${escapeHtml(hl.label)}</span>
            <span data-i18n-en>${escapeHtml(hlEn.label)}</span>
          </div>
        </div>`;
      })
      .join('');
  }

  const avatarImg = document.getElementById('profile-avatar-img') as HTMLImageElement | null;
  if (avatarImg) {
    avatarImg.src = resolvePublicUrl(
      esData.avatarImage || siteConfig.media.avatarImage || ABOUT_TRANSVERSAL['es-CL'].avatarImage
    );
    avatarImg.alt = esData.avatar.alt;
  }
}

async function hydrateContact(files: string[]) {
  if (!files.includes('es-CL.json') && !files.includes('en-US.json')) return;
  const [es, en] = await Promise.all([
    files.includes('es-CL.json') ? fetchJson<ContactSectionLocale>('/site/content/contact/es-CL.json') : null,
    files.includes('en-US.json') ? fetchJson<ContactSectionLocale>('/site/content/contact/en-US.json') : null,
  ]);
  const esData = es ?? en;
  const enData = en ?? es;
  if (!esData || !enData) return;

  const setText = (sel: string, val: string) => {
    const el = document.querySelector(sel);
    if (el) el.textContent = val;
  };
  setText('[data-contact-info-title-es]', esData.infoCard.title);
  setText('[data-contact-info-title-en]', enData.infoCard.title);
  setText('[data-contact-info-desc-es]', esData.infoCard.description);
  setText('[data-contact-info-desc-en]', enData.infoCard.description);
  setText('[data-contact-direct-title-es]', esData.infoCard.directChannelTitle);
  setText('[data-contact-direct-title-en]', enData.infoCard.directChannelTitle);
  setText('[data-contact-direct-desc-es]', esData.infoCard.directChannelDescription);
  setText('[data-contact-direct-desc-en]', enData.infoCard.directChannelDescription);
  setText('[data-contact-response-es]', esData.infoCard.responseTime);
  setText('[data-contact-response-en]', enData.infoCard.responseTime);
  setText('[data-contact-privacy-es]', esData.infoCard.privacyNotice);
  setText('[data-contact-privacy-en]', enData.infoCard.privacyNotice);

  setText('[data-contact-success-title-es]', esData.successView.title);
  setText('[data-contact-success-title-en]', enData.successView.title);
  setText('[data-contact-success-desc-es]', esData.successView.description);
  setText('[data-contact-success-desc-en]', enData.successView.description);
  setText('[data-contact-success-reset-es]', esData.successView.sendAnotherButton);
  setText('[data-contact-success-reset-en]', enData.successView.sendAnotherButton);

  setText('[data-contact-name-label-es]', esData.form.nameLabel);
  setText('[data-contact-name-label-en]', enData.form.nameLabel);
  setText('[data-contact-email-label-es]', esData.form.emailLabel);
  setText('[data-contact-email-label-en]', enData.form.emailLabel);
  setText('[data-contact-subject-label-es]', esData.form.subjectLabel);
  setText('[data-contact-subject-label-en]', enData.form.subjectLabel);
  setText('[data-contact-message-label-es]', esData.form.messageLabel);
  setText('[data-contact-message-label-en]', enData.form.messageLabel);
  setText('[data-contact-submit-es]', esData.form.submitButton);
  setText('[data-contact-submit-en]', enData.form.submitButton);
  setText('[data-contact-submitting-es]', esData.form.submittingButton);
  setText('[data-contact-submitting-en]', enData.form.submittingButton);

  const isEsLocale = document.documentElement.getAttribute('data-locale') !== 'en-US';
  const syncInputPlaceholder = (id: string, phEs: string, phEn: string) => {
    const field = document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement | null;
    if (!field) return;
    field.setAttribute('data-placeholder-es', phEs);
    field.setAttribute('data-placeholder-en', phEn);
    field.placeholder = isEsLocale ? phEs : phEn;
  };
  syncInputPlaceholder('name', esData.form.namePlaceholder, enData.form.namePlaceholder);
  syncInputPlaceholder('email', esData.form.emailPlaceholder, enData.form.emailPlaceholder);
  syncInputPlaceholder('subject', esData.form.subjectPlaceholder, enData.form.subjectPlaceholder);
  syncInputPlaceholder('message', esData.form.messagePlaceholder, enData.form.messagePlaceholder);

  const form = document.getElementById('contact-form');
  if (form) {
    form.setAttribute('data-messages-es', JSON.stringify(esData.messages));
    form.setAttribute('data-messages-en', JSON.stringify(enData.messages));
  }
}

interface RuntimeExperiencePeriodRaw extends ExperienceCardData {
  projects?: ExperienceLegacyProjectRaw[];
}

function normalizeRuntimeExpProject(
  raw: ExperienceLegacyProjectRaw,
  locale: 'es-CL' | 'en-US',
  fallbackPeriodId?: string
): ExperienceProjectTemplate {
  if (Array.isArray(raw.sections) && raw.sections.length > 0) {
    return {
      id: raw.id,
      periodId: raw.periodId || fallbackPeriodId,
      order: raw.order,
      tabLabel: raw.tabLabel || raw.title,
      title: raw.title,
      roleContext: raw.roleContext,
      sections: raw.sections,
    };
  }
  const isEs = locale === 'es-CL';
  const sections: ExperienceProjectSection[] = [];
  if (raw.objective || (raw.whatYouDid && raw.whatYouDid.length > 0) || raw.specialCallout) {
    sections.push({
      id: 'details',
      label: isEs ? 'Detalles' : 'Details',
      kind: 'details',
      title: isEs ? 'Detalles & Actividades' : 'Details & Responsibilities',
      summary: raw.objective,
      bullets: raw.whatYouDid,
      callout: raw.specialCallout ? { ...raw.specialCallout, tone: 'amber' } : undefined,
    });
  }
  if ((raw.achievements && raw.achievements.length > 0) || (raw.metrics && raw.metrics.length > 0)) {
    sections.push({
      id: 'achievements',
      label: isEs ? 'Logros & Métricas' : 'Achievements & Metrics',
      kind: 'achievements',
      title: isEs ? 'Logros & Métricas Destacadas' : 'Key Achievements & Metrics',
      metrics: raw.metrics,
      bullets: raw.achievements,
    });
  }
  if (raw.stack && raw.stack.length > 0) {
    sections.push({
      id: 'stack',
      label: 'Stack',
      kind: 'stack',
      title: isEs ? 'Stack Tecnológico' : 'Technology Stack',
      technologies: raw.stack,
    });
  }
  return {
    id: raw.id,
    periodId: raw.periodId || fallbackPeriodId,
    order: raw.order,
    tabLabel: raw.tabLabel || raw.title,
    title: raw.title,
    roleContext: raw.roleContext,
    sections,
  };
}

function getExpBulletIcon(kind: ExperienceProjectSectionKind): string {
  switch (kind) {
    case 'problems':
      return 'fa-solid fa-triangle-exclamation text-[#F97316]';
    case 'blockers':
      return 'fa-solid fa-ban text-[#EF4444]';
    case 'achievements':
      return 'fa-solid fa-award text-[#F59E0B]';
    case 'architecture':
      return 'fa-solid fa-diagram-project text-[#8B5CF6]';
    default:
      return 'fa-solid fa-circle-check text-[#10B981]';
  }
}

function getExpCalloutClasses(tone?: string): { box: string; title: string; icon: string } {
  switch (tone) {
    case 'rose':
      return {
        box: 'bg-rose-50/80 dark:bg-rose-950/35 border border-rose-300/80 dark:border-rose-500/35',
        title: 'text-rose-900 dark:text-rose-300',
        icon: 'fa-solid fa-circle-exclamation text-rose-500',
      };
    case 'emerald':
      return {
        box: 'bg-emerald-50/80 dark:bg-emerald-950/35 border border-emerald-300/80 dark:border-emerald-500/35',
        title: 'text-emerald-900 dark:text-emerald-300',
        icon: 'fa-solid fa-lightbulb text-emerald-500',
      };
    case 'blue':
      return {
        box: 'bg-sky-50/80 dark:bg-sky-950/35 border border-sky-300/80 dark:border-sky-500/35',
        title: 'text-sky-900 dark:text-sky-300',
        icon: 'fa-solid fa-circle-info text-sky-500',
      };
    default:
      return {
        box: 'bg-amber-50/90 dark:bg-amber-950/35 border border-amber-300/80 dark:border-amber-500/35',
        title: 'text-amber-900 dark:text-amber-300',
        icon: 'fa-solid fa-hand-holding-heart text-[#EA580C]',
      };
  }
}

function renderRuntimeExpSectionContent(
  secEs: ExperienceProjectSection,
  secEn: ExperienceProjectSection,
  modalUiEs: ExperienceModalUI,
  modalUiEn: ExperienceModalUI,
  fallbackAlt: string
): string {
  const secIcon = getExperienceSectionIconMeta(secEs.kind, secEs.icon);
  const titleEs = secEs.title || secEs.label;
  const titleEn = secEn.title || secEn.label;
  const bulletIcon = getExpBulletIcon(secEs.kind);
  const calloutStyle = getExpCalloutClasses(secEs.callout?.tone);

  const mediaUiEs = {
    multimediaTitle: modalUiEs.multimediaTitle ?? 'Imágenes, Esquemas & Multimedia',
    mediaTypeLabels: { image: 'Imagen', diagram: 'Diagrama', schema: 'Esquema', video: 'Video' },
  } as ProjectsModalUI;
  const mediaUiEn = {
    multimediaTitle: modalUiEn.multimediaTitle ?? 'Images, Schemas & Multimedia',
    mediaTypeLabels: { image: 'Image', diagram: 'Diagram', schema: 'Schema', video: 'Video' },
  } as ProjectsModalUI;

  return `<div class="space-y-5">
    <div class="flex items-center gap-2.5 pb-2.5 border-b border-stone-200 dark:border-stone-800">
      <i class="${escapeHtml(secIcon.icon)} ${escapeHtml(secIcon.color)} text-base sm:text-lg shrink-0" aria-hidden="true"></i>
      <h4 class="text-base sm:text-lg font-bold text-stone-900 dark:text-amber-300 font-heading"><span data-i18n-es>${escapeHtml(titleEs)}</span><span data-i18n-en>${escapeHtml(titleEn)}</span></h4>
    </div>
    ${
      secEs.summary || secEn.summary
        ? `<p class="text-sm sm:text-[15px] leading-relaxed font-medium text-stone-700 dark:text-stone-200 bg-amber-500/5 dark:bg-amber-400/5 border border-amber-500/20 dark:border-amber-400/20 p-4 rounded-xl"><span data-i18n-es>${escapeHtml(secEs.summary ?? secEn.summary)}</span><span data-i18n-en>${escapeHtml(secEn.summary ?? secEs.summary)}</span></p>`
        : ''
    }
    ${
      secEs.paragraphs?.length
        ? `<div class="space-y-3">${secEs.paragraphs
            .map(
              (p, pIdx) =>
                `<p class="text-sm sm:text-[15px] leading-relaxed text-stone-700 dark:text-stone-200 bg-stone-50 dark:bg-stone-950 p-4 rounded-xl border border-stone-200 dark:border-stone-800"><span data-i18n-es>${escapeHtml(p)}</span><span data-i18n-en>${escapeHtml(secEn.paragraphs?.[pIdx] ?? p)}</span></p>`
            )
            .join('')}</div>`
        : ''
    }
    ${
      secEs.bullets?.length
        ? `<ul class="space-y-2.5">${secEs.bullets
            .map(
              (b, bIdx) =>
                `<li class="flex items-start gap-3 text-sm sm:text-[15px] text-stone-700 dark:text-stone-200 leading-relaxed bg-stone-50/70 dark:bg-stone-950/70 p-3.5 rounded-xl border border-stone-200/80 dark:border-stone-800/80"><i class="${bulletIcon} text-sm sm:text-base shrink-0 mt-1" aria-hidden="true"></i><span data-i18n-es>${escapeHtml(b)}</span><span data-i18n-en>${escapeHtml(secEn.bullets?.[bIdx] ?? b)}</span></li>`
            )
            .join('')}</ul>`
        : ''
    }
    ${
      secEs.callout
        ? `<div class="p-4 sm:p-5 rounded-xl space-y-2 ${calloutStyle.box}">
            <div class="flex items-center gap-2.5 text-sm font-bold ${calloutStyle.title}"><i class="${calloutStyle.icon} text-base shrink-0" aria-hidden="true"></i><span data-i18n-es>${escapeHtml(secEs.callout.title)}</span><span data-i18n-en>${escapeHtml(secEn.callout?.title ?? secEs.callout.title)}</span></div>
            <p class="text-sm sm:text-[15px] text-stone-800 dark:text-stone-200 leading-relaxed"><span data-i18n-es>${escapeHtml(secEs.callout.description)}</span><span data-i18n-en>${escapeHtml(secEn.callout?.description ?? secEs.callout.description)}</span></p>
          </div>`
        : ''
    }
    ${
      secEs.metrics?.length
        ? `<div class="grid grid-cols-1 sm:grid-cols-3 gap-3">${secEs.metrics
            .map((m, mIdx) => {
              const mEn = secEn.metrics?.[mIdx] ?? m;
              return `<div class="p-4 rounded-xl bg-stone-100/90 dark:bg-stone-950 border border-stone-200 dark:border-amber-500/20">
                <div class="text-xl sm:text-2xl font-black text-amber-600 dark:text-amber-300 font-heading tabular-nums"><span data-i18n-es>${escapeHtml(m.value)}</span><span data-i18n-en>${escapeHtml(mEn.value)}</span></div>
                <div class="text-xs sm:text-sm font-bold text-stone-900 dark:text-amber-200 mt-0.5"><span data-i18n-es>${escapeHtml(m.label)}</span><span data-i18n-en>${escapeHtml(mEn.label)}</span></div>
                ${m.context || mEn.context ? `<div class="text-xs text-stone-600 dark:text-stone-300 mt-1 leading-snug"><span data-i18n-es>${escapeHtml(m.context ?? mEn.context)}</span><span data-i18n-en>${escapeHtml(mEn.context ?? m.context)}</span></div>` : ''}
              </div>`;
            })
            .join('')}</div>`
        : ''
    }
    ${
      secEs.diagrams?.length
        ? `<div class="space-y-4">${secEs.diagrams
            .map((d, dIdx) => {
              const dEn = secEn.diagrams?.[dIdx] ?? d;
              const nodesEs = d.nodes ?? [];
              const nodesEn = dEn.nodes ?? nodesEs;
              return `<div class="p-4 sm:p-5 rounded-xl bg-stone-100/80 dark:bg-stone-950 border border-stone-200 dark:border-amber-500/20 space-y-3">
                <div class="text-sm font-bold text-stone-900 dark:text-amber-300 font-heading"><span data-i18n-es>${escapeHtml(d.title)}</span><span data-i18n-en>${escapeHtml(dEn.title)}</span></div>
                ${d.image ? `<div class="rounded-lg overflow-hidden bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800"><img src="${escapeHtml(d.image)}" alt="${escapeHtml(d.imageAlt || d.title)}" referrerpolicy="no-referrer" loading="lazy" class="w-full max-h-[380px] object-contain mx-auto" /></div>` : ''}
                ${nodesEs.length > 0 ? `<div class="flex flex-wrap items-center gap-2">${nodesEs.map((n, nIdx) => `<span class="px-3 py-2 rounded-lg bg-white dark:bg-stone-900 border border-stone-300 dark:border-amber-500/30 text-xs sm:text-sm font-mono font-semibold text-stone-800 dark:text-amber-200 shadow-2xs"><span data-i18n-es>${escapeHtml(n)}</span><span data-i18n-en>${escapeHtml(nodesEn[nIdx] ?? n)}</span></span>${nIdx < nodesEs.length - 1 ? '<i class="fa-solid fa-arrow-right text-amber-500 text-sm" aria-hidden="true"></i>' : ''}`).join('')}</div>` : ''}
                ${d.caption || dEn.caption ? `<p class="text-xs sm:text-sm text-stone-600 dark:text-stone-300"><span data-i18n-es>${escapeHtml(d.caption ?? dEn.caption)}</span><span data-i18n-en>${escapeHtml(dEn.caption ?? d.caption)}</span></p>` : ''}
              </div>`;
            })
            .join('')}</div>`
        : ''
    }
    ${
      secEs.stackGroups?.length
        ? `<div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">${secEs.stackGroups
            .map((g, gIdx) => {
              const gEn = secEn.stackGroups?.[gIdx] ?? g;
              const gIcon = getStackSectionIconMeta(g.section, g.icon);
              const isOddLast = secEs.stackGroups!.length % 2 === 1 && gIdx === secEs.stackGroups!.length - 1;
              return `<div class="p-3.5 sm:p-4 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-amber-500/20 space-y-2.5 ${isOddLast ? 'sm:col-span-2' : ''}">
                <div class="flex items-center justify-between gap-2 text-sm font-bold text-stone-900 dark:text-amber-300 font-heading border-b border-stone-200 dark:border-stone-800 pb-2"><span class="flex items-center gap-2 min-w-0"><i class="${escapeHtml(gIcon.icon)} ${escapeHtml(gIcon.color)} text-sm shrink-0" aria-hidden="true"></i><span class="truncate" data-i18n-es>${escapeHtml(g.section)}</span><span class="truncate" data-i18n-en>${escapeHtml(gEn.section)}</span></span><span class="text-[11px] font-mono tabular-nums text-stone-400 dark:text-amber-300/60 shrink-0">${g.technologies.length}</span></div>
                ${g.description || gEn.description ? `<p class="text-xs text-stone-600 dark:text-stone-300 leading-relaxed"><span data-i18n-es>${escapeHtml(g.description ?? gEn.description)}</span><span data-i18n-en>${escapeHtml(gEn.description ?? g.description)}</span></p>` : ''}
                <div class="flex flex-wrap gap-1.5">${g.technologies.map((t, tIdx) => renderTechBadge(t, gEn.technologies[tIdx], 'sm')).join('')}</div>
              </div>`;
            })
            .join('')}</div>`
        : ''
    }
    ${
      secEs.technologies?.length
        ? `<div class="p-4 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-amber-500/20"><div class="flex flex-wrap gap-2">${secEs.technologies.map((t, tIdx) => renderTechBadge(t, secEn.technologies?.[tIdx], 'sm')).join('')}</div></div>`
        : ''
    }
    ${secEs.multimedia?.length ? renderRuntimeMediaList(secEs.multimedia, secEn.multimedia, mediaUiEs, mediaUiEn, fallbackAlt) : ''}
  </div>`;
}

async function hydrateExperience(
  manifestExp: ContentManifest['experience'],
  periodsRegistry: readonly PeriodDefinition[] = MANAGED_PERIODS,
  companyLogos: Record<string, string> = DEFAULT_SITE_CONFIG.media.companyLogos
) {
  const [esUi, enUi] = await Promise.all([
    manifestExp.ui.includes('es-CL.json')
      ? fetchJson<{ sectionUI: ExperienceSectionUIConfig; modalUI: ExperienceModalUI }>('/site/content/experience/es-CL.json')
      : null,
    manifestExp.ui.includes('en-US.json')
      ? fetchJson<{ sectionUI: ExperienceSectionUIConfig; modalUI: ExperienceModalUI }>('/site/content/experience/en-US.json')
      : null,
  ]);
  const uiEs = esUi ?? enUi;
  const uiEn = enUi ?? esUi;
  if (!uiEs || !uiEn) return;

  const esMap = new Map<string, ExperienceItem>();
  const enMap = new Map<string, ExperienceItem>();

  const companyTasks = Object.entries(manifestExp.companies).map(async ([company, files]) => {
    const periodEsMap = new Map<string, RuntimeExperiencePeriodRaw>();
    const periodEnMap = new Map<string, RuntimeExperiencePeriodRaw>();

    await Promise.all(
      files.map(async (file) => {
        const m = file.match(/^(es-CL|en-US)-(.+)\.json$/);
        if (!m) return;
        const [, loc, periodId] = m;
        const url = `/site/content/experience/${encodeURIComponent(company)}/${encodeURIComponent(file)}`;
        const raw = await fetchJson<RuntimeExperiencePeriodRaw>(url);
        if (!raw) return;
        const normalized = { ...raw, periodId: raw.periodId || periodId };
        if (loc === 'es-CL') periodEsMap.set(periodId, normalized);
        else periodEnMap.set(periodId, normalized);
      })
    );

    const projectDirs = manifestExp.companyProjects?.[company] ?? {};
    const discoveredProjects = (
      await Promise.all(
        Object.entries(projectDirs).map(async ([projSlug, projFiles]) => {
          const encodedSlug = projSlug.split('/').map(encodeURIComponent).join('/');
          const base = `/site/content/experience/${encodeURIComponent(company)}/${encodedSlug}`;
          const [pEs, pEn] = await Promise.all([
            projFiles.includes('es-CL.json') ? fetchJson<ExperienceLegacyProjectRaw>(`${base}/es-CL.json`) : null,
            projFiles.includes('en-US.json') ? fetchJson<ExperienceLegacyProjectRaw>(`${base}/en-US.json`) : null,
          ]);
          const resEs = pEs ?? pEn;
          const resEn = pEn ?? pEs;
          if (!resEs || !resEn) return null;
          const folderPeriod = projSlug.includes('/') ? projSlug.split('/')[0] : undefined;
          return { slug: projSlug, folderPeriod, es: resEs, en: resEn };
        })
      )
    )
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .sort((a, b) => {
        const oA = a.es.order ?? a.en.order ?? Number.MAX_SAFE_INTEGER;
        const oB = b.es.order ?? b.en.order ?? Number.MAX_SAFE_INTEGER;
        if (oA !== oB) return oA - oB;
        return a.slug.localeCompare(b.slug);
      });

    const periodKeys = Array.from(new Set([...periodEsMap.keys(), ...periodEnMap.keys()]));
    for (const periodKey of periodKeys) {
      const rawEs = (periodEsMap.get(periodKey) ?? periodEnMap.get(periodKey))!;
      const rawEn = (periodEnMap.get(periodKey) ?? periodEsMap.get(periodKey))!;
      const effectivePeriodId = rawEs.periodId || periodKey;

      const matching = discoveredProjects.filter((proj) => {
        const explicitPeriod = proj.folderPeriod || proj.es.periodId || proj.en.periodId;
        if (explicitPeriod) {
          return explicitPeriod === effectivePeriodId || explicitPeriod === periodKey;
        }
        return periodKeys.length === 1;
      });

      const projectsEs =
        matching.length > 0
          ? matching.map((p) => normalizeRuntimeExpProject(p.es, 'es-CL', effectivePeriodId))
          : (rawEs.projects ?? []).map((p) => normalizeRuntimeExpProject(p, 'es-CL', effectivePeriodId));

      const projectsEn =
        matching.length > 0
          ? matching.map((p) => normalizeRuntimeExpProject(p.en, 'en-US', effectivePeriodId))
          : (rawEn.projects ?? []).map((p) => normalizeRuntimeExpProject(p, 'en-US', effectivePeriodId));

      const mapKey = `${company}/${periodKey}`;
      esMap.set(mapKey, { ...rawEs, periodId: effectivePeriodId, projects: projectsEs });
      enMap.set(mapKey, { ...rawEn, logo: rawEn.logo ?? rawEs.logo, periodId: effectivePeriodId, projects: projectsEn });
    }
  });

  await Promise.all(companyTasks);

  const keys = Array.from(new Set([...esMap.keys(), ...enMap.keys()])).sort((a, b) => {
    const itemA = esMap.get(a) ?? enMap.get(a)!;
    const itemB = esMap.get(b) ?? enMap.get(b)!;
    const diff = extractPeriodSortScore(itemB.periodId) - extractPeriodSortScore(itemA.periodId);
    return diff !== 0 ? diff : a.localeCompare(b);
  });

  const esItems = keys.map((k) => (esMap.get(k) ?? enMap.get(k))!);
  const enItems = keys.map((k) => (enMap.get(k) ?? esMap.get(k))!);

  const tabsList = document.getElementById('experience-tabs-list');
  const cardsGrid = document.getElementById('experience-cards-grid');
  const modalBody = document.getElementById('experience-modal-body');
  if (!tabsList || !cardsGrid || !modalBody) return;

  const periodTabs = buildBilingualPeriodTabs(
    esItems,
    {
      es: uiEs.sectionUI.allPeriodsLabel,
      en: uiEn.sectionUI.allPeriodsLabel,
    },
    periodsRegistry
  );

  tabsList.innerHTML = periodTabs
    .map(
      (period, idx) => `<button type="button" data-exp-period-filter="${escapeHtml(period.id)}" class="whitespace-nowrap shrink-0 rounded-lg transition-all duration-150 cursor-pointer px-4 py-2.5 text-sm exp-period-tab-btn ${
        idx === 0
          ? 'bg-white text-stone-900 shadow-xs dark:bg-amber-400 dark:text-stone-950 font-bold'
          : 'font-medium text-stone-600 hover:text-stone-950 dark:text-amber-200/80 dark:hover:text-amber-300 hover:bg-stone-100/60 dark:hover:bg-stone-800/60'
      }">
        <span data-i18n-es>${escapeHtml(period.es)}</span>
        <span data-i18n-en>${escapeHtml(period.en)}</span>
      </button>`
    )
    .join('');

  cardsGrid.innerHTML = esItems
    .map((exp, idx) => {
      const expEn = enItems[idx] ?? exp;
      const summaryEs = exp.cardSummary || exp.mainLabor;
      const summaryEn = expEn.cardSummary || expEn.mainLabor;
      const matchedPeriods = getMatchingPeriodIdsForExperience(exp, periodsRegistry);
      return `<article data-exp-card data-period="${escapeHtml(exp.periodId)}" data-periods="${escapeHtml(matchedPeriods.join(','))}" data-open-exp-modal="${escapeHtml(exp.id)}" class="group text-left rounded-2xl overflow-hidden border border-stone-200/90 dark:border-amber-500/20 bg-white/95 dark:bg-stone-900/95 hover:border-amber-500 dark:hover:border-amber-400/60 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer">
        <div>
          <div class="px-5 py-4 bg-stone-100/80 dark:bg-stone-950/90 border-b border-stone-200/70 dark:border-stone-800/80 flex items-center gap-4">
            <div class="w-16 h-12 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-amber-500/25 flex items-center justify-center p-1.5 shadow-2xs shrink-0 group-hover:scale-105 transition-transform overflow-hidden">${companyLogoHtml(exp.companyName, companyLogos, exp.logo)}</div>
            <div class="min-w-0">
              <div class="text-base sm:text-lg font-bold text-stone-900 dark:text-amber-300 font-heading leading-tight truncate">${escapeHtml(exp.companyName)}</div>
              <div class="mt-1 text-xs sm:text-sm font-mono text-stone-600 dark:text-amber-200/80 leading-snug flex items-center gap-1.5">
                <i class="fa-solid fa-location-dot text-[#EF4444] text-xs shrink-0" aria-hidden="true"></i>
                <span class="truncate" data-i18n-es>${escapeHtml(exp.location)}</span>
                <span class="truncate" data-i18n-en>${escapeHtml(expEn.location)}</span>
              </div>
            </div>
          </div>
          <div class="p-5 pb-3.5">
            <h3 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-amber-200 font-heading group-hover:text-amber-600 dark:group-hover:text-amber-100 transition-colors leading-snug">
              <span data-i18n-es>${escapeHtml(exp.role)}</span>
              <span data-i18n-en>${escapeHtml(expEn.role)}</span>
            </h3>
            <p class="mt-2 text-sm text-stone-600 dark:text-stone-200 leading-relaxed line-clamp-3">
              <span data-i18n-es>${escapeHtml(summaryEs)}</span>
              <span data-i18n-en>${escapeHtml(summaryEn)}</span>
            </p>
          </div>
        </div>
        <div class="px-5 pb-5 pt-3 border-t border-stone-100 dark:border-stone-800/80 space-y-4">
          <div>
            <div class="flex items-center gap-2 text-xs font-medium text-stone-600 dark:text-amber-300/80 mb-2">
              <i class="fa-solid fa-layer-group text-[#8B5CF6] text-xs" aria-hidden="true"></i>
              <span data-i18n-es>${escapeHtml(uiEs.sectionUI.card.mainStackLabel)}</span>
              <span data-i18n-en>${escapeHtml(uiEn.sectionUI.card.mainStackLabel)}</span>
            </div>
            <div class="flex flex-wrap gap-1.5">${exp.mainStack.map((t) => renderTechBadge(t, undefined, 'sm')).join('')}</div>
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2.5 pt-0.5">
            <button type="button" data-open-exp-modal="${escapeHtml(exp.id)}" class="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border border-amber-500/35 text-xs sm:text-sm font-semibold transition-colors cursor-pointer">
              <i class="fa-solid fa-circle-info text-sm" aria-hidden="true"></i>
              <span data-i18n-es>${escapeHtml(uiEs.sectionUI.card.viewDetails)}</span>
              <span data-i18n-en>${escapeHtml(uiEn.sectionUI.card.viewDetails)}</span>
            </button>
            <span class="inline-flex items-center gap-1.5 text-xs sm:text-sm font-mono text-stone-600 dark:text-amber-300/80">
              <i class="fa-solid fa-diagram-project text-[#10B981] text-sm" aria-hidden="true"></i>
              <span class="tabular-nums" data-i18n-es>${exp.projects.length} ${escapeHtml(exp.projects.length === 1 ? uiEs.sectionUI.card.projectSingular : uiEs.sectionUI.card.projectPlural)}</span>
              <span class="tabular-nums" data-i18n-en>${expEn.projects.length} ${escapeHtml(expEn.projects.length === 1 ? uiEn.sectionUI.card.projectSingular : uiEn.sectionUI.card.projectPlural)}</span>
            </span>
          </div>
        </div>
      </article>`;
    })
    .join('');

  modalBody.innerHTML = esItems
    .map((exp, idx) => {
      const expEn = enItems[idx] ?? exp;
      const firstProj = exp.projects[0];
      const firstSec = firstProj?.sections[0];

      return `<div data-exp-modal-item="${escapeHtml(exp.id)}" data-first-project="${escapeHtml(firstProj?.id ?? '')}" data-first-section="${escapeHtml(firstSec?.id ?? '')}" data-aria-title-es="${escapeHtml(`${exp.role} — ${exp.companyName}`)}" data-aria-title-en="${escapeHtml(`${expEn.role} — ${expEn.companyName}`)}" class="exp-modal-item hidden flex-col h-full min-h-0">
        <div class="shrink-0 p-4 sm:p-6 pr-14 sm:pr-16 border-b border-stone-200 dark:border-stone-800 bg-stone-50/80 dark:bg-stone-950/75 space-y-2.5">
          <div class="flex items-center gap-3.5 sm:gap-4">
            <div class="w-16 h-12 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-amber-500/30 flex items-center justify-center p-1.5 shrink-0 shadow-2xs">${companyLogoHtml(exp.companyName, companyLogos, exp.logo)}</div>
            <div class="min-w-0">
              <h3 class="text-lg sm:text-2xl font-bold text-stone-900 dark:text-amber-300 font-heading leading-tight">${escapeHtml(exp.companyName)}</h3>
              <p class="mt-0.5 text-sm sm:text-base font-semibold text-amber-700 dark:text-amber-200"><span data-i18n-es>${escapeHtml(exp.role)}</span><span data-i18n-en>${escapeHtml(expEn.role)}</span></p>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm font-mono text-stone-600 dark:text-amber-200/80">
            <span class="inline-flex items-center gap-1.5"><i class="fa-regular fa-calendar text-amber-500 text-xs sm:text-sm" aria-hidden="true"></i><span data-i18n-es>${escapeHtml(exp.periodLabel)}</span><span data-i18n-en>${escapeHtml(expEn.periodLabel)}</span></span>
            <span aria-hidden="true">·</span>
            <span class="inline-flex items-center gap-1.5"><i class="fa-solid fa-location-dot text-[#EF4444] text-xs sm:text-sm" aria-hidden="true"></i><span data-i18n-es>${escapeHtml(exp.location)}</span><span data-i18n-en>${escapeHtml(expEn.location)}</span></span>
            <span aria-hidden="true">·</span>
            <span class="inline-flex items-center gap-1.5 tabular-nums"><i class="fa-solid fa-diagram-project text-[#10B981] text-xs sm:text-sm" aria-hidden="true"></i><span data-i18n-es>${exp.projects.length} ${escapeHtml(exp.projects.length === 1 ? uiEs.modalUI.projectSingular : uiEs.modalUI.projectPlural)}</span><span data-i18n-en>${expEn.projects.length} ${escapeHtml(expEn.projects.length === 1 ? uiEn.modalUI.projectSingular : uiEn.modalUI.projectPlural)}</span></span>
          </div>
        </div>
        <div class="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-12 gap-4 lg:gap-6 p-4 sm:p-6 overflow-hidden">
          <div data-exp-scroll-pane class="order-2 lg:order-1 flex-1 min-h-0 lg:col-span-8 lg:h-full overflow-y-auto scroll-smooth scrollbar-none pr-1 space-y-5">
            ${exp.projects
              .map((project, pIdx) => {
                const projectEn = expEn.projects[pIdx] ?? project;
                return `<div data-exp-project-content="${escapeHtml(project.id)}" data-parent-exp="${escapeHtml(exp.id)}" class="exp-project-pane space-y-5 ${pIdx === 0 ? '' : 'hidden'}">
                  <div class="space-y-1">
                    ${project.roleContext || projectEn.roleContext ? `<p class="text-xs font-mono font-semibold text-amber-700 dark:text-amber-400"><span data-i18n-es>${escapeHtml(project.roleContext ?? projectEn.roleContext)}</span><span data-i18n-en>${escapeHtml(projectEn.roleContext ?? project.roleContext)}</span></p>` : ''}
                    <h3 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-amber-300 font-heading leading-snug"><span data-i18n-es>${escapeHtml(project.title)}</span><span data-i18n-en>${escapeHtml(projectEn.title)}</span></h3>
                  </div>
                  ${
                    project.sections.length === 0
                      ? `<div class="rounded-xl border border-dashed border-stone-300 dark:border-amber-500/30 p-6 text-center text-sm text-stone-500 dark:text-stone-300"><span data-i18n-es>${escapeHtml(uiEs.modalUI.emptySectionsTitle ?? '')}</span><span data-i18n-en>${escapeHtml(uiEn.modalUI.emptySectionsTitle ?? '')}</span></div>`
                      : project.sections
                          .map((sec, sIdx) => {
                            const secEn = projectEn.sections[sIdx] ?? sec;
                            return `<div data-exp-section-pane="${escapeHtml(sec.id)}" data-project-id="${escapeHtml(project.id)}" data-parent-exp="${escapeHtml(exp.id)}" class="exp-section-pane ${sIdx === 0 ? '' : 'hidden'}">
                              ${renderRuntimeExpSectionContent(sec, secEn, uiEs.modalUI, uiEn.modalUI, project.title)}
                            </div>`;
                          })
                          .join('')
                  }
                </div>`;
              })
              .join('')}
          </div>
          <aside class="order-1 lg:order-2 shrink-0 max-h-[34vh] lg:max-h-none lg:col-span-4 lg:h-full overflow-y-auto scrollbar-none flex flex-col p-3.5 sm:p-4 rounded-2xl bg-stone-50 dark:bg-stone-950/90 border border-stone-200 dark:border-amber-500/20 space-y-3">
            <div class="flex items-center justify-between gap-2 px-1">
              <p class="text-xs sm:text-sm font-bold uppercase tracking-wider text-stone-600 dark:text-amber-400/85"><span data-i18n-es>${escapeHtml(uiEs.modalUI.projectsNavTitle)}</span><span data-i18n-en>${escapeHtml(uiEn.modalUI.projectsNavTitle)}</span></p>
              <span class="text-xs font-mono tabular-nums text-stone-500 dark:text-amber-300/75">${exp.projects.length}</span>
            </div>
            <div class="space-y-2">
              ${exp.projects
                .map((project, pIdx) => {
                  const projectEn = expEn.projects[pIdx] ?? project;
                  const isFirstProj = pIdx === 0;
                  const firstSecId = project.sections[0]?.id ?? '';
                  return `<div data-exp-project-group="${escapeHtml(project.id)}" data-parent-exp="${escapeHtml(exp.id)}" class="space-y-1.5">
                    <button type="button" data-exp-select-project="${escapeHtml(project.id)}" data-first-section="${escapeHtml(firstSecId)}" data-parent-exp="${escapeHtml(exp.id)}" aria-expanded="${isFirstProj ? 'true' : 'false'}" class="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm transition-all cursor-pointer text-left ${
                      isFirstProj
                        ? 'bg-amber-500 text-stone-950 font-bold shadow-xs'
                        : 'bg-white dark:bg-stone-900 text-stone-800 dark:text-amber-200 font-semibold border border-stone-200 dark:border-amber-500/20 hover:border-amber-400'
                    }">
                      <span class="flex items-center gap-2 min-w-0"><i class="fa-solid fa-folder-open text-xs sm:text-sm shrink-0 opacity-85" aria-hidden="true"></i><span class="truncate" data-i18n-es>${escapeHtml(project.tabLabel)}</span><span class="truncate" data-i18n-en>${escapeHtml(projectEn.tabLabel)}</span></span>
                      <span data-exp-project-chevron class="inline-flex items-center justify-center shrink-0 opacity-80 transition-transform duration-150 ${isFirstProj ? 'rotate-90' : ''}" aria-hidden="true"><i class="fa-solid fa-chevron-right text-[11px]"></i></span>
                    </button>
                    ${
                      project.sections.length > 0
                        ? `<div data-exp-project-sections="${escapeHtml(project.id)}" data-parent-exp="${escapeHtml(exp.id)}" class="pl-3 ml-1.5 space-y-1 ${isFirstProj ? '' : 'hidden'}">
                            ${project.sections
                              .map((sec, sIdx) => {
                                const secEn = projectEn.sections[sIdx] ?? sec;
                                const sIcon = getExperienceSectionIconMeta(sec.kind, sec.icon);
                                const isFirstSec = sIdx === 0;
                                return `<button type="button" data-exp-select-section="${escapeHtml(sec.id)}" data-project-id="${escapeHtml(project.id)}" data-parent-exp="${escapeHtml(exp.id)}" class="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs sm:text-[13px] transition-all cursor-pointer text-left ${
                                  isFirstSec
                                    ? 'bg-amber-500/15 dark:bg-amber-400/20 text-amber-900 dark:text-amber-200 border border-amber-500/45 font-bold'
                                    : 'bg-transparent text-stone-700 dark:text-stone-300 border border-transparent hover:bg-stone-200/60 dark:hover:bg-stone-800/70 font-medium'
                                }"><i class="${escapeHtml(sIcon.icon)} ${escapeHtml(sIcon.color)} text-xs shrink-0" aria-hidden="true"></i><span class="truncate" data-i18n-es>${escapeHtml(sec.label)}</span><span class="truncate" data-i18n-en>${escapeHtml(secEn.label)}</span></button>`;
                              })
                              .join('')}
                          </div>`
                        : ''
                    }
                  </div>`;
                })
                .join('')}
            </div>
          </aside>
        </div>
      </div>`;
    })
    .join('');
}

interface LegacyProjectCard extends ProjectCardData {
  fullDescription?: string;
  details?: Partial<ProjectDetailsTemplate>;
  technicalBreakdown?: Partial<ProjectTechnicalTemplate>;
  stackTemplate?: Partial<ProjectStackTemplate>;
  stackSections?: ProjectStackGroup[];
}

function sanitizeMedia(list: unknown): ProjectMediaItem[] {
  if (!Array.isArray(list)) return [];
  return list.filter(
    (m): m is ProjectMediaItem =>
      Boolean(m && typeof m === 'object' && typeof (m as ProjectMediaItem).url === 'string' && (m as ProjectMediaItem).url.trim().length > 0)
  );
}

function getRuntimeMediaIcon(type: ProjectMediaType): string {
  switch (type) {
    case 'diagram':
      return 'fa-solid fa-diagram-project text-[#8B5CF6]';
    case 'schema':
      return 'fa-solid fa-sitemap text-[#10B981]';
    case 'video':
      return 'fa-solid fa-film text-[#EF4444]';
    default:
      return 'fa-regular fa-image text-[#F59E0B]';
  }
}

function renderRuntimeMediaList(
  mediaEs: ProjectMediaItem[] | undefined,
  mediaEn: ProjectMediaItem[] | undefined,
  uiEs: ProjectsModalUI,
  uiEn: ProjectsModalUI,
  fallbackAlt: string
): string {
  const listEs = mediaEs ?? [];
  const listEn = mediaEn ?? [];
  if (listEs.length === 0) return '';

  const titleEs = uiEs.multimediaTitle ?? 'Imágenes, Esquemas & Multimedia';
  const titleEn = uiEn.multimediaTitle ?? 'Images, Schemas & Multimedia';
  const labelsEs = uiEs.mediaTypeLabels ?? { image: 'Imagen', diagram: 'Diagrama', schema: 'Esquema', video: 'Video' };
  const labelsEn = uiEn.mediaTypeLabels ?? { image: 'Image', diagram: 'Diagram', schema: 'Schema', video: 'Video' };

  return `<div class="space-y-4">
    <h4 class="text-sm font-bold uppercase tracking-wider text-stone-800 dark:text-amber-300 flex items-center gap-2">
      <i class="fa-regular fa-images text-[#F59E0B] text-base" aria-hidden="true"></i>
      <span data-i18n-es>${escapeHtml(titleEs)}</span>
      <span data-i18n-en>${escapeHtml(titleEn)}</span>
    </h4>
    <div class="space-y-4">${listEs
      .map((item, idx) => {
        const itemEn = listEn[idx] ?? item;
        const typeLabelEs = labelsEs[item.type] ?? item.type;
        const typeLabelEn = labelsEn[itemEn.type] ?? itemEn.type;
        return `<figure class="rounded-xl overflow-hidden bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-amber-500/20 p-3.5 sm:p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            ${
              item.title || itemEn.title
                ? `<figcaption class="text-sm font-bold text-stone-900 dark:text-amber-300 font-heading"><span data-i18n-es>${escapeHtml(item.title ?? itemEn.title)}</span><span data-i18n-en>${escapeHtml(itemEn.title ?? item.title)}</span></figcaption>`
                : ''
            }
            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-amber-500/25 text-xs font-mono font-semibold text-stone-700 dark:text-amber-200">
              <i class="${getRuntimeMediaIcon(item.type)}" aria-hidden="true"></i>
              <span data-i18n-es>${escapeHtml(typeLabelEs)}</span>
              <span data-i18n-en>${escapeHtml(typeLabelEn)}</span>
            </span>
          </div>
          ${
            item.type === 'video'
              ? `<div class="rounded-lg overflow-hidden bg-stone-950 border border-stone-200 dark:border-stone-800"><video src="${escapeHtml(resolvePublicUrl(item.url))}" controls playsinline preload="metadata" class="w-full max-h-[420px]"></video></div>`
              : `<div class="rounded-lg overflow-hidden bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800"><img src="${escapeHtml(resolvePublicUrl(item.url))}" alt="${escapeHtml(item.alt || item.title || fallbackAlt)}" referrerpolicy="no-referrer" loading="lazy" class="w-full max-h-[420px] object-contain mx-auto" /></div>`
          }
          ${
            item.caption || itemEn.caption
              ? `<p class="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed"><span data-i18n-es>${escapeHtml(item.caption ?? itemEn.caption)}</span><span data-i18n-en>${escapeHtml(itemEn.caption ?? item.caption)}</span></p>`
              : ''
          }
        </figure>`;
      })
      .join('')}</div>
  </div>`;
}

function buildRuntimeProjectItem(
  rawCard: LegacyProjectCard,
  detailsTpl: Partial<ProjectDetailsTemplate> | null,
  technicalTpl: Partial<ProjectTechnicalTemplate> | null,
  stackTpl: Partial<ProjectStackTemplate> | null,
  catFolder: string,
  catLabel: string
): ProjectItem {
  const details: ProjectDetailsTemplate = {
    heroImage: detailsTpl?.heroImage || rawCard.details?.heroImage || rawCard.image,
    title: detailsTpl?.title || rawCard.details?.title || rawCard.title,
    fullDescription:
      detailsTpl?.fullDescription ||
      rawCard.details?.fullDescription ||
      rawCard.fullDescription ||
      rawCard.description,
    multimedia: sanitizeMedia(detailsTpl?.multimedia ?? rawCard.details?.multimedia),
  };

  const rawDiagrams = technicalTpl?.diagrams ?? rawCard.technicalBreakdown?.diagrams ?? [];
  const technicalBreakdown: ProjectTechnicalTemplate = {
    paragraphs: Array.isArray(technicalTpl?.paragraphs)
      ? technicalTpl.paragraphs
      : Array.isArray(rawCard.technicalBreakdown?.paragraphs)
      ? rawCard.technicalBreakdown.paragraphs
      : [],
    diagrams: Array.isArray(rawDiagrams)
      ? rawDiagrams.map((d) => ({
          title: d.title,
          nodes: Array.isArray(d.nodes) ? d.nodes : undefined,
          image: d.image,
          imageAlt: d.imageAlt,
          caption: d.caption,
        }))
      : [],
    multimedia: sanitizeMedia(technicalTpl?.multimedia ?? rawCard.technicalBreakdown?.multimedia),
  };

  const rawSections =
    stackTpl?.sections ??
    rawCard.stackTemplate?.sections ??
    rawCard.stackSections ??
    [{ section: 'Stack', technologies: rawCard.stack }];
  const stackTemplate: ProjectStackTemplate = {
    sections: Array.isArray(rawSections) && rawSections.length > 0
      ? rawSections
      : [{ section: 'Stack', technologies: rawCard.stack }],
    multimedia: sanitizeMedia(stackTpl?.multimedia ?? rawCard.stackTemplate?.multimedia),
  };

  return {
    id: rawCard.id,
    category: rawCard.category || catFolder,
    categoryLabel: rawCard.categoryLabel || catLabel,
    status: rawCard.status,
    image: rawCard.image,
    title: rawCard.title,
    description: rawCard.description,
    stack: rawCard.stack,
    githubUrl: rawCard.githubUrl,
    liveUrl: rawCard.liveUrl,
    details,
    technicalBreakdown,
    stackTemplate,
    fullDescription: details.fullDescription,
    stackSections: stackTemplate.sections,
  };
}

async function hydrateProjects(manifestProj: ContentManifest['projects']) {
  const [esUi, enUi] = await Promise.all([
    manifestProj.ui.includes('es-CL.json')
      ? fetchJson<{ sectionUI: ProjectsSectionUIConfig; modalUI: ProjectsModalUI }>('/site/content/projects/es-CL.json')
      : null,
    manifestProj.ui.includes('en-US.json')
      ? fetchJson<{ sectionUI: ProjectsSectionUIConfig; modalUI: ProjectsModalUI }>('/site/content/projects/en-US.json')
      : null,
  ]);
  const uiEs = esUi ?? enUi;
  const uiEn = enUi ?? esUi;
  if (!uiEs || !uiEn) return;

  const esMap = new Map<string, ProjectItem>();
  const enMap = new Map<string, ProjectItem>();
  const labelsEs: Record<string, string> = { ...uiEs.sectionUI.categoryLabels };
  const labelsEn: Record<string, string> = { ...uiEn.sectionUI.categoryLabels };

  const tasks: Promise<void>[] = [];
  for (const [catFolder, info] of Object.entries(manifestProj.categories)) {
    tasks.push(
      (async () => {
        if (info.hasMeta) {
          const meta = await fetchJson<{ es?: string; en?: string }>(
            `/site/content/projects/${encodeURIComponent(catFolder)}/_category.json`
          );
          if (meta?.es) labelsEs[catFolder] = meta.es;
          if (meta?.en) labelsEn[catFolder] = meta.en;
        }
        labelsEs[catFolder] = labelsEs[catFolder] || formatFallbackCategory(catFolder);
        labelsEn[catFolder] = labelsEn[catFolder] || formatFallbackCategory(catFolder);

        for (const [projFolder, files] of Object.entries(info.projects)) {
          const base = `/site/content/projects/${encodeURIComponent(catFolder)}/${encodeURIComponent(projFolder)}`;
          const pickTemplatePath = (subPath: string, legacyPath: string): string | null =>
            files.includes(subPath) ? `${base}/${subPath}` : files.includes(legacyPath) ? `${base}/${legacyPath}` : null;

          const dEsPath = pickTemplatePath('details/es-CL.json', 'details.es-CL.json');
          const dEnPath = pickTemplatePath('details/en-US.json', 'details.en-US.json');
          const tEsPath = pickTemplatePath('technical/es-CL.json', 'technical.es-CL.json');
          const tEnPath = pickTemplatePath('technical/en-US.json', 'technical.en-US.json');
          const sEsPath = pickTemplatePath('stack/es-CL.json', 'stack.es-CL.json');
          const sEnPath = pickTemplatePath('stack/en-US.json', 'stack.en-US.json');

          const [pEs, pEn, dEs, dEn, tEs, tEn, sEs, sEn] = await Promise.all([
            files.includes('es-CL.json') ? fetchJson<LegacyProjectCard>(`${base}/es-CL.json`) : null,
            files.includes('en-US.json') ? fetchJson<LegacyProjectCard>(`${base}/en-US.json`) : null,
            dEsPath ? fetchJson<ProjectDetailsTemplate>(dEsPath) : null,
            dEnPath ? fetchJson<ProjectDetailsTemplate>(dEnPath) : null,
            tEsPath ? fetchJson<ProjectTechnicalTemplate>(tEsPath) : null,
            tEnPath ? fetchJson<ProjectTechnicalTemplate>(tEnPath) : null,
            sEsPath ? fetchJson<ProjectStackTemplate>(sEsPath) : null,
            sEnPath ? fetchJson<ProjectStackTemplate>(sEnPath) : null,
          ]);
          const resEs = pEs ?? pEn;
          const resEn = pEn ?? pEs;
          if (!resEs || !resEn) continue;
          const key = `${catFolder}/${projFolder}`;
          esMap.set(
            key,
            buildRuntimeProjectItem(resEs, dEs ?? dEn, tEs ?? tEn, sEs ?? sEn, catFolder, labelsEs[catFolder])
          );
          enMap.set(
            key,
            buildRuntimeProjectItem(resEn, dEn ?? dEs, tEn ?? tEs, sEn ?? sEs, catFolder, labelsEn[catFolder])
          );
        }
      })()
    );
  }
  await Promise.all(tasks);

  const preferred = ['student-performance-analyzer', 'tech-store'];
  const keys = Array.from(new Set([...esMap.keys(), ...enMap.keys()])).sort((a, b) => {
    const slugA = a.split('/')[1] ?? a;
    const slugB = b.split('/')[1] ?? b;
    const oA = preferred.indexOf(slugA);
    const oB = preferred.indexOf(slugB);
    if (oA !== -1 && oB !== -1) return oA - oB;
    if (oA !== -1) return -1;
    if (oB !== -1) return 1;
    return a.localeCompare(b);
  });

  const esItems = keys.map((k) => esMap.get(k)!);
  const enItems = keys.map((k) => enMap.get(k)!);

  const root = document.getElementById('projects-section-content');
  const modalBody = document.getElementById('project-modal-body');
  if (!root || !modalBody) return;

  if (esItems.length === 0) {
    root.innerHTML = `<div class="rounded-2xl border border-dashed border-stone-300 dark:border-amber-500/30 bg-white/60 dark:bg-stone-900/60 p-10 text-center space-y-2">
      <i class="fa-solid fa-folder-open text-3xl text-amber-500 dark:text-amber-400" aria-hidden="true"></i>
      <h3 class="text-lg font-bold text-stone-900 dark:text-amber-300 font-heading"><span data-i18n-es>${escapeHtml(uiEs.sectionUI.emptyState.title)}</span><span data-i18n-en>${escapeHtml(uiEn.sectionUI.emptyState.title)}</span></h3>
      <p class="text-sm text-stone-600 dark:text-stone-200 max-w-md mx-auto"><span data-i18n-es>${escapeHtml(uiEs.sectionUI.emptyState.description)}</span><span data-i18n-en>${escapeHtml(uiEn.sectionUI.emptyState.description)}</span></p>
    </div>`;
    modalBody.innerHTML = '';
    return;
  }

  const presentCats = Array.from(new Set(esItems.map((p) => p.category)));
  const tabs = [
    { id: 'all', es: uiEs.sectionUI.allTabLabel, en: uiEn.sectionUI.allTabLabel },
    ...presentCats.map((c) => ({
      id: c,
      es: labelsEs[c] ?? formatFallbackCategory(c),
      en: labelsEn[c] ?? formatFallbackCategory(c),
    })),
  ];

  root.innerHTML = `<div class="mb-10 flex flex-wrap items-center justify-between gap-4">
      <div id="projects-tabs-list" role="tablist" aria-label="${escapeHtml(uiEs.sectionUI.filterAriaLabel)}" class="inline-flex flex-wrap items-center p-1.5 rounded-xl bg-stone-200/80 dark:bg-stone-900 border border-stone-300/80 dark:border-amber-500/20 gap-1.5">
        ${tabs
          .map(
            (t, idx) => `<button type="button" data-proj-filter="${escapeHtml(t.id)}" class="whitespace-nowrap shrink-0 rounded-lg transition-all duration-150 cursor-pointer px-4 py-2.5 text-sm proj-tab-btn ${
              idx === 0
                ? 'bg-white text-stone-900 shadow-xs dark:bg-amber-400 dark:text-stone-950 font-bold'
                : 'font-medium text-stone-600 hover:text-stone-950 dark:text-amber-200/80 dark:hover:text-amber-300 hover:bg-stone-100/60 dark:hover:bg-stone-800/60'
            }"><span data-i18n-es>${escapeHtml(t.es)}</span><span data-i18n-en>${escapeHtml(t.en)}</span></button>`
          )
          .join('')}
      </div>
    </div>
    <div id="projects-cards-grid" class="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-7">
      ${esItems
        .map((project, idx) => {
          const projectEn = enItems[idx] ?? project;
          const isInDev = project.status === 'in-development';
          const canDemo = !isInDev && Boolean(project.liveUrl && project.liveUrl.trim().length > 0);
          return `<article data-proj-card data-category="${escapeHtml(project.category)}" data-open-project-modal="${escapeHtml(project.id)}" class="group text-left rounded-2xl overflow-hidden border border-stone-200/90 dark:border-amber-500/20 bg-white/95 dark:bg-stone-900/95 hover:border-amber-500 dark:hover:border-amber-400/60 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer">
            <div>
              <div class="relative h-48 sm:h-56 w-full overflow-hidden bg-stone-100 dark:bg-stone-950">
                <img src="${escapeHtml(resolvePublicUrl(project.image))}" alt="${escapeHtml(project.title)}" referrerpolicy="no-referrer" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div class="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-950/15 to-transparent opacity-85 group-hover:opacity-70 transition-opacity"></div>
                ${
                  isInDev
                    ? `<div class="pointer-events-none absolute top-5 -right-11 z-20 w-42 rotate-45 bg-amber-500 dark:bg-amber-400 text-stone-950 text-center py-1 shadow-lg border-y border-stone-950/20">
                        <span class="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider"><span data-i18n-es>${escapeHtml(uiEs.sectionUI.card.inDevelopmentRibbon)}</span><span data-i18n-en>${escapeHtml(uiEn.sectionUI.card.inDevelopmentRibbon)}</span></span>
                      </div>`
                    : ''
                }
                <div class="absolute bottom-3 left-4 text-xs sm:text-sm font-mono font-semibold uppercase tracking-wider text-amber-300 drop-shadow-sm flex items-center gap-2">
                  <i class="${getProjectCatIcon(project.category)} text-sm sm:text-base" aria-hidden="true"></i>
                  <span data-i18n-es>${escapeHtml(project.categoryLabel || project.category)}</span>
                  <span data-i18n-en>${escapeHtml(projectEn.categoryLabel || projectEn.category)}</span>
                </div>
              </div>
              <div class="p-5 pb-3.5">
                <h3 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-amber-300 font-heading group-hover:text-amber-600 dark:group-hover:text-amber-200 transition-colors leading-snug">
                  <span data-i18n-es>${escapeHtml(project.title)}</span>
                  <span data-i18n-en>${escapeHtml(projectEn.title)}</span>
                </h3>
                <p class="mt-2 text-sm text-stone-600 dark:text-stone-200 leading-relaxed line-clamp-3">
                  <span data-i18n-es>${escapeHtml(project.description)}</span>
                  <span data-i18n-en>${escapeHtml(projectEn.description)}</span>
                </p>
              </div>
            </div>
            <div class="px-5 pb-5 pt-3 border-t border-stone-100 dark:border-stone-800/80 space-y-4">
              <div>
                <div class="flex items-center gap-2 text-xs font-medium text-stone-600 dark:text-amber-300/80 mb-2">
                  <i class="fa-solid fa-layer-group text-[#8B5CF6] text-xs" aria-hidden="true"></i>
                  <span data-i18n-es>${escapeHtml(uiEs.sectionUI.card.stackLabel)}</span>
                  <span data-i18n-en>${escapeHtml(uiEn.sectionUI.card.stackLabel)}</span>
                </div>
                <div class="flex flex-wrap gap-1.5">${project.stack.map((t) => renderTechBadge(t, undefined, 'sm')).join('')}</div>
              </div>
              <div class="flex flex-wrap items-center justify-between gap-2.5 pt-0.5">
                <button type="button" data-open-project-modal="${escapeHtml(project.id)}" class="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border border-amber-500/35 text-xs sm:text-sm font-semibold transition-colors cursor-pointer">
                  <i class="fa-solid fa-circle-info text-sm" aria-hidden="true"></i>
                  <span data-i18n-es>${escapeHtml(uiEs.sectionUI.card.detailsButton)}</span>
                  <span data-i18n-en>${escapeHtml(uiEn.sectionUI.card.detailsButton)}</span>
                </button>
                <div class="flex items-center gap-2">
                  ${
                    project.githubUrl
                      ? `<a href="${escapeHtml(project.githubUrl)}" target="_blank" rel="noreferrer" data-stop-card-click class="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border border-stone-300 dark:border-amber-500/30 bg-white dark:bg-stone-950 text-stone-800 dark:text-amber-200 hover:border-stone-500 dark:hover:border-amber-400 text-xs sm:text-sm font-semibold transition-colors">
                          <i class="fa-brands fa-github text-[#24292E] dark:text-[#F3F4F6] text-sm" aria-hidden="true"></i>
                          <span data-i18n-es>${escapeHtml(uiEs.sectionUI.card.repoButton)}</span>
                          <span data-i18n-en>${escapeHtml(uiEn.sectionUI.card.repoButton)}</span>
                        </a>`
                      : ''
                  }
                  ${
                    canDemo
                      ? `<a href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noreferrer" data-stop-card-click class="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-amber-500 hover:bg-amber-600 dark:bg-amber-400 dark:hover:bg-amber-300 text-stone-950 text-xs sm:text-sm font-bold transition-colors shadow-xs">
                          <i class="fa-solid fa-arrow-up-right-from-square text-xs sm:text-sm" aria-hidden="true"></i>
                          <span data-i18n-es>${escapeHtml(uiEs.sectionUI.card.demoButton)}</span>
                          <span data-i18n-en>${escapeHtml(uiEn.sectionUI.card.demoButton)}</span>
                        </a>`
                      : `<button type="button" disabled aria-disabled="true" data-stop-card-click title="${escapeHtml(uiEs.sectionUI.card.demoDisabledTitle)}" class="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-100 dark:bg-stone-800/70 text-stone-400 dark:text-stone-500 text-xs sm:text-sm font-semibold opacity-60 cursor-not-allowed">
                          <i class="fa-solid fa-lock text-xs sm:text-sm" aria-hidden="true"></i>
                          <span data-i18n-es>${escapeHtml(uiEs.sectionUI.card.demoButton)}</span>
                          <span data-i18n-en>${escapeHtml(uiEn.sectionUI.card.demoButton)}</span>
                        </button>`
                  }
                </div>
              </div>
            </div>
          </article>`;
        })
        .join('')}
    </div>`;

  modalBody.innerHTML = esItems
    .map((project, idx) => {
      const projectEn = enItems[idx] ?? project;
      const isInDev = project.status === 'in-development';
      const canDemo = !isInDev && Boolean(project.liveUrl && project.liveUrl.trim().length > 0);
      return `<div data-project-modal-item="${escapeHtml(project.id)}" data-title-es="${escapeHtml(project.title)}" data-title-en="${escapeHtml(projectEn.title)}" data-desc-es="${escapeHtml(project.categoryLabel || project.category)}" data-desc-en="${escapeHtml(projectEn.categoryLabel || projectEn.category)}" class="project-modal-item hidden h-full min-h-0">
        <div class="flex flex-col lg:grid lg:grid-cols-12 gap-4 lg:gap-7 h-full min-h-0">
          <div data-proj-scroll-pane class="order-1 flex-1 min-h-0 lg:col-span-8 lg:h-full overflow-y-auto scroll-smooth scrollbar-none pr-1 sm:pr-3 space-y-6">
            <div data-proj-modal-pane="details" data-parent-project="${escapeHtml(project.id)}" class="proj-modal-pane space-y-5">
              <div class="relative w-full aspect-16/9 rounded-xl overflow-hidden border border-stone-200 dark:border-amber-500/20 bg-stone-100 dark:bg-stone-950">
                <img src="${escapeHtml(resolvePublicUrl(project.details.heroImage || project.image))}" alt="${escapeHtml(project.details.title || project.title)}" referrerpolicy="no-referrer" class="w-full h-full object-cover" />
                ${
                  isInDev
                    ? `<div class="pointer-events-none absolute top-6 -right-11 z-20 w-44 rotate-45 bg-amber-500 dark:bg-amber-400 text-stone-950 text-center py-1.5 shadow-lg border-y border-stone-950/20"><span class="text-xs font-extrabold uppercase tracking-wider"><span data-i18n-es>${escapeHtml(uiEs.sectionUI.card.inDevelopmentRibbon)}</span><span data-i18n-en>${escapeHtml(uiEn.sectionUI.card.inDevelopmentRibbon)}</span></span></div>`
                    : ''
                }
              </div>
              <div class="space-y-3">
                <h4 class="text-xl sm:text-2xl font-bold text-stone-900 dark:text-amber-300 font-heading"><span data-i18n-es>${escapeHtml(project.details.title || project.title)}</span><span data-i18n-en>${escapeHtml(projectEn.details.title || projectEn.title)}</span></h4>
                <p class="text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400"><span data-i18n-es>${escapeHtml(uiEs.modalUI.fullDescriptionTitle)}</span><span data-i18n-en>${escapeHtml(uiEn.modalUI.fullDescriptionTitle)}</span></p>
                <p class="text-sm sm:text-base leading-relaxed text-stone-700 dark:text-stone-200 bg-stone-50 dark:bg-stone-950 p-4 sm:p-5 rounded-xl border border-stone-200 dark:border-stone-800"><span data-i18n-es>${escapeHtml(project.details.fullDescription)}</span><span data-i18n-en>${escapeHtml(projectEn.details.fullDescription)}</span></p>
              </div>
              ${renderRuntimeMediaList(project.details.multimedia, projectEn.details.multimedia, uiEs.modalUI, uiEn.modalUI, project.title)}
            </div>
            <div data-proj-modal-pane="technical" data-parent-project="${escapeHtml(project.id)}" class="proj-modal-pane hidden space-y-6">
              ${
                project.technicalBreakdown.paragraphs.length
                  ? `<div class="space-y-3">
                      <h4 class="text-sm font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-2"><i class="fa-solid fa-microchip text-base" aria-hidden="true"></i><span data-i18n-es>${escapeHtml(uiEs.modalUI.technicalParagraphsTitle)}</span><span data-i18n-en>${escapeHtml(uiEn.modalUI.technicalParagraphsTitle)}</span></h4>
                      <div class="space-y-3">${project.technicalBreakdown.paragraphs
                        .map(
                          (para, pIdx) => `<p class="text-sm sm:text-[15px] leading-relaxed text-stone-700 dark:text-stone-200 bg-stone-50 dark:bg-stone-950 p-4 rounded-xl border border-stone-200 dark:border-stone-800"><span data-i18n-es>${escapeHtml(para)}</span><span data-i18n-en>${escapeHtml(projectEn.technicalBreakdown.paragraphs[pIdx] ?? para)}</span></p>`
                        )
                        .join('')}</div>
                    </div>`
                  : ''
              }
              ${
                project.technicalBreakdown.diagrams.length
                  ? `<div class="space-y-4">
                      <h4 class="text-sm font-bold uppercase tracking-wider text-stone-800 dark:text-amber-300 flex items-center gap-2"><i class="fa-solid fa-diagram-project text-[#8B5CF6] text-base" aria-hidden="true"></i><span data-i18n-es>${escapeHtml(uiEs.modalUI.diagramsTitle)}</span><span data-i18n-en>${escapeHtml(uiEn.modalUI.diagramsTitle)}</span></h4>
                      <div class="space-y-4">${project.technicalBreakdown.diagrams
                        .map((d, dIdx) => {
                          const dEn = projectEn.technicalBreakdown.diagrams[dIdx] ?? d;
                          const nodesEs = d.nodes ?? [];
                          const nodesEn = dEn.nodes ?? nodesEs;
                          return `<div class="p-4 sm:p-5 rounded-xl bg-stone-100/80 dark:bg-stone-950 border border-stone-200 dark:border-amber-500/20 space-y-3">
                            <div class="text-sm font-bold text-stone-900 dark:text-amber-300 font-heading"><span data-i18n-es>${escapeHtml(d.title)}</span><span data-i18n-en>${escapeHtml(dEn.title)}</span></div>
                            ${
                              d.image
                                ? `<div class="rounded-lg overflow-hidden bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800"><img src="${escapeHtml(resolvePublicUrl(d.image))}" alt="${escapeHtml(d.imageAlt || d.title)}" referrerpolicy="no-referrer" loading="lazy" class="w-full max-h-[380px] object-contain mx-auto" /></div>`
                                : ''
                            }
                            ${
                              nodesEs.length > 0
                                ? `<div class="flex flex-wrap items-center gap-2">${nodesEs
                                    .map(
                                      (node, nIdx) => `<span class="px-3 py-2 rounded-lg bg-white dark:bg-stone-900 border border-stone-300 dark:border-amber-500/30 text-xs sm:text-sm font-mono font-semibold text-stone-800 dark:text-amber-200 shadow-2xs"><span data-i18n-es>${escapeHtml(node)}</span><span data-i18n-en>${escapeHtml(nodesEn[nIdx] ?? node)}</span></span>${
                                        nIdx < nodesEs.length - 1 ? '<i class="fa-solid fa-arrow-right text-amber-500 text-sm" aria-hidden="true"></i>' : ''
                                      }`
                                    )
                                    .join('')}</div>`
                                : ''
                            }
                            ${d.caption ? `<p class="text-xs sm:text-sm text-stone-600 dark:text-stone-300"><span data-i18n-es>${escapeHtml(d.caption)}</span><span data-i18n-en>${escapeHtml(dEn.caption ?? d.caption)}</span></p>` : ''}
                          </div>`;
                        })
                        .join('')}</div>
                    </div>`
                  : ''
              }
              ${renderRuntimeMediaList(project.technicalBreakdown.multimedia, projectEn.technicalBreakdown.multimedia, uiEs.modalUI, uiEn.modalUI, project.title)}
            </div>
            <div data-proj-modal-pane="stack" data-parent-project="${escapeHtml(project.id)}" class="proj-modal-pane hidden space-y-5">
              <div class="space-y-4">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h4 class="text-sm font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-2"><i class="fa-solid fa-layer-group text-[#8B5CF6] text-base" aria-hidden="true"></i><span data-i18n-es>${escapeHtml(uiEs.modalUI.stackSectionsTitle)}</span><span data-i18n-en>${escapeHtml(uiEn.modalUI.stackSectionsTitle)}</span></h4>
                  <span class="text-xs font-mono text-stone-500 dark:text-amber-300/75">${project.stackTemplate.sections.length}</span>
                </div>
                ${
                  project.stackTemplate.sections.length > 4
                    ? `<div class="flex flex-wrap items-center gap-1.5 pb-1" role="tablist">
                        <button type="button" data-proj-stack-filter="all" data-parent-project="${escapeHtml(project.id)}" class="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500 text-stone-950 shadow-2xs transition-colors cursor-pointer"><span data-i18n-es>${escapeHtml(uiEs.modalUI.allStackSectionsLabel ?? 'Todas')}</span><span data-i18n-en>${escapeHtml(uiEn.modalUI.allStackSectionsLabel ?? 'All')}</span></button>
                        ${project.stackTemplate.sections
                          .map((g, gIdx) => {
                            const gEn = projectEn.stackTemplate.sections[gIdx] ?? g;
                            const secIcon = getStackSectionIconMeta(g.section, g.icon);
                            return `<button type="button" data-proj-stack-filter="${gIdx}" data-parent-project="${escapeHtml(project.id)}" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-stone-100 dark:bg-stone-950 text-stone-700 dark:text-amber-200 border border-stone-200 dark:border-amber-500/20 hover:border-amber-400 transition-colors cursor-pointer"><i class="${escapeHtml(secIcon.icon)} ${escapeHtml(secIcon.color)} text-xs" aria-hidden="true"></i><span data-i18n-es>${escapeHtml(g.section)}</span><span data-i18n-en>${escapeHtml(gEn.section)}</span></button>`;
                          })
                          .join('')}
                      </div>`
                    : ''
                }
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">${project.stackTemplate.sections
                  .map((g, gIdx) => {
                    const gEn = projectEn.stackTemplate.sections[gIdx] ?? g;
                    const secIcon = getStackSectionIconMeta(g.section, g.icon);
                    const isOddLast = project.stackTemplate.sections.length % 2 === 1 && gIdx === project.stackTemplate.sections.length - 1;
                    return `<div data-proj-stack-card="${gIdx}" data-parent-project="${escapeHtml(project.id)}" data-odd-last="${isOddLast ? '1' : '0'}" class="p-3.5 sm:p-4 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-amber-500/20 space-y-2.5 ${isOddLast ? 'sm:col-span-2' : ''}">
                      <div class="flex items-center justify-between gap-2 text-sm font-bold text-stone-900 dark:text-amber-300 font-heading border-b border-stone-200 dark:border-stone-800 pb-2"><span class="flex items-center gap-2 min-w-0"><i class="${escapeHtml(secIcon.icon)} ${escapeHtml(secIcon.color)} text-sm shrink-0" aria-hidden="true"></i><span class="truncate" data-i18n-es>${escapeHtml(g.section)}</span><span class="truncate" data-i18n-en>${escapeHtml(gEn.section)}</span></span><span class="text-[11px] font-mono text-stone-400 dark:text-amber-300/60 shrink-0">${g.technologies.length}</span></div>
                      ${g.description || gEn.description ? `<p class="text-xs text-stone-600 dark:text-stone-300 leading-relaxed"><span data-i18n-es>${escapeHtml(g.description ?? gEn.description)}</span><span data-i18n-en>${escapeHtml(gEn.description ?? g.description)}</span></p>` : ''}
                      <div class="flex flex-wrap gap-1.5">${g.technologies.map((t, tIdx) => renderTechBadge(t, gEn.technologies[tIdx], 'sm')).join('')}</div>
                    </div>`;
                  })
                  .join('')}</div>
              </div>
              ${renderRuntimeMediaList(project.stackTemplate.multimedia, projectEn.stackTemplate.multimedia, uiEs.modalUI, uiEn.modalUI, project.title)}
            </div>
          </div>
          <aside class="order-2 shrink-0 lg:col-span-4 lg:h-full flex flex-col justify-between p-4 sm:p-5 rounded-2xl bg-stone-50 dark:bg-stone-950/90 border border-stone-200 dark:border-amber-500/20 gap-3 lg:gap-6">
            <div class="space-y-2.5 lg:space-y-3">
              <p class="hidden lg:block text-xs sm:text-sm font-bold uppercase tracking-wider text-stone-500 dark:text-amber-400/80 px-1"><span data-i18n-es>${escapeHtml(uiEs.modalUI.navTitle)}</span><span data-i18n-en>${escapeHtml(uiEn.modalUI.navTitle)}</span></p>
              <div class="grid grid-cols-3 lg:flex lg:flex-col gap-2 lg:gap-2.5">
                <button type="button" data-proj-modal-tab="details" data-parent-project="${escapeHtml(project.id)}" class="w-full flex items-center justify-center lg:justify-start gap-2 lg:gap-3 px-2.5 lg:px-4 py-2.5 lg:py-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer bg-amber-500 text-stone-950 shadow-xs text-center lg:text-left"><i class="fa-solid fa-circle-info text-sm sm:text-base shrink-0" aria-hidden="true"></i><span class="truncate" data-i18n-es>${escapeHtml(uiEs.modalUI.tabs.details)}</span><span class="truncate" data-i18n-en>${escapeHtml(uiEn.modalUI.tabs.details)}</span></button>
                <button type="button" data-proj-modal-tab="technical" data-parent-project="${escapeHtml(project.id)}" class="w-full flex items-center justify-center lg:justify-start gap-2 lg:gap-3 px-2.5 lg:px-4 py-2.5 lg:py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer bg-white dark:bg-stone-900 text-stone-700 dark:text-amber-200 border border-stone-200 dark:border-amber-500/20 hover:border-amber-400 text-center lg:text-left"><i class="fa-solid fa-diagram-project text-sm sm:text-base text-[#8B5CF6] shrink-0" aria-hidden="true"></i><span class="truncate" data-i18n-es>${escapeHtml(uiEs.modalUI.tabs.technical)}</span><span class="truncate" data-i18n-en>${escapeHtml(uiEn.modalUI.tabs.technical)}</span></button>
                <button type="button" data-proj-modal-tab="stack" data-parent-project="${escapeHtml(project.id)}" class="w-full flex items-center justify-center lg:justify-start gap-2 lg:gap-3 px-2.5 lg:px-4 py-2.5 lg:py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer bg-white dark:bg-stone-900 text-stone-700 dark:text-amber-200 border border-stone-200 dark:border-amber-500/20 hover:border-amber-400 text-center lg:text-left"><i class="fa-solid fa-layer-group text-sm sm:text-base text-[#10B981] shrink-0" aria-hidden="true"></i><span class="truncate" data-i18n-es>${escapeHtml(uiEs.modalUI.tabs.stack)}</span><span class="truncate" data-i18n-en>${escapeHtml(uiEn.modalUI.tabs.stack)}</span></button>
              </div>
            </div>
            <div class="lg:mt-auto pt-3 lg:pt-6 border-t border-stone-200 dark:border-stone-800 space-y-2.5 lg:space-y-3.5">
              <p class="hidden lg:block text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-amber-400/75 px-1"><span data-i18n-es>${escapeHtml(uiEs.modalUI.linksTitle)}</span><span data-i18n-en>${escapeHtml(uiEn.modalUI.linksTitle)}</span></p>
              <div class="grid grid-cols-2 lg:flex lg:flex-col gap-2.5 lg:gap-3.5">
                ${
                  project.githubUrl
                    ? `<a href="${escapeHtml(project.githubUrl)}" target="_blank" rel="noreferrer" class="w-full inline-flex items-center justify-center gap-2 lg:gap-2.5 px-3 lg:px-4 py-2.5 lg:py-3 min-h-[42px] lg:min-h-[46px] rounded-xl border border-stone-300 dark:border-amber-500/35 bg-white dark:bg-stone-900 text-stone-800 dark:text-amber-200 hover:border-stone-500 dark:hover:border-amber-400 text-xs sm:text-sm font-bold transition-colors"><i class="fa-brands fa-github text-[#24292E] dark:text-[#F3F4F6] text-base lg:text-lg" aria-hidden="true"></i><span data-i18n-es>${escapeHtml(uiEs.modalUI.repoButton)}</span><span data-i18n-en>${escapeHtml(uiEn.modalUI.repoButton)}</span></a>`
                    : ''
                }
                ${
                  canDemo
                    ? `<a href="${escapeHtml(project.liveUrl)}" target="_blank" rel="noreferrer" class="w-full inline-flex items-center justify-center gap-2 lg:gap-2.5 px-3 lg:px-4 py-2.5 lg:py-3 min-h-[42px] lg:min-h-[46px] rounded-xl bg-amber-500 hover:bg-amber-600 dark:bg-amber-400 dark:hover:bg-amber-300 text-stone-950 text-xs sm:text-sm font-bold transition-colors shadow-xs"><i class="fa-solid fa-arrow-up-right-from-square text-sm lg:text-base" aria-hidden="true"></i><span data-i18n-es>${escapeHtml(uiEs.modalUI.demoButton)}</span><span data-i18n-en>${escapeHtml(uiEn.modalUI.demoButton)}</span></a>`
                    : `<button type="button" disabled aria-disabled="true" title="${escapeHtml(uiEs.modalUI.demoUnavailable)}" class="w-full inline-flex items-center justify-center gap-2 lg:gap-2.5 px-3 lg:px-4 py-2.5 lg:py-3 min-h-[42px] lg:min-h-[46px] rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-100 dark:bg-stone-800/70 text-stone-400 dark:text-stone-500 text-xs sm:text-sm font-semibold opacity-65 cursor-not-allowed"><i class="fa-solid fa-lock text-sm lg:text-base" aria-hidden="true"></i><span data-i18n-es>${escapeHtml(uiEs.modalUI.demoButton)}</span><span data-i18n-en>${escapeHtml(uiEn.modalUI.demoButton)}</span></button>`
                }
              </div>
            </div>
          </aside>
        </div>
      </div>`;
    })
    .join('');
}

async function hydrateEducation(manifestEdu: ContentManifest['education']) {
  const [esUi, enUi] = await Promise.all([
    manifestEdu.ui.includes('es-CL.json')
      ? fetchJson<{ sectionUI: EducationSectionUIConfig; modalUI: EducationModalUI }>('/site/content/education/es-CL.json')
      : null,
    manifestEdu.ui.includes('en-US.json')
      ? fetchJson<{ sectionUI: EducationSectionUIConfig; modalUI: EducationModalUI }>('/site/content/education/en-US.json')
      : null,
  ]);
  const uiEs = esUi ?? enUi;
  const uiEn = enUi ?? esUi;
  if (!uiEs || !uiEn) return;

  const prefCat = ['university', 'diplomas-certifications'];
  const catNames = Object.keys(manifestEdu.categories).sort((a, b) => {
    const iA = prefCat.indexOf(a);
    const iB = prefCat.indexOf(b);
    if (iA !== -1 && iB !== -1) return iA - iB;
    if (iA !== -1) return -1;
    if (iB !== -1) return 1;
    return a.localeCompare(b);
  });

  const esItems: EducationItem[] = [];
  const enItems: EducationItem[] = [];

  for (const cat of catNames) {
    const studies = Object.keys(manifestEdu.categories[cat]).sort((a, b) => a.localeCompare(b));
    for (const study of studies) {
      const files = manifestEdu.categories[cat][study];
      const [sEs, sEn] = await Promise.all([
        files.includes('es-CL.json') ? fetchJson<EducationItem>(`/site/content/education/${encodeURIComponent(cat)}/${encodeURIComponent(study)}/es-CL.json`) : null,
        files.includes('en-US.json') ? fetchJson<EducationItem>(`/site/content/education/${encodeURIComponent(cat)}/${encodeURIComponent(study)}/en-US.json`) : null,
      ]);
      const rEs = sEs ?? sEn;
      const rEn = sEn ?? sEs;
      if (rEs && rEn) {
        esItems.push({ ...rEs, category: rEs.category || cat });
        enItems.push({ ...rEn, category: rEn.category || cat });
      }
    }
  }

  const root = document.getElementById('education-section-content');
  if (!root) return;

  if (esItems.length === 0) {
    root.innerHTML = `<div class="rounded-2xl border border-dashed border-stone-300 dark:border-amber-500/30 bg-white/60 dark:bg-stone-900/60 p-10 text-center space-y-2">
      <i class="fa-solid fa-graduation-cap text-3xl text-amber-500 dark:text-amber-400" aria-hidden="true"></i>
      <h3 class="text-lg font-bold text-stone-900 dark:text-amber-300 font-heading"><span data-i18n-es>${escapeHtml(uiEs.sectionUI.emptyState.title)}</span><span data-i18n-en>${escapeHtml(uiEn.sectionUI.emptyState.title)}</span></h3>
      <p class="text-sm text-stone-600 dark:text-stone-200 max-w-md mx-auto"><span data-i18n-es>${escapeHtml(uiEs.sectionUI.emptyState.description)}</span><span data-i18n-en>${escapeHtml(uiEn.sectionUI.emptyState.description)}</span></p>
    </div>`;
    return;
  }

  const presentCats = Array.from(new Set(esItems.map((i) => i.category)));
  const tabs = [
    { id: 'all', es: uiEs.sectionUI.allTabLabel, en: uiEn.sectionUI.allTabLabel },
    ...presentCats.map((c) => ({
      id: c,
      es: uiEs.sectionUI.categoryLabels[c] ?? formatFallbackCategory(c),
      en: uiEn.sectionUI.categoryLabels[c] ?? formatFallbackCategory(c),
    })),
  ];

  const countEs = `${esItems.length} ${esItems.length === 1 ? uiEs.sectionUI.recordSingular : uiEs.sectionUI.recordPlural}`;
  const countEn = `${enItems.length} ${enItems.length === 1 ? uiEn.sectionUI.recordSingular : uiEn.sectionUI.recordPlural}`;

  root.innerHTML = `<div class="mb-10 flex flex-wrap items-center justify-between gap-4">
      <div id="education-tabs-list" role="tablist" aria-label="${escapeHtml(uiEs.sectionUI.filterAriaLabel)}" class="inline-flex flex-wrap items-center p-1.5 rounded-xl bg-stone-200/80 dark:bg-stone-900 border border-stone-300/80 dark:border-amber-500/20 gap-1.5">
        ${tabs
          .map(
            (t, idx) => `<button type="button" data-edu-filter="${escapeHtml(t.id)}" class="whitespace-nowrap shrink-0 rounded-lg transition-all duration-150 cursor-pointer px-4 py-2.5 text-sm edu-tab-btn ${
              idx === 0
                ? 'bg-white text-stone-900 shadow-xs dark:bg-amber-400 dark:text-stone-950 font-bold'
                : 'font-medium text-stone-600 hover:text-stone-950 dark:text-amber-200/80 dark:hover:text-amber-300 hover:bg-stone-100/60 dark:hover:bg-stone-800/60'
            }"><span data-i18n-es>${escapeHtml(t.es)}</span><span data-i18n-en>${escapeHtml(t.en)}</span></button>`
          )
          .join('')}
      </div>
      <div id="education-records-count" class="text-xs sm:text-sm text-stone-600 dark:text-amber-300/80 font-mono">
        <span data-i18n-es>${escapeHtml(countEs)}</span>
        <span data-i18n-en>${escapeHtml(countEn)}</span>
      </div>
    </div>
    <div id="education-cards-grid" class="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
      ${esItems
        .map((item, idx) => {
          const itemEn = enItems[idx] ?? item;
          const dlHref = resolvePublicUrl(item.certificateUrl || item.certificateImage || '');
          const certImgUrl = resolvePublicUrl(item.certificateImage || '');
          return `<div data-edu-card data-category="${escapeHtml(item.category)}" class="group relative p-6 sm:p-8 rounded-2xl border border-stone-200/90 dark:border-amber-500/20 bg-white/95 dark:bg-stone-900/95 hover:border-amber-500 dark:hover:border-amber-400/60 shadow-xs hover:shadow-lg transition-all duration-200 flex flex-col justify-between">
            <div>
              <div class="flex items-start justify-between gap-4 pb-4 border-b border-stone-100 dark:border-stone-800">
                <div class="flex items-center gap-4">
                  <div class="w-13 h-13 rounded-xl bg-stone-100 dark:bg-stone-950 border border-stone-200 dark:border-amber-500/30 flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                    <i class="${escapeHtml(item.icon)} ${escapeHtml(item.iconColor)} text-2xl" aria-hidden="true"></i>
                  </div>
                  <div>
                    <span class="text-xs sm:text-sm font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400"><span data-i18n-es>${escapeHtml(item.badge)}</span><span data-i18n-en>${escapeHtml(itemEn.badge)}</span></span>
                    <h3 class="text-lg sm:text-xl font-bold text-stone-900 dark:text-amber-200 font-heading leading-snug mt-0.5"><span data-i18n-es>${escapeHtml(item.degree)}</span><span data-i18n-en>${escapeHtml(itemEn.degree)}</span></h3>
                  </div>
                </div>
                ${
                  item.certificateImage || dlHref
                    ? `<div class="flex flex-wrap items-center gap-2 shrink-0">${
                        item.certificateImage
                          ? `<button type="button" data-open-edu-doc data-doc-image="${escapeHtml(certImgUrl)}" data-doc-download="${escapeHtml(dlHref || '')}" data-doc-title-es="${escapeHtml(item.degree)}" data-doc-title-en="${escapeHtml(itemEn.degree)}" class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30 transition-colors cursor-pointer"><i class="fa-regular fa-file-image text-sm" aria-hidden="true"></i><span data-i18n-es>${escapeHtml(uiEs.sectionUI.card.viewDocument)}</span><span data-i18n-en>${escapeHtml(uiEn.sectionUI.card.viewDocument)}</span></button>`
                          : `<a href="${escapeHtml(dlHref)}" download target="_blank" rel="noreferrer" class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30 transition-colors"><i class="fa-solid fa-download text-sm" aria-hidden="true"></i><span data-i18n-es>${escapeHtml(uiEs.sectionUI.card.downloadDocument)}</span><span data-i18n-en>${escapeHtml(uiEn.sectionUI.card.downloadDocument)}</span></a>`
                      }</div>`
                    : ''
                }
              </div>
              <div class="mt-4 flex flex-wrap items-center gap-2.5 text-sm sm:text-[15px] text-stone-700 dark:text-amber-300/90 font-medium">
                <span class="font-semibold text-stone-900 dark:text-amber-200"><span data-i18n-es>${escapeHtml(item.institution)}</span><span data-i18n-en>${escapeHtml(itemEn.institution)}</span></span>
                ${item.location ? `<span class="text-stone-300 dark:text-stone-700">·</span><span class="flex items-center gap-1.5 text-stone-600 dark:text-amber-300/80 font-mono text-xs sm:text-sm"><i class="fa-solid fa-location-dot text-[#EF4444] text-xs sm:text-sm" aria-hidden="true"></i>${escapeHtml(item.location)}</span>` : ''}
                ${item.period ? `<span class="text-stone-300 dark:text-stone-700">·</span><span class="flex items-center gap-1.5 text-stone-600 dark:text-amber-300/80 font-mono text-xs sm:text-sm"><i class="fa-regular fa-calendar text-[#F59E0B] text-xs sm:text-sm" aria-hidden="true"></i><span data-i18n-es>${escapeHtml(item.period)}</span><span data-i18n-en>${escapeHtml(itemEn.period)}</span></span>` : ''}
              </div>
              <div class="mt-4 p-4 rounded-xl bg-stone-50 dark:bg-stone-950/85 border border-stone-200/80 dark:border-amber-500/20">
                <div class="flex items-start gap-2.5">
                  <i class="fa-solid fa-circle-info text-[#F59E0B] text-sm mt-1 shrink-0" aria-hidden="true"></i>
                  <p class="text-sm sm:text-[15px] font-medium text-stone-700 dark:text-stone-200 leading-relaxed"><span data-i18n-es>${escapeHtml(item.status)}</span><span data-i18n-en>${escapeHtml(itemEn.status)}</span></p>
                </div>
              </div>
              ${
                item.highlights && item.highlights.length > 0
                  ? `<div class="mt-5">
                      <p class="text-xs sm:text-sm font-semibold uppercase tracking-wider text-stone-600 dark:text-amber-400/85 mb-2.5">
                        <span data-i18n-es>${escapeHtml(uiEs.sectionUI.card.highlightsTitle)}</span>
                        <span data-i18n-en>${escapeHtml(uiEn.sectionUI.card.highlightsTitle)}</span>
                      </p>
                      <ul class="space-y-2">${item.highlights
                        .map(
                          (highlight, hIdx) => `<li class="flex items-start gap-2.5 text-sm text-stone-600 dark:text-stone-200 leading-relaxed">
                            <i class="fa-solid fa-check text-[#10B981] text-sm mt-1 shrink-0" aria-hidden="true"></i>
                            <span data-i18n-es>${escapeHtml(highlight)}</span>
                            <span data-i18n-en>${escapeHtml(itemEn.highlights?.[hIdx] ?? highlight)}</span>
                          </li>`
                        )
                        .join('')}</ul>
                    </div>`
                  : ''
              }
            </div>
            <div class="mt-6 pt-3.5 border-t border-stone-100 dark:border-stone-800/80 flex items-center justify-between text-xs sm:text-sm text-stone-600 dark:text-amber-300/80 font-mono">
              <span data-i18n-es>${escapeHtml(uiEs.sectionUI.card.footerLabel)}</span>
              <span data-i18n-en>${escapeHtml(uiEn.sectionUI.card.footerLabel)}</span>
              <span class="flex items-center gap-1.5"><i class="fa-solid fa-award text-amber-500 text-sm" aria-hidden="true"></i><span data-i18n-es>${escapeHtml(uiEs.sectionUI.card.verifiedBadge)}</span><span data-i18n-en>${escapeHtml(uiEn.sectionUI.card.verifiedBadge)}</span></span>
            </div>
          </div>`;
        })
        .join('')}
    </div>`;
}

async function hydrateStack(manifestStack: ContentManifest['stack']) {
  const [esUi, enUi] = await Promise.all([
    manifestStack.ui.includes('es-CL.json')
      ? fetchJson<{ sectionUI: StackSectionUIConfig }>('/site/content/stack/es-CL.json')
      : null,
    manifestStack.ui.includes('en-US.json')
      ? fetchJson<{ sectionUI: StackSectionUIConfig }>('/site/content/stack/en-US.json')
      : null,
  ]);
  const uiEs = esUi ?? enUi;
  const uiEn = enUi ?? esUi;
  if (!uiEs || !uiEn) return;

  const catOrder = ['backend', 'frontend', 'databases', 'devops', 'architecture-testing'];
  const prefOrder = [
    'java', 'spring-boot', 'security', 'apis-integration', 'maven', 'python-automation',
    'javascript', 'typescript', 'angular', 'vue', 'react', 'astro', 'svelte', 'html-css',
    'postgresql', 'mongodb', 'oracle', 'sql-server', 'advanced-sql',
    'docker-jenkins', 'cloud', 'linux-bash', 'git', 'agile-tools',
    'architecture', 'observability-logging', 'resilience-config', 'junit', 'testcontainers', 'playwright', 'sonarqube',
  ];

  const esMap = new Map<string, StackCardItem>();
  const enMap = new Map<string, StackCardItem>();
  const fetches: Promise<void>[] = [];

  for (const [cat, techs] of Object.entries(manifestStack.categories)) {
    for (const [tech, files] of Object.entries(techs)) {
      const key = `${cat}/${tech}`;
      fetches.push(
        Promise.all([
          files.includes('es-CL.json') ? fetchJson<StackCardItem>(`/site/content/stack/${encodeURIComponent(cat)}/${encodeURIComponent(tech)}/es-CL.json`) : null,
          files.includes('en-US.json') ? fetchJson<StackCardItem>(`/site/content/stack/${encodeURIComponent(cat)}/${encodeURIComponent(tech)}/en-US.json`) : null,
        ]).then(([sEs, sEn]) => {
          const rEs = sEs ?? sEn;
          const rEn = sEn ?? sEs;
          if (rEs && rEn) {
            esMap.set(key, { ...rEs, category: rEs.category || cat });
            enMap.set(key, { ...rEn, category: rEn.category || cat });
          }
        })
      );
    }
  }
  await Promise.all(fetches);

  const keys = Array.from(esMap.keys()).sort((a, b) => {
    const itA = esMap.get(a)!;
    const itB = esMap.get(b)!;
    const cA = catOrder.indexOf(itA.category);
    const cB = catOrder.indexOf(itB.category);
    if (cA !== cB) {
      if (cA === -1) return 1;
      if (cB === -1) return -1;
      return cA - cB;
    }
    const oA = prefOrder.indexOf(itA.id);
    const oB = prefOrder.indexOf(itB.id);
    if (oA !== -1 && oB !== -1) return oA - oB;
    if (oA !== -1) return -1;
    if (oB !== -1) return 1;
    return a.localeCompare(b);
  });

  const esItems = keys.map((k) => esMap.get(k)!);
  const enItems = keys.map((k) => enMap.get(k)!);

  const root = document.getElementById('stack-section-content');
  if (!root) return;

  if (esItems.length === 0) {
    root.innerHTML = `<div class="rounded-2xl border border-dashed border-stone-300 dark:border-amber-500/30 bg-white/60 dark:bg-stone-900/60 p-10 text-center space-y-2">
      <i class="fa-solid fa-layer-group text-3xl text-amber-500 dark:text-amber-400" aria-hidden="true"></i>
      <h3 class="text-lg font-bold text-stone-900 dark:text-amber-300 font-heading"><span data-i18n-es>${escapeHtml(uiEs.sectionUI.emptyState.title)}</span><span data-i18n-en>${escapeHtml(uiEn.sectionUI.emptyState.title)}</span></h3>
      <p class="text-sm text-stone-600 dark:text-stone-200 max-w-md mx-auto"><span data-i18n-es>${escapeHtml(uiEs.sectionUI.emptyState.description)}</span><span data-i18n-en>${escapeHtml(uiEn.sectionUI.emptyState.description)}</span></p>
    </div>`;
    return;
  }

  const presentCats = Array.from(new Set(esItems.map((i) => i.category)));
  const tabs = [
    { id: 'all', es: uiEs.sectionUI.allTabLabel, en: uiEn.sectionUI.allTabLabel, count: esItems.length },
    ...presentCats.map((c) => ({
      id: c,
      es: uiEs.sectionUI.categoryLabels[c] ?? formatFallbackCategory(c),
      en: uiEn.sectionUI.categoryLabels[c] ?? formatFallbackCategory(c),
      count: esItems.filter((i) => i.category === c).length,
    })),
  ];

  root.innerHTML = `<div id="stack-tabs-list" class="mb-8 flex flex-wrap items-center gap-2.5">
      ${tabs
        .map(
          (tab, idx) => `<button type="button" data-stack-filter="${escapeHtml(tab.id)}" class="px-4 py-2.5 min-h-[42px] rounded-xl text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer stack-tab-btn ${
            idx === 0
              ? 'bg-amber-500 text-stone-950 font-bold shadow-xs'
              : 'bg-stone-100/90 dark:bg-stone-900/90 text-stone-700 dark:text-amber-200/85 border border-stone-200/90 dark:border-amber-500/20 hover:border-amber-400 hover:text-stone-900 dark:hover:text-amber-100'
          }"><span data-i18n-es>${escapeHtml(tab.es)}</span><span data-i18n-en>${escapeHtml(tab.en)}</span><span class="text-xs font-mono px-2 py-0.5 rounded-full stack-badge-count ${
            idx === 0 ? 'bg-stone-950/20 text-stone-950 font-bold' : 'bg-stone-200/80 dark:bg-stone-800 text-stone-700 dark:text-amber-300/85'
          }">${tab.count}</span></button>`
        )
        .join('')}
    </div>
    <div id="stack-cards-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
      ${esItems
        .map((tech, idx) => {
          const techEn = enItems[idx] ?? tech;
          const hasLocalized = techEn.name !== tech.name;
          return `<div data-stack-card data-category="${escapeHtml(tech.category)}" class="p-5 sm:p-6 rounded-2xl border border-stone-200/90 dark:border-amber-500/20 bg-white/95 dark:bg-stone-900/95 hover:border-amber-400 dark:hover:border-amber-400/50 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between">
            <div class="space-y-4">
              <div class="flex items-start gap-3.5">
                <div class="w-13 h-13 rounded-xl bg-stone-100 dark:bg-stone-950 border border-stone-200 dark:border-amber-500/30 flex items-center justify-center shrink-0 shadow-inner">
                  <i class="${escapeHtml(tech.icon)} text-2xl sm:text-3xl" style="color:${escapeHtml(tech.iconColor)}" aria-hidden="true"></i>
                </div>
                <div class="min-w-0">
                  <h3 class="text-base sm:text-lg font-bold text-stone-900 dark:text-amber-200 font-heading leading-tight">${
                    hasLocalized ? `<span data-i18n-es>${escapeHtml(tech.name)}</span><span data-i18n-en>${escapeHtml(techEn.name)}</span>` : escapeHtml(tech.name)
                  }</h3>
                  <div class="text-xs sm:text-sm font-mono text-stone-600 dark:text-amber-300/80 mt-1"><span data-i18n-es>${escapeHtml(tech.categoryLabel)}</span><span data-i18n-en>${escapeHtml(techEn.categoryLabel)}</span></div>
                </div>
              </div>
              ${
                tech.versions?.length
                  ? `<div class="pt-3 border-t border-stone-100 dark:border-stone-800/80 space-y-2">
                      <span class="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-amber-400/85 flex items-center gap-1.5 font-mono"><i class="fa-solid fa-code-branch text-[#F59E0B] text-sm" aria-hidden="true"></i><span data-i18n-es>${escapeHtml(uiEs.sectionUI.labels.masteredVersions)}</span><span data-i18n-en>${escapeHtml(uiEn.sectionUI.labels.masteredVersions)}</span></span>
                      <div class="flex flex-wrap gap-2">${tech.versions.map((v) => `<span class="px-3 py-1 text-xs sm:text-sm font-mono font-semibold rounded-lg bg-amber-500/10 dark:bg-amber-400/10 text-amber-800 dark:text-amber-300 border border-amber-500/30 dark:border-amber-400/30 shadow-2xs">${escapeHtml(v)}</span>`).join('')}</div>
                    </div>`
                  : ''
              }
              ${
                tech.complements?.length
                  ? `<div class="pt-3 border-t border-stone-100 dark:border-stone-800/80 space-y-2">
                      <span class="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-amber-400/85 flex items-center gap-1.5 font-mono"><i class="fa-solid fa-puzzle-piece text-[#3B82F6] text-sm" aria-hidden="true"></i><span data-i18n-es>${escapeHtml(uiEs.sectionUI.labels.complementsEcosystem)}</span><span data-i18n-en>${escapeHtml(uiEn.sectionUI.labels.complementsEcosystem)}</span></span>
                      <div class="flex flex-wrap gap-2">${tech.complements.map((c, cIdx) => renderTechBadge(c, techEn.complements?.[cIdx], 'sm')).join('')}</div>
                    </div>`
                  : ''
              }
            </div>
          </div>`;
        })
        .join('')}
    </div>`;
}

async function hydrateMoreAboutMe(manifestMore: ContentManifest['moreAboutMe']) {
  const [esUi, enUi] = await Promise.all([
    manifestMore.ui.includes('es-CL.json')
      ? fetchJson<{ sectionUI: MoreAboutMeSectionUI }>('/site/content/more-about-me/es-CL.json')
      : null,
    manifestMore.ui.includes('en-US.json')
      ? fetchJson<{ sectionUI: MoreAboutMeSectionUI }>('/site/content/more-about-me/en-US.json')
      : null,
  ]);
  const uiEs = esUi ?? enUi;
  const uiEn = enUi ?? esUi;
  if (!uiEs || !uiEn) return;

  const prefOrder = ['learning', 'problem-solving', 'philosophy', 'collaboration', 'ai-rag'];
  const tabNames = Object.keys(manifestMore.tabs).sort((a, b) => {
    const iA = prefOrder.indexOf(a);
    const iB = prefOrder.indexOf(b);
    if (iA !== -1 && iB !== -1) return iA - iB;
    if (iA !== -1) return -1;
    if (iB !== -1) return 1;
    return a.localeCompare(b);
  });

  const esItems: MoreAboutItem[] = [];
  const enItems: MoreAboutItem[] = [];

  for (const tab of tabNames) {
    const files = manifestMore.tabs[tab];
    const [tEs, tEn] = await Promise.all([
      files.includes('es-CL.json') ? fetchJson<MoreAboutItem>(`/site/content/more-about-me/${encodeURIComponent(tab)}/es-CL.json`) : null,
      files.includes('en-US.json') ? fetchJson<MoreAboutItem>(`/site/content/more-about-me/${encodeURIComponent(tab)}/en-US.json`) : null,
    ]);
    const rEs = tEs ?? tEn;
    const rEn = tEn ?? tEs;
    if (rEs && rEn) {
      esItems.push({ ...rEs, category: rEs.category || tab });
      enItems.push({ ...rEn, category: rEn.category || tab });
    }
  }

  const tabsList = document.getElementById('more-about-tabs-list');
  const cardsBox = document.getElementById('more-about-cards-container');
  if (!tabsList || !cardsBox || esItems.length === 0) return;

  tabsList.innerHTML = esItems
    .map((item, idx) => {
      const itemEn = enItems[idx] ?? item;
      return `<button type="button" data-more-filter="${escapeHtml(item.category)}" class="whitespace-nowrap shrink-0 rounded-lg transition-all duration-150 cursor-pointer px-4 py-2 text-sm more-tab-btn ${
        idx === 0
          ? 'bg-white text-stone-900 shadow-xs dark:bg-amber-400 dark:text-stone-950 font-bold'
          : 'font-medium text-stone-600 hover:text-stone-950 dark:text-stone-300 dark:hover:text-amber-300 hover:bg-stone-100/60 dark:hover:bg-stone-800/60'
      }"><span data-i18n-es>${escapeHtml(item.tabLabel || item.title)}</span><span data-i18n-en>${escapeHtml(itemEn.tabLabel || itemEn.title)}</span></button>`;
    })
    .join('');

  const renderMoreParagraphsHtml = (raw: string): string =>
    raw
      .split(/\n\n+/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map(
        (p, pIdx) =>
          `<p class="${
            pIdx === 0
              ? 'text-[15px] sm:text-[16px] font-medium text-stone-900 dark:text-stone-50 leading-relaxed border-l-2 border-amber-500/70 dark:border-amber-400/60 pl-4'
              : 'text-[14.5px] sm:text-[15px] text-stone-600 dark:text-stone-300 leading-relaxed pl-4'
          }">${escapeHtml(p)}</p>`
      )
      .join('');

  const renderMoreBulletsHtml = (points?: string[]): string => {
    if (!Array.isArray(points) || points.length === 0) return '';
    return `<ul class="pt-4 mt-4 border-t border-stone-200/75 dark:border-stone-800/80 space-y-2.5 pl-1">${points
      .map(
        (point) =>
          `<li class="flex items-start gap-2.5 text-[14px] sm:text-[14.5px] text-stone-700 dark:text-stone-200 leading-relaxed"><i class="fa-solid fa-check text-amber-600 dark:text-amber-400 text-xs mt-1.5 shrink-0" aria-hidden="true"></i><span>${escapeHtml(point)}</span></li>`
      )
      .join('')}</ul>`;
  };

  cardsBox.className =
    'rounded-2xl border border-stone-200/90 dark:border-amber-500/20 bg-white/95 dark:bg-stone-900/95 px-6 pt-4 pb-6 sm:px-8 sm:pt-5 sm:pb-8 shadow-xs lg:grid lg:grid-cols-1';

  esItems.forEach((item) => {
    if (!item.image) return;
    const resolvedImg = resolvePublicUrl(item.image);
    if (!document.head.querySelector(`link[rel="preload"][as="image"][href="${resolvedImg}"]`)) {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = resolvedImg;
      document.head.appendChild(link);
    }
    const preloader = new Image();
    preloader.decoding = 'async';
    preloader.src = resolvedImg;
  });

  cardsBox.innerHTML = esItems
    .map((item, idx) => {
      const itemEn = enItems[idx] ?? item;
      return `<div data-more-view="${escapeHtml(item.category)}" aria-hidden="${idx !== 0 ? 'true' : 'false'}" class="w-full lg:h-full more-card-view lg:col-start-1 lg:row-start-1 ${idx === 0 ? 'lg:z-10' : 'hidden lg:block lg:invisible lg:pointer-events-none lg:opacity-0 lg:z-0'}">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-stretch lg:h-full">
          <div class="lg:col-span-7 flex flex-col justify-start gap-6 min-w-0">
            <div class="flex items-center gap-3.5">
              <div class="w-11 h-11 rounded-xl bg-stone-100 dark:bg-stone-950 border border-stone-200 dark:border-amber-500/25 flex items-center justify-center shrink-0 shadow-2xs">
                <i class="${getMoreCatIcon(item.category)} text-xl" aria-hidden="true"></i>
              </div>
              <div class="min-w-0">
                <h3 class="text-xl sm:text-2xl font-bold text-stone-900 dark:text-amber-200 font-heading leading-tight"><span data-i18n-es>${escapeHtml(item.title)}</span><span data-i18n-en>${escapeHtml(itemEn.title)}</span></h3>
                <p class="text-sm sm:text-[15px] font-medium text-stone-500 dark:text-stone-400 mt-1 leading-snug"><span data-i18n-es>${escapeHtml(item.subtitle)}</span><span data-i18n-en>${escapeHtml(itemEn.subtitle)}</span></p>
              </div>
            </div>
            <div data-i18n-es class="space-y-4">${renderMoreParagraphsHtml(item.description)}${renderMoreBulletsHtml(item.bulletPoints)}</div>
            <div data-i18n-en class="space-y-4">${renderMoreParagraphsHtml(itemEn.description)}${renderMoreBulletsHtml(itemEn.bulletPoints)}</div>
          </div>
          <div class="lg:col-span-5 flex flex-col lg:h-full min-w-0">
            <div class="relative flex-1 min-h-[270px] sm:min-h-[340px] lg:min-h-[450px] rounded-2xl overflow-hidden border border-stone-200/80 dark:border-stone-800 bg-stone-100 dark:bg-stone-950 shadow-md">
              <img src="${escapeHtml(resolvePublicUrl(item.image))}" alt="${escapeHtml(item.imageAlt || item.title)}" referrerpolicy="no-referrer" loading="eager" decoding="async" class="w-full h-full object-cover hover:scale-103 transition-transform duration-500" />
            </div>
          </div>
        </div>
      </div>`;
    })
    .join('');
}

export async function hydrateRuntimeContent(): Promise<void> {
  if (typeof window === 'undefined' || typeof fetch !== 'function') return;
  const manifest = await fetchJson<ContentManifest>('/site/content/manifest.json');
  if (!manifest) return;

  const siteData = await hydrateSite(manifest.config ?? manifest.site ?? [], manifest.cv ?? {});

  await Promise.all([
    hydrateAbout(manifest.about, siteData.config),
    hydrateExperience(manifest.experience, siteData.periods, siteData.config.media.companyLogos),
    hydrateEducation(manifest.education),
    hydrateProjects(manifest.projects),
    hydrateStack(manifest.stack),
    hydrateMoreAboutMe(manifest.moreAboutMe),
    hydrateContact(manifest.contact),
  ]);
}
