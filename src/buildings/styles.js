// Styles, flags and measures that the geometry and the facade shader share.

export const TILE = 400;
export const FLOOR = 3.1;
/** How far under the ground floor the ground must lie, in metres, before the shader draws cellar windows there, and before it draws a whole storey; every FLOOR deeper one more. Between two steps of 5 cm. */
export const CELLAR = 1.175, BARE = 2.475;

/** `seed` of a shop's pane, 3 x 3 m in the numbers of its wall, see `pane` in districts/wall-art.js: no blinds, and lit every evening. */
export const SHOP_PANE = 201;

// Styles understood by the shader.
export const PLAIN = 0, LANDSHOVDING = 1, STONE = 2, LAMELLA = 3, WOOD = 4, MODERN = 5, INDUSTRY = 6, CHURCH = 7;
export const FRESH = 8; // to the shader only: a block of flats of after 2000, LAMELLA with taller windows in thin dark frames
export const ROOF_TILE = 10, ROOF_METAL = 11, ROOF_FLAT = 12, ROOF_GLASS = 13, SEATS = 14, DORMER_FRONT = 15;
export const SMOOTH = LAMELLA | (15 << 4); // a closed piece of rendered wall, for trim too; PLAIN would draw boards, and with F_BRICK bricks
export const F_BRICK = 1, F_RAISED = 2, DOOR_SHIFT = 2; // the six bits above the flags hold the door's bay + 1, 0 = no door; on a piece of front that is drawn, 1 = marble (wall-art.js)
/** Instead of a door's bay. On MODERN: the panes are one window of a home, its seed is the home's own luck. On PLAIN: lamplight falls on it at night; seed 255: it is the lamp. */
export const HOME = 63;
// Width of a window bay in metres (offices choose their own in the shader and have no drawn doors).
export const BAY = { [LANDSHOVDING]: 2.5, [STONE]: 2.6, [LAMELLA]: 3.3, [WOOD]: 2.9, [INDUSTRY]: 5 };
export const BAY_BIAS = 0.2505; // a hair over a quarter: at exactly that, 32-bit floats would round some walls of 1.6 m bays another way than here
/** Bays in a wall of L metres, as the shader counts them: it gets L in steps of 2 cm (tile-buffer.js). */
export const baysOf = (L, bay) => Math.floor(Math.round(L * 50) / 50 / bay + BAY_BIAS);
export const WALL = 5; // numbers for each house in the list `walls` of extrude.js
export const TIGHT = 128, TIGHT_BAY = 1.7; // added to the floors of a post-war wall: narrow windows with only a pier between them. On MODERN: people live there, so rooms and lamps of homes, not of offices
/** The one seed that makes the narrow windows of TIGHT those of the 1940s: two white casements in a thin black frame, 1.2 by 1.6 m, further apart. No house draws it by lot. */
export const CASEMENTS = 255, CASEMENT_BAY = 2.6;
export const tightBay = (seed) => (seed === CASEMENTS ? CASEMENT_BAY : TIGHT_BAY);
/** Width of a bay as the shader finds it: `bay` in facade-shader.js. `seed` and `floors` are the bytes of setFac(). */
export const bayIn = (style, seed, floors) => (floors & TIGHT ? tightBay(seed) : style === MODERN ? (seed / 255 < 0.45 ? 1.6 : seed / 255 < 0.75 ? 2.7 : 1.35) : BAY[style === FRESH ? LAMELLA : style]);
export const SOBER = 64; // added to the floors of a wall without a moulding under the eaves
export const ENTRANCES = 5; // a post-war block has a stairwell every so many bays, see the shader
export const GARAGE_DOORS = 2, SHED_DOOR = 3, STEPS = 4, DRESSED = 5; // sent to the shader as the "floors" of a plain wall
export const DORMER = [1.3, 1.5]; // m, width and height of the front of a dormer
/**
 * Wear is the exception (CLAUDE.md): a house shows all of it or none, and its seed says which. fract(seed / 255 * WORN_BY) is over WORN on 25 of the 256 seeds, chosen so that
 * no look near the middle and few elsewhere have one. The one choice for runs, stains, flakes and moss, also in the shader.
 */
export const WORN_BY = 225.3, WORN = 0.9;
export const isWorn = (seed) => ((seed / 255) * WORN_BY) % 1 > WORN;
/** The seed itself, or the next one that is worn or is not, as asked; never `but`. */
export function wornSeed(seed, worn, but) {
  while (isWorn(seed) !== worn || seed === but) seed = (seed + 1) % 255;
  return seed;
}
