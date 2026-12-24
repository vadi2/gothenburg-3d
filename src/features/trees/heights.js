// How large each tree is, by the height of the crowns there (public/data/tree-heights.json, pipeline/tree_heights.py). Where the map has
// none, as in narrow yards, a tree keeps the size it has. given: its size is known, so nobody changes it (young, ancient, in a garden).
const TALL = [9.9, 11.1, 11.6];    // m at size 1: linden, birch, spruce, as in core/water-banks.js
const LEAST = 0.6, MOST = 1.75;    // larger, single leaves would look too big from below
const UNLIKE = 0.2;                // of a square's highest tree: how much lower its others may be

/** Generator: pauses often. Changes s and wide, and marks those trees as given. most(t): the largest size there is room for. Returns how many. */
export function* grow(trees, map, most) {
  const { west, south, cell, rows } = map;
  let n = 0, grown = 0;
  for (const t of trees) {
    if (!(++n % 4000)) yield;
    if (t.given || t.deep || t.sunk) continue; // or clipped, or a bush
    const high = parseInt(rows[Math.floor((-t.z - south) / cell)]?.[Math.floor((t.x - west) / cell)], 32);
    if (!(high > 0)) continue;
    let s = Math.min(MOST, Math.max(LEAST, high * (1 - UNLIKE * ((t.tint * 61) % 1)) / TALL[t.sp]));
    if (s > t.s) s = Math.max(t.s, Math.min(s, most(t)));
    // A crown as wide as it was may be wide enough: those in a wood were drawn broad to make up for their height.
    if (!t.pine) t.wide = Math.max(1, Math.min(t.wide, t.wide * t.s / s));
    t.s = s; t.given = true; grown++;
  }
  return grown;
}
