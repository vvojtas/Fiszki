import { test, expect, PICTURES, openDecks, startRun, tapPulsing, waitReady } from "./fixtures";

// Key screens compared with saved pictures in e2e/__screenshots__/<phone|desktop>/.
// They are compared only in the Playwright image used by CI, where fonts are fixed;
// see "Screen tests" in the README for making new ones.
test.skip(!PICTURES, "screen pictures are compared only in the CI image (FISZKI_SCREEN_PICTURES=1)");

// Seed 5 starts the test deck with the Polish side of oczy / eyes. Reduced motion keeps
// the emblems still (full power shows its sparks as a still picture), so pictures match.
test.use({ seed: 5, reducedMotion: "reduce" });

test("start screen", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Super Fiszki" })).toBeVisible();
  // The version label changes with every commit.
  await expect(page).toHaveScreenshot("start.png", { mask: [page.locator(".app-version")] });
});

test("deck selection", async ({ page }) => {
  await openDecks(page);
  await expect(page).toHaveScreenshot("decks.png");
});

test("Polish and English side of a card", async ({ page }) => {
  await startRun(page);
  await expect(page.locator(".card .face.front img.picture")).toHaveJSProperty("complete", true);
  await expect(page).toHaveScreenshot("card-pl.png");

  await page.getByRole("button", { name: "Sprawdź" }).click();
  await expect(page.getByRole("button", { name: "Dobrze" })).toBeVisible();
  await expect(page).toHaveScreenshot("card-en.png");
});

test("end screen", async ({ page }) => {
  await startRun(page);
  for (let i = 0; i < 4; i++) {
    await page.getByRole("button", { name: "Sprawdź" }).click();
    await page.getByRole("button", { name: "Dobrze" }).click();
    if (i < 3) await waitReady(page);
  }
  await expect(page.getByRole("heading", { name: "Brawo!" })).toBeVisible({ timeout: 15_000 });
  // Wait for the confetti to finish; it removes itself.
  await expect(page.locator("canvas.confetti")).toHaveCount(0, { timeout: 10_000 });
  await expect(page).toHaveScreenshot("end.png");
  await tapPulsing(page.getByRole("button", { name: "Wróć na start" }));
});
