import type { Locale } from '@core/types/portfolio.types';

export interface SiteConfigJson {
  urls: {
    siteUrl?: string;
    linkedin: string;
    github: string;
    contactApiBaseUrl: string;
    contactApiEndpoint: string;
  };
  contact: {
    email: string;
  };
  media: {
    avatarImage: string;
    ogImage?: string;
    companyLogos: Record<string, string>;
  };
  cv: Record<
    Locale,
    {
      filePath: string;
      fileName?: string;
    }
  >;
}

export interface SiteSectionHeaderText {
  kicker: string;
  title: string;
}

export interface SiteLocaleJson {
  seo: {
    title: string;
    description: string;
    ogImageAlt?: string;
  };
  identity: {
    brandName: string;
    fullName: string;
    greeting: string;
    initials: string;
    location: string;
  };
  social: {
    linkedinLabel: string;
    linkedinAriaLabel: string;
    githubLabel: string;
    githubAriaLabel: string;
    downloadCvLabel: string;
    downloadCvAriaLabel: string;
  };
  header: {
    mobileMenuAriaLabel: string;
    contactButtonLabel: string;
    nav: {
      about: string;
      experience: string;
      education: string;
      projects: string;
      stack: string;
      moreAboutMe: string;
    };
  };
  sections: {
    experience: SiteSectionHeaderText;
    education: SiteSectionHeaderText;
    projects: SiteSectionHeaderText;
    stack: SiteSectionHeaderText;
    moreAboutMe: SiteSectionHeaderText;
    contact: SiteSectionHeaderText;
  };
  footer: {
    brandTitle: string;
    tagline: string;
    clockLabel: string;
    copyrightOwner: string;
    copyrightSuffix: string;
    scrollToTopAriaLabel: string;
  };
}
