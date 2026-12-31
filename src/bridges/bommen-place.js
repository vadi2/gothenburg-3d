// Where the bridge of bommen.js stands. Imports nothing: plan.js needs it, also while the site is built.
const PLACE = { x: -434, z: 94.5, r: 12.5 }; // m

/** Is this deck part of Residensbron? The map has it as two roadways, a cycle path, and a street that leaves it over the corner of the water. */
export function isBommen({ land, rail, wet, s: { p } }) {
  if (land || rail || !wet) return false;
  const mid = (i) => (p[i] + p[p.length - 2 + i]) / 20;
  return Math.hypot(mid(0) - PLACE.x, -mid(1) - PLACE.z) < PLACE.r;
}

/** That street: solid stone bears it, so the water mirrors a quay there and no bridge. */
export const isBranch = (d) => isBommen(d) && d.pts.length < 8;
