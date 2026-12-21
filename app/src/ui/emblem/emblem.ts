import "./emblem.css";
import type { Hero } from "../../heroes";
import { clamp01, radiusFor, suffixIds } from "./progress";

export type EmblemMode = "base" | "entrance" | "correct" | "incorrect" | "full";

/** How long each one-time animation runs (matches emblem.css). */
const ONCE_MS: Partial<Record<EmblemMode, number>> = { entrance: 1600, correct: 1120, incorrect: 2000 };
/** How long a progress change takes to grow (matches --emblem-rise in emblem.css). */
export const RISE_MS = 720;
const FAST_MS = 2000;
const STEP_MS = FAST_MS / 6;
const MODES = ["m-base", "m-entrance", "m-correct", "m-incorrect", "m-full"];

let instances = 0;

function reducedMotion(): boolean {
  return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * One inline hero emblem. It shows progress (yellow ring + red fill) and plays the
 * emblem's animations by switching mode classes, as in design/emblems/demo.html.
 */
export class Emblem {
  readonly root: SVGSVGElement;
  private fills: SVGElement[];
  private ring: SVGElement | null;
  private playToken = 0;
  private settleTimer = 0;

  constructor(hero: Hero, progress = 0) {
    instances += 1;
    const tpl = document.createElement("template");
    tpl.innerHTML = suffixIds(hero.svg, `-e${instances}`);
    this.root = tpl.content.firstElementChild as SVGSVGElement;
    this.fills = [...this.root.querySelectorAll<SVGElement>(".fill")];
    this.ring = this.root.querySelector<SVGElement>(".ring");
    this.setProgress(progress, false);
    this.setMode("base");
  }

  /** Current progress, 0..100, as shown in the data-progress attribute. */
  get progress(): number {
    return Number(this.root.dataset.progress ?? 0);
  }

  get mode(): EmblemMode {
    return (this.root.dataset.mode as EmblemMode) ?? "base";
  }

  /** p from 0 to 1. With animate, the ring and fill grow in RISE_MS; otherwise at once. */
  setProgress(p: number, animate = true): void {
    p = clamp01(p);
    this.root.classList.toggle("no-rise", !animate);
    const r = `${radiusFor(p)}px`;
    for (const f of this.fills) f.style.setProperty("r", r);
    this.ring?.style.setProperty("stroke-dashoffset", String(100 - p * 100));
    this.root.dataset.progress = String(Math.round(p * 100));
    if (!animate) {
      // Let the instant change land before transitions come back.
      void this.root.getBoundingClientRect();
      requestAnimationFrame(() => this.root.classList.remove("no-rise"));
    }
  }

  /**
   * Plays a mode. One-time modes (entrance, correct, incorrect) resolve when they end
   * and then go back to idle (or to `then`); base and full loop and resolve at once.
   */
  play(mode: EmblemMode, then: EmblemMode = "base"): Promise<void> {
    const token = ++this.playToken;
    this.setMode(mode);
    const ms = ONCE_MS[mode];
    if (ms === undefined) return Promise.resolve();
    if (reducedMotion()) {
      this.setMode(then);
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      setTimeout(() => {
        if (token === this.playToken) this.setMode(then);
        resolve();
      }, ms);
    });
  }

  /** Only the one-time effect restarts; the spin keeps its angle. */
  private setMode(mode: EmblemMode): void {
    const wasFull = this.root.classList.contains("m-full");
    this.root.classList.remove(...MODES);
    void this.root.getBoundingClientRect(); // restart the one-time animation
    this.root.classList.add(`m-${mode}`);
    this.root.dataset.mode = mode;
    if (mode === "full") {
      clearTimeout(this.settleTimer);
      this.root.classList.remove("m-settle");
    } else if (wasFull) {
      this.settleFastSpin();
    }
  }

  /** Leaving full power: the fast spin runs on to the next 60° step and stops exactly there. */
  private settleFastSpin(): void {
    const anims = this.fastAnimations();
    if (!anims.length) return;
    const t = Number(anims[0].currentTime ?? 0) % FAST_MS;
    const waitMs = (STEP_MS - (t % STEP_MS)) % STEP_MS;
    this.root.classList.add("m-settle");
    clearTimeout(this.settleTimer);
    this.settleTimer = window.setTimeout(() => {
      this.root.classList.remove("m-settle");
      requestAnimationFrame(() => {
        for (const a of this.fastAnimations()) a.currentTime = Math.round(Number(a.currentTime ?? 0) / STEP_MS) * STEP_MS;
      });
    }, waitMs);
  }

  private fastAnimations(): Animation[] {
    return [...this.root.querySelectorAll(".fastspin, .fastcounter")].flatMap((el) => el.getAnimations());
  }
}
