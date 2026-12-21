import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { execFileSync } from "node:child_process";
import { formatVersion } from "./src/version";

// Runs a git command and returns its trimmed output, or undefined when git is
// missing, the folder is not a repository, or the command fails (for example
// `describe --exact-match` on a commit without a tag).
function git(...args: string[]): string | undefined {
  try {
    return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return undefined;
  }
}

// The version label shown on the start screen, fixed when the app is built.
function appVersion(): string {
  const hash = git("rev-parse", "--short=7", "HEAD");
  if (!hash) return "";
  return formatVersion({
    tag: git("describe", "--tags", "--exact-match", "HEAD") || undefined,
    hash,
    dirty: (git("status", "--porcelain") ?? "") !== "",
  });
}

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(appVersion()),
  },
  plugins: [
    VitePWA({
      // A new version installs in the background and takes over the next time
      // the app is opened, so a run in progress is never interrupted.
      registerType: "prompt",
      injectRegister: "auto",
      manifest: {
        name: "Super Fiszki",
        short_name: "Super Fiszki",
        description: "Super Fiszki do nauki angielskiego",
        lang: "pl",
        start_url: "/",
        scope: "/",
        display: "fullscreen",
        orientation: "portrait",
        background_color: "#0b1440",
        theme_color: "#0b1440",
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
