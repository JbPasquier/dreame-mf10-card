import browserslistToEsbuild from "browserslist-to-esbuild";
import { defineConfig } from "vite";

// The custom card is shipped as a single, self-contained ES module.
//
// Lit is bundled into the card (not externalized). HA's frontend import map does
// not reliably resolve a bare "lit" specifier for Lovelace resources, and that
// resolution failure ("Failed to resolve module specifier 'lit'") is the most
// common cause of a black card. Bundling trades ~30 kB for a card that Just
// Works everywhere.
export default defineConfig({
  build: {
    target: browserslistToEsbuild(),
    minify: "terser",
    lib: {
      entry: "src/main.ts",
      formats: ["es"],
      fileName: () => "dreame-mf10-card.js",
    },
    outDir: "dist",
    emptyOutDir: true,
    sourcemap: true,
    // Force a single output file even if a dependency introduces a dynamic
    // import — HACS expects exactly one resource.
    chunkFileNames: "[name].js",
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
  // Preview server used for development against a real Home Assistant instance
  // (see .hass_dev/configuration.yaml → frontend.extra_module_url).
  preview: {
    port: 4000,
    host: "0.0.0.0",
    cors: true,
  },
});
