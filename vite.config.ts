import { svelte } from "@sveltejs/vite-plugin-svelte";
import UnoCSS from "unocss/vite";
import { defineConfig } from "vite";
import monkey from "vite-plugin-monkey";

// https://vitejs.dev/config/
export default defineConfig({
  build: {
    minify: true,
  },
  plugins: [
    UnoCSS({}),
    svelte({}),
    monkey({
      entry: "src/main.ts",
      userscript: {
        name: "LCSC Coupon Helper",
        namespace: "https://xtexx.eu.org",
        match: ["https://*.szlcsc.com/*"],
        downloadURL: "https://dist.xtexx.eu.org/lcsc-coupon-helper/lcsc-coupon-helper.user.js",
        updateURL: "https://dist.xtexx.eu.org/lcsc-coupon-helper/lcsc-coupon-helper.user.js",
      },
      build: {
        externalGlobals: {},
      },
      styleImport: true,
    }),
  ],
});
