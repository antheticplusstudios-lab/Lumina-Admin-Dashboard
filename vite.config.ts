import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { TanStackRouterVite } from "@tanstack/router-plugin/vite";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [
    // TanStackRouterVite MUST come before the React plugin
    TanStackRouterVite({ target: "react", autoCodeSplitting: true }),
    react(),
    tailwindcss(),
    tsConfigPaths(),
  ],
  resolve: {
    dedupe: ["react", "react-dom"],
  },
  server: {
    port: 3000,
    host: true,
    // 'open' intentionally omitted — let the user decide
  },
  build: {
    outDir: "dist",
    sourcemap: false,
    // TanStack Router autoCodeSplitting already splits each route into its own
    // chunk, so manual chunking is not needed here.
    chunkSizeWarningLimit: 1200,
  },
});
