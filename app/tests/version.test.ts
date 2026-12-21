import { describe, expect, it } from "vitest";
import { formatVersion } from "../src/version";

describe("formatVersion", () => {
  it("shows the tag and hash for a release", () => {
    expect(formatVersion({ tag: "v1.2", hash: "a1b2c3d", dirty: false })).toBe("v1.2 [a1b2c3d]");
  });

  it("shows a pre-release tag the same way", () => {
    expect(formatVersion({ tag: "v1.3-test", hash: "b2c3d4e" })).toBe("v1.3-test [b2c3d4e]");
  });

  it("shows only the hash without a tag", () => {
    expect(formatVersion({ hash: "c3d4e5f", dirty: false })).toBe("[c3d4e5f]");
  });

  it("marks uncommitted changes with a plus", () => {
    expect(formatVersion({ hash: "c3d4e5f", dirty: true })).toBe("[c3d4e5f+]");
    expect(formatVersion({ tag: "v1.2", hash: "a1b2c3d", dirty: true })).toBe("v1.2 [a1b2c3d+]");
  });

  it("is empty when the commit is unknown", () => {
    expect(formatVersion({})).toBe("");
    expect(formatVersion({ tag: "v1.2", dirty: true })).toBe("");
  });
});
