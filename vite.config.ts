import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // The hero's 3D eye (three.js, ~530 KB raw / ~132 KB gzipped) is a lazy chunk fetched while the intro gate
    // is showing, never part of the first download, so Vite's 500 KB warning doesn't apply to it.
    chunkSizeWarningLimit: 600,
  },
});
