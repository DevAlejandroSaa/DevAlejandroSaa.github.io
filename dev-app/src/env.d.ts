/// <reference types="astro/client" />

declare module '*.astro' {
  const component: any;
  export default component;
}

declare const __CONTACT_API_URL__: string;
