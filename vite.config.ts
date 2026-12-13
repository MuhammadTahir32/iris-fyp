import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Asset file names use "name.hash" (Vite's default is "name-hash"). Changed on 2026-12-14 so every asset got a
// new URL once: browsers that had cached a 404 for a stylesheet during a deploy (worker/index.js explains) load
// the real files again. Keep the pattern stable from now on; the hash alone changes when a file changes.
// The prerender build (SSR) must name assets the same way, or the prerendered HTML links files that don't exist
// (scripts/prerender.mjs now fails the build if it does).
const assetFileNames = "assets/[name].[hash][extname]";

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output:
        isSsrBuild === true
          ? { assetFileNames }
          : {
              entryFileNames: "assets/[name].[hash].js",
              chunkFileNames: "assets/[name].[hash].js",
              assetFileNames,
            },
    },
  },
}));
