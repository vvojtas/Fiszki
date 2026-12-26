// Pure helpers for the emblem; kept apart from the DOM so they can be unit tested.

/**
 * Circle radius for 0%, 5%, ... 100%, worked out so the red area you can see
 * (outside the mane and its stroke, inside the emblem's black border) matches
 * the percentage. Same table as design/emblems/demo.html.
 */
const RADII = [
  47.07, 55.19, 57.4, 59.36, 61.28, 63.25, 65.25, 67.23, 69.18, 71.07, 72.88, 74.61, 76.26, 77.82, 79.3, 80.72, 82.08,
  83.4, 84.82, 87.19, 96.73,
];

/** Fill radius for progress p (0..1). */
export function radiusFor(p: number): number {
  const x = clamp01(p) * 20;
  const i = Math.min(19, Math.floor(x));
  return RADII[i] + (RADII[i + 1] - RADII[i]) * (x - i);
}

export function clamp01(p: number): number {
  return Number.isFinite(p) ? Math.max(0, Math.min(1, p)) : 0;
}

/**
 * Gives every id in the markup, and every `url(#id)` / `href="#id"` pointing at it,
 * a suffix, so several emblems can be on the page at once without their clip
 * paths clashing.
 */
export function suffixIds(markup: string, suffix: string): string {
  const ids = [...markup.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  let out = markup;
  for (const id of ids) {
    const esc = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out
      .replace(new RegExp(`(\\sid=")${esc}(")`, "g"), `$1${id}${suffix}$2`)
      .replace(new RegExp(`url\\(#${esc}\\)`, "g"), `url(#${id}${suffix})`)
      .replace(new RegExp(`(href=")#${esc}(")`, "g"), `$1#${id}${suffix}$2`);
  }
  return out;
}
