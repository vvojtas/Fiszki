import { randomInt, shuffle, type Rng } from "./rng";

export type Lang = "pl" | "en";

/** One card side in the run: a card, and the side it starts on. */
export interface CardSide {
  card: number;
  start: Lang;
}

const MIN_RETRY_GAP = 3;
const MAX_RETRY_GAP = 5;

export function isSibling(a: CardSide, b: CardSide): boolean {
  return a.card === b.card && a.start !== b.start;
}

function hasAdjacentSiblings(queue: readonly CardSide[]): boolean {
  for (let i = 1; i < queue.length; i++) if (isSibling(queue[i - 1], queue[i])) return true;
  return false;
}

/** Moves sides so no two sides of one card touch, where that is possible. */
function repairAdjacency(queue: CardSide[]): CardSide[] {
  // Each move can close up a new pair, so scan again from the start; the cap keeps a
  // queue with no possible fix (a single card) from looping.
  for (let pass = 0; pass < queue.length * 2 && hasAdjacentSiblings(queue); pass++) {
    const i = queue.findIndex((side, k) => k > 0 && isSibling(queue[k - 1], side));
    const moved = queue.splice(i, 1)[0];
    const slot = findSlot(queue, moved, Array.from({ length: queue.length + 1 }, (_, p) => p), 0);
    queue.splice(slot ?? i, 0, moved);
  }
  return queue;
}

/**
 * First position from `candidates` where `side` would not touch its other side.
 * Positions below `minPos` are skipped.
 */
function findSlot(
  queue: readonly CardSide[],
  side: CardSide,
  candidates: readonly number[],
  minPos: number,
): number | undefined {
  return candidates.find(
    (p) =>
      p >= minPos &&
      p <= queue.length &&
      !(p > 0 && isSibling(queue[p - 1], side)) &&
      !(p < queue.length && isSibling(queue[p], side)),
  );
}

/** A new run: every card from both sides, shuffled, no two sides of one card next to each other. */
export function createRun(cardCount: number, rng: Rng): CardSide[] {
  const sides: CardSide[] = [];
  for (let card = 0; card < cardCount; card++) {
    sides.push({ card, start: "pl" }, { card, start: "en" });
  }
  for (let attempt = 0; attempt < 50; attempt++) {
    const queue = shuffle(sides, rng);
    if (!hasAdjacentSiblings(queue)) return queue;
  }
  return repairAdjacency(shuffle(sides, rng));
}

/** "Dobrze": the current side (the head of the queue) leaves the run. */
export function answerCorrect(queue: readonly CardSide[]): CardSide[] {
  return queue.slice(1);
}

/**
 * "Jeszcze nie": the current side comes back after 3 to 5 other sides,
 * or after all of them when fewer are left, and never right next to its other side
 * while another position is possible.
 */
export function answerMissed(queue: readonly CardSide[], rng: Rng): CardSide[] {
  const [current, ...rest] = queue;
  if (rest.length === 0) return [current];
  const max = Math.min(MAX_RETRY_GAP, rest.length);
  const min = Math.min(MIN_RETRY_GAP, rest.length);
  const target = randomInt(rng, min, max);
  const preferred = shuffle(
    Array.from({ length: max - min + 1 }, (_, i) => min + i),
    rng,
  );
  preferred.sort((a, b) => (a === target ? -1 : b === target ? 1 : 0));
  // Other positions, nearest to the target first; position 0 would repeat the side at once.
  const others = Array.from({ length: rest.length }, (_, i) => i + 1)
    .filter((p) => !preferred.includes(p))
    .sort((a, b) => Math.abs(a - target) - Math.abs(b - target));
  const slot = findSlot(rest, current, [...preferred, ...others], 1) ?? target;
  const next = rest.slice();
  next.splice(slot, 0, current);
  return next;
}
