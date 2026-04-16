import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  base: "/krivvas26/",
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    // Target modern browsers for smaller output
    target: "es2020",
    // Enable CSS code splitting so each lazy route gets its own CSS
    cssCodeSplit: true,
    // Increase chunk warning limit (optional, avoids noise)
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          // Vendor: React core (tiny, cached forever)
          if (id.includes("node_modules/react/") || id.includes("node_modules/react-dom/")) {
            return "react-vendor";
          }
          // Vendor: Router
          if (id.includes("node_modules/react-router")) {
            return "router-vendor";
          }
          // Vendor: Framer Motion (heavy ~130 KB)
          if (id.includes("node_modules/framer-motion")) {
            return "framer-vendor";
          }
          // Vendor: Radix UI primitives
          if (id.includes("node_modules/@radix-ui")) {
            return "radix-vendor";
          }
          // Vendor: TanStack React Query
          if (id.includes("node_modules/@tanstack")) {
            return "query-vendor";
          }
          // Recharts + d3-* are NOT manually chunked here.
          // These packages have circular ESM dependencies that cause
          // "Cannot access 'S' before initialization" when forced into
          // a single chunk.  Rollup handles their ordering correctly
          // when left to automatic code-splitting.  Since Recharts is
          // only imported on lazy-loaded admin pages, it is already
          // split out of the main bundle automatically.

          // Vendor: lucide icons
          if (id.includes("node_modules/lucide-react")) {
            return "icons-vendor";
          }
          // Vendor: crypto-js (used for payload encryption)
          if (id.includes("node_modules/crypto-js")) {
            return "crypto-vendor";
          }
        },
      },
    },
    // Better minification
    minify: "esbuild",
  },
}));
