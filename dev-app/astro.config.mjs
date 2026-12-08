import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function scanFiles(dirPath) {
  if (!fs.existsSync(dirPath)) return [];
  return fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((d) => d.isFile() && d.name.endsWith('.json'))
    .map((d) => d.name)
    .sort((a, b) => a.localeCompare(b));
}

function scanDirs(dirPath) {
  if (!fs.existsSync(dirPath)) return [];
  return fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort((a, b) => a.localeCompare(b));
}

function scanAnyFiles(dirPath) {
  if (!fs.existsSync(dirPath)) return [];
  return fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => d.name)
    .sort((a, b) => a.localeCompare(b));
}

function buildContentManifest(contentRoot, configRoot, publicRoot) {
  const cvRoot = path.join(publicRoot, 'cv');
  const cvFolders = {};
  for (const folder of scanDirs(cvRoot)) {
    cvFolders[folder] = scanAnyFiles(path.join(cvRoot, folder));
  }

  const manifest = {
    config: scanFiles(configRoot),
    cv: cvFolders,
    about: scanFiles(path.join(contentRoot, 'about')),
    contact: scanFiles(path.join(contentRoot, 'contact')),
    experience: {
      ui: scanFiles(path.join(contentRoot, 'experience')),
      companies: {},
      companyProjects: {},
    },
    education: {
      ui: scanFiles(path.join(contentRoot, 'education')),
      categories: {},
    },
    projects: {
      ui: scanFiles(path.join(contentRoot, 'projects')),
      categories: {},
    },
    stack: {
      ui: scanFiles(path.join(contentRoot, 'stack')),
      categories: {},
    },
    moreAboutMe: {
      ui: scanFiles(path.join(contentRoot, 'more-about-me')),
      tabs: {},
    },
  };

  for (const company of scanDirs(path.join(contentRoot, 'experience'))) {
    const companyPath = path.join(contentRoot, 'experience', company);
    manifest.experience.companies[company] = scanFiles(companyPath);
    const projectMap = {};
    for (const sub of scanDirs(companyPath)) {
      const subPath = path.join(companyPath, sub);
      const subFiles = scanFiles(subPath);
      if (subFiles.length > 0) {
        projectMap[sub] = subFiles;
      }
      for (const nested of scanDirs(subPath)) {
        const nestedFiles = scanFiles(path.join(subPath, nested));
        if (nestedFiles.length > 0) {
          projectMap[`${sub}/${nested}`] = nestedFiles;
        }
      }
    }
    manifest.experience.companyProjects[company] = projectMap;
  }

  for (const cat of scanDirs(path.join(contentRoot, 'education'))) {
    manifest.education.categories[cat] = {};
    for (const study of scanDirs(path.join(contentRoot, 'education', cat))) {
      manifest.education.categories[cat][study] = scanFiles(
        path.join(contentRoot, 'education', cat, study)
      );
    }
  }

  for (const cat of scanDirs(path.join(contentRoot, 'projects'))) {
    const catPath = path.join(contentRoot, 'projects', cat);
    const hasMeta = fs.existsSync(path.join(catPath, '_category.json'));
    const projects = {};
    for (const proj of scanDirs(catPath)) {
      const projPath = path.join(catPath, proj);
      const rootFiles = scanFiles(projPath);
      const subFiles = [];
      for (const sub of scanDirs(projPath)) {
        for (const f of scanFiles(path.join(projPath, sub))) {
          subFiles.push(`${sub}/${f}`);
        }
      }
      projects[proj] = [...rootFiles, ...subFiles].sort((a, b) => a.localeCompare(b));
    }
    manifest.projects.categories[cat] = { hasMeta, projects };
  }

  for (const cat of scanDirs(path.join(contentRoot, 'stack'))) {
    manifest.stack.categories[cat] = {};
    for (const tech of scanDirs(path.join(contentRoot, 'stack', cat))) {
      manifest.stack.categories[cat][tech] = scanFiles(
        path.join(contentRoot, 'stack', cat, tech)
      );
    }
  }

  for (const tab of scanDirs(path.join(contentRoot, 'more-about-me'))) {
    manifest.moreAboutMe.tabs[tab] = scanFiles(
      path.join(contentRoot, 'more-about-me', tab)
    );
  }

  return manifest;
}

function contentManifestPlugin() {
  const publicSiteRoot = path.resolve(__dirname, 'public', 'site');
  const publicConfigRoot = path.join(publicSiteRoot, 'config');
  const publicContentRoot = path.join(publicSiteRoot, 'content');

  return {
    name: 'portfolio-content-manifest',
    buildStart() {
      if (fs.existsSync(publicContentRoot)) {
        const manifest = buildContentManifest(publicContentRoot, publicConfigRoot, path.resolve(__dirname, 'public'));
        fs.writeFileSync(
          path.join(publicContentRoot, 'manifest.json'),
          JSON.stringify(manifest, null, 2) + '\n',
          'utf-8'
        );
      }
    },
    configureServer(server) {
      server.middlewares.use('/site/content/manifest.json', (_req, res) => {
        const manifest = buildContentManifest(publicContentRoot, publicConfigRoot, path.resolve(__dirname, 'public'));
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.end(JSON.stringify(manifest));
      });
    },
  };
}

// Lee la URL de la API de contacto desde .env (CONTACT-API)
let contactApiUrl = 'https://portfolio-contact-api-gy64.onrender.com';
try {
  const envPath = path.resolve(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    const match = envContent.match(/CONTACT-API\s*=\s*(.*)/);
    if (match && match[1]) {
      contactApiUrl = match[1].trim();
    }
  }
} catch {
  // fallback por defecto
}

const isRepoDevApp = path.basename(__dirname) === 'dev-app';

function escapeHtmlAttr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildRootRedirectHtml(title, description) {
  const safeTitle = escapeHtmlAttr(title);
  const safeDesc = escapeHtmlAttr(description);
  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle}</title>
    <meta name="description" content="${safeDesc}" />
    <meta property="og:title" content="${safeTitle}" />
    <meta property="og:description" content="${safeDesc}" />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta http-equiv="refresh" content="0; url=./app/" />
  </head>
  <body>
    <script>
      window.location.replace('./app/');
    </script>
    <noscript>
      <p><a href="./app/">Ir al portafolio / Open portfolio</a></p>
    </noscript>
  </body>
</html>
`;
}

function syncRootRedirectHtml(outDir) {
  if (!isRepoDevApp) return;
  const rootIndexPath = path.resolve(__dirname, '..', 'index.html');
  const builtIndexPath = path.join(outDir, 'index.html');
  if (!fs.existsSync(builtIndexPath)) return;

  let title = 'Alejandro Saa - Desarrollador Fullstack Java | Spring Boot';
  let description =
    'Portafolio profesional de Alejandro Saa, Desarrollador Fullstack Java con enfoque en backend con Spring Boot, microservicios, migraciones JBoss y Screaming Architecture.';

  try {
    const esConfigPath = path.resolve(__dirname, 'public', 'site', 'config', 'es-CL.json');
    if (fs.existsSync(esConfigPath)) {
      const esJson = JSON.parse(fs.readFileSync(esConfigPath, 'utf-8'));
      if (esJson?.seo?.title) title = esJson.seo.title;
      if (esJson?.seo?.description) description = esJson.seo.description;
    }
  } catch {
    // usa fallback si falla la lectura JSON
  }

  const builtHtml = fs.readFileSync(builtIndexPath, 'utf-8');
  const titleMatch = builtHtml.match(/<title>([^<]*)<\/title>/i);
  const descMatch = builtHtml.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  if (titleMatch?.[1]) title = titleMatch[1];
  if (descMatch?.[1]) description = descMatch[1];

  fs.writeFileSync(rootIndexPath, buildRootRedirectHtml(title, description), 'utf-8');
}

function relativeBuildPathsIntegration() {
  return {
    name: 'portfolio-relative-build-paths',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const outDir = fileURLToPath(dir);
        if (!fs.existsSync(outDir)) return;
        const rewriteHtmlFiles = (folder) => {
          for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
            const fullPath = path.join(folder, entry.name);
            if (entry.isDirectory()) {
              rewriteHtmlFiles(fullPath);
            } else if (entry.isFile() && entry.name.endsWith('.html')) {
              const html = fs.readFileSync(fullPath, 'utf-8');
              const updated = html.replace(
                /(href|src|data-href-es|data-href-en|data-doc-image|data-doc-download)="\/(_astro|assets|cv|site)\//g,
                '$1="./$2/'
              );
              if (updated !== html) {
                fs.writeFileSync(fullPath, updated, 'utf-8');
              }
            }
          }
        };
        rewriteHtmlFiles(outDir);
        syncRootRedirectHtml(outDir);
      },
    },
  };
}

// Configuración de alias y plugins para Astro y Vite
export default defineConfig({
  site: 'https://alejandrosaa.dev',
  ...(isRepoDevApp ? { outDir: '../app/' } : {}),
  integrations: [relativeBuildPathsIntegration()],
  server: {
    port: 3000,
    host: '0.0.0.0',
  },
  vite: {
    define: {
      __CONTACT_API_URL__: JSON.stringify(contactApiUrl),
    },
    plugins: [tailwindcss(), contentManifestPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        '@core': path.resolve(__dirname, './src/core'),
        '@shared': path.resolve(__dirname, './src/shared'),
        '@modules': path.resolve(__dirname, './src/modules'),
        '@layouts': path.resolve(__dirname, './src/layouts'),
        '@pages': path.resolve(__dirname, './src/pages'),
      },
    },
  },
});
