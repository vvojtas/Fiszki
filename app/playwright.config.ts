import { defineConfig, devices } from "@playwright/test";

// Screen tests: the built app in real Chromium, once on an Android phone screen
// and once in a PC browser window. See e2e/ and the README.
const PORT = 4173;
const CI = !!process.env.CI;

export default defineConfig({
  testDir: "e2e",
  snapshotPathTemplate: "{testDir}/__screenshots__/{projectName}/{arg}{ext}",
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  reporter: CI ? [["list"], ["html", { open: "never" }]] : [["list"], ["html", { open: "on-failure" }]],
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: "disabled", caret: "hide" },
  },
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
    // Sound plays into Chromium's built-in fake output, so no speakers are needed.
    launchOptions: { args: ["--autoplay-policy=no-user-gesture-required"] },
    // The tests replace the deck list with their own; a service worker would answer
    // those requests itself. The offline test turns it back on.
    serviceWorkers: "block",
  },
  projects: [
    // The service worker does not depend on screen size: the offline test runs in the PC window only.
    { name: "phone", use: { ...devices["Pixel 7"] }, testIgnore: "offline.spec.ts" },
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 720 } } },
  ],
  webServer: {
    command: `npm run build && npx vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !CI,
    timeout: 180_000,
  },
});
