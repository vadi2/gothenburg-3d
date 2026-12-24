// Kyrkbyn, 1951 to 1956: the homes round Kyrkbytorget, along Eketrägatan, Byalagsgatan and Inägogatan.
// Sources, and which walls are seen and which are only assumed: docs/reference/kyrkbyn.md.
import { LAMELLA, MODERN } from '../styles.js';
import { settleHouses } from './settle.js';

const ORANGE = '#d08a6c', BROWN = '#9c7c6c'; // tiles as an air photo shows them: the map's colours are darkened in the game
const BASE = [0.9, '#98948a']; // grey concrete

const brick = { style: LAMELLA, felt: ORANGE, walls: ['#9c8a63', '#978560', '#a28f69'], brick: 1, foot: BASE, roof: 'gabled', tiles: 1 };
const plaster = (wall, more) => ({ style: LAMELLA, felt: BROWN, walls: [wall], foot: BASE, roof: 'hipped', tiles: 1, ...more });
const RAILS = { cols: ['#d9d3bd'], every: 3, min: 9 }, WHITE_RAILS = { cols: ['#e3e0d6'], every: 2, min: 9, court: 1 };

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
  // Later houses: a bent one of 2016 in red under red sheet, two long white slabs under flat roofs.
  kyrkRed: { style: LAMELLA, walls: ['#97584a'], brick: 1, sheet: '#a35247', tiles: 1, roof: 'gabled', pitch: 0.35, fresh: 1, balcony: { cols: ['#97584a'], every: 3, to: [0, -1] } },
  // Two white towers on the rock by Biskopsgatan under pale yellow sheet; two houses finished after 2017 north of the library in brick under orange tiles.
  kyrkTower: { style: LAMELLA, walls: ['#dedcd4'], sheet: '#cdb981', roof: 'gabled', pitch: 0.4, tiles: 1, fresh: 1, plain: 1, trim: 1 },
  kyrkOrange: { style: LAMELLA, walls: ['#a87a66'], brick: 1, felt: ORANGE, roof: 'gabled', pitch: 0.45, tiles: 1, fresh: 1, boxes: { at: [] }, balcony: { cols: ['#d3d8d8'], every: 4, to: [-0.24, -0.97] } },
  // The care home on Byalagsgatan: wings under low hipped roofs of grey sheet, dark brick.
  kyrkCare: { style: LAMELLA, plain: 1, walls: ['#7d5749'], brick: 1, roof: 'gabled', pitch: 0.22, sheet: '#666d70', tiles: 1, boxes: { at: [] } },
  // Byalagsgatan's east side: white slabs under low grey-brown roofs (drawn as sheet; felt on a low gable becomes tiles), and two under brown tiles.
  kyrkFelt: { style: LAMELLA, walls: ['#dcdad3'], roof: 'gabled', pitch: 0.2, sheet: '#8d877d', trim: 1, balcony: { cols: ['#d6d3ca'], every: 2, to: [-1, 0.2] } },
  kyrkGallery: { style: LAMELLA, walls: ['#dcdad3'], roof: 'gabled', pitch: 0.35, felt: '#8f7468', tiles: 1, trim: 1, boxes: { at: [] }, balcony: { cols: ['#d6d3ca'], every: 3, to: [-1, 0] } },
  kyrkNewWhite: { style: LAMELLA, walls: ['#dcdbd5'], roof: 'flat', cap: '#d0d0cb', felt: '#c4c5c2', fresh: 1, plain: 1 },
};

// Middle of each house on the map (x east, z south, metres), its look, its height in decimetres, 1 to use it although the map has one.
const HOUSES = [
  [-3197, -503, 'kyrkCare'], [-3155, -516, 'kyrkCare'],
  [-3346, -269, 'kyrkTower'], [-3319, -290, 'kyrkTower'], [-3554, -593, 'kyrkOrange'], [-3521, -605, 'kyrkOrange'],
  [-3268, -390, 'kyrkFelt'], [-3228, -396, 'kyrkFelt'], [-3223, -588, 'kyrkGallery'], [-3240, -515, 'kyrkGallery'],
  [-3203, -663, 'kyrkRed'], [-3310, -906, 'kyrkNewWhite'], [-3264, -878, 'kyrkNewWhite'],
  // Eketrägatan 2 to 10, Äringsgatan and Byalagsgatan 8 to 12.
  [-3593, -235, 'kyrkBrick'], [-3576, -289, 'kyrkBrick'], [-3569, -344, 'kyrkBrick'], [-3562, -402, 'kyrkBrick'],
  [-3452, -210, 'kyrkBrick'], [-3408, -249, 'kyrkBrick'], [-3561, -254, 'kyrkBrick'],
  [-3424, -463, 'kyrkBrick'], [-3367, -450, 'kyrkBrick'], [-3309, -437, 'kyrkBrick'],
  // Eketrägatan 5, 7 and 9, Äringsgatan 4.
  [-3507, -293, 'kyrkBrickTower'], [-3500, -350, 'kyrkBrickTower'], [-3493, -405, 'kyrkBrickTower'], [-3464, -273, 'kyrkBrickTower'],
  // Round Kyrkbytorget. The map has the library as one storey and a bit.
  [-3558, -513, 'kyrkSquare'], [-3518, -566, 'kyrkLibrary', 72, 1], [-3499, -472, 'kyrkShops'], [-3475, -497, 'kyrkShops'],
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
