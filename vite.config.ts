import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Client file names use "name.hash" (Vite's default is "name-hash"). Changed on 2026-12-14 so every asset got a
// new URL once: browsers that had cached a 404 for a stylesheet during a deploy (worker/index.js explains) load
// the real files again. Keep the pattern stable from now on; the hash alone changes when a file changes.
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss()],
  build:
    isSsrBuild === true
      ? {}
      : {
          rolldownOptions: {
            output: {
              entryFileNames: "assets/[name].[hash].js",
              chunkFileNames: "assets/[name].[hash].js",
              assetFileNames: "assets/[name].[hash][extname]",
            },
          },
        },
}));
