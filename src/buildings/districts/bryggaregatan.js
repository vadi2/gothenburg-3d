// The old corner house between Skeppsbron and Stora Badhusgatan: brown stone towards the river, with oriels over an arcade, a blind gable painted deep red at its north-eastern end that everybody sees from the quay, yellow walls
// round the yard. Cut into its wings by pipeline/blocks/bryggaregatan.py. Gable, front and the yellow end under its mansard: a photo from Skeppsbron of 2021 (docs/reference/harbour.md); tiles, the other roofs
// and the flat part in the yard: the city's aerial photo of 2025. Guesses: the walls to the south and the south-west, and the ground floor.
import { dormers, mansard, plaster } from './viktoriagatan.js';
import { flat, settleHouses } from './settle.js';

const STONE = '#75685a', DARK = '#5d5349', YELLOW = '#cfab55', RED = '#7f3f41', SLATE = '#7f8285', LEAD = '#5e5a55';
const RIVER = [-0.73, 0.683], STREET = [-0.594, -0.805], YARD = [0.73, -0.683], COURT = [0.418, 0.908], EAST = [0.594, 0.805];

const stone = (roof, more) => plaster(STONE, 6, roof, { seed: 24, foot: [4, DARK, 0, 0, 1], roof: 'gabled', joined: undefined, steep: 1, ...more });
/** The walls to the yard. */
const yellow = (to) => ({ clad: { col: YELLOW, faces: [{ to }] } });
/** An oriel with its middle `m` metres from the left end of the front, over the four floors above the arcade. */
const oriel = (m) => ({ kind: 'jut', to: RIVER, min: 9, hex: STONE, under: DARK, frame: '#8d8171', lid: LEAD, at: [m], shape: [[-1.5, 0], [-0.9, 0.9], [0.9, 0.9], [1.5, 0]], y0: 4.6, y1: 18.6, rows: [5.6, 9, 12.4, 15.8].map((y) => [y, 1.9]), faces: [[0.2, 0.8], [0.12, 0.88], [0.2, 0.8]] });
const arcade = { kind: 'stonearches', to: RIVER, min: 9, wall: STONE, dark: DARK, frame: '#3f3a38', every: 2.9 };

export const LOOKS = {
  bgRiver: stone('#a4988c', { gable: RED, ends: 0.7, pitch: 1, ...yellow(YARD), art: [arcade, oriel(8.2), dormers(RIVER, LEAD, 3), dormers(YARD, LEAD, 4.4)] }),
  bgTiles: stone(undefined, { ...yellow(EAST), felt: '#c8814f', tiled: 1, tiles: 1, pitch: 1.35, art: [arcade, oriel(5.9), dormers(STREET, '#d2cabb', 3.3)] }),
  bgEnd: plaster(YELLOW, 3, SLATE, { foot: [3.6, '#a79c86', 0, 0, 1], ...mansard(SLATE, SLATE, 3), art: [YARD, STREET, COURT].map((to) => dormers(to, SLATE, 3, { min: 6 })) }),
  bgYard: flat(YELLOW, '#8a898b'),
};

const HOUSES = [[-670.3, 338.35, 'bgRiver'], [-680, 352.2, 'bgTiles'], [-669.6, 358.8, 'bgEnd'], [-662.2, 345.15, 'bgYard']];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
