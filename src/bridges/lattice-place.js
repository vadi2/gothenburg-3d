// Where the lattice bridge of lattice.js stands. Imports nothing: plan.js needs it, also while the site is built.
const PLACE = { x: 1528, z: 1070.5, r: 5 }; // m

/** Is this deck that bridge? The map gives it no name. */
export function isLattice({ land, wet, s: { c, p } }) {
  const mid = (i) => (p[i] + p[p.length - 2 + i]) / 20;
  return !land && !!wet && c === 'cycleway' && Math.hypot(mid(0) - PLACE.x, -mid(1) - PLACE.z) < PLACE.r;
}
