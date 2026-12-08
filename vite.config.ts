import { defineConfig, type Plugin } from "vite";
import fs from "fs";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { VitePWA } from "vite-plugin-pwa";

// Link previews (WhatsApp, X, etc.) don't run JavaScript, so pages that need their
// own share image get a copy of index.html with page-specific meta tags.
const SHARE_PAGES = [
  {
    file: "talent-pool.html",
    url: "https://www.thediscoverylagos.org/talent-pool",
    title: "The Discovery Marketplace | Talent Pool",
    description: "Join the pool, get discovered, level up. Share your skills and what you're looking for so we can connect you to jobs, gigs and collaborations.",
    image: "https://www.thediscoverylagos.org/og/talent-pool.jpg",
  },
];

function sharePages(): Plugin {
  return {
    name: "share-pages",
    apply: "build",
    closeBundle() {
      const base = fs.readFileSync(path.resolve(__dirname, "dist/index.html"), "utf8");
      for (const page of SHARE_PAGES) {
        let html = base
          .replace(/<meta (property|name)="(og|twitter):(title|description|image|url)"[^>]*>\s*/g, "")
          .replace(/<title>[^<]*<\/title>/, `<title>${page.title}</title>`)
          .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${page.description}">`);
        const tags = [
          `<meta property="og:title" content="${page.title}">`,
          `<meta property="og:description" content="${page.description}">`,
          `<meta property="og:image" content="${page.image}">`,
          `<meta property="og:image:width" content="1600">`,
          `<meta property="og:image:height" content="900">`,
          `<meta property="og:url" content="${page.url}">`,
          `<meta name="twitter:title" content="${page.title}">`,
          `<meta name="twitter:description" content="${page.description}">`,
          `<meta name="twitter:image" content="${page.image}">`,
        ].join("\n    ");
        html = html.replace("</head>", `    ${tags}\n  </head>`);
        fs.writeFileSync(path.resolve(__dirname, "dist", page.file), html);
      }
    },
  };
}

export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    sharePages(),
    mode === "development" && componentTagger(),
    VitePWA({
      registerType: "autoUpdate",
      workbox: {
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        // Pages always come from the network first, so a device that visited before can never
        // open an old saved copy of the app that doesn't know newer pages (which showed a 404
        // until the next reload). The saved copy is only used when the device is offline.
        navigateFallback: null,
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.mode === "navigate",
            handler: "NetworkFirst",
            options: {
              cacheName: "pages",
              networkTimeoutSeconds: 4,
              expiration: { maxEntries: 30 },
            },
          },
        ],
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
