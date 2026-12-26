// The centre of Mölndal, x 2000 to 3000 and z 5570 to 6000: the shopping centre and the squares of 1976 and later, flats on both sides of the church hill, Fässbergsskolan and the villas round Frölundagatan.
// Outlines, floors, doors and which house has which look: pipeline/mapped/molndal-centre.json. What was seen in photos and what is a guess: docs/reference/molndal-centre.md. The church, the hotel and the round office: features/landmarks/.
import { INDUSTRY, LAMELLA, MODERN, PLAIN } from '../styles.js';

/** The way a wall faces, [east, north], from degrees from east over north. */
const way = (deg) => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
const RED = '#8a5040', DARK = '#574640', TAN = '#c9ac82', WHITE = '#dfddd5';
const chimneys = (every) => ({ every, rows: [[0.5, 1], [-0.7, 2]], size: [0.45, 0.8], high: 1.2 });
const flat = (style, walls, more) => ({ style, walls, roof: 'flat', cap: '#5f6366', ...more });
/** Flats under a ridged roof of tiles; balconies on the sides that face `to`. */
const flats = (walls, to, more) => ({ style: LAMELLA, walls, roof: 'gabled', tiles: 1, pitch: 0.4, eaves: 0.4, grounded: 1, dormers: 'gables', stacks: chimneys(18), balcony: to.map((deg) => ({ every: 3, from: 0, cols: [WHITE], to: way(deg) })), ...more });
/** Flats of about 1980 to 1990 in brick over shops: a dark, glassy ground floor to the street. */
const town = (walls, to, more) => flats(walls, to, { brick: 1, fresh: 1, stacks: undefined, stack: 0, eaves: 0.3, ...more });
/** A slab of the 2010s: brick, deep dark windows, balconies with fronts of glass. */
const tower = (wall, to) => flat(LAMELLA, [wall], { brick: 1, fresh: 1, stack: 0, cap: '#2f3133', grounded: 1, foot: [3.6, '#3a3c3e'], balcony: { cols: ['#3d4245'], every: 3, from: 1, to: way(to) } });

/** Shops along the walls that face `to`: glass between dark posts, a board over it. */
const shops = (...to) => ({ art: to.map((deg) => ({ kind: 'woodshops', to: way(deg), min: 9, wood: '#3b3d3e', board: '#c9c4b6', sheet: '#4a4d4f', stone: '#77736b', every: 3.8 })) });
const ROUND = [14, 104, 194, 284].map(way);
/** A closed box of sheet with glass under a thin canopy at its foot. */
const box = (wall, cap) => ({ style: INDUSTRY, blind: 1, walls: [wall], gable: wall, roof: 'flat', cap, board: 0.5, shop: { to: ROUND, h: 4.2, min: 8, canopy: '#34383b', portal: null, frame: '#2f3336' } });

export const LOOKS = {
  // The shopping centre of 2018: closed boxes of grey sheet over a floor of glass, one corner in rust-red ribs, white-grey fronts to the south. From photos of the consultants who designed it.
  mceGalleria: box('#868c90', '#3a3e42'),
  // Three blocks of flats stand on the pale part. Outlines and floors from the map, colours a guess.
  mceGalleriaPale: { ...box('#c4c4bd', '#4a4e51'), tower: [
    { ring: [2793.4, -5878, 2857, -5861.4, 2860, -5873.2, 2796.6, -5889.6], h: 29.3, wall: '#737c84', cap: '#3f4447', style: LAMELLA },
    { ring: [2864.8, -5859.4, 2876.8, -5856.2, 2892.2, -5912, 2879.8, -5915.4], h: 35.1, wall: '#cfcfc8', cap: '#54585a', style: LAMELLA },
    { ring: [2803.8, -5925, 2864.9, -5909, 2871.3, -5917.8, 2806.2, -5934.8], h: 23.5, wall: '#cfcfc8', cap: '#54585a', style: LAMELLA },
  ] },
  mceGalleriaRust: { ...box('#8a4d33', '#5f3626'), shop: undefined }, // over Broslättsgatan
  mceBridge: flat(MODERN, ['#8b9196'], { seed: 255, homes: 0, noPlant: 1, shut: 1 }),
  mceTowerRed: tower('#8f4c3a', 194), mceTowerDark: tower('#4f423d', 14),

  // Brogatan and Mölndals torg: the craftsmen's house of 1933, its neighbour of the fifties, the bank of 1975 in brick; the shops of 1976. Materials but for the pale render: guesses.
  mceCraft: { style: LAMELLA, walls: ['#eecfaf'], roof: 'hipped', tiles: 1, pitch: 0.45, eaves: 0.4, plain: 1, grounded: 1, ...shops(107, 17), stacks: chimneys(16) },
  mceBank50: { style: LAMELLA, walls: ['#cfc09a'], roof: 'gabled', tiles: 1, pitch: 0.36, eaves: 0.4, plain: 1, grounded: 1, dormers: 'gables', ...shops(17) },
  mceBank: flat(LAMELLA, ['#85503f'], { brick: 1, plain: 1, stack: 0, grounded: 1, ...shops(17, 107, 197), bands: { col: '#b9a487', from: 0, to: 0.12 } }),
  mceOffice: flat(MODERN, ['#b9bbb6', '#a56f58'], { homes: 0, ...shops(107, 197) }),
  mceMall: { ...box('#a07866', '#5f6366'), shop: { to: [17, 107, 197, 287].map(way), h: 3, min: 8, canopy: '#4a4d4f', portal: null, frame: '#3b3d3e' }, noPlant: 0 },
  mceLibrary: flat(MODERN, ['#b7b4aa'], { homes: 0 }),
  mceBrogatan: flat(LAMELLA, ['#9a6654'], { brick: 1, stack: 0, grounded: 1, ...shops(17, 107, 197, 287), balcony: { cols: [WHITE], every: 3, from: 1 } }),
  mceBergTan: town([TAN], [107], shops(107)), mceBergRed: town(['#a3634d'], [288, 18]),
  mceTempelTan: town([TAN], [289, 199]), mceTempelRed: town([RED], [109], shops(289)), mceTorget: town(['#9c6350'], [17, 197], { dormers: 0, ...shops(17, 107, 197, 287) }),
  mceCover: { style: PLAIN, walls: ['#8f9292'], roof: 'flat', cap: '#4b4c4d', noPlant: 1 },
  mceShed: { style: PLAIN, walls: ['#8c4a3a', '#c9bd9c'], roof: 'flat', cap: '#4b4a48', noPlant: 1 },

  // Round the church hill: the parish hall of 1968, the parking house against the slope, flats in pale render, the heating plant (its stack: features/landmarks/molndal-heat-stack.js).
  mceParish: flat(LAMELLA, ['#7d4a3a'], { brick: 1, plain: 1, stack: 0, grounded: 1, cap: '#4b3f37' }),
  mceDeck: { style: INDUSTRY, plain: 1, blind: 1, walls: ['#3b3c3c'], gable: '#3b3c3c', roof: 'flat', cap: '#a9a79f', board: 1.1, deck: ['#8d8a86'], noPlant: 1, paved: 1, hall: 4, bands: { col: '#a9a79f', from: 0, to: 0.4 } },
  mceStorgatan: flats(['#d9cba4'], [304], { loft: 0.6 }), mceSlope: flats(['#dcd3b8', '#cfc4a4'], [179, 269], { loft: 1 }),
  mceKvarnby: flats(['#d6c08c', '#dcd6c6', '#c7b08a'], [195, 285], { loft: 1 }),
  mceYellow: { style: LAMELLA, villa: 1, walls: ['#e3d29a'], roof: 'hipped', tiles: 1, pitch: 0.6, eaves: 0.4, plain: 1 },
  mceVilla: { style: LAMELLA, villa: 1, walls: ['#ddd3bb', '#cdbb94'], roof: 'gabled', tiles: 1, pitch: 0.5, eaves: 0.4, plain: 1, dormers: 'gables' },
  mceHeat: flat(LAMELLA, ['#8a5343'], { brick: 1, plain: 1, stack: 0, hall: 2, noPlant: 1 }),

  // Fässbergsskolan and the sports hall; flats by Frölundagatan. Guesses.
  mceSchool: flat(LAMELLA, ['#9a6049'], { brick: 1, plain: 1, stack: 0, grounded: 1, bands: { col: '#d3cfc2', from: 0.0, to: 0.12 } }),
  mceSports: flat(INDUSTRY, ['#c6c5bd'], { hall: 2 }),
  mceHall: flat(INDUSTRY, ['#b9bdbb'], { hall: 1 }),
  mceFrolunda: flats([DARK], [27, 297], { brick: 1, cap: '#4a4746' }),
  mcePoint: flats(['#d9c99c'], [180, 0], { roof: 'pyramidal', dormers: 0, stacks: undefined, loft: 1 }),
};

/** Every house has its look in the list already. */
export const settle = () => 0;
