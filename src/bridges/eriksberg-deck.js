// The timber terrace over the head of the basin by Eriksberg's great crane, which the map does not have, and the ferry's floating stage in the corner between
// the quay and the first pier, which the map has as planks on posts (REPLACED in harbour-mouth.js). Read off the city's aerial photo of 2025 (CC0).
// The steps from the terrace down to the water: landmarks/eriksberg-pontoons.js. The stage's rails and piles: landmarks/eriksberg-pier.js. No three.js or ctx here.

/** As the piers of harbour-mouth.js: closed outlines in decimetres, east and north. */
export const ERIKSBERG_DECK = [
  { c: 'pier', colour: 'wood', p: [-34725, -7836, -34410, -7800, -34402, -7900, -34723, -7930, -34725, -7836] },
  // the map's outline, a box of pale grey concrete down to the water
  { c: 'pier', colour: 'pier', solid: true, p: [-30788, -7437, -30740, -7361, -30758, -7353, -30743, -7343, -30731, -7335, -30635, -7392, -30651, -7421, -30611, -7444, -30650, -7511, -30719, -7474, -30788, -7437] },
];
/** Whether the wooden way of the map that ends here, x and z, is the one over the stage: a pale strip of concrete instead. */
export const overStage = (x, z) => Math.hypot(x + 3071.9, z - 747.4) < 1;
