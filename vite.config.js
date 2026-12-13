import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages serves a project site from /English/, so the build for it needs
// that base. Local dev and preview keep the root.
export default defineConfig(({ mode }) => ({
  base: mode === "github-pages" ? "/English/" : "/",
  plugins: [react()],
}));
