// The shops, halls and offices west of Hagen's hill, south of the tram line, x -5300 to -4980, z 3760 to 4205 (pipeline/hagen-shops.json, by western_villas.py; in public/data/far-houses.json), among them the office under roofs of green sheet that stands round a rock by the crossroads.
// Outlines and eaves are the city's survey, but how high its lower sides are is a guess; roofs were seen in the aerial photo of 2025. Walls, windows and doors are a guess. The villas round them: western-villas.js. docs/reference/hagen.md
import { keepDecks, settleHouses } from './settle.js';
import { INDUSTRY, LAMELLA, MODERN } from '../styles.js';

const MINT = '#a9ccba', GREEN = '#7fab98', PALE = '#d9d8d2';
const FADED = '#bbaca8'; // red sheet that the sun has bleached: a redder one is drawn far darker, see `grey` in ../extrude.js
const flat = (style, wall, more) => ({ style, walls: [wall], plain: 1, roof: 'flat', cap: PALE, stack: 0, ...more });
const office = (more) => flat(MODERN, '#d6cdbb', { cap: MINT, deck: [GREEN], noPlant: 1, ...more });
const home = (more) => ({ style: LAMELLA, walls: ['#e2ddd0'], plain: 1, stack: 0, ...more });

export const LOOKS = {
  westHagenGreen: office(), westHagenGreenGlass: office({ walls: ['#8fa3ab'], cap: '#5b6b7c' }),
  westHagenHall: flat(INDUSTRY, '#c9c8c2'), westHagenHallDark: flat(INDUSTRY, '#8b8d8c'), westHagenHallRed: flat(INDUSTRY, '#b9927f', { cap: '#c29a90' }), westHagenBigShop: flat(INDUSTRY, '#c4c3be', { cap: '#a9553a' }),
  westHagenRedHouse: flat(LAMELLA, '#c9b9a3', { cap: '#8f5a4c' }), westHagenOffices: flat(MODERN, '#cfcac0'),
  westHagenDeck: flat(INDUSTRY, '#b7b3aa', { blind: 1, board: 1.1, noPlant: 1, paved: 1, street: 1 }),
  westHagenFlats: home({ roof: 'hipped', pitch: 0.42, tiles: 1 }), westHagenSlab: home({ roof: 'gabled', pitch: 0.16, pasted: 1 }), westHagenSchool: home({ roof: 'gabled', pitch: 0.25 }), westHagenWing: home({ roof: 'gabled', pitch: 0.3, tiles: 1 }),
  westHagenTiles: home({ roof: 'hipped', pitch: 0.35, tiles: 1 }), westHagenLow: flat(LAMELLA, '#cfccc3'),
};

// x, z, look, and the colour of its roof in place of the one read by the program (settle.js).
const HOUSES = [
  [-5049.3, 3779, 'westHagenGreenGlass'], [-5091.6, 3808.7, 'westHagenGreen'], [-5088.9, 3815, 'westHagenGreen'], [-5014.6, 3813, 'westHagenGreen'], [-5011.4, 3807.2, 'westHagenGreen'], [-5098.1, 3856.5, 'westHagenGreen'], [-4993, 3859.3, 'westHagenGreen'], [-5056.9, 3851.8, 'westHagenDeck'],
  [-5157.2, 3920.8, 'westHagenBigShop'], [-5168.2, 3907.9, 'westHagenHallDark'], [-5062, 3922.9, 'westHagenHall'], [-5084.9, 3946.3, 'westHagenHall'], [-5110.4, 3948.2, 'westHagenTiles'],
  [-5275.5, 4058.3, 'westHagenHallRed', undefined, undefined, FADED], [-5266.8, 4051.4, 'westHagenHallRed'], [-5255.6, 4041.7, 'westHagenHallRed', undefined, undefined, FADED], [-5246.2, 4033.9, 'westHagenHallRed'], [-5235, 4025.6, 'westHagenHallRed', undefined, undefined, FADED], [-5238.4, 4004.4, 'westHagenHallRed'],
  [-5080.5, 4012.6, 'westHagenOffices'], [-5108.9, 4054.9, 'westHagenRedHouse'], [-5094.4, 4074.6, 'westHagenHallDark'], [-5088.4, 4094.5, 'westHagenHallDark'], [-5097.2, 4098.8, 'westHagenHallDark'], [-5112.2, 4100.2, 'westHagenHall'], [-5160.9, 4094.5, 'westHagenHall'], [-5173.1, 4137.9, 'westHagenHall'],
  [-5180.5, 4065.2, 'westHagenHallDark'], [-5219.9, 4093.2, 'westHagenHall'], [-5207.9, 4127.6, 'westHagenHall'], [-5260.1, 4110.9, 'westHagenHallDark'], [-5276.5, 4119.4, 'westHagenHallDark'], [-5119.3, 4145.4, 'westHagenOffices'], [-5110.8, 4130.2, 'westHagenOffices'], [-5097.4, 4173.9, 'westHagenLow'],
  [-5010.5, 4063.7, 'westHagenFlats'], [-5448.6, 4140.4, 'westHagenSlab'], [-5472.1, 4151.8, 'westHagenSlab'], [-5461.6, 4143.8, 'westHagenLow'], [-5270.7, 4156, 'westHagenWing'], [-5231.6, 4181.6, 'westHagenSchool'], [-5198.9, 4184.6, 'westHagenSchool'],
];

/** Sets their looks. Comes before western-villas.js, which has the villas. Returns how many houses it found. */
export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  keepDecks(buildings, LOOKS, /^westHagenGreen$/); // a green read off the photo is drawn grey: `faint` in ../extrude.js
  return found;
}
