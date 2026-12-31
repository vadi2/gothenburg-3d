// Where the two bridges at the mouth of Stora Hamnkanalen stand: bommen.js and residens.js. Imports nothing: plan.js needs it, also while the site is built.
const BOMMEN = { x: -475.1, z: 82.8, r: 5 }, RESIDENS = { x: -434, z: 94.5, r: 12.5 }; // m
const stands = ({ land, rail, wet, s: { p } }, place) => {
  if (land || rail || !wet) return false;
  const mid = (i) => (p[i] + p[p.length - 2 + i]) / 20;
  return Math.hypot(mid(0) - place.x, -mid(1) - place.z) < place.r;
};

/** Is this deck Stora Bommens bro, the outer one? The map has it as a cycle path without a name. */
export const isBommen = (d) => stands(d, BOMMEN);
/** Half as wide as its floor: the map knows only the path in the middle. */
export const BOMMEN_HALF = 6.1; // m

/** Does the quay go on here, beside that bridge? Its deck is wide, so its rounded ends in the plan reach over the kerbs next to it. Near it: ask for short pieces of quay. */
export const nearBommen = (x, z) => Math.hypot(x - BOMMEN.x, z - BOMMEN.z) < 30;
export const besideBommen = (x, z) => nearBommen(x, z) && Math.abs((x - BOMMEN.x) * 0.846 + (z - BOMMEN.z) * 0.533) > BOMMEN_HALF + 0.4;

/** Is this deck part of Residensbron? The map has it as two roadways, a cycle path, and a street that leaves it over the corner of the water. */
export const isResidens = (d) => stands(d, RESIDENS);
/** That street: solid stone bears it, so the water mirrors a quay there and no bridge. */
export const isBranch = (d) => isResidens(d) && d.pts.length < 8;
