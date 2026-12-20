import type { Lang } from "../game/queue";

export type Clip = "pl" | "en" | "oznacza";

/** "Jeszcze nie": the starting side's word, "oznacza", then the other side's word. */
export function meaningSequence(start: Lang): Clip[] {
  return start === "pl" ? ["pl", "oznacza", "en"] : ["en", "oznacza", "pl"];
}

export function otherSide(lang: Lang): Lang {
  return lang === "pl" ? "en" : "pl";
}
