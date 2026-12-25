// The small gardens before the long house of 1939 by the main road, Änggården (-1155,2919; features/landmarks/motorway-flats.js): one for each home, 2.7 m wide and 3 m deep, between its terrace and the path.
// Read off the city's aerial photos of 2021 and 2025: how deep they are, that most are full of shrubs, the paved one, the round of sand in the lawn. What grows in each, the hedges and the slabs before the stairs are guesses.

const MIDDLE = [-1154.5, 2918.6], ALONG = [0.5803, -0.8144], NEAR = 9.05, FAR = 12; // m: origin and direction of the house in motorway-flats.js; the gardens' edges from its middle
const spot = (u, v) => [MIDDLE[0] + ALONG[0] * u - ALONG[1] * v, MIDDLE[1] + ALONG[1] * u + ALONG[0] * v];
const box = (u0, u1, v0, v1) => [spot(u0, v0), spot(u1, v0), spot(u1, v1), spot(u0, v1)];
const HOMES = 'mmhmmhmhmmmhpmmhhmmm'; // from the south-west; m: two rows of shrubs, h: shrubs behind a hedge, p: paved, behind a hedge
const SAND = [-1131.5, 2920.4, 1.7];

/** For BESIDE in features/pitches.js. */
export const FLATS_GROUND = [['sand', Array.from({ length: 16 }, (_, k) => [SAND[0] + SAND[2] * Math.cos((k * Math.PI) / 8), SAND[1] + SAND[2] * Math.sin((k * Math.PI) / 8)])]];
/** For place.js, as GARDEN_ROWS: middle, direction, length; and height, for a hedge. */
export const FLATS_ROWS = [];

for (const [i, kind] of [...HOMES].entries()) {
  const stair = -38.5 + i * 4.216, u0 = stair - 3.4, u1 = stair - 0.75;
  FLATS_GROUND.push(['slab', box(stair - 0.6, stair + 0.6, 8.4, FAR + 0.3)], [kind === 'p' ? 'concrete' : 'mud', box(u0, u1, NEAR, FAR)]);
  const row = (v, high) => FLATS_ROWS.push([...spot((u0 + u1) / 2, v), ...ALONG, u1 - u0 - 0.2, ...(high ? [high] : [])]);
  if (kind !== 'p') row(NEAR + 0.75);
  row(FAR - 0.6, kind === 'm' ? 0 : 0.8 + 0.1 * (i % 4));
}
