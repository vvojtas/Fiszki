import { describe, expect, it } from "vitest";
import { meaningSequence } from "../src/audio/sequence";

describe("meaningSequence", () => {
  it("starting from Polish: oczy, oznacza, eyes", () => {
    expect(meaningSequence("pl")).toEqual(["pl", "oznacza", "en"]);
  });
  it("starting from English: eyes, oznacza, oczy", () => {
    expect(meaningSequence("en")).toEqual(["en", "oznacza", "pl"]);
  });
});
