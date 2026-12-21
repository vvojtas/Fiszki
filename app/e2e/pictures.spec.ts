import { test, expect, PICTURES, openDecks, startRun, tapPulsing, waitReady } from "./fixtures";

// Key screens compared with saved pictures in e2e/__screenshots__/<phone|desktop>/.
// Saved pictures are made on Linux (CI); fonts differ on Windows and macOS, so
// there these checks are skipped. Update them with `npm run e2e:update` on Linux.
test.skip(!PICTURES, "screen pictures are compared on Linux only");

// Seed 5 starts the test deck with the Polish side of oczy / eyes.
test.use({ seed: 5 });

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
