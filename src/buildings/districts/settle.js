// For districts listed house by house: [x east, z south, look, height in decimetres where the map only guesses it, 1 to use that height even so, colour of the roof, floors counted on a photo],
// x and z the middle of the box around the house, in metres.
import { Grid } from '../../core/spatial.js';
import { LAMELLA, PLAIN } from '../styles.js';

/** The middle of the box around the ring `r`, x east and z south in metres. */
export function boxMiddle(r) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); y0 = Math.min(y0, r[i + 1]); y1 = Math.max(y1, r[i + 1]); }
  return [(x0 + x1) / 20, -(y0 + y1) / 20];
}

/** Do these two places, [x, z, ...], mean the same house? To within 2 m. */
const same = ([ax, az], [bx, bz]) => Math.abs(ax - bx) < 2 && Math.abs(az - bz) < 2;
const put = (grid, item, [x, z]) => grid.insert(item, x - 2, z - 2, x + 2, z + 2);

const LONGEST = 300; // m from a corner of a house to its middle: none is as large as that
const known = new WeakMap(); // of lists: what spread() says, or null after the first question
/** Where the places of `list` are: the box around them, with room for a house, and a grid of them. */
function spread(list) {
  const xs = list.map((line) => line[0]), zs = list.map((line) => line[1]), grid = new Grid(40);
  for (const line of list) put(grid, line, line);
  return { west: Math.min(...xs) - LONGEST, east: Math.max(...xs) + LONGEST, north: Math.min(...zs) - LONGEST, south: Math.max(...zs) + LONGEST, grid };
}
/** The line of `list`, [x, z, ...], that means the house with the ring `r`: its middle to within 2 m. The first, if several do. */
export function houseAt(list, r) {
  let about = known.get(list);
  if (about === undefined) known.set(list, null); // most lists are asked about every house of the city. One made for a single question is not worth more
  else if (about === null) known.set(list, about = spread(list));
  if (about) {
    const x = r[0] / 10, z = -r[1] / 10;
    if (x < about.west || x > about.east || z < about.north || z > about.south) return undefined; // so for nearly all of them
  }
  const middle = boxMiddle(r);
  return (about ? about.grid.at(...middle) : list).find((line) => same(middle, line));
}

/** Orange tiles that have weathered to brown. */
export const WEATHERED = { felt: '#a9826f', clay: [0.82, 0.8], tiles: 1, pitch: 0.34 };
/** Brick chimneys beside the ridge: `at` parts of its length from west to east, `off` as in suburbs.js. */
export const chimneys = (off, ...at) => [{ at, off, size: [0.55, 0.4], up: 1.1, col: '#8a5846' }];

/** For a list with the look itself in each line: the table of looks (equal ones share a name: `prefix0`, `prefix1` ...) and the list with names. */
export function nameLooks(prefix, houses) {
  const kinds = [...new Set(houses.map((h) => JSON.stringify(h[2])))];
  return {
    LOOKS: Object.fromEntries(kinds.map((k, i) => [prefix + i, JSON.parse(k)])),
    named: houses.map(([x, z, look, ...rest]) => [x, z, prefix + kinds.indexOf(JSON.stringify(look)), ...rest]),
  };
}

/** One look for all these places. */
export const all = (look, places) => places.map((p) => [...p, look]);

/** Lines [x, z, look] of houses with `n` floors, counted on a photo. */
export const floors = (n, houses) => houses.map((h) => [...h, undefined, undefined, undefined, n]);

export const FELT = '#5b6a75';
/** A look with a flat roof of felt and plain rendered walls. */
export const flat = (wall, felt = FELT, more = {}) => ({ style: LAMELLA, walls: [].concat(wall), plain: 1, stack: 0, lights: 0, sober: 1, roof: 'flat', felt, cap: '#d5d6d2', board: 0.3, noPlant: 1, grounded: 1, ...more });
/** The look of a shed or garage; markStores() gives it its doors. */
export const store = (wall, felt = FELT) => ({ style: PLAIN, walls: [wall], roof: 'flat', felt, cap: felt, rim: 0.08, board: 0.15, noPlant: 1 });
/** Sheds of a measured height count as outbuildings only with `hut`, else they get no doors: isLow() in ../classify.js. */
export function markStores(buildings, looks) {
  for (const b of buildings) if (looks[b.look]?.rim) b.hut = 1;
}

/** The middle of a house as the districts list it. One that ends at the edge of the map (pipeline/far_layers.py) keeps that of its whole outline. */
const middleOf = (b) => b.whole ?? boxMiddle(b.r[0]);
const places = new WeakMap(); // of lists of houses: each by the middle of its box
/** The houses whose middle is within 2 m of (x, z), in the order of `buildings`, without going through the whole city. One whose outline a district has changed is found only if that left its middle about where it was. */
export function housesAt(buildings, x, z) {
  let found = places.get(buildings);
  if (found?.count !== buildings.length) {
    places.set(buildings, found = { count: buildings.length, grid: new Grid(40) });
    for (const b of buildings) put(found.grid, b, middleOf(b));
  }
  return found.grid.at(x, z).filter((b) => same(middleOf(b), [x, z]));
}
/** All districts have been through the list: it need not stay in memory. */
export const forgetPlaces = (buildings) => places.delete(buildings);

/** Sets look, height and colour of the roof of the listed `houses`. `looks`: the district's table. Returns how many were found. */
export function settleHouses(buildings, houses, looks) {
  let found = 0;
  for (const house of houses) for (const b of housesAt(buildings, house[0], house[1])) { // hundreds of districts ask
    if (b.mh || b.look) continue; // of two lines for one house the first counts
    const look = looks[house[2]];
    b.look = house[2]; found++;
    if (house[3] && (b.g || house[4])) b.h = house[3];
    if (house[5] ?? look.felt) b.rc = house[5] ?? look.felt; // the map's colour is read off a sunlit roof
    if (look.roof === 'flat') b.rs = 'flat';
    if (house[6]) b.f = house[6];
  }
  return found;
}

/** Gives the listed houses that hang in the air (`mh`) their look, if it has `hangs`: settleHouses() leaves them out. */
export function settleRaised(buildings, houses, looks) {
  const raised = houses.filter(([, , look]) => looks[look].hangs);
  for (const b of buildings) if (b.mh && !b.look) b.look = houseAt(raised, b.r[0])?.[2];
}

/** Flat roofs with a `deck` keep that colour: the layer 'roofs' took a shadow or a lift house for some. `only`: for the looks whose names match. */
export function keepDecks(buildings, looks, only = /./) {
  for (const b of buildings) if (only.test(b.look) && looks[b.look]?.deck) b.rc = undefined;
}
