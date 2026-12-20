import { el } from "./dom";
import type { RevealPlan } from "../game/progress";

const TILE_COLORS = ["#f43f5e", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6", "#ec4899", "#14b8a6", "#eab308"];

/** The reward picture covered by tiles; used for the miniature, the large view and the end screen. */
export class RewardView {
  readonly root: HTMLDivElement;
  private tiles: HTMLDivElement[] = [];

  constructor(picture: string, plan: RevealPlan, uncovered: Set<number>, extraClass = "") {
    const grid = el("div", { class: "reward-grid" });
    grid.style.gridTemplateColumns = `repeat(${plan.cols}, 1fr)`;
    grid.style.gridTemplateRows = `repeat(${plan.rows}, 1fr)`;
    for (let i = 0; i < plan.rows * plan.cols; i++) {
      const tile = el("div", { class: "reward-tile" });
      tile.style.background = TILE_COLORS[(i * 5 + Math.floor(i / plan.cols)) % TILE_COLORS.length];
      if (uncovered.has(i)) tile.classList.add("gone");
      this.tiles.push(tile);
      grid.append(tile);
    }
    this.root = el("div", { class: `reward ${extraClass}` }, el("img", { src: picture, alt: "" }), grid);
  }

  /** Flips the given tiles away with an animation. */
  reveal(tiles: number[]): void {
    tiles.forEach((i, n) => {
      const tile = this.tiles[i];
      if (!tile) return;
      tile.style.animationDelay = `${n * 120}ms`;
      tile.classList.add("flip-away");
    });
  }
}

/** Width / height of a picture, 1 if it cannot be measured. */
export function measureAspect(src: string): Promise<number> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1);
    img.onerror = () => resolve(1);
    img.src = src;
  });
}
