// The western end of Biskopsgården, x -5005 to -4500, z -1000 to 300: the terraces of Erik Väderhatts gata, the towers, the horseshoe round Helge Zimdahls gata, and the works in the south.
// Outlines and heights: pipeline/biskopsgarden-west.json. Walls and balconies are read off the photos in two reports of the city, the roofs off its aerial photo of 2025. What is seen and what is guessed: docs/reference/biskopsgarden.md.
import { INDUSTRY, LAMELLA, PLAIN } from '../styles.js';
import { slab, hipped, tiled, box, high, low, hall, garages, of } from './biskopsgarden.js';
import { facing } from '../openings.js';
import { inside } from '../shapes.js';
import { boxMiddle, houseAt, nameLooks, settleHouses } from './settle.js';

const WEST = [-1, 0], SOUTH = [0, -1];
const YELLOW = ['#c9ab74', '#c3a56f'], RED = ['#9a5a45', '#945541'], WHITE = ['#e4e2da', '#dedbd1'], CREAM = ['#e8dfc6'], BLUE = ['#8fa9bd', '#97afc0'], BRICKS = { brick: 1 };
const NAVY = '#2f3b4d', BLACK = '#33363a', FROST = '#eceeec', TILES = '#c0714f';
const railed = (cols, to, every = 3) => ({ cols: [cols], every, from: 1, min: 9, to });

/** Lund & Valentin's towers on Blåsvädersgatan: plates half pale, half ochre, glazed balconies. */
const plates = (x, z, felt) => [x, z, high(['#dcdcd6'], felt, { fields: { col: '#d3ae5d', at: [[0.5, 1]] }, glazed: 1, balcony: railed(FROST, undefined, 2), works: [box(x, z, [1, 0], 6, 5, 2.6, 'dark')] })];
/** Klang's two: cream, plain. */
const cream = (x, z) => [x, z, high(CREAM, '#5f676b', { balcony: railed('#e9e4d2', SOUTH), works: [box(x, z, [1, 0], 7, 5, 2.6, 'dark')] })];
/** Eleven white towers under green sheet, so nearly flat that they are drawn flat; navy balconies in the south, the lift house north of the middle. */
const green = ([x, z]) => [x, z, high(WHITE, '#7fb09f', { balcony: { cols: [NAVY], every: 2, from: 0, min: 9, to: SOUTH }, works: [box(x, z - 3, [1, 0], 6, 4, 2.6, 'dark')] })];
const point = hipped(BLUE, '#74868f', { pitch: 0.36, balcony: railed(FROST, SOUTH) });
const inner = (to) => slab(RED, '#535b61', { ...BRICKS, tiles: 1, to }), outer = (to) => slab(WHITE, '#565e64', { tiles: 1, to });

const WORKS = { style: INDUSTRY, walls: ['#c9ccca', '#b9bdbd', '#dcdcd6', '#a08372', '#8f9aa1', '#c6b48f'], roof: 'flat' };
// Roofs of works and shops as `works` (roof-works.js), traced on the aerial photo; how high they rise is a guess.
/** Six teeth side by side, darker to the east, a pale gutter between them. */
const TEETH = [{ at: [-4731.2, -583.9, -4738.7, -560.9, -4704.8, -550, -4697.4, -573], skin: ['dark', 'soot'], walls: 0.7, rise: 1.7, rows: 6, fill: 0.93 }];
/** Two wide roofs with a ridge each, one cream and one grey, a flat strip beside them and a flat part in the north-east, and a low green roof along the street. */
const WIDE = [
  { at: [-4884.6, -137.9, -4880.9, -136.4, -4894.7, -98.6, -4898.2, -100.2], skin: 'dark', walls: 0.05 },
  { at: [-4880.8, -136.6, -4900.6, -81.3, -4878.9, -73.4, -4859, -128.1], skin: ['drab', 'stone'], walls: 0.4, rise: 1.4 },
  { at: [-4859, -128.1, -4877.5, -76.8, -4858.6, -69.9, -4840.3, -120.7], skin: ['zinc', 'steel'], walls: 0.4, rise: 1.4 },
  { at: [-4840.3, -120.7, -4828.4, -116, -4834.1, -100.3, -4845.5, -104.5], skin: 'slate', walls: 0.3 },
  { at: [-4878.7, -73, -4860.1, -66, -4858.6, -69.9, -4877.5, -76.8], skin: 'verdigris', walls: 0.2, rise: 0.8, ridge: 1 },
];
/** A storey for plant in the shape of an L on a roof of felt. */
const PLANT = [{ at: [-4740, 176.6, -4718.4, 176.6, -4718.4, 183.4, -4740, 183.4], skin: 'tarred', walls: 2.6 }, { at: [-4736.2, 183.4, -4729.4, 183.4, -4729.4, 201.4, -4736.2, 201.4], skin: 'tarred', walls: 2.6 }];

const { LOOKS: BIG, named: HOUSES } = nameLooks('biskopWest', [
  plates(-4583.6, -879.8, '#5f686c'), plates(-4550.3, -845.6, '#dfe2e0'), plates(-4544.8, -797.7, '#dfe2e0'), plates(-4544.6, -752.7, '#5f686c'), plates(-4548.2, -707.3, '#5f686c'),
  cream(-4686.1, -921.2), cream(-4637.4, -909.8),
  ...[[-4513.6, -591.1], [-4651.5, -579.5], [-4532.3, -545.2], [-4677.9, -539.2], [-4554.5, -503.3], [-4689.7, -495.9], [-4582.9, -463.2], [-4698.9, -451.8], [-4609.9, -424.4], [-4698.1, -405.6], [-4642.1, -387.6]].map(green),
  // Three slabs of brick by the school
  [-4632.5, -663.5, tiled(RED, TILES, { ...BRICKS, roof: 'gabled', balcony: railed(BLACK, WEST) })],
  [-4693.7, -877, tiled(YELLOW, TILES, { ...BRICKS, balcony: railed(FROST, SOUTH) })],
  [-4607.3, -783.2, tiled(YELLOW, '#96705f', { ...BRICKS, balcony: { ...railed(FROST), court: 1, min: 14 } })],
  // Ryaskolan and what belongs to it
  [-4688.2, -810.9, low(RED, '#6a7176', 'flat', BRICKS)],
  [-4656, -733.1, low(RED, '#5f6b74', 'flat', BRICKS)], [-4682.4, -670.6, low(RED, '#4f5a63', 'hipped', { ...BRICKS, pitch: 0.25 })],
  [-4701.1, -730.3, { ...hall('#94594a', '#4f5a63', 'gabled'), brick: 1 }],
  [-4718.1, -567, low(WHITE, '#a39e97', 'flat', { noPlant: 1, works: TEETH })], // shops by the roundabout, under black felt
  [-4864.4, -102, { ...WORKS, walls: ['#c9ccca'], noPlant: 1, works: WIDE }], [-4717.9, 190, { ...WORKS, walls: ['#dcdcd6'], noPlant: 1, felt: '#6d7780', works: PLANT }],
  [-4655.8, -818.6, { ...hall('#94594a', '#d3d7d5'), brick: 1 }],
  [-4563, -653.7, low(YELLOW, TILES, 'gabled', { ...BRICKS, tiles: 1 })], [-4572.2, -640, low(YELLOW, TILES, 'gabled', { ...BRICKS, tiles: 1 })],
  // Helge Zimdahls gata: four floors in blue plaster, slabs of three between them; the low houses at the southern ends of the north-western four
  ...of(point, [[-4788.8, -408.4], [-4768.5, -318.1], [-4698.7, -255.1], [-4590.5, -248.6], [-4507.4, -309.6]]),
  [-4760.8, -367.1, inner(WEST)], ...of(inner(SOUTH), [[-4722.2, -299.6], [-4643.8, -268.4], [-4559.1, -294.1]]),
  [-4802.7, -359.1, outer(WEST)], ...of(outer(SOUTH), [[-4751.6, -268], [-4648.3, -225.5], [-4535.1, -257.9]]),
  ...of(slab(WHITE, '#4f585f', { to: WEST }), [[-4765.8, -516.4], [-4725.7, -516.1], [-4795.8, -455.4], [-4750.2, -442.7]]),
  ...of(low(WHITE, '#b0675c'), [[-4732.5, -483.7], [-4756.7, -410.3]]),
  [-4520.4, -472.8, low(YELLOW, '#a97f70', 'gabled', { ...BRICKS, tiles: 1 })],
  [-4730.3, -173.2, low(WHITE, '#57646c')],
  ...of(garages(), [[-4825.4, -414.4], [-4797.9, -238.6], [-4522.9, -201.1], [-4548.2, -188], [-4575.4, -178.4], [-4557, -453.1]]),
]);

// The homes of Erik Väderhatts gata, two floors, 5.5 m wide: brick below and boards above, or all in one, every owner another colour. North is the side of the lane and the garages, south that of the gardens.
const UNIT = 5.5, LANE = [-0.15, 0.99], GARDEN = [0.15, -0.99];
const turned = (parts) => parts.map((p) => ({ ...p, u: UNIT - p.u - p.w }));
const DOORS = { lane: 0.6 + 0.95 / 2, garden: 3.6 + 0.9 / 2 }; // where the middle of a door is
/** `lane`, `garden`: 1 with that front the other way round; `garden` 2 without its door, where an annexe stands before it. */
const home = ([wall, boards, door, brick, up], lane, garden) => {
  const upper = boards ? [{ board: boards, raised: 1, u: 0.1, w: 5.3, y: [2.65, 5] }] : [];
  const north = [...upper, { door, u: 0.6, w: 0.95, over: 1 }, { win: 2, u: 2.6, w: 1.8, y: [1, 2.15] }, { win: 1, u: 0.7, w: 0.9, y: [3.5, 4.6] }, { win: 2, u: 2.6, w: 1.8, y: [3.4, 4.6] }];
  const south = [...upper, { win: 3, u: 0.5, w: 2.6, y: [0.7, 2.2] }, ...(garden === 2 ? [] : [{ door: '#dcd9cf', u: 3.6, w: 0.9, glass: 1 }]), { win: 2, u: 3.3, w: 1.6, y: [3.4, 4.6] },
    ...(up ? [{ balcony: up, u: 0.3, w: 2.9, y: 2.75, deep: 1.1 }, { win: 2, u: 0.8, w: 1.9, y: [2.9, 4.7] }] : [{ win: 2, u: 0.7, w: 1.9, y: [3.4, 4.6] }])];
  return { style: LAMELLA, seed: 6, walls: [wall], ...(brick && BRICKS), blind: 1, plain: 1, lights: 0, sober: 1, roof: 'gabled', pitch: 0.42, ridge: [0.99, 0.15], ...(lane && { stack: 0 }),
    terrace: { unit: UNIT, white: '#ecebe5', alike: 1, fronts: [{ to: LANE, parts: lane ? turned(north) : north }, { to: GARDEN, parts: garden === 1 ? turned(south) : south }] } };
};
const OWNERS = [
  ['#a2604a', '#e6e3d9', '#4b5d6b', 1], ['#a2604a', '#7a4a37', '#e4e1d8', 1, '#e6e3d9'], ['#e2dccb', '', '#6a3f32', 0], ['#a2604a', '#d9c28a', '#5d4636', 1],
  ['#c5a874', '#8c9aa3', '#e4e1d8', 1, '#dddbd3'], ['#a2604a', '#9c4b3c', '#e4e1d8', 1], ['#dfd3ae', '#e9e6dc', '#46604f', 0, '#e9e6dc'], ['#c5a874', '#5e6a63', '#cfccc2', 1],
];
/** The way the lanes lie from their garages: the rows turn along the hill. */
const TURNS = [[-1000, -0.5, 0.87], [-660, 0, 1], [-515, 0.3, 0.95]]; // from this z on, [east, north]
const GARAGE = { style: PLAIN, plain: 1, walls: ['#7f3f31', '#d9d5c8', '#8a949a'], roof: 'flat', noPlant: 1 };
/** Works with solar cells on the roof, seen in the aerial photo: [middle of the house, fields as `solar` in suburbs.js has them]. */
const CELLS = [
  [-4808, 10, [[-4819.7, 7.2, -4804.5, 12.6, 12], [-4803.3, 13.1, -4788.3, 18.3, 11.6]]],
  [-4894, -31, [[-4887.4, -49.4, -4889, -44.9, 9, 0.7], [-4889.9, -42.5, -4891.8, -36.9, 9, 0.7], [-4893, -34, -4896.7, -23, 8, 0.7]]], // too low for a parapet: the roof lies higher
  [-4978, -114, [[-4975.9, -126.6, -4975.9, -112.8, 1.7], [-4972.2, -126.6, -4972.2, -112.8, 1.7]]],
];
export const LOOKS = {
  ...BIG,
  // Works and shops: walls by lot, since no photo shows them; the roofs keep the colour they have in the aerial photo
  biskopWorks: WORKS, ...Object.fromEntries(CELLS.map(([, , at], i) => [`biskopCells${i}`, { ...WORKS, noPlant: 1, solar: { at } }])),
  // Garages in pairs before those homes, doors to the lane; a store squeezed in behind one has a small door on a free side
  ...Object.fromEntries(TURNS.map(([, x, y], i) => [`vaderhattGarage${i}`, { ...GARAGE, gates: [x, y] }])), vaderhattStore: GARAGE,
  // Two homes each, east of the towers, and the garages between them
  biskopTwin: { style: LAMELLA, walls: YELLOW, ...BRICKS, plain: 1, roof: 'gabled', pitch: 0.42, tiles: 1, sober: 1 },
  biskopTwinGarage: { style: PLAIN, plain: 1, walls: ['#ddd9cc'], roof: 'flat', noPlant: 1, gates: [-0.8, 0.6] },
  ...Object.fromEntries(OWNERS.flatMap((o, i) => [0, 1].flatMap((lane) => [0, 1, 2].map((garden) => [`vaderhatt${i}${lane}${garden}`, home(o, lane, garden)])))),
};

/** Is there room to walk out of the wall of `b` that faces `to`, `part` of the way along it (its middle, or where a door is)? As the test city-sense asks it. */
function freeBefore(b, others, to, part) {
  const r = b.r[0], n = r.length, i = facing(r, to), k = (i + 2) % n, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], L = Math.hypot(dx, dy);
  const x = r[i] + dx * part, y = r[i + 1] + dy * part;
  return ![2.5, 6, 10, 15, 20].some((d) => others.some((o) => o !== b && inside(o.r[0], x + (dy / L) * d, y - (dx / L) * d)));
}

export function settle(buildings) {
  let found = settleHouses(buildings, HOUSES, LOOKS);
  const homes = [], here = [];
  for (const b of buildings) {
    const x0 = b.r[0][0];
    if (x0 > -44950 || x0 < -50600) continue;
    const [x, z] = boxMiddle(b.r[0]);
    if (x > -4500 || z < -1000 || z > 300) continue;
    here.push(b);
    if (!b.look) {
      if (b.c === 'terrace') homes.push([x, z, b]);
      b.look = { garage: x < -4735 ? `vaderhattGarage${TURNS.findLastIndex((t) => z > t[0])}` : 'biskopTwinGarage', semidetached_house: 'biskopTwin' }[b.c] ?? (z > -215 && b.h >= 34 ? 'biskopWorks' : undefined);
      const cells = b.look === 'biskopWorks' ? CELLS.indexOf(houseAt(CELLS, b.r[0])) : -1;
      if (cells >= 0) b.look = `biskopCells${cells}`;
      if (b.look) found++;
    }
    if (LOOKS[b.look]) b.rs = LOOKS[b.look].roof; // as in the photo; the map has none
  }
  for (const b of here) if (/^vaderhattGarage/.test(b.look) && !freeBefore(b, here, LOOKS[b.look].gates, 0.5)) { b.look = 'vaderhattStore'; b.c = 'shed'; }
  // Two homes share a chimney: along a row every other one is the mirror image of the one before, unless a garage or an annexe stands before its door.
  const ends = [], way = (b, to, at, first) => [first, 1 - first].find((m) => freeBefore(b, here, to, (m ? UNIT - at : at) / UNIT));
  for (const [x, z, b] of homes.sort((p, q) => p[0] - q[0])) {
    let row = ends.find((e) => Math.hypot(e.x - x, e.z - z) < 7.5);
    if (row) row.mirrored = 1 - row.mirrored; else ends.push(row = { mirrored: 0 });
    Object.assign(row, { x, z });
    const owner = Math.floor((((x * 0.618 + z * 0.37) % 1) + 1) % 1 * OWNERS.length);
    b.look = `vaderhatt${owner}${way(b, LANE, DOORS.lane, row.mirrored) ?? row.mirrored}${way(b, GARDEN, DOORS.garden, row.mirrored) ?? 2}`;
    found++;
  }
  return found;
}
