// Norra Biskopsgården by the pond Svarte mosse, x -4810 to -4500, z -2540 to -1500: the eight closed yards of 1957 and 1958, the wooden rows of Solvädersbyn, about 1990, and what stands between them.
// Outlines and eaves come from pipeline/beyond_edge.py. The yards and the rows: two photos in the city's report on Biskopsgården's heritage (2020). Roofs, porches and garages: the city's photo of 2025 (CC0).
// The water tower among the rows is src/features/landmarks/blue-spider.js. docs/reference/svarte-mosse.md.
import { BAY, INDUSTRY, LAMELLA, WOOD } from '../styles.js';
import { boxMiddle, houseAt, nameLooks, settleHouses } from './settle.js';
import { houseFrame } from '../gables.js';
import { giveDoors } from './entrances.js';
import { DOORS } from './svarte-mosse-doors.js';
import { settleTops } from './svarte-mosse-tops.js';

const WHITE = ['#e4e2da', '#dedbd1'], BRICK = ['#6b4238', '#664036'], SLATE = '#454d54', TILES = '#968c89', RED_TILES = '#94766b', ORANGE = '#cf7748';
const SUN = [0.7, -1]; // [east, north]: walls to the south and to the east, as the yards lie
const RAILS = { cols: ['#e9e9e5'], screen: '#c4c8c9', every: 3, from: 1, min: 14 };
/** Four floors of dark red brick round a yard, white balconies on every front to the south and the east, one low roof of dark sheet all the way round. */
const yard = { style: LAMELLA, walls: BRICK, brick: 1, roof: 'hipped', sheet: SLATE, tiles: 1, pitch: 0.3, stack: 0, balcony: [{ ...RAILS, to: SUN, both: 1 }, { ...RAILS, hole: 1, to: SUN }] };
/** The one whose eastern wing has them towards the yard instead. */
const yardWest = { ...yard, balcony: [{ ...RAILS, to: [0, -1], both: 1 }, { ...RAILS, hole: 1, to: SUN }, { ...RAILS, hole: 1, to: [-1, 0] }] };
/** Homes of upright boards nearly down to the ground, white windows, one up in the middle of each gable, steep tiles: read off the picture in the city's report. */
const SASH = '#eceae4';
const row = (wall, tiles) => ({ style: WOOD, walls: [wall], roof: 'gabled', tiles: 1, felt: tiles, pitch: 0.85, steep: 1, corners: '#f0efe9', plain: 1, stack: 0, lights: 0,
  casements: { frame: SASH, trim: '#f0efe9', door: '#e3e1da', leaves: 1, every: 3.2, pair: 0, w: 1.3, h: 1.2, sill: 0.9, cross: 0, attic: [1.5, 1.15], lift: 0.1, foot: '#8d8c88', boards: [0.2, 1.5] } });
const HOME = 9.6, BESIDE = 1.3, WAY = 0.7, GUTTER = 3, EAVES = 32, TALL = 45; // m of a row for each home, about; m from the side of a shed to the middle of a door, as wished and at least; dm: the survey measures the gutter, which hangs lower than the top of the wall; and no wall is lower than this, where the ground beside it made it so; and from this height on a row has two floors under the roof: the roofs of its sheds are 3 m lower, those of the others as low as its own
const low = (walls, felt, roof = 'flat', more = {}) => ({ style: LAMELLA, walls, roof, plain: 1, ...(roof === 'flat' || more.tiles ? { felt } : { sheet: felt, pitch: 0.3 }), ...more });
const garages = (sheet, gates) => ({ style: INDUSTRY, walls: ['#b9b4a6'], roof: 'gabled', sheet, pitch: 0.12, gates });
const of = (look, places) => places.map(([x, z]) => [x, z, look]);
const shed = (wall) => ({ style: WOOD, walls: [wall], roof: 'gabled', tiles: 1, felt: TILES, pitch: 0.6, steep: 1, plain: 1, blind: 'boards', gable: wall, corners: '#f0efe9' });
const SURVEYED = [[-4574.1, -1726], [-4536.6, -1780.8], [-4708.6, -1700.7], [-4752.6, -1612.3]];
const HUTS = [[-4681.9, -1790], [-4701.5, -1843.4], [-4703.6, -1819.8], [-4712.1, -1818.7], [-4600.4, -1794.2], [-4586.7, -1791.4], [-4687, -1791.1], [-4688, -1721.2], [-4602.8, -1718.4], [-4702.7, -1709.7], [-4619.5, -1709], [-4525.2, -1706.4], [-4617.7, -1664.9], [-4710.2, -1656], [-4696.8, -1653.2], [-4641.1, -1638.4], [-4716.6, -1628.5]];
/** Rows whose tiles are grey-brown in the photo of 2025; those of the others are redder. */
const GREY = [[-4706.2, -1879], [-4670.6, -1864.3], [-4713, -1857.8], [-4645.9, -1854.2], [-4627, -1848.4], [-4572.6, -1828.3], [-4539.5, -1816.8], [-4529.2, -1795.3], [-4555.9, -1780.1], [-4529.4, -1773.4], [-4559.9, -1755], [-4532.9, -1751], [-4741.7, -1739.5], [-4711.6, -1737.3], [-4536.7, -1728.6], [-4580.3, -1657], [-4557.2, -1650.2], [-4571, -1634.3], [-4580.9, -1614.2], [-4752.1, -1604.9], [-4628.1, -1602.1], [-4603.8, -1599.2], [-4728.4, -1598.6], [-4688.9, -1587.7]];
/** Rows on a slope, each home a step below the next: the middle of the row, and of its homes. Cut in pipeline/blocks/solvadersbyn.py. */
const STEPS = [
  [[-4706.2, -1879], [[-4696.6, -1877.5], [-4706.3, -1879], [-4715.9, -1880.5]]],
  [[-4713, -1857.8], [[-4703.3, -1856.7], [-4713, -1857.8], [-4722.7, -1859]]],
  [[-4616.2, -1759.6], [[-4613.9, -1770.2], [-4616.2, -1759.6], [-4618.5, -1749]]],
  [[-4711.6, -1737.3], [[-4705.9, -1737.1], [-4717.4, -1737.6]]],
  [[-4738.8, -1710.8], [[-4737.6, -1720.8], [-4738.8, -1710.8], [-4739.9, -1700.9]]],
  [[-4643.7, -1658.2], [[-4642.1, -1662.7], [-4645.1, -1653.6]]],
  [[-4612.9, -1646.3], [[-4611.4, -1650.8], [-4614.4, -1641.8]]],
  [[-4621.1, -1621.8], [[-4619.6, -1626.2], [-4622.6, -1617.3]]],
  [[-4697.5, -1614], [[-4698.7, -1608.5], [-4696.3, -1619.6]]],
  [[-4752.1, -1604.9], [[-4747.2, -1603.5], [-4757.1, -1606.3]]],
  [[-4728.4, -1598.6], [[-4723.8, -1597.6], [-4733.1, -1599.7]]],
];
/** The uppermost home of the row at (-4713, -1857.8) is dug into its slope: the roof of its shed, 3 m below its own, says where the floor is. In the game, m. */
export const FLOORS = [[-4722.7, -1859, 74.2]];
const PAINTS = ['#e9e8e2', '#e7dfb9', '#e9e8e2', '#dfe6ea', '#e7dfb9'];

// Middle of each house (x east, z south, metres) and its look.
export const { LOOKS, named: HOUSES } = nameLooks('mosse', [
  ...of(yard, [[-4521.5, -2344.5], [-4666.1, -2299.7], [-4707.1, -2185.6], [-4553, -2081.3], [-4682.4, -2062.3], [-4669.6, -1956.8], [-4557.6, -1927]]).map((h) => [...h, 0, 0, undefined, 4]),
  [-4541.1, -2231, yardWest, 0, 0, undefined, 4],
  [-4636.1, -2528.8, { style: LAMELLA, walls: WHITE, roof: 'gabled', sheet: '#6f7878', pitch: 0.2, balcony: { cols: ['#e6e6e2'], every: 4, from: 1, min: 14, to: [0, -1] } }],
  // Solvädersbyn: one colour for a house, white and pale yellow the most
  ...[[-4706.3, -1879], [-4670.6, -1864.3], [-4713, -1857.8], [-4645.9, -1854.2], [-4626.9, -1848.5], [-4675.2, -1843.2], [-4602.7, -1839], [-4572.5, -1828.3], [-4630.9, -1822.1], [-4676.6, -1819], [-4605.4, -1818.4], [-4539.5, -1816.8], [-4574.3, -1805.7], [-4656.4, -1799], [-4632.2, -1796.3], [-4529.2, -1795.3], [-4555.9, -1780.2], [-4529.4, -1773.4], [-4657.1, -1769.2], [-4676.8, -1768], [-4634.9, -1767], [-4616.2, -1759.6], [-4583, -1757.9], [-4559.9, -1755], [-4532.9, -1751], [-4741.7, -1739.5], [-4711.6, -1737.3], [-4677.1, -1737.4], [-4588.7, -1732.7], [-4536.7, -1728.6], [-4624, -1728.3], [-4564, -1723.6], [-4654.1, -1712], [-4738.8, -1710.8], [-4714.8, -1695], [-4680.1, -1692.1], [-4655.8, -1685.9], [-4636, -1682.4], [-4742.6, -1680.2], [-4717.7, -1671.6], [-4683.9, -1666.3], [-4643.7, -1658.1], [-4580.3, -1657], [-4748, -1654.7], [-4557.2, -1650.2], [-4612.9, -1646.3], [-4670.3, -1640.6], [-4570.9, -1634.2], [-4753.9, -1631.4], [-4621.1, -1621.8], [-4580.9, -1614.2], [-4697.5, -1614.1], [-4668.5, -1606.1], [-4752.1, -1604.9], [-4628.1, -1602.1], [-4603.8, -1599.2], [-4728.4, -1598.6], [-4688.9, -1587.7]].flatMap(([x, z], i) => {
    const near = ([u, w]) => Math.hypot(u - x, w - z) < 1, look = row(PAINTS[(i * 3) % 5], GREY.some(near) ? TILES : RED_TILES);
    return (STEPS.find(([at]) => near(at))?.[1] ?? [[x, z]]).map((at) => [...at, look]);
  }),
  // Garages: ridged roofs of grey sheet in the north, orange tiles by the pond
  ...of(garages('#6f7a80', [1, 0]), [[-4677, -2474.7], [-4736.6, -2437.8], [-4683.6, -2436.2], [-4717.4, -2434.5], [-4648.2, -2423.3]]),
  ...of({ ...garages(undefined, [0, -1]), tiles: 1, felt: ORANGE, pitch: 0.3 }, [[-4792.4, -2194.9], [-4784.6, -2158.3], [-4790.6, -2121.7], [-4784.8, -2045.5]]),
  // Nurseries and a workshop
  [-4645.4, -2200.8, low(WHITE, '#d98a52', 'gabled', { tiles: 1, wings: 1, pitch: 0.35 })],
  [-4728.6, -2368.4, low(['#b98f7c'], '#6d6a68', 'gabled', { wings: 1, pitch: 0.25 })],
  ...of(low(['#b98f7c'], '#6b6660', 'gabled', { pitch: 0.12, fresh: 1, ridge: [0.175, 0.985] }), [[-4745.7, -1894.5], [-4748.6, -1878.2], [-4751.9, -1859.8]]), // three houses in a row, and the low roofs behind the entrances between them
  ...of(low(['#b98f7c'], '#67635e'), [[-4748.9, -1886.7], [-4751.8, -1870.4]]),
  [-4771.1, -2015.3, low(WHITE, '#b9c2c2')], [-4773.4, -1969.8, low(WHITE, '#b9c2c2')],
  [-4553.4, -1677.7, low(WHITE, '#b8c6ca')],
  ...[[-4536.6, -2256.2], [-4652.9, -1954.1]].map((at) => [...at, low(WHITE, '#7d8a80'), 28, 1]), // sheds in the yards, which the base map gives the height of the roofs round them
  // Sheds under tiles in the yards, and one of pale sheet
  ...of({ ...shed('#8a5a48'), felt: ORANGE }, [[-4523.4, -2240.7], [-4556, -2220.2], [-4542.8, -2101.8], [-4544.8, -2097.5], [-4561.8, -2057], [-4563.8, -2052.8]]),
  [-4670.9, -2056.3, { ...shed('#d3cbb9'), felt: undefined, tiles: undefined, sheet: '#cad2c6', pitch: 0.2 }],
  [-4580.9, -2469.8, low(['#d3cbb9'], '#5f6b70')],
  // Garden sheds which the survey has too, and huts with grey roofs on the car parks
  ...of(shed('#e4e2da'), SURVEYED),
  ...of({ ...shed('#8d8579'), felt: '#8b9294', pitch: 0.3 }, HUTS),
  // Homes of two floors by Solvädersgatan's end: dark flat roofs, a shed for each
  ...of(low(['#e2dcc8', '#dcd6c4'], '#5b6871', 'flat', { fresh: 1, noPlant: 1, cap: '#6b757b' }), [[-4550.6, -1553.2], [-4586.2, -1553], [-4522.4, -1546.6], [-4556, -1528.8], [-4622.1, -1523.8], [-4529.5, -1521.8], [-4596, -1516.5]]),
]);

/** The sheds in the gardens of the rows, by the lanes (pipeline/svarte-mosse-sheds.json); what colour each has is a guess. */
const GARDEN = Object.fromEntries(['#8a5a48', '#e4e2da', '#a89a86', '#e4e2da', '#dfd6b0'].map((wall, i) => [`mosseShed${i}`, { ...shed(wall), blind: undefined, casements: { frame: SASH, trim: '#f0efe9', door: wall === '#e4e2da' ? '#cfcdc5' : SASH, leaves: 1, w: 0, foot: '#8d8c88', boards: [0.12, 0.9] } }]));
Object.assign(LOOKS, GARDEN);

/** A small gable for each home of the row on both sides of the ridge, and a door on the side with the sheds, clear of them. `sheds`: their outlines, dm. */
function giveHomes(b, sheds) {
  const f = houseFrame(b.r[0]), long = f.hl / 5, homes = Math.round(long / HOME);
  const own = sheds.map((ring) => {
    const at = Array.from({ length: ring.length / 2 }, (_, i) => [((ring[i * 2] - f.cx) * f.ax + (ring[i * 2 + 1] - f.cy) * f.ay) / 10, ((ring[i * 2 + 1] - f.cy) * f.ax - (ring[i * 2] - f.cx) * f.ay) / 10]); // along the row and to the left of it
    const us = at.map(([u]) => u);
    return [Math.min(...us), at.reduce((sum, [, v]) => sum + v, 0) / at.length, Math.max(...us), Math.min(...at.map(([, v]) => Math.abs(v))) - f.hw / 10]; // from, side, to, and the gap to the wall
  }).filter(([from, v, to]) => to > -long / 2 && from < long / 2 && Math.abs(v) < f.hw / 10 + 7);
  const lefts = own.filter(([, v]) => v > 0).length, side = own.length ? (lefts * 2 >= own.length ? 1 : -1) : f.ax > 0 ? 1 : -1;
  const middles = Array.from({ length: homes }, (_, i) => ((i + 0.5) / homes - 0.5) * long);
  b.gables = middles.map((u) => `UD@${u.toFixed(1)}:3.4`).join(' ');
  if (b.h < TALL) b.h = Math.max(b.h + GUTTER, EAVES);
  else b.f = 2;
  if (b.e) b.e = b.h; // it stays a measured one: isMeasured()
  const bays = Math.floor(long / BAY[WOOD] + 0.25), middle = (k) => ((k + 0.5) / bays - 0.5) * long; // a door stands in the middle of a bay
  const free = (u, on) => Math.min(BESIDE, ...own.filter(([, v, , gap]) => v * on > 0 && gap < 2).map(([from, , to]) => Math.max(from - u, u - to)));
  b.doors = middles.flatMap((home) => {
    const near = Array.from({ length: bays }, (_, k) => middle(k)).filter((u) => Math.abs(u - home) < HOME / 2 - 0.6);
    const best = (on) => near.toSorted((p, q) => free(q, on) - free(p, on) || Math.abs(p - home) - Math.abs(q - home))[0] ?? home;
    const on = free(best(side), side) < WAY && free(best(-side), -side) >= WAY ? -side : side; // no way in between the sheds: from the garden
    const [x, y] = f.at(best(on) * 10, on * f.hw);
    return [x / 10, -y / 10];
  });
}

export function settle(buildings) {
  let sheds = 0;
  const here = buildings.filter((b) => { const [x, z] = boxMiddle(b.r[0]); return x > -4760 && x < -4500 && z > -1865 && z < -1580; });
  for (const b of here) if (b.c === 'shed') { b.look = `mosseShed${(sheds++ * 3) % 5}`; b.rc = TILES; }
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (LOOKS[b.look]) b.rs = LOOKS[b.look].roof; // read off the photo
  const small = here.filter((b) => !LOOKS[b.look]?.casements?.attic).map((b) => b.r[0]);
  for (const b of buildings) if (LOOKS[b.look]?.casements?.attic) {
    giveHomes(b, small);
    const dug = houseAt(FLOORS, b.r[0]);
    if (dug) { b.floor = dug[2]; b.exact = true; }
  }
  giveDoors(buildings, DOORS, 'pathDoors'); // the walls they are on have no others
  for (const b of buildings) if (b.pathDoors && LOOKS[b.look]) b.exactDoors = true; // or they would stand up to 1.6 m beside their walks
  return found + sheds + settleTops(buildings);
}
