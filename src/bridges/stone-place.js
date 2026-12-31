// Where the stone bridge of stone.js stands, Kungsportsbron. Imports nothing: plan.js needs it, also while the site is built.
const PLACE = { x: 212, z: 404, r: 14 }; // m

/** Does this deck cross the moat on it? The streets, their pavements and the tram tracks do. */
export function onStone({ land, wet, s: { p } }) {
  const mid = (i) => (p[i] + p[p.length - 2 + i]) / 20;
  return !land && !!wet && Math.hypot(mid(0) - PLACE.x, -mid(1) - PLACE.z) < PLACE.r;
}

/** Is this deck part of the bridge itself, and not a track on it? */
export const isStone = (d) => !d.rail && onStone(d);
