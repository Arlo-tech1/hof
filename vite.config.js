import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  // Relative asset paths for the BUILD -> dist/ works when hosted from a
  // subfolder (GitHub Pages project sites, cPanel subfolders, etc.).
  // Dev stays on absolute "/" (relative base is unreliable with HMR).
  base: mode === "production" ? "./" : "/",
  // Only treat the real entry as a dep-scan target (ignore archived HTML in _backup-old)
  optimizeDeps: {
    entries: ["index.html"],
  },
  server: {
    watch: {
      ignored: ["**/_backup-old/**", "**/dev-server*.log", "**/dist/**"],
    },
  },
}));
