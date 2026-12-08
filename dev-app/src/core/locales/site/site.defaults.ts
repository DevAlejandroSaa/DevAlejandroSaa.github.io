import type { Locale } from '@core/types/portfolio.types';
import type { SiteConfigJson, SiteLocaleJson } from './site.interface';

export const DEFAULT_SITE_CONFIG: SiteConfigJson = {
  urls: {
    linkedin: 'https://www.linkedin.com/in/alejandro-saa-1228b8177/',
    github: 'https://github.com/DevAlejandroSaa',
    contactApiBaseUrl: 'https://portfolio-contact-api-gy64.onrender.com',
    contactApiEndpoint: '/api/contact',
  },
  contact: {
    email: 'alejandro.saa.silva@gmail.com',
  },
  media: {
    avatarImage: '/assets/images/profile-avatar.jpg',
    companyLogos: {
      actis: '/assets/images/companies/actis.svg',
      everis: '/assets/images/companies/everis.svg',
      ntt: '/assets/images/companies/everis.svg',
    },
  },
  cv: {
    'es-CL': {
      filePath: '/cv/es-CL/CV_Alejandro_Saa_ES.pdf',
      fileName: 'CV_Alejandro_Saa_ES.pdf',
    },
    'en-US': {
      filePath: '/cv/en-US/CV_Alejandro_Saa_EN.pdf',
      fileName: 'CV_Alejandro_Saa_EN.pdf',
    },
  },
};

export const DEFAULT_SITE_LOCALE: Record<Locale, SiteLocaleJson> = {
  'es-CL': {
    seo: {
      title: 'Alejandro Saa - Desarrollador Fullstack Java | Spring Boot',
      description:
        'Portafolio profesional de Alejandro Saa, Desarrollador Fullstack Java con enfoque en backend con Spring Boot, microservicios, migraciones JBoss y Screaming Architecture.',
    },
    identity: {
      brandName: 'Alejandro Saa',
      fullName: 'Alejandro Saa Silva',
      greeting: 'Hola, soy',
      initials: 'AS',
      location: 'Temuco, Chile | Disponibilidad para reubicación',
    },
    social: {
      linkedinLabel: 'LinkedIn',
      linkedinAriaLabel: 'Perfil de LinkedIn',
      githubLabel: 'GitHub',
      githubAriaLabel: 'Perfil de GitHub',
      downloadCvLabel: 'Descargar CV',
      downloadCvAriaLabel: 'Descargar CV',
    },
    header: {
      mobileMenuAriaLabel: 'Abrir menú',
      contactButtonLabel: 'Contacto',
      nav: {
        about: 'Acerca de mí',
        experience: 'Experiencia',
        education: 'Educación',
        projects: 'Proyectos',
        stack: 'Stack',
        moreAboutMe: 'Más sobre mí',
      },
    },
    sections: {
      experience: { kicker: 'Trayectoria Profesional', title: 'Experiencia' },
      education: { kicker: 'Formación Académica & Certificaciones', title: 'Educación' },
      projects: { kicker: 'Desarrollo de Software', title: 'Proyectos' },
      stack: { kicker: 'Tecnologías & Herramientas', title: 'Stack' },
      moreAboutMe: { kicker: 'Criterio, Filosofía & Principios', title: 'Más Sobre Mí' },
      contact: { kicker: 'Disponibilidad Profesional', title: 'Contacto' },
    },
    footer: {
      brandTitle: 'Alejandro Saa · Portafolio Profesional',
      tagline: 'Construido con Astro, Screaming Architecture y Tailwind CSS',
      clockLabel: 'Chile (Santiago):',
      copyrightOwner: 'Alejandro Saa.',
      copyrightSuffix: 'Todos los derechos reservados.',
      scrollToTopAriaLabel: 'Volver arriba / Scroll to top',
    },
  },
  'en-US': {
    seo: {
      title: 'Alejandro Saa - Fullstack Java Developer | Spring Boot',
      description:
        'Professional portfolio of Alejandro Saa, Fullstack Java Developer focused on Spring Boot backend, microservices, JBoss migrations, and Screaming Architecture.',
    },
    identity: {
      brandName: 'Alejandro Saa',
      fullName: 'Alejandro Saa Silva',
      greeting: 'Hello, I am',
      initials: 'AS',
      location: 'Temuco, Chile | Available for relocation',
    },
    social: {
      linkedinLabel: 'LinkedIn',
      linkedinAriaLabel: 'LinkedIn Profile',
      githubLabel: 'GitHub',
      githubAriaLabel: 'GitHub Profile',
      downloadCvLabel: 'Download CV',
      downloadCvAriaLabel: 'Download CV',
    },
    header: {
      mobileMenuAriaLabel: 'Open menu',
      contactButtonLabel: 'Contact',
      nav: {
        about: 'About Me',
        experience: 'Experience',
        education: 'Education',
        projects: 'Projects',
        stack: 'Tech Stack',
        moreAboutMe: 'More About Me',
      },
    },
    sections: {
      experience: { kicker: 'Professional Journey', title: 'Experience' },
      education: { kicker: 'Academic Background & Credentials', title: 'Education' },
      projects: { kicker: 'Software Development', title: 'Projects' },
      stack: { kicker: 'Technologies & Tooling', title: 'Tech Stack' },
      moreAboutMe: { kicker: 'Ethos, Craft & Engineering Principles', title: 'More About Me' },
      contact: { kicker: 'Professional Availability', title: 'Contact' },
    },
    footer: {
      brandTitle: 'Alejandro Saa · Professional Portfolio',
      tagline: 'Built with Astro, Screaming Architecture & Tailwind CSS',
      clockLabel: 'Chile (Santiago):',
      copyrightOwner: 'Alejandro Saa.',
      copyrightSuffix: 'All rights reserved.',
      scrollToTopAriaLabel: 'Scroll to top',
    },
  },
};

export function resolveCompanyLogoPath(
  companyName: string,
  companyLogos: Record<string, string> = DEFAULT_SITE_CONFIG.media.companyLogos,
  explicitLogo?: string
): string | null {
  if (explicitLogo && explicitLogo.trim()) {
    return explicitLogo.trim();
  }
  const lower = companyName.toLowerCase();
  for (const [key, logoUrl] of Object.entries(companyLogos)) {
    if (key && lower.includes(key.toLowerCase())) {
      return logoUrl;
    }
  }
  if (lower === 'act') return companyLogos.actis ?? null;
  if (lower === 'evr') return companyLogos.everis ?? null;
  return null;
}
