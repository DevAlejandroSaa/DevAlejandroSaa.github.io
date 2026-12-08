import { loadSiteConfig, loadSiteLocale } from './loader';

export * from './site.interface';
export * from './site.defaults';
export * from './loader';

export const SITE_CONFIG = loadSiteConfig();
export const SITE_LOCALE = loadSiteLocale();
