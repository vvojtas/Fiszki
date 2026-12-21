import { AudioEngine } from "../audio/engine";
import { meaningSequence, otherSide } from "../audio/sequence";
import { FALLBACK_REWARD, OZNACZA_AUDIO, loadDecks, loadRewards, type Card, type Deck } from "../data";
import { pickReward, uncoveredTiles } from "../game/progress";
import type { Lang } from "../game/queue";
import { Run } from "../game/run";
import { confetti } from "./confetti";
import { el, icon, setLabel, wait } from "./dom";
import { RewardView, measureAspect } from "./reward";

const REVEAL_HOLD_MS = 1300;

export class App {
  private audio = new AudioEngine();
  private decks: Deck[] = [];
  private rewards: string[] = [];

  constructor(private root: HTMLElement) {}

  async start(): Promise<void> {
    this.screen("loading", el("div", { class: "spinner" }));
    [this.decks, this.rewards] = await Promise.all([loadDecks(), loadRewards()]);
    this.showStart();
  }

  private screen(name: string, ...children: Node[]): HTMLElement {
    const node = el("main", { class: `screen screen-${name}` }, ...children);
    this.root.replaceChildren(node);
    return node;
  }

  private showStart(): void {
    const button = el("button", { class: "btn btn-start", type: "button" });
    setLabel(button, "play", "Start");
    button.addEventListener("click", () => {
      this.audio.unlock();
      this.showDecks();
    });
    const screen = this.screen(
      "start",
      el("div", { class: "logo hero" }, el("img", { src: "hero/red-lion-hero.webp", alt: "" })),
      el("h1", {}, "Super Fiszki"),
      el("p", { class: "subtitle" }, "Sprawdź, ile już umiesz po angielsku!"),
      button,
    );
    // Which build is running, for the parent; set when the app is built.
    if (__APP_VERSION__) screen.append(el("p", { class: "app-version" }, __APP_VERSION__));
  }

  private showDecks(): void {
    const list = el("div", { class: "deck-list" });
    for (const deck of this.decks) {
      const button = el(
        "button",
        { class: "btn deck", type: "button" },
        el("span", { class: "deck-name" }, deck.name),
        el("span", { class: "deck-count" }, `${deck.cards.length} ${cardsWord(deck.cards.length)}`),
      );
      button.addEventListener("click", () => void this.startRun(deck));
      list.append(button);
    }
    if (this.decks.length === 0) list.append(el("p", {}, "Nie ma jeszcze żadnych zestawów."));
    const home = el("button", { class: "btn btn-home", type: "button" });
    setLabel(home, "home", "Wróć na start");
    home.addEventListener("click", () => this.backToStart());
    this.screen("decks", el("header", { class: "decks-header" }, home, el("h1", {}, "Wybierz zestaw")), list);
  }

  private async startRun(deck: Deck): Promise<void> {
    this.screen("loading", el("div", { class: "spinner" }), el("p", {}, "Ładuję…"));
    const picture = pickReward(this.rewards, Math.random) ?? FALLBACK_REWARD;
    const urls = deck.cards.flatMap((c) => [c.audioEn, c.audioPl]).concat(OZNACZA_AUDIO);
    const [aspect] = await Promise.all([
      measureAspect(picture),
      ...urls.map((u) => this.audio.load(u)),
      ...deck.cards.map((c) => preloadImage(c.image)),
    ]);
    new RunScreen(this, deck, new Run(deck.cards.length, aspect, Math.random), picture).show();
  }

  /** Used by the run screen. */
  get sound(): AudioEngine {
    return this.audio;
  }

  render(name: string, ...children: Node[]): HTMLElement {
    return this.screen(name, ...children);
  }

  backToStart(): void {
    this.audio.stop();
    this.showStart();
  }

  backToDecks(): void {
    this.audio.stop();
    this.showDecks();
  }

  showEnd(picture: string, run: Run): void {
    const back = el("button", { class: "btn btn-start btn-back", type: "button" });
    setLabel(back, "home", "Wróć na start");
    back.addEventListener("click", () => this.backToStart());
    const reward = new RewardView(picture, run.reveal, uncoveredTiles(run.reveal, run.totalSteps), "reward-end");
    this.screen("end", el("h1", { class: "bravo" }, "Brawo!"), el("p", { class: "subtitle" }, "Cały zestaw zrobiony!"), reward.root, back);
    confetti();
    void this.audio.triumph();
  }
}

class RunScreen {
  private cardEl!: HTMLDivElement;
  private flipButton!: HTMLButtonElement;
  private answers!: HTMLDivElement;
  private miniSlot!: HTMLButtonElement;
  private leftLabel!: HTMLSpanElement;
  private overlay: HTMLDivElement | undefined;
  private flipped = false;
  private busy = false;
  /** Set when the child leaves the run; pending feedback then stops instead of carrying on. */
  private closed = false;

  constructor(
    private app: App,
    private deck: Deck,
    private run: Run,
    private picture: string,
  ) {}

  show(): void {
    const quit = el("button", { class: "btn-icon quit", type: "button", "aria-label": "Zakończ" }, icon("cross"));
    quit.addEventListener("click", () => {
      this.closed = true;
      this.app.backToDecks();
    });
    this.leftLabel = el("span", { class: "left" });
    this.miniSlot = el("button", { class: "mini", type: "button", "aria-label": "Pokaż obrazek" });
    this.miniSlot.addEventListener("click", () => {
      if (!this.busy) this.openLarge();
    });

    this.cardEl = el("div", { class: "card" });
    this.cardEl.addEventListener("click", () => this.flip());
    const stage = el("div", { class: "stage" }, el("div", { class: "card-scene" }, this.cardEl));

    this.flipButton = el("button", { class: "btn btn-flip", type: "button" });
    setLabel(this.flipButton, "eye", "Sprawdź");
    this.flipButton.addEventListener("click", () => this.flip());
    const good = el("button", { class: "btn btn-good", type: "button" });
    setLabel(good, "check", "Dobrze");
    good.addEventListener("click", () => void this.correct());
    const notYet = el("button", { class: "btn btn-bad", type: "button" });
    setLabel(notYet, "cross", "Jeszcze nie");
    notYet.addEventListener("click", () => void this.missed());
    this.answers = el("div", { class: "answers" }, notYet, good);

    this.app.render(
      "run",
      el("header", { class: "topbar" }, quit, el("span", { class: "deck-title" }, this.deck.name), this.leftLabel, this.miniSlot),
      stage,
      el("footer", { class: "controls" }, this.flipButton, this.answers),
    );
    this.renderMini();
    this.showSide();
  }

  private get card(): Card {
    return this.deck.cards[this.run.current!.card];
  }

  private audioFor(lang: Lang): string {
    return lang === "pl" ? this.card.audioPl : this.card.audioEn;
  }

  private renderMini(): void {
    const view = new RewardView(this.picture, this.run.reveal, uncoveredTiles(this.run.reveal, this.run.done), "reward-mini");
    this.miniSlot.replaceChildren(view.root);
    this.leftLabel.textContent = `${this.run.done} / ${this.run.totalSteps}`;
  }

  private face(lang: Lang, cls: string): HTMLDivElement {
    const card = this.card;
    const sound = el("button", { class: "sound", type: "button", "aria-label": "Posłuchaj" }, icon("speaker"));
    sound.addEventListener("click", (e) => {
      e.stopPropagation();
      void this.app.sound.play(this.audioFor(lang));
    });
    const flag = el("img", { class: "flag", src: `flags/${lang === "pl" ? "pl" : "gb"}.svg`, alt: lang === "pl" ? "polski" : "angielski" });
    if (lang === "pl") {
      return el(
        "div",
        { class: `face face-pl ${cls}` },
        flag,
        el("img", { class: "picture", src: card.image, alt: "" }),
        el("div", { class: "caption-row" }, el("span", { class: "caption-pl" }, card.pl), sound),
      );
    }
    return el(
      "div",
      { class: `face face-en ${cls}` },
      flag,
      el("div", { class: "word-en" }, card.en),
      sound,
    );
  }

  private showSide(): void {
    const side = this.run.current!;
    this.flipped = false;
    this.cardEl.classList.remove("flipped");
    this.cardEl.replaceChildren(this.face(side.start, "front"), this.face(otherSide(side.start), "back"));
    const scene = this.cardEl.parentElement!;
    scene.classList.remove("enter");
    void scene.offsetWidth; // restart the entry animation
    scene.classList.add("enter");
    setLabel(this.flipButton, "eye", "Sprawdź");
    this.answers.classList.remove("visible");
    this.setBusy(false);
    void this.app.sound.play(this.audioFor(side.start));
  }

  private flip(): void {
    if (this.busy) return;
    this.flipped = !this.flipped;
    this.cardEl.classList.toggle("flipped", this.flipped);
    setLabel(this.flipButton, "flip", "Odwróć");
    this.answers.classList.add("visible");
    const start = this.run.current!.start;
    void this.app.sound.play(this.audioFor(this.flipped ? otherSide(start) : start));
  }

  private setBusy(busy: boolean): void {
    this.busy = busy;
    this.root().classList.toggle("busy", busy);
  }

  private root(): HTMLElement {
    return this.cardEl.closest(".screen") as HTMLElement;
  }

  private async correct(): Promise<void> {
    if (this.busy || !this.answers.classList.contains("visible")) return;
    this.setBusy(true);
    void this.app.sound.triumph();
    const beforeDone = this.run.done;
    const tiles = this.run.correct();
    const large = this.openLarge(uncoveredTiles(this.run.reveal, beforeDone));
    await wait(300);
    if (this.closed) return;
    large.reveal(tiles);
    await wait(REVEAL_HOLD_MS);
    if (this.closed) return;
    this.closeLarge();
    if (this.run.finished) {
      this.app.showEnd(this.picture, this.run);
      return;
    }
    this.renderMini();
    this.showSide();
  }

  private async missed(): Promise<void> {
    if (this.busy || !this.answers.classList.contains("visible")) return;
    this.setBusy(true);
    const start = this.run.current!.start;
    const clips = meaningSequence(start).map((c) => (c === "oznacza" ? OZNACZA_AUDIO : this.audioFor(c)));
    const scene = this.cardEl.parentElement!;
    scene.classList.remove("enter");
    scene.classList.add("shake");
    await this.app.sound.wrong();
    if (this.closed) return;
    scene.classList.remove("shake");
    await this.app.sound.sequence(clips);
    if (this.closed) return;
    this.run.missed();
    this.showSide();
  }

  private openLarge(uncovered = uncoveredTiles(this.run.reveal, this.run.done)): RewardView {
    this.closeLarge();
    const view = new RewardView(this.picture, this.run.reveal, uncovered, "reward-large");
    this.overlay = el("div", { class: "overlay" }, view.root);
    this.overlay.addEventListener("click", () => {
      if (!this.busy) this.closeLarge();
    });
    this.root().append(this.overlay);
    return view;
  }

  private closeLarge(): void {
    this.overlay?.remove();
    this.overlay = undefined;
  }
}

function cardsWord(n: number): string {
  if (n === 1) return "karta";
  const last = n % 10;
  const lastTwo = n % 100;
  return last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14) ? "karty" : "kart";
}

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = img.onerror = () => resolve();
    img.src = src;
  });
}
