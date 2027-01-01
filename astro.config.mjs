// @ts-check
import { defineConfig } from 'astro/config';
import { isNoindex } from "./src/data/search-visibility.mjs";
import sitemap from "@astrojs/sitemap";
import tailwindcss from '@tailwindcss/vite';

import icon from 'astro-icon';

import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
  output: "static",
  prefetch: true,
  site: "https://tedxlnmiit.in",
  vite: {
    plugins: [tailwindcss()]
  },
  integrations: [react(),icon(),sitemap({ filter: url => !isNoindex(new URL(url).pathname) })]
});
