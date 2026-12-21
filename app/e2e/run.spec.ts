import { test, expect, OZNACZA, SUPER_POWER, currentSide, emblem, openDecks, progress, startRun, tapPulsing, waitReady } from "./fixtures";

const RECORDING: Record<string, string> = {
  oczy: "e2e/oczy.mp3",
  uszy: "e2e/uszy.mp3",
  eyes: "e2e/eyes.mp3",
  ears: "e2e/ears.mp3",
};
const OTHER: Record<string, string> = { oczy: "eyes", eyes: "oczy", uszy: "ears", ears: "uszy" };

test("a whole run, answered Dobrze every time, fills the emblem, ends with Brawo and goes back to start", async ({ page, played }) => {
  await startRun(page);
  expect(await progress(page)).toEqual({ done: 0, total: 4 });
  expect((await emblem(page)).progress).toBe(0);

  for (let step = 1; step <= 4; step++) {
    const flip = page.getByRole("button", { name: "Sprawdź" });
    await expect(flip).toBeVisible();
    await expect(page.getByRole("button", { name: "Dobrze" })).toBeHidden();
    await flip.click();
    await expect(page.getByRole("button", { name: "Odwróć" })).toBeVisible();
    await page.getByRole("button", { name: "Dobrze" }).click();
    if (step < 4) {
      // The large emblem roars, then rises to the new progress.
      await expect(page.locator(".overlay .lion-emblem")).toBeVisible();
      await waitReady(page);
      expect(await progress(page)).toEqual({ done: step, total: 4 });
      expect(await emblem(page)).toEqual({ progress: step * 25, mode: "base" });
    }
  }

  await expect(page.getByRole("heading", { name: "Brawo!" })).toBeVisible({ timeout: 15_000 });
  const end = page.locator(".screen-end .lion-emblem");
  await expect(end).toHaveAttribute("data-progress", "100");
  await expect(end).toHaveAttribute("data-mode", "full", { timeout: 5_000 });
  await expect.poll(played).toContain(SUPER_POWER);
  await tapPulsing(page.getByRole("button", { name: "Wróć na start" }));
  await expect(page.getByRole("heading", { name: "Super Fiszki" })).toBeVisible();
});

test("a side plays its recording once, and flipping plays the other side", async ({ page, played }) => {
  await startRun(page);
  const side = await currentSide(page);
  await expect.poll(played).toEqual([RECORDING[side.word]]);

  await page.getByRole("button", { name: "Sprawdź" }).click();
  await expect.poll(played).toEqual([RECORDING[side.word], RECORDING[OTHER[side.word]]]);

  await page.getByRole("button", { name: "Odwróć" }).click();
  await expect.poll(played).toEqual([RECORDING[side.word], RECORDING[OTHER[side.word]], RECORDING[side.word]]);
});

test.describe("Jeszcze nie", () => {
  // Seed 5 starts the test deck with the Polish side of oczy / eyes.
  test.use({ seed: 5 });

  test("plays the wrong sound and 'oczy oznacza eyes', keeps the counter and brings the side back", async ({ page, played }) => {
    await startRun(page);
    expect(await currentSide(page)).toEqual({ lang: "pl", word: "oczy" });

    await page.getByRole("button", { name: "Sprawdź" }).click();
    await page.getByRole("button", { name: "Jeszcze nie" }).click();
    expect((await emblem(page)).mode).toBe("incorrect");
    await waitReady(page);
    expect(await emblem(page)).toEqual({ progress: 0, mode: "base" });

    const sounds = await played();
    const after = sounds.slice(sounds.indexOf("wrong"));
    expect(after).toEqual(["wrong", "e2e/oczy.mp3", OZNACZA, "e2e/eyes.mp3", expect.any(String)]);
    expect(await progress(page)).toEqual({ done: 0, total: 4 });

    // Answer every other side Dobrze until oczy (Polish side) shows up again.
    let seenAgain = false;
    for (let i = 0; i < 4 && !seenAgain; i++) {
      const side = await currentSide(page);
      if (side.lang === "pl" && side.word === "oczy") {
        seenAgain = true;
        break;
      }
      await page.getByRole("button", { name: "Sprawdź" }).click();
      await page.getByRole("button", { name: "Dobrze" }).click();
      await waitReady(page);
    }
    expect(seenAgain).toBe(true);
  });
});

test("the cross leaves the run for the deck selection, and Wróć na start goes to the start screen", async ({ page }) => {
  await startRun(page);
  await page.getByRole("button", { name: "Zakończ" }).click();
  await expect(page.getByRole("heading", { name: "Wybierz zestaw" })).toBeVisible();
  await page.getByRole("button", { name: "Wróć na start" }).click();
  await expect(page.getByRole("heading", { name: "Super Fiszki" })).toBeVisible();
});

test("the same seed gives the same side order", async ({ page }) => {
  const order = async () => {
    await startRun(page);
    const sides: string[] = [];
    for (let i = 0; i < 4; i++) {
      sides.push(`${(await currentSide(page)).lang}:${(await currentSide(page)).word}`);
      await page.getByRole("button", { name: "Sprawdź" }).click();
      await page.getByRole("button", { name: "Dobrze" }).click();
      if (i < 3) await waitReady(page);
    }
    return sides;
  };
  const first = await order();
  const second = await order();
  expect(second).toEqual(first);
  expect(new Set(first).size).toBe(4);
});

test("deck selection shows only the test deck", async ({ page }) => {
  await openDecks(page);
  await expect(page.locator(".deck")).toHaveCount(1);
  await expect(page.locator(".deck")).toContainText("Test deck");
  await expect(page.locator(".deck")).toContainText("2 karty");
});
