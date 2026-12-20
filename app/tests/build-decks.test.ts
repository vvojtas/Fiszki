import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
// @ts-expect-error plain JS build script without types
import { buildDecks, BuildError } from "../scripts/build-decks.mjs";

const REPO = path.resolve(import.meta.dirname, "..", "..");
const tmpDirs: string[] = [];

function tempCopyOfDatasets(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fiszki-"));
  tmpDirs.push(dir);
  fs.cpSync(path.join(REPO, "datasets"), path.join(dir, "datasets"), { recursive: true });
  return dir;
}

afterEach(() => {
  for (const d of tmpDirs.splice(0)) fs.rmSync(d, { recursive: true, force: true });
});

describe("buildDecks", () => {
  it("turns the decks into decks.json and copies their media", () => {
    const dir = tempCopyOfDatasets();
    const outDir = path.join(dir, "out");
    const result = buildDecks({
      datasetsDir: path.join(dir, "datasets"),
      outDir,
      rewardsDir: path.join(dir, "none"),
    });
    const json = JSON.parse(fs.readFileSync(path.join(outDir, "decks.json"), "utf8"));
    const tig = json.decks.find((d: { id: string }) => d.id === "tig-1");
    expect(tig.name).toBe("Tiger 1, my body");
    expect(tig.cards).toHaveLength(13);
    for (const card of tig.cards) {
      for (const link of [card.image, card.audioEn, card.audioPl]) {
        expect(fs.existsSync(path.join(outDir, link.replace(/^data\//, "")))).toBe(true);
      }
    }
    expect(result.rewards).toEqual([]);
  });

  it("stops with the check's message when a deck is broken", () => {
    const dir = tempCopyOfDatasets();
    const deck = path.join(dir, "datasets", "tig-1.yaml");
    fs.writeFileSync(deck, fs.readFileSync(deck, "utf8").replace("id: tig-1\n", "id: tig-9\n"));
    const outDir = path.join(dir, "out");
    expect(() => buildDecks({ datasetsDir: path.join(dir, "datasets"), outDir })).toThrow(BuildError);
    expect(() => buildDecks({ datasetsDir: path.join(dir, "datasets"), outDir })).toThrow(/tig-1\.yaml/);
    expect(fs.existsSync(path.join(outDir, "decks.json"))).toBe(false);
  });

  it("lists reward pictures", () => {
    const dir = tempCopyOfDatasets();
    const rewardsDir = path.join(dir, "rewards");
    fs.mkdirSync(rewardsDir);
    fs.writeFileSync(path.join(rewardsDir, "rocket.png"), "x");
    fs.writeFileSync(path.join(rewardsDir, "CREDITS.md"), "x");
    const result = buildDecks({ datasetsDir: path.join(dir, "datasets"), outDir: path.join(dir, "out"), rewardsDir });
    expect(result.rewards).toEqual(["rewards/rocket.png"]);
  });
});
