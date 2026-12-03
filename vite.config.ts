import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// dist/ est le paquet Foundry complet : public/ (system.json, lang/) y est copié tel quel.
export default defineConfig({
  plugins: [react()],
  define: {
    "process.env.NODE_ENV": JSON.stringify("production")
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    sourcemap: true,
    lib: {
      entry: "src/system.ts",
      formats: ["es"],
      fileName: () => "system.mjs",
      cssFileName: "system"
    },
    rollupOptions: {
      // un seul fichier ESM : Foundry ne résout pas les imports npm nus
      output: { inlineDynamicImports: true }
    }
  }
});
