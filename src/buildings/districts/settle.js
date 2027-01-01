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

const LONGEST = 300; // m from a corner of a house to its middle: none is as large as that
const known = new WeakMap(), asked = new WeakSet(); // of lists
let last, lastKnown; // the list of the last question and what is known of it: the next one is mostly about the same
/** Where the places of `list` are: [west, north, east, south], with room for a house, and from 16 on a grid of them. */
function spread(list) {
  const xs = list.map((line) => line[0]), zs = list.map((line) => line[1]);
  const grid = list.length < 16 ? null : new Grid(40);
  if (grid) for (const line of list) grid.insert(line, line[0] - 2, line[1] - 2, line[0] + 2, line[1] + 2);
  return { west: Math.min(...xs) - LONGEST, east: Math.max(...xs) + LONGEST, north: Math.min(...zs) - LONGEST, south: Math.max(...zs) + LONGEST, grid };
}
/** The line of `list`, [x, z, ...], that means the house with the ring `r`: its middle to within 2 m. */
export function houseAt(list, r) {
  let about = list === last ? lastKnown : known.get(list);
  if (!about && asked.has(list)) known.set(list, about = spread(list)); // most lists are asked about every house of the city. One made for a single question is not worth it
  last = list; lastKnown = about;
  if (!about) asked.add(list);
  else if (r[0] / 10 < about.west || r[0] / 10 > about.east || -r[1] / 10 < about.north || -r[1] / 10 > about.south) return undefined; // so for nearly all of them
  const [cx, cz] = boxMiddle(r), here = ([x, z]) => Math.abs(cx - x) < 2 && Math.abs(cz - z) < 2;
  return (about?.grid?.at(cx, cz) ?? list).find(here); // in the order of the list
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

const places = new WeakMap(); // of lists of houses: each by the middle of its box
/** The houses whose middle is within 2 m of (x, z), in the order of `buildings`, without going through the whole city. One whose outline a district has changed is found only if that left its middle about where it was. */
export function housesAt(buildings, x, z) {
  let found = places.get(buildings);
  if (found?.count !== buildings.length) {
    places.set(buildings, found = { count: buildings.length, grid: new Grid(40) });
    for (const b of buildings) { const [cx, cz] = boxMiddle(b.r[0]); found.grid.insert(b, cx - 2, cz - 2, cx + 2, cz + 2); }
  }
  return found.grid.at(x, z).filter((b) => { const [cx, cz] = boxMiddle(b.r[0]); return Math.abs(cx - x) < 2 && Math.abs(cz - z) < 2; });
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
