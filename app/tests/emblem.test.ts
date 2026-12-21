import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { radiusFor, suffixIds } from "../src/ui/emblem/progress";

const SVG = fs.readFileSync(path.join(import.meta.dirname, "..", "src", "ui", "emblem", "red-lion.svg"), "utf8");
const ids = (markup: string) => [...markup.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);

describe("suffixIds", () => {
  it("two emblems share no ids and every reference points at its own copy", () => {
    const a = suffixIds(SVG, "-e1");
    const b = suffixIds(SVG, "-e2");
    expect(ids(a).length).toBeGreaterThan(0);
    expect(ids(a).filter((id) => ids(b).includes(id))).toEqual([]);
    for (const markup of [a, b]) {
      for (const m of markup.matchAll(/url\(#([^)]+)\)/g)) expect(ids(markup)).toContain(m[1]);
    }
  });

  it("the emblem has the fill, the ring and no fixed page id", () => {
    expect(SVG).toContain('class="fill"');
    expect(SVG).toContain('class="ring"');
    expect(SVG).not.toContain('id="emblem"');
  });
});

describe("radiusFor", () => {
  it("matches the demo's table at the ends and grows with progress", () => {
    expect(radiusFor(0)).toBeCloseTo(47.07);
    expect(radiusFor(1)).toBeCloseTo(96.73);
    let last = 0;
    for (let p = 0; p <= 1; p += 0.01) {
      expect(radiusFor(p)).toBeGreaterThanOrEqual(last);
      last = radiusFor(p);
    }
  });

  it("clamps values outside 0..1", () => {
    expect(radiusFor(-1)).toBeCloseTo(47.07);
    expect(radiusFor(2)).toBeCloseTo(96.73);
  });
});
