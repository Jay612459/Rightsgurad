import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// pdfjs-dist uses modern JavaScript, so build for current browsers.
export default defineConfig({
  plugins: [react()],
  build: { target: "esnext" },
  optimizeDeps: { esbuildOptions: { target: "esnext" } },
});
