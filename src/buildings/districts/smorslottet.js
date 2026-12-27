// The new quarter where Robertshöjdsgatan meets Smörslottsgatan, x 5365 to 5490, z -825 to -650 (T56): four long houses of flats under ridged roofs of dark sheet, two towers across the street, a deck in the yard. Being finished when the photo of 2025 was taken.
// Houses: pipeline/far/smorslottet-houses.json, with the stair bays of the two western ones as pieces of their own. The ground: src/yards/far/smorslottet.js. What is seen and what is a guess: docs/reference/kalltorp.md
import { LAMELLA, INDUSTRY, MODERN } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';

const SHEET = '#5b6871', RAIL = { cols: ['#e6e5e1'], every: 2, from: 1, min: 20 };
const EAST = [0.954, -0.299], WEST = [-0.9, -0.434]; // the sides with the panels: of the two long houses by the lower street, of the two by the upper one
/** Flats under a ridge, `fields`: the panels on the slope towards `side`, parts of the ridge from the north. */
const long = (wall, side, fields) => ({ style: LAMELLA, walls: [wall], brick: 1, roof: 'gabled', sheet: SHEET, pitch: 0.5, fresh: 1, stack: 0, lights: 1, balcony: { ...RAIL, to: side }, solar: { parts: fields.map((f) => [...side, ...f, 0.2, 0.6]) } });
const [low, high] = [long('#bd8a70', EAST, [[0.23, 0.45], [0.55, 0.78], [0.87, 0.98]]), long('#c3aa9b', WEST, [[0.3, 0.49], [0.51, 0.68]])];
const bay = { style: LAMELLA, walls: ['#c3aa9b'], brick: 1, roof: 'flat', felt: SHEET, fresh: 1, noPlant: 1, plain: 1 };
const box = (x, z, long, deep, walls) => ({ at: [x - long / 2, z - deep / 2, x + long / 2, z - deep / 2, x + long / 2, z + deep / 2, x - long / 2, z + deep / 2], skin: 'slate', walls });
const tower = (at, works) => ({ style: MODERN, homes: 1, walls: ['#cdbfae'], roof: 'flat', felt: '#64737e', cap: '#c9c4ba', fresh: 1, noPlant: 1, balcony: { cols: ['#e6e5e1'], every: 2, from: 1, min: 12 }, works, solar: { at } });

export const { LOOKS, named: HOUSES } = nameLooks('smorslottet', [
  [5474.65, -787.7, low], [5453.85, -720.25, low], [5399.15, -779.35, high], [5421.9, -733, high],
  ...[[5410.45, -773.55], [5402.2, -790.45], [5433.25, -727.2], [5425, -744.1]].map(([x, z]) => [x, z, bay]),
  [5391.95, -710.55, tower([[5395, -720.4, 5396.4, -708.7, 7], [5396.6, -708, 5397.4, -701.8, 7]], [box(5388, -713, 3, 2.4, 1.4), box(5388, -704, 1.8, 1.8, 1)])],
  [5381.55, -668, tower([[5390, -673, 5385.6, -666.6, 6.5], [5385, -665.7, 5380, -658.4, 6.5]], [box(5380, -672, 2.6, 2.4, 1.4)])],
  [5435, -804.75, { style: INDUSTRY, walls: ['#b9b7b0'], roof: 'flat', felt: '#7d7f80', blind: 1, noPlant: 1 }],
]);

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
