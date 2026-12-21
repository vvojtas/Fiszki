import { answerCorrect, answerMissed, createRun, type CardSide } from "./queue";
import type { Rng } from "./rng";

/** State of one run through a deck. Nothing here is saved anywhere. */
export class Run {
  queue: CardSide[];
  readonly totalSteps: number;
  done = 0;

  constructor(cardCount: number, private rng: Rng) {
    this.queue = createRun(cardCount, rng);
    this.totalSteps = this.queue.length;
  }

  get current(): CardSide | undefined {
    return this.queue[0];
  }

  get finished(): boolean {
    return this.queue.length === 0;
  }

  /** Share of card sides answered "Dobrze", from 0 to 1. */
  get progress(): number {
    return this.totalSteps === 0 ? 1 : this.done / this.totalSteps;
  }

  correct(): void {
    this.queue = answerCorrect(this.queue);
    this.done += 1;
  }

  missed(): void {
    this.queue = answerMissed(this.queue, this.rng);
  }
}
