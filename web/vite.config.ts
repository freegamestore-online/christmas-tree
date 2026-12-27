/// <reference types="vitest/config" />
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
// @ts-expect-error plain node script without types
import { iconPng } from "./scripts/icon.mjs";

/** Replaces the template's icons with the drawn tree, before the service worker lists the files. */
const treeIcons = (): Plugin => ({
  name: "tree-icons",
  apply: "build",
  writeBundle(options) {
    for (const size of [192, 512]) writeFileSync(join(options.dir ?? "dist", `icon-${size}.png`), iconPng(size));
  },
});

export default defineConfig({
  build: { sourcemap: true },
  plugins: [
    react(),
    tailwindcss(),
    treeIcons(),
    VitePWA({
      registerType: "autoUpdate",
      workbox: {
        globPatterns: ["**/*.{js,css,html,png,svg,ico,woff2,wasm,json}"],
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-stylesheets",
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-webfonts",
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      // `min_viewport_width` is a FreeGameStore-specific compliance field
      // (read by @freegamestore/compliance viewport-support check), not a
      // standard PWA manifest member, so the type is widened to allow it.
      manifest: {
        name: "Christmas Tree",
        short_name: "Christmas Tree",
        description: "Decorate a Christmas tree and light it up — free forever",
        start_url: "/",
        display: "standalone",
        background_color: "#2c101c",
        theme_color: "#2c101c",
        orientation: "any",
        min_viewport_width: 320,
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any maskable" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
        ],
      } as Record<string, unknown>,
    }),
  ],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/test/setup.ts",
  },
});
