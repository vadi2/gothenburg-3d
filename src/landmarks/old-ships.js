// What old ships have in common, for those at Gullbergskajen and on Ringön: worn paint with rust running down it, stays, stove pipes, the things people keep on deck.
// Same local frame as ship-parts.js: u points to the bow, v to port, y up from the water. No three.js or ctx here.
import { ANTIFOUL, DARK, STEEL, WOOD } from './ship-parts.js';

const GREEN = '#3f6350', SKY = '#2b8fc4', CANVAS = '#cfcab8', RUST = '#8a5a4e';

/** A colour, darker or lighter by the factor f. */
export const shade = (hex, f) => `#${[1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f)).toString(16).padStart(2, '0')).join('')}`;
export const mixed = (a, b) => `#${[1, 3, 5].map((i) => Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, '0')).join('')}`;
/** Old paint, touched up here and there: plates a little apart in tone, darker towards the water. */
export const worn = (hex) => [0.86, 0.89, 0.92, 0.95, 0.975, 1].map((f) => shade(hex, f));
export const RUSTY = '#7d5a45';
export const BOTTOMS = [ANTIFOUL, '#3d4a45', '#5b3a37', '#2f3437'];
/** Rust and dirt run down from the scuppers. */
export function streaks(m, half, paint) {
  const { s } = m;
  for (const d of [-1, 1]) for (let j = 0; j < half * 0.7; j++) {
    const t = -0.85 + (1.6 * (j + ((m.seed + j * 5) % 7) / 9)) / (half * 0.7), y1 = m.deck(t * half) - 0.05, y0 = y1 * (0.25 + 0.09 * ((m.seed + j * 3) % 5)), w = 0.02 + 0.012 * ((m.seed + j) % 3);
    const P = (o, y) => { const [u, v] = m.plate(t + o / half, y); return [u, d * (v + 0.02), y]; }, q = [P(-w, y0), P(w, y0), P(w * 1.6, y1), P(-w * 1.6, y1)];
    s.quad(...(d < 0 ? q : q.reverse()), j % 3 ? mixed(paint, RUSTY) : shade(paint, 0.72));
  }
}
/** The outline of a hull at its rail, [u, v]. */
export function waterline({ side }, half) {
  const us = Array.from({ length: 13 }, (_, i) => (i / 6 - 1) * half * 0.995);
  return [...us.map((u) => [u, -side(u)]), ...us.reverse().map((u) => [u, side(u)])];
}
/** Shrouds and stays of a mast at u with its top `t`; the one aft ends on deck, or on the bridge where that stands in the way. */
export function stays({ s, L, side, rail }, u, t, aft = [-L * 0.92, 0, rail(-L * 0.92)]) {
  for (const d of [-1, 1]) for (const o of [-1.1, 0]) s.rope([t[0], 0, t[2] * 0.92], [u + o, d * side(u + o) * 0.95, rail(u + o)]);
  s.rope(t, [L * 0.95, 0, rail(L * 0.95)]); s.rope(t, aft);
}
/** The pipe of a stove. */
export const pipe = (s, u, v, y) => { s.beam([u, v, y - 0.1], [u, v, y + 0.9], 0.07, 0.07, DARK, 6); s.beam([u, v, y + 0.86], [u, v, y + 0.98], 0.12, 0.12, DARK, 6, true); };
/** What people who live aboard keep on a roof or a hatch: chests, tubs with plants, a bench. */
export function things({ s, seed }, u0, u1, w, y) {
  const paint = [WOOD, GREEN, STEEL, SKY, CANVAS, RUST];
  for (let i = 0; i < 4; i++) {
    const r = (k) => ((seed * 7 + i * 13 + k * 5) % 11) / 11, u = u0 + (u1 - u0) * (0.1 + 0.24 * i + 0.06 * r(1)), v = (r(2) - 0.5) * 1.3 * w, a = 0.25 + 0.4 * r(3);
    s.box(u - a, u + a, v - 0.25, v + 0.25, y - 0.02, y + 0.25 + 0.4 * r(4), paint[(seed + i) % 6]);
  }
}
