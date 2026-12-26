// Tynnered between the Freja school and Opaltorget, x -4500 to -4000, z 6000 to 6990: slabs and blocks round yards of the late 1960s on both sides of Skattegårdsvägen, row houses and villas between them, five houses of the 2020s
// (public/data/far-houses.json, areas "frolunda" and "frolunda-north" of pipeline/far_houses.py). Outlines and eaves are the city's survey's, the colours of the roofs its aerial photo's of 2025.
// Walls: photos in the city's planning papers. What they say, and what is a guess: docs/reference/tynnered.md.
import { INDUSTRY, LAMELLA, MODERN, PLAIN, WOOD } from '../styles.js';
import { all, nameLooks, settleHouses } from './settle.js';

const WHITE = '#e6e8e4', STONE = '#b9b5aa', DARK = '#4f585c';
const back = (to) => to.map((c) => -c);

/** Slabs of three to six storeys, their balconies on the side that faces `to`, a list of [east, north] on a bent one. */
const slab = (wall, felt, to, more) => ({ style: LAMELLA, walls: [wall], sober: 1, lights: 0, stack: 0, grounded: 1, roof: 'hipped', felt, pasted: 1, pitch: 0.16, eaves: 0.5,
  balcony: to.map((t) => ({ cols: [WHITE], every: 2, from: 1, min: 14, to: t })), ...more });

// Smyckegatan and Björkhöjdsgatan: light yellow brick, the older roofs under pale felt, the southern ones under orange tiles
const WEST = [-0.87, -0.5], SOUTH = [0.5, -0.87];
const honey = (to, more) => slab('#cfa564', '#d4c5ac', [to], { brick: 1, foot: [0.8, STONE], ...more });
const tiled = { felt: '#c98560', pasted: undefined, tiles: 1, pitch: 0.34 };

// Turkosgatan: yellow brick under grey felt; every stairwell shows as a white strip on the side away from the balconies
const TURKOS = [-0.88, -0.48], NORTH = [-0.48, 0.88], LEVEL = [0.48, -0.88];
const turkos = (to, more) => slab('#c79c52', '#7c868a', to, { brick: 1, foot: [0.9, STONE], wells: { col: WHITE, every: 21, bare: 1 }, ...more });
/** Its bent houses: where the ridge runs, metres east and north. */
const corner = (...ridge) => ({ turn: [...ridge, 6.7], hips: 1 });

// Grevegårdsvägen 1 to 40: pale walls, balconies behind glass towards the yards, red-brown roofs
const YARD_NORTH = [-0.36, 0.93], YARD_SOUTH = [0.36, -0.93];
const greve = (felt, more) => slab('#dfe5e6', felt, [], { pasted: undefined, tiles: 1, pitch: 0.24, foot: [0.6, STONE], ...more });
const court = (...ridge) => greve('#94655a', { turn: [...ridge, 6.8], hips: 1, balcony: { cols: ['#c9d8de'], every: 2, from: 0, min: 14, court: 1, glazed: 1 } });
const length = (felt) => greve(felt, { balcony: { cols: ['#c9d8de'], every: 2, from: 0, min: 14, to: YARD_NORTH, glazed: 1 } });

// The two round yards north-west of the roundabout: red brick, white between the windows, black roofs
const red = (...ridge) => slab('#93604c', '#4d4d4c', [], { brick: 1, foot: [0.6, STONE], pitch: 0.3, turn: [...ridge, 6.9], hips: 1, balcony: { cols: [WHITE], every: 3, from: 1, min: 14, court: 1 } });

const pale = (felt, to, more) => slab('#e4e4de', felt, to, { foot: [0.8, STONE], ...more });
/** Of the 2020s: what the walls are made of is a guess. */
const recent = (wall, felt, to, more) => ({ style: LAMELLA, walls: [wall], brick: 1, fresh: 1, roof: 'flat', felt, cap: DARK, balcony: { cols: [DARK], every: 2, from: 1, min: 14, to }, ...more });
const row = { style: LAMELLA, walls: ['#dedcd2'], plain: 1, sober: 1, roof: 'flat', felt: '#8f9494', cap: '#6f7474', noPlant: 1, stack: 0 };
const patio = { style: WOOD, walls: ['#d6d2c6'], roof: 'flat', felt: '#5f6a6d', cap: DARK, noPlant: 1, stack: 0 };
const villa = (wall, more) => ({ style: LAMELLA, walls: [wall], plain: 1, roof: 'gabled', tiles: 1, pitch: 0.34, ...more });
const villaPlaster = villa('#e2ddcf'), villaBrick = villa('#b88763', { brick: 1 }), villaPale = villa('#d8c9a2', { brick: 1 }), villaBoards = villa('#e4e2da', { style: WOOD });
const garage = (wall, felt, to) => ({ style: PLAIN, walls: [wall], roof: 'flat', felt, cap: felt, noPlant: 1, ...(to ? { gates: to } : { shut: 1 }) });
const deck = { style: INDUSTRY, plain: 1, blind: 1, gable: '#6c6a66', walls: ['#6c6a66'], roof: 'flat', cap: '#b4b0a8', board: 0.9, deck: ['#8f8d89'], noPlant: 1, paved: 1, street: 1 };
const low = (wall, felt, more) => ({ style: MODERN, walls: [wall], roof: 'flat', felt, noPlant: 1, ...more });

/** Middle of each, x east and z south in metres, and its look; then its height in dm where the survey has none, 1, the colour of its roof and its storeys. */
const { LOOKS, named } = nameLooks('tynnered', [
  ...all(honey(WEST), [[-4147.2, 6131.3], [-4097.6, 6159.5]]),
  ...all(honey(SOUTH), [[-4136.6, 6048.6], [-4114.6, 6087.0], [-4123.4, 6216.1]]),
  ...all(honey(SOUTH, tiled), [[-4035.6, 6208.4], [-4030.3, 6239.2]]),
  [-4060.2, 6042.6, low('#cfa564', '#dfe4de', { brick: 1 })], // the round house
  [-4105.6, 6247.0, low('#c9a26a', '#68737a', { brick: 1, noPlant: 0, shop: { to: [WEST, SOUTH], h: 2.8, canopy: '#dfe1dd', portal: null, min: 20 } })], // the shops at Smycketorget

  ...[
    [-4046.7, 6456.9, [[-4033.2, -6497.5], [-4063.8, -6440.4], [-4023.6, -6418.9]]],
    [-4132.6, 6503.8, [[-4118.9, -6544.7], [-4149.6, -6487.4], [-4109.5, -6465.7]]],
    [-4218.4, 6550.1, [[-4204.7, -6590.8], [-4235.8, -6534.5], [-4195.4, -6512.1]]],
  ].map(([x, z, ridge]) => [x, z, turkos([TURKOS, NORTH], corner(...ridge))]),
  ...all(turkos([TURKOS]), [[-4084.7, 6489.9], [-4006.8, 6529.6], [-4170.5, 6536.5], [-4043.6, 6549.8], [-4129.6, 6595.6]]),
  ...all(turkos([LEVEL]), [[-4060.2, 6596.4], [-4146.4, 6642.1]]),

  [-4335.8, 6571.1, court([-4292.2, -6582.5], [-4355.2, -6606.1], [-4373.3, -6558.0], [-4310.5, -6534.4])],
  [-4305.6, 6657.1, court([-4262.2, -6668.5], [-4324.4, -6691.8], [-4342.6, -6643.4], [-4280.8, -6620.1])],
  [-4241.9, 6825.1, court([-4198.6, -6836.2], [-4261.0, -6859.4], [-4278.8, -6811.6], [-4216.3, -6788.3])],
  [-4210.1, 6911.6, court([-4167.1, -6922.0], [-4229.1, -6945.4], [-4246.7, -6898.8], [-4183.9, -6874.9])],
  [-4282.2, 6718.4, length('#b97a5a')], [-4264.6, 6766.1, length('#94655a')],
  [-4460.7, 6346.2, red([-4416.6, -6344.7], [-4468.5, -6384.1], [-4499.5, -6343.0], [-4448.1, -6304.0])],
  [-4403.1, 6422.4, red([-4358.8, -6421.4], [-4410.9, -6460.6], [-4441.9, -6419.2], [-4389.8, -6380.1])],

  [-4079.6, 6747.4, pale('#5f6d74', [[-0.86, -0.51], [-0.51, 0.86]], corner([-4048.3, -6810.4], [-4107.5, -6711.4], [-4066.4, -6686.8]))],
  [-4026.3, 6763.6, pale('#5f6d74', [[-0.86, -0.51]])],
  [-4006.1, 6682.9, low('#e0ddd2', '#66747b')],
  [-4370.6, 6130.8, slab('#dcd2bc', '#8b7468', [], { roof: 'gabled', tiles: 1, pasted: undefined, pitch: 0.3, plain: 1, balcony: undefined })],

  [-4372.0, 6213.1, recent('#b9ab98', '#b9c0be', SOUTH)], [-4368.9, 6250.3, recent('#8d6a56', '#b9c0be', SOUTH)],
  [-4426.6, 6253.4, recent('#cdc6b8', '#7b8489', [0.6, -0.8])], [-4388.0, 6281.6, recent('#cdc6b8', '#545d61', [0.6, -0.8])], [-4418.1, 6290.9, recent('#8d6a56', '#545d61', [-0.8, -0.6])],
  [-4002.9, 6812.4, recent('#cdc6b8', '#5f6a6f', [0.52, -0.86])],
  [-4074.1, 6936.4, recent('#a8806a', '#8d8a84', [-1, 0.1])], [-4079.7, 6970.7, recent('#cdc6b8', '#5d686d', [-1, 0.1])],

  ...all(row, [[-4210.9, 6319.9], [-4238.1, 6335.7], [-4265.6, 6351.5], [-4292.9, 6367.4]]),
  ...all(patio, [[-4449.3, 6769.6], [-4410.4, 6777.9], [-4484.1, 6794.1], [-4408.1, 6826.1], [-4447.5, 6836.9]]),
  ...all(villaPlaster, [[-4238.3, 6101.2], [-4256.2, 6122.2], [-4312.4, 6140.1], [-4265.4, 6164.1], [-4342.6, 6187.1], [-4236.4, 6199.6], [-4186.1, 6224.8], [-4249.3, 6259.9], [-4319.6, 6289.2], [-4218.6, 6189.1]]),
  ...all(villaBrick, [[-4280.6, 6125.9], [-4284.9, 6149.9], [-4196.6, 6171.9], [-4254.4, 6183.9], [-4304.3, 6224.6], [-4208.6, 6261.1], [-4258.8, 6296.6], [-4312.4, 6321.2]]),
  ...all(villaPale, [[-4226.8, 6131.1], [-4232.8, 6170.2], [-4290.5, 6182.0], [-4318.2, 6206.0], [-4229.7, 6219.4], [-4299.7, 6282.1], [-4230.9, 6270.6]]),
  ...all(villaBoards, [[-4321.6, 6177.9], [-4190.2, 6198.6], [-4297.4, 6252.5], [-4284.3, 6307.1]]), [-4211.2, 6155.2, villaBoards, 30, 1],
  ...all(garage('#8d8f8a', '#66716f', [0.87, 0.5]), [[-4223.1, 6367.2], [-4250.4, 6382.8], [-4277.9, 6398.8]]),
  ...all(garage('#8d8f8a', '#66716f', [-0.87, -0.5]), [[-4228.9, 6370.6], [-4256.3, 6386.1], [-4283.8, 6402.0]]),
  [-4346.2, 6831.8, garage('#8a8d8a', '#46555b', [0.95, 0.31])], [-4332.4, 6830.9, garage('#8a8d8a', '#46555b', [-0.95, -0.31])],
  ...all({ style: PLAIN, walls: ['#e3dfd4'], roof: 'gabled', tiles: 1, pitch: 0.3, shut: 1 }, [[-4382.1, 6613.4], [-4345.8, 6710.0], [-4314.8, 6793.9], [-4283.4, 6877.5]]), // the stores between the cars at Grevegårdsvägen
  ...all(garage('#d9c3b8', '#c7a49c'), [[-4362.8, 6620.1], [-4330.9, 6706.8], [-4299.1, 6791.8], [-4261.6, 6892.1]]), // bins
  ...all(deck, [[-4059.7, 6388.5]]), [-4228.5, 6482.1, deck, 29, 1],
  [-4468.5, 6620.2, low('#d9d9d4', '#69757b', { shop: { to: [[-0.86, 0.51]], h: 2.8, canopy: '#dfe1dd', portal: null, min: 12 } })], // the shop of the petrol station
  [-4439.6, 6658.9, low('#a8795c', '#66757c', { brick: 1 })], [-4116.1, 6757.8, low('#b88763', '#4f5f66', { brick: 1 })], // preschools
  [-4024.4, 6723.1, { style: PLAIN, walls: ['#e3dfd4'], roof: 'hipped', tiles: 1, felt: '#bd7f60', pitch: 0.4, shut: 1 }], // the wash-house
  [-4169.6, 6953.6, low('#c7b9a0', '#6a757a', { brick: 1, noPlant: 0, shop: { to: [back(SOUTH), [-0.35, 0.94]], h: 2.8, canopy: '#dfe1dd', portal: null, min: 20 } })],
]);
export { LOOKS };

export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
