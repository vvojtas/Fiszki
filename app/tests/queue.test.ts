import { describe, expect, it } from "vitest";
import { answerCorrect, answerMissed, createRun, isSibling, type CardSide } from "../src/game/queue";
import { seededRng } from "../src/game/rng";

const side = (card: number, start: "pl" | "en"): CardSide => ({ card, start });

function adjacentSiblings(q: CardSide[]): boolean {
  return q.some((s, i) => i > 0 && isSibling(q[i - 1], s));
}

describe("createRun", () => {
  it("holds every card twice, once per starting side", () => {
    const q = createRun(13, seededRng(1));
    expect(q).toHaveLength(26);
    expect(q.filter((s) => s.start === "pl")).toHaveLength(13);
    expect(q.filter((s) => s.start === "en")).toHaveLength(13);
    for (let c = 0; c < 13; c++) expect(q.filter((s) => s.card === c)).toHaveLength(2);
  });

  it("never puts two sides of one card next to each other", () => {
    for (let seed = 0; seed < 500; seed++) {
      for (const n of [2, 3, 5, 13, 20]) expect(adjacentSiblings(createRun(n, seededRng(seed)))).toBe(false);
    }
  });

  it("gives a different order on different runs", () => {
    const a = createRun(13, seededRng(1));
    const b = createRun(13, seededRng(2));
    expect(a).not.toEqual(b);
  });
});

describe("answers", () => {
  it("Dobrze removes the current side", () => {
    const q = createRun(13, seededRng(3));
    const next = answerCorrect(q);
    expect(next).toHaveLength(25);
    expect(next).toEqual(q.slice(1));
  });

  it("with only the two sides of one card left, the other one comes next", () => {
    const next = answerCorrect([side(0, "pl"), side(0, "en")]);
    expect(next).toEqual([side(0, "en")]);
  });

  it("Jeszcze nie brings the side back after 3 to 5 others", () => {
    const seen = new Set<number>();
    for (let seed = 0; seed < 300; seed++) {
      const q = createRun(5, seededRng(seed)); // 10 sides
      const current = q[0];
      const next = answerMissed(q, seededRng(seed + 1000));
      expect(next).toHaveLength(10);
      const pos = next.indexOf(current);
      expect(pos).toBeGreaterThanOrEqual(3);
      expect(pos).toBeLessThanOrEqual(5);
      expect(adjacentSiblings(next)).toBe(false);
      seen.add(pos);
    }
    expect(seen).toEqual(new Set([3, 4, 5]));
  });

  it("goes after all remaining sides when fewer than 3 are left", () => {
    const q = [side(0, "pl"), side(1, "en"), side(2, "pl")];
    const next = answerMissed(q, seededRng(1));
    expect(next).toEqual([side(1, "en"), side(2, "pl"), side(0, "pl")]);
  });

  it("does not land next to its other side when another place exists", () => {
    // The target slot (the end) and slot 2 touch the other side; slot 1 does not.
    const q = [side(0, "pl"), side(1, "en"), side(2, "pl"), side(0, "en")];
    for (let seed = 0; seed < 50; seed++) {
      expect(answerMissed(q, seededRng(seed))).toEqual([side(1, "en"), side(0, "pl"), side(2, "pl"), side(0, "en")]);
    }
  });

  it("shows the last side again when it is the only one left", () => {
    expect(answerMissed([side(4, "en")], seededRng(1))).toEqual([side(4, "en")]);
  });

  it("a whole run with random answers keeps the no-giveaway rule and ends", () => {
    for (let seed = 0; seed < 100; seed++) {
      const rng = seededRng(seed);
      let q = createRun(13, rng);
      let steps = 0;
      let shown: CardSide | undefined;
      while (q.length > 0 && steps < 2000) {
        const cur = q[0];
        if (shown && isSibling(shown, cur)) expect(q.length).toBeLessThanOrEqual(2);
        shown = cur;
        q = rng() < 0.6 ? answerCorrect(q) : answerMissed(q, rng);
        steps++;
      }
      expect(q).toHaveLength(0);
    }
  });
});

describe("repair after many failed shuffles", () => {
  it("still separates the sides of each card", () => {
    // A generator stuck at 0 shuffles every time into the same order, which has
    // adjacent sides, so createRun falls back to the repair step.
    for (const n of [2, 3, 6, 13]) {
      const q = createRun(n, () => 0);
      expect(q).toHaveLength(2 * n);
      expect(adjacentSiblings(q)).toBe(false);
    }
  });
});
