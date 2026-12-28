// Tynnered south of the Freja school, x -4500 to -4000, z 6000 to 6750: slabs and blocks round yards of the late 1960s on both sides of Skattegårdsvägen, row houses and villas between them, five houses of the 2020s
// (public/data/far-houses.json, areas "frolunda" and "frolunda-north" of pipeline/far_houses.py). Outlines are Overture's, moved onto the roofs of the city's survey; eaves are the survey's, the colours of the roofs its aerial photo's of 2025.
// Walls: photos in the city's planning papers. What they say, and what is a guess: docs/reference/tynnered.md.
import { INDUSTRY, LAMELLA, MODERN, PLAIN, WOOD } from '../styles.js';
import { giveDoors } from './entrances.js';
import { all, houseAt, nameLooks, settleHouses, store } from './settle.js';
import DOORS from './tynnered-doors.js';

const WHITE = '#e6e8e4', STONE = '#b9b5aa', DARK = '#4f585c';

/** Slabs of three to six storeys, their balconies on the sides that face `to`, a list of [east, north]. */
const slab = (wall, felt, to, more) => ({ style: LAMELLA, walls: [wall], sober: 1, lights: 0, stack: 0, grounded: 1, roof: 'hipped', felt, pasted: 1, pitch: 0.16, eaves: 0.5,
  balcony: to.map((t) => ({ cols: [WHITE], every: 2, from: 1, min: 14, to: t })), ...more });

// Smyckegatan and Björkhöjdsgatan: light yellow brick, the older roofs under pale felt, the southern ones under orange tiles
// Balconies on both long sides, as the photo shows, but for the easternmost; for the doors see tynnered-doors.js.
const WEST = [-0.87, -0.5], EAST = [0.87, 0.5], SOUTH = [0.5, -0.87], NORTH_WEST = [-0.5, 0.87];
const honey = (to, more) => slab('#cfa564', '#d4c5ac', to, { brick: 1, foot: [0.8, STONE], ...more });
/** `gables`: words for ../gables.js; `ridge`: where on it, 0 to 1 from the west, the chimneys stand. */
const tiled = (gables, ...ridge) => ({ felt: '#a9826f', clay: [0.82, 0.8], pasted: undefined, tiles: 1, pitch: 0.34, gables, chimneys: [{ at: ridge, off: -0.15, size: [0.55, 0.4], up: 1.1, col: '#8a5846' }] });

// Turkosgatan: yellow brick under grey felt; every stairwell shows as a white strip on the side away from the balconies
const TURKOS = [-0.88, -0.48], NORTH = [-0.48, 0.88], LEVEL = [0.48, -0.88];
const turkos = (to, more) => slab('#c2a06a', '#7c868a', to, { brick: 1, foot: [0.9, STONE], wells: { col: WHITE, every: 21, bare: 1 }, ...more });
/** Its bent houses: where the ridge runs, metres east and north. */
const corner = (...ridge) => ({ turn: [...ridge, 6.7], hips: 1 });

// Grevegårdsvägen 1 to 40: pale walls, balconies behind glass on the southern walls and the outer western one, on the slab in the south towards the yard; red-brown roofs
const YARD_NORTH = [-0.36, 0.93], YARD_SOUTH = [0.36, -0.93], YARD_WEST = [-0.93, -0.36];
const greve = (felt, more) => slab('#dfe5e6', felt, [], { glazed: 1, pasted: undefined, tiles: 1, pitch: 0.24, foot: [0.6, STONE], ...more });
const behindGlass = (to) => ({ cols: ['#c9d8de'], every: 2, from: 1, min: 14, to });
const court = (sunny, ...ridge) => greve('#94655a', { cells: sunny, turn: [...ridge, 6.8], balcony: [YARD_SOUTH, YARD_WEST].map(behindGlass) });
const length = (felt, more) => greve(felt, { balcony: behindGlass(YARD_NORTH), ...more });

/** Solar cells (see solar.js), read off the city's aerial photo of 2025. `a` to `b`: the foot of the sunny wall, x east and z south, the roof on the left of who walks it. Each field: metres along it from, to; metres up the roof from, to; rows of cells, 1 if not said. */
const cells = ([ax, az], [bx, bz], ...fields) => {
  const long = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / long, uz = (bz - az) / long, at = (u, v) => [ax + ux * u + uz * v, az + uz * u - ux * v];
  return fields.map(([from, to, low, high, rows = 1]) => ({ at: [at(from, low), at(to, low), at(to, high), at(from, high)], rows, cols: Math.round((to - from) / 1.1), fill: [0.97, 0.94] }));
};
/** Fields for cells(): at each of these parts `along` the wall, [from, to], one for each of `heights`, [low, high, rows]. */
const over = (heights, ...along) => along.flatMap((part) => heights.map((height) => [...part, ...height]));
/** Heights over the northern and over the southern wing of each yard at Grevegårdsvägen. In the photo the northern wing's ridge lies 2 m north of the middle, here in the middle: its fields, 5.8 m high there, are 5 here. */
const WING = [1.4, 6.4, 3], OUTER = [1, 4.8, 2];

// The two round yards north-west of the roundabout: red brick, white between the windows, black roofs
const red = (to, ...ridge) => slab('#8a6050', '#4d4d4c', [], { brick: 1, foot: [0.6, STONE], pitch: 0.3, turn: [...ridge, 6.9], hips: 1, balcony: to.map((t) => ({ cols: [WHITE], every: 3, from: 1, min: 14, ...t })) });

/** Of the 2020s: what the walls are made of is a guess. */
const recent = (wall, felt, to, more) => ({ style: LAMELLA, walls: [wall], brick: 1, fresh: 1, roof: 'flat', felt, cap: DARK, balcony: { cols: [DARK], every: 2, from: 1, min: 14, to }, ...more });
/** Juvelgatan: seven homes to a row, doors on the east, a garden with a shed on the west. */
const glass = (u, w, low = 0.9) => [{ win: 2, u, w, y: [low, 2.2] }, { win: 2, u, w, y: [3.5, 4.7] }];
const VENTS = [0, 1, 2, 3, 4, 5, 6].map((home) => 0.125 + home * 0.142); // where the photo has a pale and a dark one on each home's roof
const row = { style: LAMELLA, seed: 6, walls: ['#dedcd2'], blind: 1, gable: '#dedcd2', plain: 1, sober: 1, roof: 'flat', felt: '#8b8c90', cap: '#c4c4c0', noPlant: 1, stack: 0,
  chimneys: [{ at: VENTS, off: 0.04, size: [0.25, 0.25], up: 0.25, col: '#c9cacb' }, { at: VENTS.map((v) => v + 0.012), off: -0.5, size: [0.2, 0.2], up: 0.2, col: '#4c4e50' }],
  terrace: { unit: 6.37, white: '#e6e5df', fronts: [{ to: [0.86, 0.5], parts: [{ door: '#6d4a35', u: 0.8, w: 0.95, over: 1 }, { win: 1, u: 0.9, w: 0.8, y: [3.7, 4.7] }, ...glass(3.3, 1.8)] }, { to: [-0.86, -0.5], parts: [...glass(0.7, 2.2, 0.3), ...glass(3.9, 1.6)] }] } };
const villa = (wall, more) => ({ style: LAMELLA, walls: [wall], plain: 1, roof: 'gabled', tiles: 1, pitch: 0.34, ...more });
const villaPlaster = villa('#e2ddcf'), villaBrick = villa('#b88763', { brick: 1 }), villaPale = villa('#d8c9a2', { brick: 1 }), villaBoards = villa('#e4e2da', { style: WOOD });
const garage = (wall, felt, to) => ({ style: PLAIN, walls: [wall], roof: 'flat', felt, cap: felt, noPlant: 1, ...(to ? { gates: to } : { shut: 1 }) });
const deck = { style: INDUSTRY, plain: 1, blind: 1, gable: '#6c6a66', walls: ['#6c6a66'], roof: 'flat', cap: '#b4b0a8', board: 0.9, deck: ['#8f8d89'], noPlant: 1, paved: 1, street: 1 };
const low = (wall, felt, more) => ({ style: MODERN, walls: [wall], roof: 'flat', felt, noPlant: 1, ...more });

/** Middle of each, x east and z south in metres, and its look; then its height in dm where the survey has none or a wrong one, and 1. */
const { LOOKS, named } = nameLooks('tynnered', [
  [-4146.7, 6130.1, honey([WEST, EAST], { cells: cells([-4186.2, 6074.4], [-4119.1, 6192.5], [3.2, 18.8, 7.4, 10], [19.2, 35.2, 7.4, 10], ...over([[3.9, 6.2]], [3.4, 10.4], [12.8, 26.8], [32.4, 35.8], [38.8, 42.4], [45.6, 59.8], [61.4, 77.4], [82.6, 93.2], [95.6, 111])) })],
  [-4097.1, 6158.3, honey([WEST, EAST], { cells: cells([-4127.3, 6119.1], [-4078.8, 6204.3], ...over([[0.8, 2.9], [3.5, 5.6]], [3.6, 13.6], [14.2, 21.4], [27.6, 38.2], [38.8, 48.8], [49.4, 61.4], [62, 67])) })],
  [-4136.2, 6047.7, honey([NORTH_WEST, SOUTH], { cells: cells([-4156.9, 6067.2], [-4108.8, 6039.7], ...over([[0.9, 3.1], [3.9, 6.1]], [30.8, 41.2], [42, 52.2])) })],
  [-4114.2, 6086, honey([NORTH_WEST, SOUTH], { cells: cells([-4134.8, 6106.1], [-4086.8, 6077.6], ...over([[0.8, 3]], [3.8, 17], [17.8, 31.6], [32.4, 46])) })],
  [-4122.6, 6214.3, honey([NORTH_WEST, SOUTH], { cells: cells([-4143.4, 6234.1], [-4095, 6206.2], ...over([[0.6, 2.4], [3, 5.2]], [30.2, 40.6], [41.4, 52])) })],
  // Two whose tiles have weathered to brown, with small roofs over the stairs, as those next to them in topasgatan.js
  [-4036.5, 6209.4, honey([NORTH_WEST, SOUTH], tiled('Hip X D@-23.5:5.4 D@24.5:5.4', 0.21, 0.515, 0.806))],
  [-3997.4, 6220.6, honey([SOUTH], tiled('Hip X U@-31.5:5.4 U@16.3:5.4 U@64.3:5.4', 0.11, 0.217, 0.466, 0.807, 0.905))],
  [-4060.3, 6041.6, low('#cfa564', '#dfe4de', { brick: 1 })], // the round house
  [-4105.8, 6247.2, low('#c9a26a', '#68737a', { brick: 1, noPlant: 0, shop: { to: [WEST, SOUTH], h: 2.8, canopy: '#dfe1dd', portal: null, min: 20 } })], // the shops at Smycketorget

  ...[
    [-4046.1, 6455.8, [[-4032.6, -6496.4], [-4063.2, -6439.3], [-4023.0, -6417.8]]],
    [-4131.6, 6502.3, [[-4117.9, -6543.2], [-4148.6, -6485.9], [-4108.5, -6464.2]]],
    [-4217.0, 6548.6, [[-4203.3, -6589.3], [-4234.4, -6533.0], [-4194.0, -6510.6]]],
  ].map(([x, z, ridge]) => [x, z, turkos([TURKOS, NORTH], corner(...ridge))]),
  ...all(turkos([TURKOS]), [[-4083.9, 6488.4], [-4006.8, 6528.2], [-4169.4, 6535.1], [-4043.1, 6548.0], [-4128.6, 6594.6]]),
  [-4059.7, 6594.6, turkos([LEVEL]), 90, 1], // the survey has some of its corners metres too low: the others stand at 34.2 m, as its twin's
  [-4145.4, 6641.3, turkos([LEVEL])],

  [-4336.3, 6570.5, court([...cells([-4359.6, 6558.9], [-4308.5, 6540.4], ...over([WING], [-3.5, 8.1], [14.5, 20.3], [32.1, 40.3])), ...cells([-4359.3, 6614], [-4290.4, 6588], ...over([OUTER], [10.2, 25.2], [35.2, 49.2], [58.4, 68.8]))],
    [-4292.7, -6581.9], [-4355.7, -6605.5], [-4373.8, -6557.4], [-4311.0, -6533.8])],
  [-4304.5, 6656.2, court([...cells([-4327.7, 6644.6], [-4277.3, 6625.6], ...over([WING], [-3.8, 8.6], [11.6, 22], [28, 40.6], [43.8, 53])), ...cells([-4327.2, 6699.6], [-4258.8, 6673.9], ...over([OUTER], [15.4, 24.8], [25.2, 33.4], [37.8, 47.2], [47.6, 56.8]))],
    [-4261.1, -6667.6], [-4323.3, -6690.9], [-4341.5, -6642.5], [-4279.7, -6619.2])],
  [-4281.1, 6717.2, length('#b97a5a', { cells: cells([-4313.5, 6736.9], [-4243.8, 6710.4], [4.4, 12.4, 1.6, 3.2], [6.8, 12.4, 3.2, 4.8], [15.2, 29.2, 1.6, 4.8, 2], [30.4, 45.4, 1.6, 3.2], [30.4, 34, 3.2, 4.8], [36.2, 40, 3.2, 4.8], [46.8, 60.6, 1.6, 4.8, 2], [63.6, 69, 3.2, 4.8], [63.6, 71.4, 1.6, 3.2]) })],
  [-4462.1, 6345.2, red([{ to: [-0.6, 0.8] }, { to: [0.8, 0.6], court: 1 }], [-4418.0, -6343.7], [-4469.9, -6383.1], [-4500.9, -6342.0], [-4449.5, -6303.0])],
  [-4404.7, 6421.3, red([{ outer: 1, min: 15 }], [-4360.4, -6420.3], [-4412.5, -6459.5], [-4443.5, -6418.1], [-4391.4, -6379.0])],

  [-4006.1, 6682.9, low('#e0ddd2', '#66747b')],
  [-4370.0, 6130.2, slab('#dcd2bc', '#8b7468', [], { roof: 'gabled', tiles: 1, pasted: undefined, pitch: 0.3, plain: 1, balcony: undefined })],

  [-4372.0, 6213.1, recent('#b9ab98', '#b9c0be', SOUTH)], [-4368.9, 6250.3, recent('#8d6a56', '#b9c0be', SOUTH)],
  [-4426.0, 6254.6, recent('#cdc6b8', '#7b8489', [0.6, -0.8])], [-4387.4, 6282.7, recent('#cdc6b8', '#545d61', [0.6, -0.8])], [-4416.7, 6291.5, recent('#8d6a56', '#545d61', [-0.8, -0.6])],

  ...all(row, [[-4212.0, 6319.0], [-4239.2, 6334.7], [-4266.5, 6350.5], [-4294.0, 6366.0]]),
  ...all(store('#d3cfc3', '#8f9092'), [
    [-4233.5, 6307.7], [-4230.2, 6313.2], [-4227.2, 6318.7], [-4224.0, 6324.1], [-4221.0, 6329.6], [-4217.8, 6335.1], [-4214.7, 6340.5],
    [-4260.8, 6323.4], [-4257.5, 6328.9], [-4254.5, 6334.4], [-4251.2, 6339.8], [-4248.3, 6345.3], [-4245.1, 6350.8], [-4241.9, 6356.2],
    [-4288.1, 6339.1], [-4284.9, 6344.7], [-4281.7, 6350.1], [-4278.6, 6355.6], [-4275.6, 6361.1], [-4272.4, 6366.5], [-4269.2, 6372.0],
    [-4315.2, 6355.1], [-4312.1, 6360.5], [-4309.1, 6365.9], [-4305.9, 6371.4], [-4302.8, 6376.8], [-4299.6, 6382.2], [-4296.6, 6387.7],
  ]), // their sheds, all alike on the photo: the colour of their walls is a guess
  ...all(villaPlaster, [[-4238.3, 6101.2], [-4256.2, 6122.2], [-4312.3, 6140.3], [-4264.6, 6162.5], [-4342.2, 6187.6], [-4235.2, 6198.2], [-4185.9, 6223.6], [-4248.3, 6258.1], [-4318.8, 6287.7], [-4218.1, 6188.0]]),
  ...all(villaBrick, [[-4282.0, 6125.0], [-4284.9, 6149.9], [-4196.6, 6170.1], [-4253.5, 6182.5], [-4304.3, 6224.6], [-4208.0, 6259.5], [-4258.3, 6294.8], [-4313.8, 6320.7]]),
  ...all(villaPale, [[-4226.8, 6129.6], [-4232.3, 6169.1], [-4290.5, 6180.6], [-4318.3, 6204.9], [-4228.7, 6217.6], [-4299.2, 6280.9], [-4230.4, 6269.1]]),
  ...all(villaBoards, [[-4321.1, 6178.5], [-4190.1, 6197.4], [-4296.2, 6250.4], [-4285.4, 6306.1]]), [-4211.2, 6153.7, villaBoards, 30, 1],
  ...all(garage('#8d8f8a', '#66716f', [0.87, 0.5]), [[-4223.1, 6367.2], [-4250.4, 6382.8], [-4277.9, 6398.8]]),
  ...all(garage('#8d8f8a', '#66716f', [-0.87, -0.5]), [[-4228.9, 6370.6], [-4256.3, 6386.1], [-4283.8, 6402.0]]),
  ...all({ style: PLAIN, walls: ['#e3dfd4'], roof: 'gabled', tiles: 1, pitch: 0.3, shut: 1 }, [[-4381.9, 6613.4], [-4345.8, 6709.8]]), // the stores between the cars at Grevegårdsvägen
  ...all(garage('#d9c3b8', '#c7a49c'), [[-4362.6, 6619.9], [-4331.0, 6705.3]]), // bins
  // The two parking decks. The city's survey has their roofs at 28.6 and 22.3 m, level with the street at the higher end; the game's coarser ground reaches 23.1 m there, so the second is a metre higher than it is
  [-4059.7, 6388.5, deck, 34, 1], [-4228.5, 6482.1, deck, 53, 1],
  [-4107.4, 6280.8, low('#e4e0d6', '#b05a4c')], // the kiosk
  ...[[-4396.6, 6256.6], [-4394.1, 6234.9], [-4403.1, 6253.9]].map(([x, z]) => [x, z, garage('#8a7763', '#66704e'), 28, 1]), // Smyckegården's bicycles, under roofs of sedum: boards are a guess
  [-4468.5, 6620.2, low('#d9d9d4', '#69757b', { shop: { to: [[-0.86, 0.51]], h: 2.8, canopy: '#dfe1dd', portal: null, min: 12 } })], // the shop of the petrol station
  [-4439.1, 6657.1, low('#a8795c', '#66757c', { brick: 1 })], // a preschool
  [-4024.8, 6722.5, { style: LAMELLA, walls: ['#e3dfd4'], sober: 1, roof: 'hipped', tiles: 1, felt: '#d07f45', clay: [0.75, 0.9], pitch: 0.4 }], // the wash-house: walls and windows a guess; its door and chimney: WASH_HOUSE
]);
export { LOOKS };

/** The wash-house at Grevegårdsvägen, 2.9 m to its eaves: the door at the porch towards the garden, and the chimney (for slope-works.js), its height a guess. */
const WASH_HOUSE = [-4019.6, 6726.7], CHIMNEY = { kind: 'stack', at: [-4024.6, 6721.2], w: 0.9, d: 0.9, up: 1.2 };

const FOUR = new Set(named.filter(([, , look]) => LOOKS[look].wells || LOOKS[look].glazed).map((h) => h[2])); // Turkosgatan and Grevegårdsvägen

export function settle(buildings) {
  const found = settleHouses(buildings, named, LOOKS);
  for (const b of buildings) if (FOUR.has(b.look)) Object.assign(b, { f: 4, e: b.e && b.h }); // their eaves are all measured, also the one corrected above: see isMeasured in classify.js
  giveDoors(buildings, DOORS);
  for (const b of buildings) if (LOOKS[b.look]?.gables) b.gables = LOOKS[b.look].gables;
  giveDoors(buildings, WASH_HOUSE, 'doors', { low: 28 });
  const washHouse = buildings.find((b) => houseAt([[-4024.8, 6722.5]], b.r[0]));
  if (washHouse) washHouse.tops = [CHIMNEY];
  return found;
}
