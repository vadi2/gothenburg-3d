// Eastern Bergsjön beyond the height grid, x 6000 to 6353, z -5152 to -4180 (T66): three of the towers at Rymdtorget, Tellusgatan's long red brick houses, the slabs over their garages, a slab at Komettorget and the rows of homes in the south.
// Outlines and eaves are the city's survey, roofs its aerial photo of 2025 (pipeline/western_villas.py); what is known of the walls and what is a guess: docs/reference/bergsjon.md. The yards: src/yards/far/bergsjon-east.js
import { LAMELLA, MODERN, PLAIN } from '../styles.js';
import { box, high } from './biskopsgarden.js';
import { all, nameLooks, settleHouses } from './settle.js';

export const NORTH = [0, 1], EAST = [1, 0], SOUTH = [0, -1], WEST = [-1, 0];
const FRAME = '#ecebe5', BRICK = ['#96553f', '#8f4d3b'], GREY = '#5d6b76';
const railed = (col, to, every) => ({ cols: [col], every, from: 1, min: 9, to });

/** Sven Brolid's towers of 1965 to 1967: pale boards of cement, a wide edge of green sheet, and white balconies with blue rings, which from afar are a pale blue. */
const tower = (x, z, way) => [x, z, high(['#dbd5c4'], GREY, { cap: '#93a79c', board: 0.7, soffit: '#d9d8d0', balcony: railed('#bfc9de', way, 2), works: [box(x, z, way, 9, 6, 2.4, 'dark')] })];
/** Tellusgatan: three floors of red brick under a low roof of red sheet, the doors on one side and the balconies on the other. */
const tellus = (to) => ({ style: LAMELLA, walls: BRICK, brick: 1, roof: 'gabled', sheet: '#b0635a', pitch: 0.2, stack: 0, lights: 0, grounded: 1, balcony: railed('#e4e3dd', to, 3) });
/** Eight floors with a garage before them: stairwells on the western side, balconies on the eastern one. */
const tall = (x, z, wall, felt, stairs, turn) => [x, z, high([wall], felt, { cap: stairs, grounded: 1, wells: { col: stairs, every: 19, bare: 1 }, balcony: railed('#eceae4', EAST, 2), works: [-28, -9, 10, 29].map((s) => box(x + s * turn, z + s, SOUTH, 4, 3.4, 2, 'dark')) })];
/** At Komettorget: a slab of concrete under dark felt, two hatches for smoke over each stairwell. */
const komet = (x, z, n, step) => [x, z, high(['#cdc7b8'], '#566672', { cap: '#6b7780', grounded: 1, balcony: railed('#e2e0d8', EAST, 3), works: Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * step).flatMap((s) => [-1.7, 1.7].map((o) => box(x + s * 0.043, z + s + o, EAST, 3.4, 1, 0.5, 'dark'))) })];
const low = (wall, felt, more) => ({ style: MODERN, walls: [wall], roof: 'flat', felt, noPlant: 1, ...more });
const nursery = (sheet) => ({ style: LAMELLA, walls: ['#b9835f'], plain: 1, roof: 'gabled', tiles: 1, felt: sheet, pitch: 0.28, stack: 0 });
/** Stores, garages and bin houses: boards without a window. */
export const store = (wall, felt, gates) => ({ style: PLAIN, plain: 1, walls: [wall], roof: 'flat', felt, cap: felt, noPlant: 1, stack: 0, gates });
const garage = store('#a39d92', '#5f6b75');
/** Garages with asphalt on top. */
const deck = (asphalt, more) => ({ ...store('#a8a49a', asphalt), cap: '#a8a49a', deck: [asphalt], paved: 1, ...more });

const win = (u, w, n, y0, y1) => ({ win: n, u, w, y: [y0, y1] });
/** A row of homes in two floors, `unit` metres each: the doors towards `street`, a wide window and a glass door to the garden. `up`: the colour of a balcony there. */
export const homes = (wall, roof, street, { unit = 6.25, door = '#6b4d3a', up, storeys = 2, ...more } = {}) => {
  const upper = storeys > 1;
  return { style: LAMELLA, seed: 6, walls: [wall], gable: wall, blind: 1, plain: 1, lights: 0, sober: 1, stack: 0, roof: 'gabled', ...roof, ...more, terrace: { unit, white: FRAME, fronts: [
    { to: street, parts: [{ door, u: 0.6, w: 0.95, over: 1 }, win(2.6, 1.8, 2, 1, 2.2), ...(upper ? [win(0.7, 0.9, 1, 3.5, 4.7), win(2.8, 1.7, 2, 3.5, 4.7)] : [])] },
    { to: street.map((v) => -v), parts: [win(0.5, 2.4, 3, 0.5, 2.2), { door: '#dcd9cf', u: 3.4, w: 0.9, glass: 1 }, ...(up ? [{ balcony: up, u: 0.3, w: 2.9, y: 2.8, deep: 1.2 }, win(0.7, 2, 2, 3, 4.8)] : upper ? [win(0.8, 1.7, 2, 3.5, 4.7)] : []), ...(upper ? [win(3.8, 1.4, 1, 3.5, 4.7)] : [])] },
  ] } };
};
const DARK = { sheet: '#626f78', pitch: 0.12 }, TILES = { tiles: 1, felt: '#c98457', pitch: 0.3 }, ROAD = { sheet: '#7f8a94', pitch: 0.22 };
const row = (wall, street) => homes(wall, DARK, street);
/** Stjärnbildsgatan: slabs of four floors that were cut down to rows of two in the 1980s, white boards, a balcony to the garden. */
const cut = (street) => homes('#dedbd0', TILES, street, { up: '#e8e6df' });

const { LOOKS: NAMED, named } = nameLooks('bergEast', [
  tower(6095.8, -4980.7, [0.56, -0.83]), tower(6060.5, -4940.9, [0.97, 0.26]), tower(6114.5, -4928.7, [0.88, 0.47]),
  // Tellusgatan, the curve from its western end
  ...all(tellus([0.85, 0.53]), [[6122.4, -4857.9]]), ...all(tellus([0.76, 0.65]), [[6142.9, -4826.6]]), ...all(tellus([0.66, 0.75]), [[6167.4, -4798.7]]), ...all(tellus([0.55, 0.83]), [[6195.5, -4774.5]]),
  ...all(tellus([0.43, 0.9]), [[6226.8, -4754.6]]), ...all(tellus([0.31, 0.95]), [[6260.6, -4739.1]]), ...all(tellus([0.16, 0.99]), [[6296.1, -4728.8]]),
  ...all(tellus(NORTH), [[6086.1, -4895.5], [6221.6, -4577.7]]),
  ...all(tellus(EAST), [[6253.3, -4677.4], [6252.7, -4640.7], [6256.3, -4604.5], [6307.9, -4679.6], [6307.3, -4643], [6310.9, -4606.8]]),
  tall(6014.2, -4820.9, '#d9d4c6', '#7d5f5e', '#a65f58', 0.043), tall(6049, -4745.6, '#d9d4c6', '#6f757c', '#8d8f8e', 0.043),
  tall(6110.3, -4682.2, '#cfc6b6', '#686e78', '#b4685f', 0.043), tall(6145.2, -4607, '#cfc6b6', '#686e78', '#b4685f', 0.043),
  // the garages before them, parking on top or grass
  ...all(store('#a8a49a', '#77725f'), [[6003.9, -4820.1], [6045.8, -4734.7]]), [6112.3, -4637.1, deck('#8b877d'), 28, 1], [6251.5, -4563.2, deck('#8d8d8b', { street: 1 })], // the third is 0.4 m higher than measured: the game's hill reaches 88.7 m under it, where the survey has its roof at 87.5 m; `street`: the fourth's floor is at its lowest corner, which puts its roof at the 89 m of the survey
  ...all(low('#9a6a58', '#7a5a4e'), [[6137.7, -4561.4], [6012.1, -4780.6]]),
  komet(6327.1, -5004.1, 5, 21.5),
  [6271.1, -4861.1, low('#a9a49a', '#5b656c', { blind: 1, gable: '#a9a49a', shop: { to: [WEST], h: 2.8, canopy: '#8f9694', portal: null, min: 9 } })], [6284.9, -4861.6, store('#a9a49a', '#68737a')],
  [6015.4, -4916.2, low('#b98a6a', '#606d76', { brick: 1 })],
  [6046.4, -5010.9, nursery('#c98457')], [6268.5, -4951.7, nursery('#b07a70')],
  [6075.8, -4555.7, low('#c9b79a', '#525e68', { fresh: 1, solar: { at: [[6058.5, -4559, 6071.4, -4566.7, 10], [6091.5, -4544.2, 6077.8, -4552.6, 11]] } })],
  // Stjärnbildsgatan, and the row along Kosmosgatan with the homes' terraces on the hill behind
  ...all(cut(WEST), [[6000.2, -4700.4]]), ...all(cut(NORTH), [[6034.4, -4676.5]]), ...all(cut(EAST), [[6060.9, -4662.1]]), ...all(cut([-0.83, 0.55]), [[6053.8, -4617.4]]),
  ...[[6120.5, -4530.1, 0.31], [6153.4, -4522.1, 0.12], [6184.1, -4520.8, -0.05], [6223.3, -4523.4, 0], [6244.1, -4523.8, -0.03], [6267.8, -4526.4, -0.13], [6294, -4532.6, -0.27], [6319.1, -4541.8, -0.4]].map(([x, z, lean]) => [x, z, homes('#d6d0c2', ROAD, [-lean, -Math.sqrt(1 - lean * lean)].map((v) => Math.round(v * 100) / 100), { up: '#8c7a66' })]),
  // the rows on Kosmosgatan's far side: boards in pale paint, stores along the lane
  ...all(row('#dcd6c4', NORTH), [[6344.1, -4377.6], [6289.9, -4269.9]]),
  ...all(row('#dcd6c4', EAST), [[6232.1, -4326.6], [6260.6, -4326.2], [6289.1, -4325.9], [6246.2, -4282.7]]), ...all(row('#dcd6c4', WEST), [[6317.2, -4325.4], [6333.7, -4281.6]]),
  ...all(store('#cfc9b8', '#6f7a80'), [[6344.2, -4387.9], [6289.9, -4280.2],
    [6242.6, -4326.3], [6271, -4326], [6299.5, -4325.6], [6306.8, -4325.6], [6256.7, -4282.4], [6323.2, -4281.8]]),
  ...all({ ...garage, gates: SOUTH }, [[6302.6, -4399.1], [6318.6, -4235.4], [6308.6, -4218.2], [6342.1, -4217.9]]), ...all({ ...garage, gates: NORTH }, [[6302.6, -4384.6]]), ...all({ ...garage, gates: EAST }, [[6223.1, -4369.8], [6240.5, -4368.2], [6260.6, -4365.1]]),
]);
export const LOOKS = NAMED;

export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
