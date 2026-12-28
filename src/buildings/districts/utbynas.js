// Fjällbo Park, Utbynäs and the small houses south of Utbyvägen, x 5560 to 6000, z -4010 to -3330 (T56): the looks of what stands in pipeline/far/utbynas-houses.json. The villas of Utbynäs get theirs in utby-hills.js.
// docs/reference/utbynas.md says what is measured, what is off photos in the city's papers, and what is a guess.
import { pointInRing } from '../../core/geo.js';
import { signedArea } from '../shapes.js';
import { LAMELLA, WOOD } from '../styles.js';
import { FRANTORP, frantorpHome } from './eastern-estates.js';
import { boxMiddle, nameLooks, settleHouses } from './settle.js';
import { GREEN, YELLOW, fjallboHome } from './utby-hills.js';

const AREA = [5560, -4010, 6000, -3330], SOUTH = -3435, SCHOOL = -3560; // x0, z0, x1, z1, m; z: the houses of 1936 lie south of Utbyvägen, the later rows south of the school
const WHITE = '#e9e7df', PLINTH = '#b3aea4';
export const pane = (win, u, w, y) => ({ win, u, w, y }), turned = ([x, y], by) => [x * Math.cos(by) - y * Math.sin(by), x * Math.sin(by) + y * Math.cos(by)].map((v) => +v.toFixed(3));
export const east = (degrees) => turned([1, 0], (degrees * Math.PI) / 180); // [east, north] of a direction, degrees from east over north
const LOOKS = {};

/** Homes in a row, each like the next: `front` and `back` are what is on their walls, `to` where the doors look, degrees. */
export const rowHome = (to, unit, wall, front, back, more) => ({ style: LAMELLA, walls: [wall], gable: wall, blind: 1, roof: 'gabled', stack: 0, ridge: east(to + 90), terrace: { unit, white: WHITE, alike: 1, fronts: [{ to: east(to), parts: front }, { to: east(to + 180), parts: back }] }, ...more });

/** The rows of 2004 in Fjällbo Park: two storeys, white, a porch of posts and boards before each door and a fenced garden behind. */
const LOW = [1, 2.2], HIGH = [3.7, 4.9];
for (const to of [0, 8, 90, 117]) LOOKS[`utbynasPark${to}`] = rowHome(to, 8.7, WHITE,
  [{ door: '#8f3a2e', u: 1.2, w: 1, glass: 1 }, { porch: '#8f9496', u: 0.7, w: 2.2, y: 2.75, deep: 1.7 }, pane(2, 3.6, 1.4, LOW), pane(1, 6.4, 0.8, LOW), pane(2, 1, 1.4, HIGH), pane(2, 3.6, 1.4, HIGH), pane(2, 6.2, 1.4, HIGH)],
  [{ door: WHITE, u: 1, w: 0.95, glass: 1 }, pane(3, 2.1, 2.2, [0.7, 2.2]), pane(2, 5.9, 1.6, LOW), pane(2, 1.1, 1.4, HIGH), pane(2, 3.7, 1.4, HIGH), pane(2, 6.1, 1.4, HIGH)], { pitch: 0.32 });

/** The rows round a yard south of the school: two low storeys and a chimney to each home, gardens towards the yard, but those of the southern row towards the street. */
const BRICKS = ['#cdb98f', '#b98f72', '#d3c9b2', '#cdb98f'], YARD = [90, -164, 105, 0];
YARD.forEach((to, i) => { LOOKS[`utbynasYard${to}`] = rowHome(to, 5.75, BRICKS[i],
  [{ door: '#5b4a3c', u: 0.6, w: 0.95 }, { box: WHITE, roof: '#a9aeb0', u: 1.75, w: 0.1, h: 2.3, deep: 0.7, canopy: 1.4 }, pane(2, 3, 1.5, [0.95, 2.1]), pane(2, 0.7, 1.2, [3.05, 4.15]), pane(2, 3.2, 1.3, [3.05, 4.15])],
  [{ door: WHITE, u: 0.6, w: 0.9, glass: 1 }, pane(3, 2, 2.5, [0.7, 2.1]), pane(2, 0.8, 1.4, [3.05, 4.15]), pane(2, 3.4, 1.4, [3.05, 4.15])], { brick: 1, pitch: 0.42, chimneys: [{ at: [0.08], off: 0.1, size: [0.4, 0.4], up: 0.8, col: '#7d5a4d' }] }); });

/** The rows of three homes and of four from 1936: the drawing of Fräntorp, narrower. `LEAST`: dm, their eaves; an extension at the end was measured with some of them. */
const OLD = { 8: -0.7, 15: 0.7 }, LEAST = 60;
for (const [to, more] of Object.entries(OLD)) FRANTORP.forEach((wall, i) => { LOOKS[`utbynasOld${to}x${i}`] = frantorpHome(wall, more, east(+to)); });

/**
 * "Sockerlådan", the sugar box, type A of the city's guide: two storeys of upright boards on a cellar, a small footprint and a high wall. The door is in the middle of a long wall under a flat canopy with a window over it, a balcony on the gable to the garden.
 * `to`: where the door looks, degrees; the street lies in the south.
 */
const STREET = -82, UP = [4.35, 5.55], DOWN = [1.75, 2.95], CELLAR = [0.35, 0.75], LONG = 8.5, SHORT = 6.3, ENTRANCES = [STREET + 90, STREET - 90];
const BOXES = ['#eae7de', '#e6e0cc', '#e2cf95', '#e3e2dd', '#cfd6cf', '#eae7de'];
function sugarBox(wall, to) {
  const foot = (w) => ({ board: PLINTH, u: 0, w, y: [-1, 0.95] }), cellar = (...us) => us.map((u) => pane(1, u, 0.8, CELLAR));
  const front = [foot(LONG), { door: '#7a5238', u: 3.6, w: 0.95, glass: 1 }, { box: WHITE, roof: '#a9aeb0', u: 4.75, w: 0.1, h: 2.5, deep: 0.8, canopy: 1.4 }, pane(2, 3.5, 1.3, UP), pane(1, 1.4, 0.7, DOWN)];
  const side = [foot(LONG), ...[DOWN, UP].flatMap((y) => [pane(2, 1, 1.3, y), pane(2, 6, 1.3, y)]), ...cellar(1.2, 3.8, 6.2)];
  const street = [foot(SHORT), pane(2, 1.1, 1.3, DOWN), pane(2, 1.1, 1.3, UP), ...cellar(1.2, 4)], garden = [foot(SHORT), pane(2, 2.4, 1.4, DOWN), pane(1, 2.7, 0.8, [3.65, 5.55]), { balcony: WHITE, u: 1.2, w: 3.8, y: 3.5, deep: 1.1 }];
  const fronts = [[to, LONG, front], [to + 180, LONG, side], [STREET, SHORT, street], [STREET + 180, SHORT, garden]].map(([degrees, unit, parts]) => ({ to: east(degrees), unit, parts }));
  return { style: WOOD, walls: [wall], gable: wall, blind: 1, sober: 1, stack: 0, pitch: 0.42, chimneys: [{ at: [0.62], off: 0.12, size: [0.45, 0.4], up: 0.9, col: '#7d5a4d' }], terrace: { unit: LONG, white: WHITE, alike: 1, fronts } };
}
ENTRANCES.forEach((to, side) => BOXES.forEach((wall, i) => { LOOKS[`utbynasBox${side}x${i}`] = sugarBox(wall, to); }));

// The four towers of 2004 with a balcony to every flat, two in orange render and two in olive, off a photo in the programme for Fjällbo Park (2010) that looks at them from the south
const tower = (wall) => ({ style: LAMELLA, walls: [wall], roof: 'gabled', pitch: 0.22, tiles: 1, sheet: '#ad6f5c', balcony: { cols: ['#b4473c'], every: 3, from: 1, min: 20 }, stack: 0 });
const ORANGE = '#d39a52', OLIVE = '#a8a566';
// The flats of about 2020 between the old houses: two slabs side by side under orange sheet that falls outwards, and a flat roof with stairs and lifts between them. The walls are a guess
const SHEET = 'red', slab = (x0, z0, x1, z1, high) => { // `high`: the side, 0 west or 1 east, where the roof is highest
  const [low, top] = high ? [x0, x1] : [x1, x0];
  return { style: LAMELLA, walls: ['#e6e0d2'], roof: 'flat', cap: '#d9d5ca', noPlant: 1, stack: 0, balcony: { cols: ['#d8d8d2'], every: 2, from: 1, min: 14, to: [high ? -1 : 1, 0] }, works: [{ at: [low, z0, low, z1, top, z1, top, z0], skin: SHEET, rise: 1.3, ridge: 1 }] };
};
const core = (x0, z0, x1, z1) => ({ style: LAMELLA, walls: ['#d8d3c6'], roof: 'flat', cap: '#b9bcba', felt: '#4b5560', stack: 0, works: [{ at: [x0 + 0.4, z0 + 4, x1 - 0.4, z0 + 4, x1 - 0.4, z1 - 4, x0 + 0.4, z1 - 4], skin: 'zinc', walls: 1.9 }] });
const twin = (...x) => (...z) => [ // x of the four walls from west to east, z of the ends of the western slab, the core and the eastern slab
  [(x[0] + x[1]) / 2, (z[0] + z[1]) / 2, slab(x[0], z[0], x[1], z[1], 1)], [(x[1] + x[2]) / 2, (z[2] + z[3]) / 2, core(x[1], z[2], x[2], z[3])], [(x[2] + x[3]) / 2, (z[4] + z[5]) / 2, slab(x[2], z[4], x[3], z[5], 0)]];
// The high houses in the curve of the hill, 2010s, under red sheet: balconies to the south and west; the walls are a guess
const curve = (more) => ({ style: LAMELLA, walls: ['#e7e3d9'], roof: 'gabled', pitch: 0.25, tiles: 1, sheet: '#a8574b', stack: 0, balcony: { cols: ['#d9d9d3'], every: 2, from: 1, to: [-0.9, -0.4] }, ...more });
const hall = { style: LAMELLA, walls: ['#a9603f'], gable: '#a9603f', brick: 1, blind: 1, roof: 'gabled', pitch: 0.12, felt: '#3c444a', stack: 0 };

// Middle of each house (x east, z south, metres) and its look
const { LOOKS: OWN, named: HOUSES } = nameLooks('utbynas', [
  [5577.8, -3993.8, fjallboHome(YELLOW)], [5608.4, -3984.7, fjallboHome(YELLOW)], [5637, -3974.4, fjallboHome(YELLOW)],
  [5570.9, -3905.2, fjallboHome(GREEN)], [5611.8, -3895.4, fjallboHome(YELLOW)], [5654, -3890.9, fjallboHome(GREEN)], [5702, -3884.1, fjallboHome(GREEN)], [5744.6, -3880.2, fjallboHome(YELLOW)], [5569.8, -3824.6, fjallboHome(YELLOW)],
  [5744.1, -3821.6, fjallboHome(GREEN)], [5600.8, -3731.6, fjallboHome(GREEN)], [5683.9, -3729.4, fjallboHome(GREEN)], [5560.1, -3749.4, fjallboHome(WHITE)], [5566.5, -3720.1, fjallboHome(WHITE)],
  [5640.4, -3704.6, fjallboHome(YELLOW)], [5688.4, -3799.4, fjallboHome(YELLOW, { roof: 'hipped', pitch: 0.45 })],
  [5799.7, -3867.6, tower(ORANGE)], [5822.1, -3899.8, tower(ORANGE)], [5861.6, -3893.7, tower(OLIVE)], [5882.6, -3857.3, tower(OLIVE)],
  ...twin(5765.5, 5770.4, 5777.7, 5782.7)(-3911.3, -3890.1, -3914.2, -3890.1, -3914.2, -3891.5), ...twin(5716.4, 5720.6, 5728.1, 5733.6)(-3799.7, -3777.1, -3799.7, -3775.6, -3796.9, -3775.6), ...twin(5767.1, 5772, 5779.1, 5784.2)(-3802.5, -3781.1, -3802.5, -3778.3, -3801, -3778.3),
  [5891.1, -3920.2, curve()], [5916.4, -3899.6, curve()], [5922.8, -3877.1, curve()], [5929.6, -3856.8, curve()],
  [5852, -3444.4, hall], [5861.9, -3447.9, hall], [5880.4, -3454.6, hall], [5890.4, -3458.1, hall],
  // The house with shops by the car park, once part of the hospital, and the flats at Utbyvägen: the walls are a guess
  [5757.4, -3758.4, { style: LAMELLA, walls: ['#d8c79a'], roof: 'gabled', pitch: 0.45 }], [5639.2, -3472.6, { style: LAMELLA, walls: ['#dcd6c6'], roof: 'gabled', pitch: 0.36, balcony: { cols: ['#b9c0b8'], every: 3, from: 0, min: 14, to: [0.25, -0.97] } }],
  // The low house by Fjällbo's lane under a flat roof of sedum with a pale edge: the walls are a guess
  [5565.2, -3852.5, { style: LAMELLA, walls: ['#d9d3c4'], roof: 'flat', felt: '#75682f', planted: 1, cap: '#d5d0c4', noPlant: 1, stack: 0 }],
  // The low house under brown sheet by the road
  [5688.8, -3540.6, { style: LAMELLA, walls: ['#a9785a'], brick: 1, roof: 'gabled', tiles: 1, sheet: '#6b5350', pitch: 0.2 }],
]);
Object.assign(LOOKS, OWN);
export { HOUSES, LOOKS };

const BOX = [45, 80], TALL = 50; // m2, of a sugar box; dm, the least of its eaves

/** Whether nothing stands before the door in the middle of the wall that looks `to`, degrees. */
function open(b, x, z, to, near) {
  const [e, n] = east(to);
  return [SHORT / 2 + 0.4, SHORT / 2 + 1.1].every((m) => !near.some((o) => o !== b && pointInRing((x + e * m) * 10, (-z + n * m) * 10, o.r[0])));
}

export function settle(buildings) {
  let found = settleHouses(buildings, HOUSES, LOOKS);
  const here = buildings.map((b) => [b, ...boxMiddle(b.r[0])]).filter(([, x, z]) => x > AREA[0] && x < AREA[2] && z > AREA[1] && z < AREA[3]), near = here.map(([b]) => b);
  for (const [b, x, z] of here) {
    if (b.look || b.words === undefined) continue;
    const pick = Math.abs(Math.round(x / 7 + z / 5)), area = Math.abs(signedArea(b.r[0])) / 100;
    if (b.n && b.d in OLD && z > SOUTH - 40) {
      if (b.d === 15 && x < 5574) continue; // the row next to it is one of utby-hills.js
      b.look = `utbynasOld${b.d}x${pick % FRANTORP.length}`; b.h = Math.max(b.h, LEAST);
    } else if (b.n && z < SCHOOL) { b.look = `utbynasPark${b.d}`; b.h = Math.max(b.h, 54); }
    else if (b.n) b.look = `utbynasYard${b.d}`;
    else if (b.c === 'detached' && z > SOUTH && area > BOX[0] && area < BOX[1] && b.h >= TALL) {
      const door = ENTRANCES.findIndex((to) => open(b, x, z, to, near));
      if (door < 0) continue; // built round on both sides: an ordinary villa
      b.look = `utbynasBox${door}x${pick % BOXES.length}`;
      Object.assign(b, { rs: 'gabled', gables: b.words, attic: 0 });
    } else continue;
    found++;
  }
  return found;
}
