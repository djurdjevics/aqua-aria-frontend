// @ts-check
import { defineConfig } from "astro/config";

import netlify from "@astrojs/netlify";
import sitemap from "@astrojs/sitemap";

import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  site: "https://aquaaria.rs",
  trailingSlash: "always",
  compressHTML: true,
  adapter: netlify({
    devFeatures: { images: true, environmentVariables: false, edgeFunctions: false },
  }),
  integrations: [sitemap()],
  redirects: {
    // Stara adresa mape sajta, prijavljena u Search Console
    "/sitemap.xml": "/sitemap-index.xml",
  },

  vite: {
    plugins: [tailwindcss()],
  },
});
