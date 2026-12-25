// Kyrkbyn, 1951 to 1956: the homes round Kyrkbytorget, along Eketrägatan, Byalagsgatan and Inägogatan.
// Sources, and which walls are seen and which are only assumed: docs/reference/kyrkbyn.md.
import { FLOOR, LAMELLA, MODERN } from '../styles.js';
import { settleHouses } from './settle.js';

const ORANGE = '#d08a6c', BROWN = '#9c7c6c'; // tiles as an air photo shows them: the map's colours are darkened in the game
const BASE = [0.9, '#98948a']; // grey concrete

const brick = { style: LAMELLA, felt: ORANGE, walls: ['#9c8a63', '#978560', '#a28f69'], brick: 1, foot: BASE, roof: 'gabled', tiles: 2 };
const plaster = (wall, more) => ({ style: LAMELLA, felt: BROWN, walls: [wall], foot: BASE, roof: 'hipped', tiles: 2, ...more });
const RAILS = { cols: ['#d9d3bd'], every: 3, min: 9 }, WHITE_RAILS = { cols: ['#e3e0d6'], every: 2, min: 9, court: 1 };

// The two towers by the rock: every floor has its windows a step beside those below, and at the low end of the roof stands a
// room under green sheet, with a corner left open as a terrace. `ring` was read off the city's aerial photo of 2025; the size of the windows is a guess.
const SHIFT = [0, 1.7, 0.6, 2.3, 1.1, 0.2], TOWER_WHITE = '#dedcd4', TOWER_GREEN = '#6f9080';
const ROUND = [[1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]]; // a wall takes the first that fits
const staggered = SHIFT.flatMap((u, floor) => [{ u: u + 0.3, w: 2, win: 2 }, { u: u + 4.1, w: 0.9, win: 1 }].map((p) => ({ ...p, y: [floor * FLOOR + 0.9, floor * FLOOR + 2.3] })));
const ENTRANCE = { u: 6.2, w: 1.1, door: '#5c6367', over: 1, once: 1 };
/** `door`: the side towards the drive between the two, where the entrance is assumed. */
const rockTower = (door, ring) => ({
  style: LAMELLA, walls: [TOWER_WHITE], blind: 1, gable: TOWER_WHITE, sheet: '#cdb981', roof: 'gabled', pitch: 0.4, tiles: 2, fresh: 1, plain: 1, trim: 1,
  terrace: { unit: 7.4, white: '#6d7376', alike: 1, fronts: [{ to: door, parts: [...staggered, ENTRANCE] }, ...ROUND.map((to) => ({ to, parts: staggered }))] },
  tower: { ring, h: 23.4, wall: TOWER_WHITE, gable: TOWER_WHITE, blind: 1, cap: TOWER_GREEN, deck: TOWER_GREEN, noPlant: 1 },
});

const RED_BRICK = { style: LAMELLA, walls: ['#97584a'], brick: 1, sheet: '#a35247', tiles: 2, fresh: 1, balcony: { cols: ['#97584a'], every: 3, to: [0, -1] } };
export const LOOKS = {
  // South of the square: weathered yellow-brown brick under orange tiles, cream balconies.
  kyrkBrick: { ...brick, balcony: { ...RAILS, court: 1 } },
  kyrkBrickTower: { ...brick, balcony: RAILS },
  // Yellow brick over shops, east of the square.
  kyrkShops: { ...brick, walls: ['#aa9062'], foot: [3.2, '#b9b6ae'], plain: 1 },
  // West of it: dark red brick in a frame of grey concrete, shops below.
  kyrkSquare: { ...brick, walls: ['#7d584b'], foot: [3.3, '#9d998f'], plain: 1 },
  // The library: two floors of concrete posts and beams.
  kyrkLibrary: { style: MODERN, walls: ['#a39f94'], seed: 140, roof: 'flat', cap: '#8f8c84', board: 0.4 },
  // North of the square: plaster under brown tiles.
  kyrkCream: plaster('#dedacb', { balcony: WHITE_RAILS }),
  kyrkPale: plaster('#dad7cc', { roof: 'gabled', balcony: { ...WHITE_RAILS, court: 0, every: 3 } }),
  kyrkPaleOrange: plaster('#dad7cc', { felt: ORANGE, roof: 'gabled', balcony: { ...WHITE_RAILS, court: 0, every: 3 } }),
  kyrkGreen: plaster('#a6aa9e', { balcony: { ...WHITE_RAILS, cols: ['#b9ccb9'], every: 3 }, foot: [3.1, '#a9a79f'] }),
  // The point houses of seven floors.
  kyrkSalmon: plaster('#cf9a80', { balcony: { ...RAILS, cols: ['#e3dfd4'] } }),
  kyrkWhite: plaster('#dfded6', { balcony: { ...RAILS, cols: ['#e3dfd4'] } }),
  kyrkMint: plaster('#ccd6cb', { balcony: { ...RAILS, cols: ['#e3dfd4'] } }),
  // Later houses: one of 2016 in red under red sheet, a tower with a tail whose roof climbs from the north to it (made as one slope, without its ridge); two long white slabs under flat roofs.
  kyrkRedTower: { ...RED_BRICK, sheet: '#74868e', roof: 'hipped', pitch: 0.3 },
  kyrkRed: { ...RED_BRICK, roof: 'gabled', pitch: 0.35 }, kyrkRedEnd: { ...RED_BRICK, roof: 'gabled', pitch: 0.35, hipAt: [-3190, -640] },
  kyrkRedClimb: { ...RED_BRICK, roof: 'lean_to', pitch: 0.18, steep: 1, ridge: [1, 0], falls: [-3200, -900] },
  // Two white towers on the rock by Biskopsgatan; two houses finished after 2017 north of the library in brick under orange tiles.
  kyrkTowerWest: rockTower([0.3, 0.95], [-3349.9, 278.6, -3344.6, 272.2, -3350.6, 266.3, -3353.7, 271, -3351.2, 273.1, -3353.3, 276]),
  kyrkTowerEast: rockTower([-0.26, -0.97], [-3328.9, 294.6, -3320.6, 292.1, -3322.4, 284.5, -3327, 285.9, -3326, 289.1, -3330.3, 289.6]),
  kyrkOrange: { style: LAMELLA, walls: ['#a87a66'], brick: 1, felt: ORANGE, roof: 'gabled', pitch: 0.45, tiles: 2, fresh: 1, boxes: { at: [] }, balcony: { cols: ['#d3d8d8'], every: 4, to: [-0.24, -0.97] } },
  // The care home on Byalagsgatan: wings under low hipped roofs of grey sheet, dark brick.
  kyrkCare: { style: LAMELLA, plain: 1, walls: ['#7d5749'], brick: 1, roof: 'gabled', pitch: 0.22, sheet: '#666d70', tiles: 2, boxes: { at: [] } },
  // Byalagsgatan's east side: white slabs under low grey-brown roofs (drawn as sheet; felt on a low gable becomes tiles), and two under brown tiles.
  kyrkFelt: { style: LAMELLA, walls: ['#dcdad3'], roof: 'gabled', pitch: 0.2, sheet: '#8d877d', trim: 1, balcony: { cols: ['#d6d3ca'], every: 2, to: [-1, 0.2] } },
  kyrkGallery: { style: LAMELLA, walls: ['#dcdad3'], roof: 'gabled', pitch: 0.35, felt: '#8f7468', tiles: 2, trim: 1, boxes: { at: [] }, balcony: { cols: ['#d6d3ca'], every: 3, to: [-1, 0] } },
  kyrkNewWhite: { style: LAMELLA, walls: ['#dcdbd5'], roof: 'flat', cap: '#d0d0cb', felt: '#c4c5c2', fresh: 1, plain: 1 },
};

// Middle of each house on the map (x east, z south, metres), its look, its height in decimetres, 1 to use it although the map has one.
const HOUSES = [
  [-3197, -503, 'kyrkCare'], [-3155, -516, 'kyrkCare'],
  [-3346, -269, 'kyrkTowerWest'], [-3319, -290, 'kyrkTowerEast'], [-3554, -593, 'kyrkOrange'], [-3521, -605, 'kyrkOrange'],
  [-3268, -390, 'kyrkFelt'], [-3228, -396, 'kyrkFelt'], [-3223, -588, 'kyrkGallery'], [-3240, -515, 'kyrkGallery'],
  [-3219.6, -640.2, 'kyrkRedTower'], [-3202.7, -640, 'kyrkRedEnd'], [-3199.6, -660.7, 'kyrkRedClimb'], [-3190.8, -683.5, 'kyrkRed'], [-3310, -906, 'kyrkNewWhite'], [-3264, -878, 'kyrkNewWhite'],
  // Eketrägatan 2 to 10, Äringsgatan and Byalagsgatan 8 to 12.
  [-3593, -235, 'kyrkBrick'], [-3576, -289, 'kyrkBrick'], [-3569, -344, 'kyrkBrick'], [-3562, -402, 'kyrkBrick'],
  [-3452, -210, 'kyrkBrick'], [-3408, -249, 'kyrkBrick'], [-3561, -254, 'kyrkBrick'],
  [-3424, -463, 'kyrkBrick'], [-3367, -450, 'kyrkBrick'], [-3309, -437, 'kyrkBrick'],
  // Eketrägatan 5, 7 and 9, Äringsgatan 4.
  [-3507, -293, 'kyrkBrickTower'], [-3500, -350, 'kyrkBrickTower'], [-3493, -405, 'kyrkBrickTower'], [-3464, -273, 'kyrkBrickTower'],
  // Round Kyrkbytorget.
  [-3558, -513, 'kyrkSquare'], [-3526.2, -553.4, 'kyrkLibrary'], [-3505.9, -576.4, 'kyrkLibrary'], [-3510.5, -552.7, 'kyrkLibrary'], [-3499, -472, 'kyrkShops'], [-3475, -497, 'kyrkShops'],
  [-3462, -552, 'kyrkGreen'],
  // Eketrägatan 14 to 20, Byalagsgatan 9 and 11, Inägogatan 10.
  [-3514, -640, 'kyrkCream'], [-3503, -685, 'kyrkCream'], [-3479, -740, 'kyrkCream'], [-3449, -792, 'kyrkCream'],
  [-3400, -543, 'kyrkCream'], [-3344, -531, 'kyrkCream'], [-3287, -517, 'kyrkCream'],
  // Eketrägatan 22 and 24, Inägogatan 23 to 33.
  [-3428, -840, 'kyrkPale'], [-3386, -868, 'kyrkPale'], [-3379, -897, 'kyrkPale'], [-3345, -871, 'kyrkPale'], [-3309, -851, 'kyrkPale'],
  [-3272, -827, 'kyrkPale'], [-3260, -767, 'kyrkPale'], [-3242, -727, 'kyrkPaleOrange'], [-3225, -685, 'kyrkPale'],
  [-3400, -749, 'kyrkSalmon'], [-3326, -782, 'kyrkSalmon'], [-3284, -693, 'kyrkSalmon'], [-3270, -581, 'kyrkSalmon'], [-3450, -621, 'kyrkSalmon'],
  [-3428, -695, 'kyrkWhite'], [-3266, -636, 'kyrkWhite'], [-3368, -802, 'kyrkMint'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
