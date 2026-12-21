import { test as base, expect, type Locator, type Page } from "@playwright/test";
import path from "node:path";
import { fileURLToPath } from "node:url";

const FIXTURES = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");

/**
 * The tests' own deck: two real cards from tig-1, with copies of their pictures and
 * recordings in e2e/fixtures/, so adding or changing decks in datasets/ never changes
 * a test result or a saved screen picture.
 */
export const TEST_DECK = {
  id: "e2e-test",
  name: "Test deck",
  date: "2026-12-21",
  cards: [
    {
      id: "e2e-1",
      key: "eyes.oczy",
      en: "eyes",
      pl: "oczy",
      image: "e2e/eyes.oczy.svg",
      audioEn: "e2e/eyes.mp3",
      audioPl: "e2e/oczy.mp3",
    },
    {
      id: "e2e-2",
      key: "ears.uszy",
      en: "ears",
      pl: "uszy",
      image: "e2e/ears.uszy.svg",
      audioEn: "e2e/ears.mp3",
      audioPl: "e2e/uszy.mp3",
    },
  ],
};

export const OZNACZA = "sounds/pl/oznacza.mp3";
export const SUPER_POWER = "sounds/pl/super_moc_aktywacja.mp3";

/**
 * Runs in the page before the app: a seeded Math.random (mulberry32, as in
 * src/game/rng.ts) and a recorder of the sounds the app starts. The recorder only
 * watches; every call still reaches the real browser.
 */
function pageSetup(seed: number): void {
  let a = seed >>> 0;
  Math.random = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const played: string[] = [];
  (window as unknown as { __played: string[] }).__played = played;
  const urlOfData = new WeakMap<ArrayBuffer, string>();
  const urlOfBuffer = new WeakMap<AudioBuffer, string>();

  const realFetch = window.fetch.bind(window);
  window.fetch = async (...args: Parameters<typeof fetch>) => {
    const response = await realFetch(...args);
    const url = new URL(response.url || String(args[0]), location.href).pathname.replace(/^\//, "");
    const realArrayBuffer = response.arrayBuffer.bind(response);
    response.arrayBuffer = async () => {
      const data = await realArrayBuffer();
      urlOfData.set(data, url);
      return data;
    };
    return response;
  };

  const realDecode = BaseAudioContext.prototype.decodeAudioData;
  BaseAudioContext.prototype.decodeAudioData = function (this: BaseAudioContext, data: ArrayBuffer, ...rest: unknown[]) {
    const url = urlOfData.get(data);
    const result = (realDecode as (...a: unknown[]) => Promise<AudioBuffer>).call(this, data, ...rest);
    return result.then((buffer) => {
      if (url) urlOfBuffer.set(buffer, url);
      return buffer;
    });
  } as typeof realDecode;

  const realBufferStart = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (this: AudioBufferSourceNode, ...args: unknown[]) {
    played.push((this.buffer && urlOfBuffer.get(this.buffer)) || "unknown");
    return (realBufferStart as (...a: unknown[]) => void).apply(this, args);
  } as typeof realBufferStart;

  // Triumph is made of triangle-wave notes, the wrong sound of square-wave notes;
  // all notes of one sound start in the same call, so record each sound once.
  let lastTone = "";
  const realOscStart = OscillatorNode.prototype.start;
  OscillatorNode.prototype.start = function (this: OscillatorNode, ...args: unknown[]) {
    const name = this.type === "triangle" ? "triumph" : this.type === "square" ? "wrong" : this.type;
    const key = `${name}@${this.context.currentTime}`;
    if (key !== lastTone) played.push(name);
    lastTone = key;
    return (realOscStart as (...a: unknown[]) => void).apply(this, args);
  } as typeof realOscStart;
}

/** Serves the test deck and its media. */
export async function useTestData(page: Page): Promise<void> {
  await page.route("**/data/decks.json", (route) => route.fulfill({ json: { decks: [TEST_DECK] } }));
  await page.route("**/e2e/*", (route) => {
    const name = path.basename(new URL(route.request().url()).pathname);
    return route.fulfill({ path: path.join(FIXTURES, name) });
  });
}

type Fixtures = {
  /** Seed for the page's Math.random; override with test.use({ seed }). */
  seed: number;
  /** Sounds started so far, oldest first: recording paths, "triumph" or "wrong". */
  played: () => Promise<string[]>;
};

export const test = base.extend<Fixtures>({
  seed: [1, { option: true }],
  page: async ({ page, seed }, use) => {
    await page.addInitScript(pageSetup, seed);
    await useTestData(page);
    await use(page);
  },
  played: async ({ page }, use) => {
    await use(() => page.evaluate(() => [...(window as unknown as { __played: string[] }).__played]));
  },
});

export { expect };

/**
 * Screen pictures are compared only inside the Playwright image prepared by
 * e2e/ci/setup-container.sh (CI sets FISZKI_SCREEN_PICTURES=1): fonts differ from
 * machine to machine, and so would the pictures.
 */
export const PICTURES = process.env.FISZKI_SCREEN_PICTURES === "1";

/**
 * Taps a button that pulses all the time (Start, Wróć na start on the end screen).
 * Playwright waits for an element to stand still before a click, which a pulsing
 * button never does, so check it is visible and enabled, then tap it anyway.
 */
export async function tapPulsing(button: Locator): Promise<void> {
  await expect(button).toBeVisible();
  await expect(button).toBeEnabled();
  await button.click({ force: true });
}

/** Opens the app and goes to the deck selection. */
export async function openDecks(page: Page): Promise<void> {
  await page.goto("/");
  await tapPulsing(page.getByRole("button", { name: "Start" }));
  await expect(page.getByRole("heading", { name: "Wybierz zestaw" })).toBeVisible();
}

/** Opens the app and starts the test deck; resolves when the first side is shown. */
export async function startRun(page: Page): Promise<void> {
  await openDecks(page);
  await page.getByRole("button", { name: /Test deck/ }).click();
  await expect(page.locator(".screen-run")).toBeVisible();
}

/** The word on the side currently shown first ("oczy", "eyes", ...) and its language. */
export async function currentSide(page: Page): Promise<{ lang: "pl" | "en"; word: string }> {
  const front = page.locator(".card .face.front");
  const isPl = await front.evaluate((n) => n.classList.contains("face-pl"));
  const word = await front.locator(isPl ? ".caption-pl" : ".word-en").innerText();
  return { lang: isPl ? "pl" : "en", word: word.trim() };
}

/** The progress counter "done / total". */
export async function progress(page: Page): Promise<{ done: number; total: number }> {
  const text = await page.locator(".topbar .left").innerText();
  const [done, total] = text.split("/").map((s) => Number(s.trim()));
  return { done, total };
}

/** The top-bar emblem's progress (0-100) and animation mode. */
export async function emblem(page: Page): Promise<{ progress: number; mode: string }> {
  const svg = page.locator(".topbar .lion-emblem");
  return { progress: Number(await svg.getAttribute("data-progress")), mode: (await svg.getAttribute("data-mode")) ?? "" };
}

/** Waits until the answer buttons and the card accept taps again. */
export async function waitReady(page: Page): Promise<void> {
  await expect(page.locator(".screen-run.busy")).toHaveCount(0, { timeout: 15_000 });
}
