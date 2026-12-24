// How large each tree is, by the height of the crowns there (public/data/tree-heights.json, pipeline/tree_heights.py). Where the map has
// none, over young trees and in narrow yards, a tree keeps the size it has.
const TALL = [9.9, 11.1, 11.6];    // m at size 1: linden, birch, spruce, as in core/water-banks.js
const LEAST = 0.6, MOST = 1.75;    // larger, single leaves would look too big from below
const UNLIKE = 0.2;                // of a square's highest tree: how much lower its others may be

/** Generator: pauses often. Changes s and wide. Returns how many. */
export function* grow(trees, map) {
  const { west, south, cell, rows } = map;
  let n = 0, grown = 0;
  for (const t of trees) {
    if (!(++n % 4000)) yield;
    if (t.deep || t.sunk) continue; // clipped, or a bush: their size was given
    const high = parseInt(rows[Math.floor((-t.z - south) / cell)]?.[Math.floor((t.x - west) / cell)], 32);
    if (!(high > 0)) continue;
    const s = Math.min(MOST, Math.max(LEAST, high * (1 - UNLIKE * ((t.tint * 61) % 1)) / TALL[t.sp]));
    // A crown as wide as it was may be wide enough: those in a wood were drawn broad to make up for their height.
    if (!t.pine) t.wide = Math.max(1, Math.min(t.wide, t.wide * t.s / s));
    t.s = s; grown++;
  }
  return grown;
}
