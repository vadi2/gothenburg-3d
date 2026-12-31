// What kind of house an outline on the map is, and how high it stands.
import { hash01 } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { CHURCH, PLAIN, WOOD, INDUSTRY, MODERN, LAMELLA, LANDSHOVDING, STONE, FLOOR } from './styles.js';
import { inside, signedArea, orient } from './shapes.js';
import { DISTRICTS } from '../ui/map/districts.js';
import { LOOKS, landshovdingTown, settleSuburbs } from './suburbs.js';

const HOUSES = new Set(['detached', 'house', 'semidetached_house', 'terrace', 'allotment_house', 'cabin', 'bungalow', 'farm']);
export const ROWS = new Set(['terrace', 'semidetached_house', 'house']);
const SHEDS = new Set(['garage', 'garages', 'shed', 'shelter', 'carport', 'hut', 'roof', 'kiosk', 'service', 'toilets', 'boathouse', 'greenhouse']);
export const TECHNICAL = new Set(['service', 'garage', 'garages']); // from 6 m up (a garage also over 100 m2) these are workshops, substations and halls; lower ones are outbuildings, see isLow()
// Outbuildings. Where nobody measured their height the data guesses 4 to 5 m; real ones are little taller than a door.
const LOW = new Set(['garage', 'garages', 'shed', 'hut', 'allotment_house', undefined, null]);
// Cottages: under 60 m2 the data's guess of two full storeys makes a tower. Row houses are narrow and really that tall.
const COTTAGES = new Set(['detached', 'house', 'allotment_house', 'cabin', undefined, null]);
// Haga between Södra Allégatan, Linnégatan, Skansberget and the church (metres, x east / y north): two and three storeys,
// where the data guesses six for lack of a height.
export const HAGA = [-830, -935, -785, -850, -357, -785, -357, -985, -430, -1110, -620, -1110, -720, -1060, -820, -1010];
// Inside the old moat (x, z) the rule was stone: no landshövdingehus with their wooden storeys there, however low a house is.
// Nor in Vasastaden, Lorensberg and by Heden, and no small wooden houses in any of them (STONE_TOWN, metres east and north): the city
// museum's conservation programme describes stone houses.
const OLD_TOWN = DISTRICTS.find(([name]) => name === 'Inom Vallgraven')[1];
const STONE_TOWN = [-600, 100, 340, 100, 620, -330, 860, -1040, 700, -1200, 330, -1400, -230, -1130, -230, -860, -600, -760];
const TOWN_HOUSE = 100; // m2: what is smaller is a kiosk or a shed in a yard
const LOW_FLOOR = 2.9; // m: floors as low as that are flats of after 1930, never an old stone house
const HUT_AREA = 60, GARDEN = 40; // m2; m from a house, where it is a garden shed or a cottage
const INDUSTRIAL = new Set(['industrial', 'warehouse', 'parking', 'transportation', 'hangar', 'manufacture', 'sports_centre', 'sports_hall', 'stadium', 'grandstand']);
export const ARENAS = new Set(['sports_centre', 'sports_hall', 'stadium', 'grandstand']); // one tall room, whatever the height
const CHURCHES = new Set(['church', 'cathedral', 'chapel']);
const OFFICES = new Set(['office', 'commercial', 'hospital', 'hotel', 'retail', 'supermarket']);
export const DWELLINGS = new Set(['apartments', 'residential', 'dormitory']);
const BLACK = '#000000'; // walls on the map: an office like that is a new one, as Lynk & Co (-1214,-426) and the foot of Gröna Skrapan (1590,267)
const FLATS = new Set([undefined, null, ...DWELLINGS]);

export function classify(b, h, area, dist) {
  const c = b.c;
  if (b.wa) { h = b.wh / 10; area = b.wa; } // a part of one building (pipeline/cut_levels.py): all parts are of the same kind
  if (b.look) return LOOKS[b.look].style;
  if (CHURCHES.has(c)) return CHURCH;
  if (TECHNICAL.has(c) && h >= 6 && h < 30 && area > (c === 'service' ? 28 : TOWN_HOUSE)) return area > TOWN_HOUSE || dist > 1400 ? INDUSTRY : LAMELLA; // a small one in the middle of town is a yard house
  if (SHEDS.has(c) || b.hut || area < 28) return PLAIN;
  if (HOUSES.has(c)) return WOOD;
  if (INDUSTRIAL.has(c)) return INDUSTRY;
  if (h > 27 && h < 60 && c && FLATS.has(c)) return LAMELLA; // homes have walls and windows, however high they are
  if (h > 27 || (OFFICES.has(c) && (area > 4000 || dist > 1500 || b.fc === BLACK))) return MODERN;
  if (FLATS.has(c)) {
    if (h > 4.5 && area > TOWN_HOUSE && inside(STONE_TOWN, b.r[0][0] / 10, b.r[0][1] / 10)) return STONE;
    if (h < 8.5) return area < 260 ? WOOD : LAMELLA;
    if (h < 12.6 && area < 2500 && !inside(OLD_TOWN, b.r[0][0] / 10, -b.r[0][1] / 10) && (dist < 1700 || landshovdingTown(b.r[0][0] / 10, b.r[0][1] / 10))) return LANDSHOVDING;
    if (h < 10.5 && area < 260) return WOOD; // a villa on a slope or with a high attic
    if (!b.wa && Math.abs(b.f) > 2 && isMeasured(b) && h < LOW_FLOOR * Math.abs(b.f)) return LAMELLA;
  }
  return dist < 1700 ? STONE : LAMELLA;
}

/** 0..1 by place, not by position in the list: a building keeps its looks when others are added or removed. */
export function chance(b) { return hash01(b.s ?? luckOf(b)); }
/** The number `s` that a house without one has by its place: for pieces that are to look like the whole. */
export function luckOf({ r: [at] }) { return Math.abs(at[0] * 31 + at[1] * 17 + at.length) % 1000003; }

/** Low outbuildings and cottages whose height is a guess. Written back at once: bridges, wires and shops ask how high a wall is. */
export function settleHeights(ctx, buildings) {
  let outbuildings = 0, cottages = 0, haga = 0, huts = 0;
  for (const b of buildings) if (b.e) b.e = b.h; // see isMeasured
  for (const b of buildings) if (b.fc === BLACK && !b.c && b.h > 60) b.c = 'commercial'; // not flats, which an outline without a use is taken for
  const homes = new Grid(GARDEN * 10);
  for (const b of buildings) if (HOUSES.has(b.c)) homes.insert(b, b.r[0][0], b.r[0][1], b.r[0][0], b.r[0][1]);
  const garden = ([x, y]) => homes.near(x, y, GARDEN * 10).some((o) => Math.abs(o.r[0][0] - x) < GARDEN * 10 && Math.abs(o.r[0][1] - y) < GARDEN * 10);
  const suburbs = settleSuburbs(buildings, chance);
  for (const b of buildings) {
    if (!b.g || b.mh || b.look) continue;
    const known = isMeasured(b);
    if (known && b.h >= 45) continue;
    if (b.h > 80 && FLATS.has(b.c) && inside(HAGA, b.r[0][0] / 10, b.r[0][1] / 10)) {
      // Small plots have low wooden houses, the others landshövdingehus.
      b.h = Math.round(Math.abs(signedArea(b.r[0])) / 100 < 200 ? 64 + 9 * chance(b) : 98 + 12 * chance(b));
      haga++;
      continue;
    }
    if (!(LOW.has(b.c) || COTTAGES.has(b.c))) continue;
    const rings = b.r.map((r, i) => orient(r, i === 0)), area = rings.reduce((a, r) => a + signedArea(r), 0);
    const style = classify(b, b.h / 10, area, Math.hypot(rings[0][0], rings[0][1])), j = chance(b);
    if (!b.c && !b.n && area < HUT_AREA && !garden(b.r[0])) { b.hut = 1; if (!known) b.h = Math.round(24 + 7 * j); huts++; }
    else if (known) continue;
    else if (isLow(b, style) || (!b.c && area < 28)) { b.h = Math.round(b.c === 'garage' || b.c === 'garages' ? 26 + 3 * j : 24 + 4 * j); outbuildings++; }
    else if (style === WOOD && area < 60 && COTTAGES.has(b.c)) { b.h = Math.round(28 + 6 * j); cottages++; }
  }
  Object.assign(ctx.stats, { outbuildings, cottages, haga, huts, suburbs });
}

/**
 * Houses mapped inside the outline of a whole block as well: both would stand in the same place, their walls flickering
 * through each other. Returns a map from index to true (lower than the block, so out of sight) or false (sticks out).
 */
export function nested(buildings) {
  const CELL = 500, cells = new Map(), out = new Map();
  const key = (x, y) => Math.floor(x / CELL) * 65536 + Math.floor(y / CELL);
  const skip = (b) => b.mh || b.open || b.c === 'stadium';
  buildings.forEach((b, i) => {
    if (skip(b)) return;
    const k = key(b.r[0][0], b.r[0][1]), list = cells.get(k);
    if (list) list.push(i); else cells.set(k, [i]);
  });
  buildings.forEach((b, bi) => {
    if (skip(b)) return;
    const o = b.r[0];
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < o.length; i += 2) { x0 = Math.min(x0, o[i]); x1 = Math.max(x1, o[i]); y0 = Math.min(y0, o[i + 1]); y1 = Math.max(y1, o[i + 1]); }
    if ((x1 - x0) * (y1 - y0) < 40000) return; // under 400 m2 there is no block to hide a house in
    for (let cx = Math.floor(x0 / CELL); cx <= Math.floor(x1 / CELL); cx++) for (let cy = Math.floor(y0 / CELL); cy <= Math.floor(y1 / CELL); cy++) {
      for (const i of cells.get(cx * 65536 + cy) ?? []) {
        const r = buildings[i].r[0], n = r.length;
        if (i === bi || r[0] < x0 - 2 || r[0] > x1 + 2 || r[1] < y0 - 2 || r[1] > y1 + 2) continue;
        // Half a metre behind the middle of each wall: is that inside the other building too?
        const turn = signedArea(r) > 0 ? 5 : -5;
        let hits = 0;
        for (let v = 0; v < n; v += 2) {
          const w = (v + 2) % n, dx = r[w] - r[v], dy = r[w + 1] - r[v + 1], L = Math.hypot(dx, dy) || 1;
          const x = (r[v] + r[w]) / 2 - (dy / L) * turn, y = (r[v + 1] + r[w + 1]) / 2 + (dx / L) * turn;
          if (inside(o, x, y) && !b.r.some((hole, q) => q && inside(hole, x, y))) hits++;
        }
        const all = hits * 2 === n, h = buildings[i].h;
        if (all && (h < b.h || (h === b.h && !(out.get(bi) === true)))) out.set(i, true);
        else if (hits * 4 >= n && !out.has(i) && !out.has(bi)) out.set(i, false);
      }
    }
  });
  return out;
}

/** Whether the facade is that of a landshövdingehus, stone house, lamella block, wooden house or church. */
export function isOldHouse(b) {
  const rings = b.r.map((r, i) => orient(r, i === 0)), area = rings.reduce((a, r) => a + signedArea(r), 0);
  const style = classify(b, b.h / 10, area, Math.hypot(rings[0][0], rings[0][1]));
  return (style >= LANDSHOVDING && style <= WOOD) || style === CHURCH;
}

/** Whether `h` is the height of the eaves as measured (pipeline/measure_heights.py), and no table in districts/ has put its own there since. */
export function isMeasured(b) { return !!b.e && b.e === b.h; }

/**
 * Floors in a house with its eaves that high: as many as somebody counted (b.f), or as houses round about have in that height (b.f below 0,
 * see pipeline/set_floors.py), or by the usual height of one. `drawn`: made by hand after a photograph, so an estimate says nothing about it.
 * `above`: metres of the house that stand set back on top of these walls. A landshövdingehus has three floors: a fourth one is its attic.
 */
export function storeys(b, eaves, style, drawn, above = 0) {
  const known = isMeasured(b) && b.f && (b.f > 0 || !drawn) && !(style === LANDSHOVDING && Math.abs(b.f) > 3);
  return Math.max(1, known ? Math.abs(b.f) - Math.round(above / FLOOR) : Math.round((eaves - 0.5) / FLOOR));
}

/** An outbuilding, with one door or doors for cars, whether its height was measured or not. A look may be made for one that is none: only those with `g` count then. */
export function isLow(b, style) { return !!b.hut || style === PLAIN && !b.mh && b.h < 60 && (LOW.has(b.c) ? !!b.g || !b.look : b.c === 'service' && !b.look); }
