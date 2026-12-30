// Lisebergsbron, the covered footbridge from the hotel towers to Liseberg: where it stands and where its glass is. Read by the model
// (landmarks/liseberg-bridge.js), the clear panes (features/see-through-glass.js) and the planner of bridge decks: it is indoors from end to end,
// so nobody rides on it. Place, width and joints are read off the city's aerial photo of 2025, heights and the lattice off a photo in the
// city's report for the block (docs/reference/korsvagen-liseberg-orgryte.md), about 0.4 m either way.
// Local metres: x along it towards the park, z west, y = 0 on Örgrytevägen.
export const LISEBERG_BRIDGE = { x: 1471.7, z: 1070.2, heading: -82.8, door: [21, 0] };
export const rot = (LISEBERG_BRIDGE.heading * Math.PI) / 180;
const { x: X, z: Z } = LISEBERG_BRIDGE, cos = Math.cos(rot), sin = Math.sin(rot);
/** World place of a local one, and the other way round. */
export const world = (x, z) => [X + x * cos + z * sin, Z - x * sin + z * cos];
export const local = ([x, z]) => [(x - X) * cos - (z - Z) * sin, (x - X) * sin + (z - Z) * cos];
export const FROM = -5, TO = 54.4, HALF = 1.9;             // it begins inside the slanting head on the gallery, and ends at the stair tower
export const UNDER = 5.9, FLOOR = 6.35, EAVE = 9.6, TOP = 9.95;
export const JOINT = 18.9, BAY = 5;                        // the open joint, and from one node of the lattice to the next
export const POST = 15.7;                                  // the square posts: 1.2 m further than on the photo, where the map has the lane of Mässans Gata
/** What it stands on: how far along, half their width, how high; one on either side, `out` from the middle. */
export const LEGS = [[POST, 0.28, TOP + 1.15], [47, 0.17, UNDER]], out = (r) => HALF + 0.18 + r;

const GLASS = HALF - 0.2; // it hangs inside the lattice
/** Glazed walls: [ax, az, bx, bz, y0, y1], seen from outside from left to right. */
export const PANES = [[FROM, GLASS, TO, GLASS, FLOOR, EAVE], [TO, -GLASS, FROM, -GLASS, FLOOR, EAVE]];

/** Streets of the map that are this bridge. */
export const isLisebergBridge = (s) => s.n === 'Lisebergsbron';
