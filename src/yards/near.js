// What a yard, a small park or a building site in the city has on its ground, one file for each place: near/<place>.js. A new place is a new file there: no list here, in seen-yards.js, play.js
// or the features has to name it, so two places never conflict (as far.js does it beyond the city's own streets). An example: near/eriksberg-courts.js.
// Such a file may export any of these, and nothing else. x and z in m:
//   GROUND  ['surface', [[x, z], ...]]    ground of any colour in SURFACES of features/pitches.js, where the numbers after it are explained; the later is seen
//   COLOURS { name: ['#8b8887', 'gravel', 'floor'] }  a surface of your own for GROUND: its colour, on which photo (lawn, gravel, asphalt or soil), and for laid-ground.js, or none: a 'floor', at whose
//                                         edge paths end, one seen as a 'whole', where every path does, or one that 'grows'. No name twice in the whole game
//   KEPT    [[x, z], ...]                 nothing is planted or set out by chance within this outline
//   SHRUBS  { x, z, rot, len, wide, h, kind, luck }  shrubs, bushes and hedges, as ctx.gardenHedges takes them
//   GOODS   ['kind', turn, paints, high, size, ...[x, z]]  containers, pallets, heaps: KINDS of features/terrain-yards.js; names in PAINTS of brunnsbo-works.js, how many on each other, and
//                                         [wide, tall, long] as shares of the model's size, or null for that and for no paint
//   WORKS   [x, z, x, z, ...]             no goods by chance within this outline: flat, unlike KEPT
//   play(ctx)                             toys, tables and benches, as placesOf() in skar-play.js returns them
// The files are read by the alphabet: where two of them lay ground on one spot, that of the later is seen. They must not import seen-yards.js, play.js or features/pitches.js, which wait for them.
const NAMES = new Set(['COLOURS', 'GOODS', 'GROUND', 'KEPT', 'SHRUBS', 'WORKS', 'play']);
const FILES = Object.entries(import.meta.glob('./near/*.js', { eager: true }));
for (const [file, lists] of FILES) for (const name of Object.keys(lists)) if (!NAMES.has(name)) throw new Error(`${file}: nobody reads ${name}, see src/yards/near.js`);

/** What all places have in the list of that name. */
export const near = (name) => FILES.flatMap(([, lists]) => lists[name] ?? []);
