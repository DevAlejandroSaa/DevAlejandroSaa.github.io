import type { Locale } from '@core/types/portfolio.types';
import type { AboutTransversalConfig } from './about.interface';

export const ABOUT_TRANSVERSAL: Record<Locale, AboutTransversalConfig> = {
  'es-CL': {
    greeting: 'Hola, soy',
    fullName: 'Alejandro Saa Silva',
    avatarImage: '/assets/images/profile-avatar.jpg',
    social: {
      linkedin: 'LinkedIn',
      linkedinAriaLabel: 'Perfil de LinkedIn',
      github: 'GitHub',
      githubAriaLabel: 'Perfil de GitHub',
      downloadCv: 'Descargar CV',
      downloadCvAriaLabel: 'Descargar CV',
      cvFilePath: '/cv/es-CL/CV_Alejandro_Saa_ES.pdf',
      cvFileName: 'CV_Alejandro_Saa_ES.pdf',
    },
  },
  'en-US': {
    greeting: 'Hello, I am',
    fullName: 'Alejandro Saa Silva',
    avatarImage: '/assets/images/profile-avatar.jpg',
    social: {
      linkedin: 'LinkedIn',
      linkedinAriaLabel: 'LinkedIn Profile',
      github: 'GitHub',
      githubAriaLabel: 'GitHub Profile',
      downloadCv: 'Download CV',
      downloadCvAriaLabel: 'Download CV',
      cvFilePath: '/cv/en-US/CV_Alejandro_Saa_EN.pdf',
      cvFileName: 'CV_Alejandro_Saa_EN.pdf',
    },
  },
};
