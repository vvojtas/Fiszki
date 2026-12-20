import { answerCorrect, answerMissed, createRun, type CardSide } from "./queue";
import { planReveal, type RevealPlan } from "./progress";
import type { Rng } from "./rng";

/** State of one run through a deck. Nothing here is saved anywhere. */
export class Run {
  queue: CardSide[];
  readonly totalSteps: number;
  done = 0;
  readonly reveal: RevealPlan;

  constructor(cardCount: number, pictureAspect: number, private rng: Rng) {
    this.queue = createRun(cardCount, rng);
    this.totalSteps = this.queue.length;
    this.reveal = planReveal(this.totalSteps, pictureAspect, rng);
  }

  get current(): CardSide | undefined {
    return this.queue[0];
  }

  get finished(): boolean {
    return this.queue.length === 0;
  }

  /** Returns the tile indexes this answer uncovers. */
  correct(): number[] {
    const tiles = this.reveal.groups[this.done] ?? [];
    this.queue = answerCorrect(this.queue);
    this.done += 1;
    return tiles;
  }

  missed(): void {
    this.queue = answerMissed(this.queue, this.rng);
  }
}
