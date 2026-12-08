import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    mode === "development" && componentTagger(),
    VitePWA({
      registerType: "autoUpdate",
      workbox: {
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        // Links people open from emails and QR codes must always load the latest app.
        // Without this, a device that has visited before serves its cached copy, which
        // may predate the page and shows a 404 until the next reload.
        navigateFallbackDenylist: [/^\/~oauth/, /^\/leader\//, /^\/confirm\//, /^\/unsubscribe\//, /^\/check-in\//, /^\/21-days/, /^\/talent-pool/],
      },
      manifest: {
        name: "The Discovery",
        short_name: "Discovery",
        theme_color: "#6C3AE0",
        background_color: "#0A2828",
        display: "standalone",
        start_url: "/",
        icons: [
          {
            src: "/icons/icon-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/icons/icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
        ],
      },
    }),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
