import { test, expect } from "@playwright/test";
import { tapPulsing } from "./fixtures";

// Uses the real built app with its service worker and the decks from datasets/,
// not the test deck: the service worker would answer the test deck's requests itself.
test.use({ serviceWorkers: "allow" });

test("the app opens and a deck starts with the network off", async ({ page, context }) => {
  await page.goto("/");
  // Ready to work offline once the service worker is active and controls the page.
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Super Fiszki" })).toBeVisible();
  await tapPulsing(page.getByRole("button", { name: "Start" }));
  await page.locator(".deck").first().click();
  await expect(page.getByRole("button", { name: "Sprawdź" })).toBeVisible({ timeout: 15_000 });
  await expect(page.locator(".card .face.front")).toBeVisible();
});
