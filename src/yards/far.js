// What stands beyond the city's own streets, one file for each place: far/<place>.js. A new place is a new file there: no list here or in the features has to name it, so two places never conflict.
// For example far/bracke.js: export const BUILT = [[-4225, 700, -3973, 1060]], SURVEYED = ['Bräcke, west of the outlines'];
// Such a file may export any of these lists, and nothing else (what only its houses need goes in buildings/districts/):
// for features/outskirts.js, x and z in m:
//   GONE     [x, z, m around]   no plain box here: the house is gone, or it is a second box for one
//   BUILT    [x0, z0, x1, z1]   here every house is a real one, so no plain box at all
//   ACROSS   [x, z, m around]   ... but this one, which stands across the edge of such an area
//   GARDENS  [x0, z0, x1, z1]   real homes with gardens stand here
//   HEDGED   [x0, z0, x1, z1]   far-hedges.json has the real hedges here: none are made up (pipeline/far_hedges.py)
//   HEDGES   [[x, z], ...]      hedges along these lines (pipeline/mapped_places.py, open_places.py)
//   FELLED   [x, z]             a tree of far-trees.bin that would stand in a street or a drive
//   PATHLESS [[x, z], ...]      no gravel path within this outline: YARDS has asphalt there, and a path would lie on top of it
//   WALKLESS [[x, z], ...]      nor a path of asphalt within this one: the ground of a place that covers it
//   BEDLESS  [[x, z], ...]      no bed of vegetables within this outline, though the data has them
//   MEADOWS  [[x, z], ...]      within this outline the ground has the colour of a meadow where the map has works or a building site
//   SURVEYED 'name'             a district of plot-edges.json with the real hedges: none are made up there
// for features/far-yards.js, as in far-yards-plan.js:
//   YARDS, PAVED, COURTS, GRAVEL   ground: asphalt, slabs, any colour, gravel
//   LAWNS [[x, z], ...]            mown grass, where the game's own ground beyond the map is wild gravel; as high as COURTS
//   STRIPS                         asphalt like YARDS, but higher, for under KERBS
//   LINES                          what is painted on the courts: any colour
//   BALLAST                        ground of any colour as COURTS, but so low that the beds of the tracks come out of it
//   ROWS, DECKS, BLOCKS, PLAY      rows of bays with cars, decks with such rows on them, blocks, and what one plays on
//   HEAPS                          heaps of gravel, chips or waste, and bushes, see heaps.js
//   SCRAP                          heaps of old iron and parts, the numbers as HEAPS, always with a list of colours, see heaps.js
//   QUAYS                          where a quay among the BLOCKS lies over the water of the map: there one may ride
//   TIMBER [x, z, long, wide, tall, turn]  stacks of planks, as BLOCKS
//   STONES [x, z, long, wide, tall, turn, colour]  paving stones on pallets, as BLOCKS
//   TUNNELS [x, z, long, wide, tall, turn, colour]  arches of film over beds on COURTS
//   TANKS [x, z, long, wide, turn, colour]  tanks that lie on saddles, m across
//   TRAILERS [x0, z0, x1, z1, colour]  for features/standing-lorries.js: trailers without a lorry, their rear end and their front (m)
//   LORRIES [x0, z0, x1, z1, cab, trailer]  the same of lorries in one piece, 10 m long; with the colour of a trailer behind it, 16.5 m
// for features/terrain-yards.js:
//   GOODS ['kind', x, z, turn, colour, long, wide]  one of its models (KINDS there), turned like a block; its size in m, or none for that of the model
// for features/far-yards.js again:
//   KERBS [x0, z0, x1, z1, n, full]  cars one behind the other at the kerb of a street of outskirts.js, or on YARDS and COURTS: middle of the first and last place (m), places, of a hundred taken. No lines; one place: where, and a point ahead of it
// for place.js, beside garden-bushes.json:
//   BUSHES   [x, z, wide]       leafy bushes, m; about as tall as wide, and none within 2.5 m of YARDS, PAVED or COURTS, nor where a way, a tree, a wall or a post is. A fourth item, 'wild': not a shrub of a garden: green, a few with white flowers, none with pink ones or red leaves
// for features/gardens.js:
//   PLOTS    [[x, z], [x, z]]   a row of allotments 8 m deep, from the middle of its one end to that of the other (as PLOT_ROWS in kortedala-allotments.js)
// One a line and by the alphabet: two branches that each add one do not meet.
const NAMES = new Set([
  'ACROSS',
  'BALLAST',
  'BEDLESS',
  'BLOCKS',
  'BUILT',
  'BUSHES',
  'COURTS',
  'DECKS',
  'FELLED',
  'GARDENS',
  'GONE',
  'GOODS',
  'GRAVEL',
  'HEAPS',
  'HEDGED',
  'HEDGES',
  'KERBS',
  'LAWNS',
  'LINES',
  'LORRIES',
  'MEADOWS',
  'PATHLESS',
  'PAVED',
  'PLAY',
  'PLOTS',
  'QUAYS',
  'ROWS',
  'SCRAP',
  'STONES',
  'STRIPS',
  'SURVEYED',
  'TANKS',
  'TIMBER',
  'TRAILERS',
  'TUNNELS',
  'WALKLESS',
  'YARDS',
]);
const FILES = Object.entries(import.meta.glob('./far/*.js', { eager: true }));
for (const [file, lists] of FILES) for (const name of Object.keys(lists)) if (!NAMES.has(name)) throw new Error(`${file}: nobody reads ${name}, see src/yards/far.js`);

/** The lists of that name, one for each place that has one: for what is drawn place by place. */
export const farByPlace = (name) => FILES.flatMap(([, lists]) => (lists[name] ? [lists[name]] : []));
/** m: how high the yards of far-yards.js lie above the ground as it is drawn. */
export const YARD = 0.12;

/** What all places have in the list of that name. */
export const far = (name) => farByPlace(name).flat();
