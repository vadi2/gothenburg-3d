// Kyrkbyn, 1951 to 1956: the homes round Kyrkbytorget, along Eketrägatan, Byalagsgatan and Inägogatan.
// Sources, and which walls are seen and which are only assumed: docs/reference/kyrkbyn.md.
import { FLOOR, LAMELLA, MODERN } from '../styles.js';
import { TOPS } from './kyrkbyn-tops.js';
import { houseAt, settleHouses } from './settle.js';

const ORANGE = '#d08a6c', BROWN = '#9c7c6c', FRESH = '#e0946a'; // tiles as an air photo shows them: the map's colours are darkened in the game
const BASE = [0.9, '#98948a']; // grey concrete

const brick = { style: LAMELLA, felt: ORANGE, walls: ['#9c8a63', '#978560', '#a28f69'], brick: 1, foot: BASE, roof: 'gabled', tiles: 2 };
const plaster = (wall, more) => ({ style: LAMELLA, felt: BROWN, walls: [wall], foot: BASE, roof: 'hipped', tiles: 2, ...more });
const RAILS = { cols: ['#d9d3bd'], every: 3, min: 9 }, WHITE_RAILS = { cols: ['#e3e0d6'], every: 2, min: 9, court: 1 };
// The high houses are turned by 12 degrees; `at`: their balconies, read off the city's aerial photos of 2017, 2021 and 2025, where the walls to the south and east show.
const EAST = [0.98, -0.21], SOUTH = [-0.21, -0.98], RENDER = { walls: ['#ded4b8'], brick: 0, pitch: 0.36 }; // a little lower, so that its ridge ends under the eastern half's
const high = (row, more) => ({ ...brick, felt: FRESH, pitch: 0.37, stack: 0, boxes: { at: [] }, balcony: { cols: ['#e6e4dc'], every: 1, from: 0, ...row }, ...more });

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

export const LOOKS = {
  // South of the square: three floors in white plaster under orange tiles. Seven were white by 2017; Byalagsgatan 8 to 12 were yellow brick then, white by 2023.
  kyrkLong: plaster('#e0ddd2', { felt: FRESH, roof: 'gabled', balcony: { ...RAILS, cols: ['#e6e4dc'], court: 1 } }),
  // The high houses between them: a body from west to east in two halves, in weathered yellow-brown brick, and one from north to south in cream plaster (pipeline/blocks/eketragatan.py).
  kyrkHighWest: high({ to: SOUTH, at: [0.8] }),
  kyrkHighEast: high({ to: EAST, at: [0.14, 0.56] }),
  kyrkHighSouth: high({ to: SOUTH, at: [0.35, 0.86] }, RENDER),
  kyrkHighSouthBrown: high({ to: SOUTH, at: [0.35, 0.86], cols: ['#8d5a4a'] }, RENDER),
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
  // Later houses: a bent one of 2016 in red under red sheet, two long white slabs under flat roofs.
  kyrkRed: { style: LAMELLA, walls: ['#97584a'], brick: 1, sheet: '#a35247', tiles: 2, roof: 'gabled', pitch: 0.35, fresh: 1, balcony: { cols: ['#97584a'], every: 3, to: [0, -1] } },
  // Two white towers on the rock by Biskopsgatan; two houses finished after 2017 north of the library in brick under orange tiles.
  kyrkTowerWest: rockTower([0.3, 0.95], [-3349.9, 278.6, -3344.6, 272.2, -3350.6, 266.3, -3353.7, 271, -3351.2, 273.1, -3353.3, 276]),
  kyrkTowerEast: rockTower([-0.26, -0.97], [-3328.9, 294.6, -3320.6, 292.1, -3322.4, 284.5, -3327, 285.9, -3326, 289.1, -3330.3, 289.6]),
  kyrkOrange: { style: LAMELLA, walls: ['#a87a66'], brick: 1, felt: ORANGE, roof: 'gabled', pitch: 0.45, tiles: 2, fresh: 1, boxes: { at: [] }, balcony: { cols: ['#d3d8d8'], every: 4, to: [-0.24, -0.97] } },
  // The care home on Byalagsgatan: wings under low hipped roofs of grey sheet, dark brick.
  kyrkCare: { style: LAMELLA, plain: 1, walls: ['#7d5749'], brick: 1, roof: 'gabled', pitch: 0.22, sheet: '#666d70', tiles: 2, boxes: { at: [] } },
  // Byalagsgatan's east side: white slabs under low grey-brown roofs (drawn as sheet; felt on a low gable becomes tiles), and two under brown tiles.
  kyrkFelt: { style: LAMELLA, walls: ['#dcdad3'], roof: 'gabled', pitch: 0.2, sheet: '#69625b', trim: 1, balcony: { cols: ['#d6d3ca'], every: 2, to: [-1, 0.2] } },
  kyrkGallery: { style: LAMELLA, walls: ['#dcdad3'], roof: 'gabled', pitch: 0.35, felt: '#8f7468', tiles: 2, trim: 1, boxes: { at: [] }, balcony: { cols: ['#d6d3ca'], every: 3, to: [-1, 0] } },
  kyrkNewWhite: { style: LAMELLA, walls: ['#dcdbd5'], roof: 'flat', cap: '#d0d0cb', felt: '#c4c5c2', fresh: 1, plain: 1 },
};

// Middle of each house on the map (x east, z south, metres), its look, its height in decimetres, 1 to use it although the map has one.
const HOUSES = [
  [-3197, -503, 'kyrkCare'], [-3155, -516, 'kyrkCare'],
  [-3346, -269, 'kyrkTowerWest'], [-3319, -290, 'kyrkTowerEast'], [-3554, -593, 'kyrkOrange'], [-3521, -605, 'kyrkOrange'],
  [-3268, -390, 'kyrkFelt'], [-3228, -396, 'kyrkFelt'], [-3223, -588, 'kyrkGallery'], [-3240, -515, 'kyrkGallery'],
  [-3203, -663, 'kyrkRed'], [-3310, -906, 'kyrkNewWhite'], [-3264, -878, 'kyrkNewWhite'],
  // Eketrägatan 2 to 10, Äringsgatan and Byalagsgatan 8 to 12.
  [-3593, -235, 'kyrkLong'], [-3576, -289, 'kyrkLong'], [-3569, -344, 'kyrkLong'], [-3562, -402, 'kyrkLong'],
  [-3452, -210, 'kyrkLong'], [-3408, -249, 'kyrkLong'], [-3561, -254, 'kyrkLong'],
  [-3424, -463, 'kyrkLong'], [-3367, -450, 'kyrkLong'], [-3309, -437, 'kyrkLong'],
  // Eketrägatan 5, 7 and 9, Äringsgatan 4.
  [-3513.9, -299, 'kyrkHighWest'], [-3502.9, -298.3, 'kyrkHighEast'], [-3506, -289.5, 'kyrkHighSouth'],
  [-3506.6, -356, 'kyrkHighWest'], [-3495.6, -355.3, 'kyrkHighEast'], [-3498.7, -346.5, 'kyrkHighSouthBrown'],
  [-3499.7, -410.7, 'kyrkHighWest'], [-3488.7, -410, 'kyrkHighEast'], [-3491.8, -401.2, 'kyrkHighSouth'],
  [-3469.5, -278.6, 'kyrkHighWest'], [-3458.5, -277.9, 'kyrkHighEast'], [-3461.6, -269.1, 'kyrkHighSouth'],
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

export function settle(buildings) {
  const n = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (LOOKS[b.look]) {
    b.tops = houseAt(TOPS, b.r[0])?.[2];
    if (/^kyrkHigh[ES]/.test(b.look)) b.gables = 'V'; // across the longer side, which for the almost square eastern half is the one from north to south, by 8 cm
  }
  return n;
}
