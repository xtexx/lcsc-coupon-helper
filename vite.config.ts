import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import monkey from "vite-plugin-monkey";

// https://vitejs.dev/config/
export default defineConfig({
  build: {
    minify: true,
  },
  plugins: [
    svelte({}),
    monkey({
      entry: "src/main.ts",
      userscript: {
        name: "LCSC Coupon Helper",
        namespace: "https://xtexx.eu.org",
        match: ["https://www.szlcsc.com/*"],
      },
      build: {
        externalGlobals: {},
      },
      styleImport: true,
    }),
  ],
});
