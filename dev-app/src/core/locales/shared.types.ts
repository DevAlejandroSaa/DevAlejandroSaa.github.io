import fs from 'node:fs';
import path from 'node:path';
import type { Locale } from '@core/types/portfolio.types';

export interface TabOptionLocale<T extends string = string> {
  id: T;
  label: string;
}

export const SUPPORTED_LOCALES: Locale[] = ['es-CL', 'en-US'];

export function resolveContentDir(subPath = '', customContentRoot?: string): string {
  const base = customContentRoot ?? path.resolve(process.cwd(), 'public', 'site', 'content');
  return subPath ? path.join(base, subPath) : base;
}

export function resolveSiteConfigDir(customRoot?: string): string {
  if (!customRoot) {
    return path.resolve(process.cwd(), 'public', 'site', 'config');
  }
  const directConfig = path.join(customRoot, 'config');
  if (fs.existsSync(directConfig)) return directConfig;

  const nestedSiteConfig = path.join(customRoot, 'site', 'config');
  if (fs.existsSync(nestedSiteConfig)) return nestedSiteConfig;

  const siblingConfig = path.join(path.dirname(customRoot), 'config');
  if (fs.existsSync(siblingConfig)) return siblingConfig;

  const legacySite = path.join(customRoot, 'site');
  if (fs.existsSync(legacySite)) return legacySite;

  return directConfig;
}

export function readJsonFileSync<T>(filePath: string): T | null {
  try {
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, 'utf-8').trim();
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function listSubdirectoriesSync(dirPath: string): string[] {
  try {
    if (!fs.existsSync(dirPath)) return [];
    return fs
      .readdirSync(dirPath, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort((a, b) => a.localeCompare(b));
  } catch {
    return [];
  }
}

export function listFilesSync(dirPath: string): string[] {
  try {
    if (!fs.existsSync(dirPath)) return [];
    return fs
      .readdirSync(dirPath, { withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => entry.name)
      .sort((a, b) => a.localeCompare(b));
  } catch {
    return [];
  }
}
