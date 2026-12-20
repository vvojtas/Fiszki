import { describe, expect, it } from "vitest";
import { chooseGrid, pickReward, planReveal, uncoveredTiles } from "../src/game/progress";
import { seededRng } from "../src/game/rng";
import { Run } from "../src/game/run";

describe("chooseGrid", () => {
  it("26 steps on a square picture use 30 tiles", () => {
    const g = chooseGrid(26, 1);
    expect(g.rows * g.cols).toBe(30);
  });

  it("24 steps on a square picture use 5 x 5", () => {
    expect(chooseGrid(24, 1)).toEqual({ rows: 5, cols: 5 });
  });

  it("follows a wide picture's shape", () => {
    const g = chooseGrid(26, 16 / 9);
    expect(g.cols).toBeGreaterThan(g.rows);
    expect(g.rows * g.cols).toBeGreaterThanOrEqual(26);
  });
});

describe("planReveal", () => {
  for (const steps of [26, 24, 2, 40]) {
    it(`${steps} steps: every step uncovers 1 or 2 tiles and the last completes the picture`, () => {
      const plan = planReveal(steps, 1, seededRng(steps));
      expect(plan.groups).toHaveLength(steps);
      for (const g of plan.groups) {
        expect(g.length).toBeGreaterThanOrEqual(1);
        expect(g.length).toBeLessThanOrEqual(2);
      }
      expect(uncoveredTiles(plan, steps).size).toBe(plan.rows * plan.cols);
    });
  }

  it("about half is uncovered after half of the steps", () => {
    const plan = planReveal(26, 1, seededRng(7));
    const share = uncoveredTiles(plan, 13).size / (plan.rows * plan.cols);
    expect(Math.abs(share - 0.5)).toBeLessThanOrEqual(1 / (plan.rows * plan.cols) + 0.1);
  });

  it("nothing is uncovered at the start", () => {
    expect(uncoveredTiles(planReveal(26, 1, seededRng(1)), 0).size).toBe(0);
  });
});

describe("pickReward", () => {
  it("chooses different pictures across runs", () => {
    const pool = ["a.png", "b.png", "c.png", "d.png"];
    const rng = seededRng(5);
    const picked = new Set(Array.from({ length: 40 }, () => pickReward(pool, rng)));
    expect(picked.size).toBeGreaterThan(1);
  });

  it("gives nothing for an empty pool", () => {
    expect(pickReward([], seededRng(1))).toBeUndefined();
  });
});

describe("Run", () => {
  it("uncovers the whole picture exactly when the last side is answered", () => {
    const run = new Run(13, 1, seededRng(3));
    const uncovered = new Set<number>();
    let answers = 0;
    while (!run.finished) {
      if (answers % 3 === 1) run.missed();
      else run.correct().forEach((t) => uncovered.add(t));
      answers++;
    }
    expect(run.done).toBe(26);
    expect(uncovered.size).toBe(run.reveal.rows * run.reveal.cols);
  });
});
