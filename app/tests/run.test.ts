import { describe, expect, it } from "vitest";
import { seededRng } from "../src/game/rng";
import { Run } from "../src/game/run";

describe("Run", () => {
  it("starts at 0% and reaches 100% exactly when the last side is answered", () => {
    const run = new Run(13, seededRng(3));
    expect(run.progress).toBe(0);
    for (let i = 0; i < 25; i++) {
      run.correct();
      expect(run.finished).toBe(false);
      expect(run.progress).toBeLessThan(1);
    }
    run.correct();
    expect(run.finished).toBe(true);
    expect(run.progress).toBe(1);
  });

  it("is half done after half of the sides", () => {
    const run = new Run(13, seededRng(5));
    for (let i = 0; i < 13; i++) run.correct();
    expect(run.progress).toBe(0.5);
  });

  it("a missed side does not change the progress", () => {
    const run = new Run(13, seededRng(7));
    run.correct();
    const before = run.progress;
    run.missed();
    expect(run.progress).toBe(before);
    expect(run.queue).toHaveLength(25);
  });
});
