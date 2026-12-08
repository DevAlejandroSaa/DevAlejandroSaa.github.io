# Portafolio Profesional — Alejandro Saa

Desarrollador Fullstack Java con enfoque en backend con Spring Boot, arquitectura modular (**Screaming Architecture**), integración de APIs, migraciones empresariales y desarrollo frontend moderno.

<p align="center">
    <img src="https://img.shields.io/badge/Astro-7.3.5-FF5D01?style=for-the-badge&logo=astro&logoColor=white&labelColor=C2410C" alt="Astro 7.3.5" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4.3.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white&labelColor=0E7490" alt="Tailwind CSS 4.3.3" />
    <img src="https://img.shields.io/badge/Architecture-Screaming-6A5ACD?style=for-the-badge&logo=blueprint&logoColor=white&labelColor=483D8B" alt="Screaming Architecture" />
</p>

## Portafolio en línea

<a href="https://devalejandrosaa.github.io/">
  <img src="https://img.shields.io/badge/Ver%20portafolio-000000?style=for-the-badge&logo=github&logoColor=white" alt="Ver portafolio" />
</a>

---

## Características principales

- **Arquitectura modular (Screaming Architecture):** organización por dominio funcional (`about`, `experience`, `education`, `projects`, `stack`, `more-about-me`, `contact`) separada de la capa transversal (`core` y `shared`).
- **Internacionalización instantánea (`es-CL` / `en-US`):** cambio completo de idioma en tiempo real sin recargar la página ni perder el estado de navegación.
- **Tema claro / oscuro:** soporte nativo para Dark Mode (predeterminado con acentos dorados) y Light Mode persistido en `localStorage`.
- **Contenido desacoplado en JSON:** toda la información editable del portafolio se gestiona desde `public/site/` con un manifiesto (`manifest.json`) generado automáticamente al iniciar servidor o compilar.
- **Proyectos estructurados por subcarpetas:** cada proyecto en `public/site/content/projects/<categoria>/<proyecto>/` separa su resumen de tarjeta de las vistas del modal (`details/`, `technical/` y `stack/`).
- **Detección automática de CV por idioma:** basta con colocar el archivo PDF dentro de `public/cv/es-CL/` y `public/cv/en-US/` (sin especificar el nombre del archivo en la configuración).
- **Formulario de contacto conectado a API REST:** envío real hacia el backend configurado mediante `CONTACT-API` o `public/site/config/config.json`.

---

## Estructura del proyecto

```text
├── public/
│   ├── assets/                 # Imágenes de perfil, empresas e ilustraciones
│   ├── cv/
│   │   ├── es-CL/              # PDF del CV en español
│   │   └── en-US/              # PDF del CV en inglés
│   └── site/
│       ├── config/             # config.json, es-CL.json, en-US.json, periods.json
│       └── content/            # Contenido modular JSON + manifest.json autogenerado
│           ├── about/
│           ├── contact/
│           ├── education/
│           ├── experience/
│           ├── more-about-me/
│           ├── projects/
│           │   └── fullstack/<proyecto>/
│           │       ├── es-CL.json
│           │       ├── en-US.json
│           │       ├── details/
│           │       ├── technical/
│           │       └── stack/
│           └── stack/
├── src/
│   ├── core/                   # API client, i18n, theme, toast, locales loaders & tests
│   ├── layouts/                # MainLayout y SectionLayout
│   ├── modules/                # Secciones y modales organizados por dominio
│   ├── pages/                  # Punto de entrada Astro (index.astro)
│   └── shared/                 # Componentes transversales (Header, Footer, Toggles, Badges)
└── astro.config.mjs            # Plugins de manifiesto, rutas relativas y sync para GitHub Pages
```

---

## Requisitos y comandos

- **Node.js:** `>= 22.12.0`
- **Gestor de paquetes:** `pnpm` (o `npm`)

| Comando | Descripción |
| :--- | :--- |
| `pnpm install` | Instala las dependencias del proyecto |
| `pnpm dev` | Inicia el servidor de desarrollo en `http://localhost:3000` |
| `pnpm build` | Compila el sitio estático y actualiza `manifest.json` |
| `pnpm preview` | Sirve localmente la versión compilada en `http://localhost:3000` para probar el build |
| `pnpm lint` | Verifica tipos con TypeScript (`tsc --noEmit`) |
| `pnpm test` | Ejecuta la suite de pruebas unitarias con Vitest |

---

## Build y despliegue en GitHub Pages

1. Al ejecutar `pnpm build` dentro de `dev-app/`:
   - Genera todos los archivos estáticos en `../app/` (`index.html`, `_astro/*.css`, `_astro/*.js`, `assets/`, `cv/`, `site/`).
   - Reescribe automáticamente las rutas absolutas (`/_astro/`, `/assets/`, `/cv/`, `/site/`) a rutas relativas (`./`) para que estilos, scripts y JSON funcionen correctamente bajo `/app/`.
   - Sincroniza los metadatos SEO y OpenGraph (`<title>`, `description`, `og:*`, `twitter:card`) y la redirección limpia a `./app/` en el `index.html` de la raíz del repositorio.
2. Mantén el archivo vacío `.nojekyll` en la raíz del repositorio para que GitHub Pages sirva la carpeta `_astro/`.
3. Para probar el build localmente antes de subir cambios, usa `pnpm preview` (no abras `app/index.html` con `file://`, ya que los navegadores bloquean módulos ES y `fetch` por política CORS).
