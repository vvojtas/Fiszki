import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    VitePWA({
      // A new version installs in the background and takes over the next time
      // the app is opened, so a run in progress is never interrupted.
      registerType: "prompt",
      injectRegister: "auto",
      manifest: {
        name: "Fiszki",
        short_name: "Fiszki",
        description: "Fiszki do nauki angielskiego",
        lang: "pl",
        start_url: "/",
        scope: "/",
        display: "fullscreen",
        orientation: "portrait",
        background_color: "#1e3a8a",
        theme_color: "#1e3a8a",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,json,svg,png,jpg,jpeg,webp,gif,mp3}"],
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  test: {
    include: ["tests/**/*.test.ts"],
  },
});
