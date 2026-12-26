import type { Hero } from "../heroes";
import { el } from "./dom";
import { Emblem } from "./emblem/emblem";
import outlineSvg from "./emblem/emblem-outline.svg?raw";

const NS = "http://www.w3.org/2000/svg";

/** A comic starburst behind a title. Its colours come from CSS (`.burst-*`). */
export function starburst(cls: string, points = 14): SVGSVGElement {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "-100 -60 200 120");
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", `starburst ${cls}`);
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const a = (Math.PI * i) / points - Math.PI / 2;
    // Alternate long and short spikes, slightly uneven like a hand-drawn comic burst.
    const r = i % 2 === 0 ? (i % 4 === 0 ? 1 : 0.9) : 0.66;
    pts.push(`${(Math.cos(a) * 98 * r).toFixed(1)},${(Math.sin(a) * 58 * r).toFixed(1)}`);
  }
  const poly = document.createElementNS(NS, "polygon");
  poly.setAttribute("points", pts.join(" "));
  poly.setAttribute("vector-effect", "non-scaling-stroke");
  svg.append(poly);
  return svg;
}

/** The golden hero belt: five emblem slots, the hero in the middle, empty outlines around it. Decoration only. */
export function heroBelt(hero: Hero): HTMLDivElement {
  const slots: HTMLDivElement[] = [];
  for (let i = 0; i < 5; i++) {
    if (i === 2) {
      slots.push(el("div", { class: "belt-slot belt-hero" }, new Emblem(hero, 1).root));
    } else {
      const slot = el("div", { class: "belt-slot belt-empty" });
      slot.innerHTML = outlineSvg; // static markup bundled with the app
      slots.push(slot);
    }
  }
  return el("div", { class: "hero-belt", "aria-hidden": "true" }, el("div", { class: "belt-band" }), el("div", { class: "belt-slots" }, ...slots));
}
