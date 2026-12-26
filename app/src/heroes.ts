import redLionSvg from "./ui/emblem/red-lion.svg?raw";

/** A superhero of the team: its emblem and the colours its run and end screens use. */
export interface Hero {
  id: string;
  /** Polish name, read out by screen readers. */
  name: string;
  /** Inline emblem markup, with the progress fill, the ring and the animation mode classes. */
  svg: string;
  colors: {
    /** Background of the run and end screens. */
    main: string;
    /** Highlights: top bar, counter, starburst. */
    accent: string;
    /** Outlines and halftone dots. */
    ink: string;
  };
}

export const RED_LION: Hero = {
  id: "red-lion",
  name: "Czerwony Lew",
  svg: redLionSvg,
  colors: { main: "#D62828", accent: "#FFC300", ink: "#111111" },
};

/** The hero of every run, until the child can choose one. */
export const CURRENT_HERO: Hero = RED_LION;

/** Sets the hero's colours as CSS custom properties on a screen. */
export function applyHeroColors(node: HTMLElement, hero: Hero): void {
  node.style.setProperty("--hero-main", hero.colors.main);
  node.style.setProperty("--hero-accent", hero.colors.accent);
  node.style.setProperty("--hero-ink", hero.colors.ink);
  node.dataset.hero = hero.id;
}
