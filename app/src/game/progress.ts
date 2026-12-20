import { shuffle, type Rng } from "./rng";

export interface RevealPlan {
  rows: number;
  cols: number;
  /** groups[i] lists the tile indexes (row * cols + col) uncovered by step i. */
  groups: number[][];
}

const MAX_TILE_STRETCH = Math.log(1.5);

/**
 * Grid for `steps` steps on a picture of the given width / height ratio: the fewest
 * tiles (at least one per step) whose tiles are close to square, i.e. no tile is
 * 1.5 times wider than tall or the other way round.
 */
export function chooseGrid(steps: number, aspect: number): { rows: number; cols: number } {
  let best: { rows: number; cols: number; stretch: number } | undefined;
  for (let rows = 1; rows <= steps; rows++) {
    const cols = Math.ceil(steps / rows);
    const stretch = Math.abs(Math.log((aspect * rows) / cols));
    const candidate = { rows, cols, stretch };
    if (!best) {
      best = candidate;
      continue;
    }
    const fits = stretch < MAX_TILE_STRETCH;
    const bestFits = best.stretch < MAX_TILE_STRETCH;
    if (fits !== bestFits) {
      if (fits) best = candidate;
      continue;
    }
    const tiles = rows * cols;
    const bestTiles = best.rows * best.cols;
    if (fits ? tiles < bestTiles || (tiles === bestTiles && stretch < best.stretch) : stretch < best.stretch) {
      best = candidate;
    }
  }
  return { rows: best!.rows, cols: best!.cols };
}

/** Splits the shuffled tiles into one group per step; group sizes differ by at most one. */
export function planReveal(steps: number, aspect: number, rng: Rng): RevealPlan {
  const { rows, cols } = chooseGrid(steps, aspect);
  const tiles = shuffle(
    Array.from({ length: rows * cols }, (_, i) => i),
    rng,
  );
  const base = Math.floor(tiles.length / steps);
  const extra = tiles.length % steps;
  const bigSteps = new Set(shuffle(Array.from({ length: steps }, (_, i) => i), rng).slice(0, extra));
  const groups: number[][] = [];
  let next = 0;
  for (let step = 0; step < steps; step++) {
    const size = base + (bigSteps.has(step) ? 1 : 0);
    groups.push(tiles.slice(next, next + size));
    next += size;
  }
  return { rows, cols, groups };
}

/** Tiles uncovered after `done` steps. */
export function uncoveredTiles(plan: RevealPlan, done: number): Set<number> {
  return new Set(plan.groups.slice(0, done).flat());
}

export function pickReward(rewards: readonly string[], rng: Rng): string | undefined {
  if (rewards.length === 0) return undefined;
  return rewards[Math.floor(rng() * rewards.length)];
}
