// The valley at Krokslätt: Mölndalsvägen from Liseberg to the allotments at Milpålegatan, and the slope behind it up to Utlandagatan.
// Colours, floors and roofs after an air photo of 2013 and photos from the hill across the valley; see docs/reference/krokslatt.md, also for what is a guess.
import { LAMELLA, LANDSHOVDING, MODERN, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const RED = '#cd8672', BROWN = '#93695a', SHEET = '#a4615a', TAN = '#ab9683'; // roofs as the photo shows them: the map's colours are darkened in the game
const CLAY = '#bf8a69';

const block = (wall, balcony, more) => ({ style: LAMELLA, felt: RED, walls: [wall], roof: 'gabled', tiles: 1, ...(balcony ? { balcony: { cols: [balcony], every: 3, min: 9 } } : { plain: 1 }), ...more });

export const LOOKS = {
  // The curve: eight floors of yellow brick between rendered strips, a red ledge over the ground floor, a low roof of light brown tiles.
  krokArc: { style: LAMELLA, felt: TAN, walls: ['#bfa370'], brick: 1, tight: 1, plain: 1, roof: 'gabled', tiles: 1, pitch: 0.2,
    dress: { min: 4, to: [0.9, 0.3], joints: { col: CLAY, width: 0.9 }, ledge: { col: '#a8523c', at: 5 } } },
  krokArcBack: { style: LAMELLA, felt: TAN, walls: ['#bfa370'], brick: 1, roof: 'hipped', pitch: 0.25, balcony: { cols: [CLAY], every: 3, min: 9 } },
  // One floor of shops along the tracks, and the two slabs behind it: yellow brick, dark balconies and roofs.
  krokShops: { style: MODERN, seed: 60, walls: ['#4c4d4e'], roof: 'flat', felt: '#3a3a3c', cap: '#d3d3cf', board: 0.9 },
  krokSlab: { style: LAMELLA, walls: ['#b99d68'], brick: 1, roof: 'hipped', sheet: '#3f4145', balcony: { cols: ['#4a443c'], every: 2, min: 9 } },
  krokTiled: block('#b5a680', '#dcdbd3', { brick: 1, roof: 'hipped' }),
  krokAmber: block('#ab7f55', '#b9a287', { brick: 1, felt: BROWN, pitch: 0.25 }),
  krokGrey: block('#80695a', '#4d4640', { brick: 1, roof: 'hipped' }),
  krokRed: block('#87513f', null, { brick: 1, roof: 'hipped' }),
  // Offices: yellow brick with a dark flat roof; old works of beige brick under brown tiles with a hall of glass between them.
  krokOffice: { style: LAMELLA, walls: ['#bca26e'], brick: 1, tight: 1, plain: 1, roof: 'flat', felt: '#45464a', cap: '#d9d8d2', board: 0.5 },
  krokWorks: { style: LAMELLA, felt: BROWN, walls: ['#bda26c'], brick: 1, tight: 1, plain: 1, roof: 'gabled' },
  krokGlass: { style: MODERN, walls: ['#3c4144'], roof: 'flat', felt: '#4a4d50', cap: '#3c4144' },
  krokBeige: { style: LAMELLA, walls: ['#a89c80'], brick: 1, tight: 1, plain: 1, roof: 'flat', felt: '#4a4d50', cap: '#4a4d50', board: 0.4 },
  // Red-brown brick with long balconies and a pale flat roof.
  krokTerrace: { style: LAMELLA, walls: ['#7f4a3a'], brick: 1, roof: 'flat', felt: '#b9b8b4', cap: '#c9c8c3', board: 0.4, balcony: { cols: ['#7b5a4c'], every: 2, min: 9 } },
  krokWhite: { style: LAMELLA, walls: ['#e4e4e0'], roof: 'flat', felt: '#c9c9c5', cap: '#dededa', balcony: { cols: ['#5b6064'], every: 3, min: 7 } },
  krokCream: block('#e0d8c4', null, { roof: 'hipped' }),
  krokPale: block('#dcddd8', null, { felt: BROWN }),
  krokGreyWood: { style: WOOD, felt: RED, walls: ['#a3adb3'], roof: 'gabled' },
  krokBlueWood: { style: WOOD, felt: RED, walls: ['#4a77a6'], roof: 'gabled' },
  krokWhiteWood: { style: WOOD, felt: RED, walls: ['#e3e2dc'], roof: 'gabled' },
  // Thorburnsgatan 4: grey boards over a ground floor of red-brown brick, dark red dormers.
  krokHovding: { style: LANDSHOVDING, felt: '#8f5c50', walls: ['#a4aab0'], seed: 60, roof: 'gabled', tiles: 1, dormers: 1, plain: 1 },
  // The corner house of about 2010: six floors of dark red, a black roof.
  krokCrimson: { style: LAMELLA, walls: ['#7b3a35'], fresh: 1, plain: 1, roof: 'flat', felt: '#3d3f43', cap: '#3d3f43', foot: [3.4, '#8f8069'] },
  // Render of the 1930s and 40s, every house in its own colour, under red tiles or red sheet.
  krokYellow: block('#d0b46f', null),
  krokButter: block('#e4d4a4', null),
  krokBalcony: block('#dcc991', '#dfdcd2'),
  krokChalk: block('#e3e1d9', null),
  krokChalkRed: block('#dedbcf', '#6a6460', { felt: SHEET, dormers: 1 }),
  krokMintRed: block('#a8bfb2', null, { felt: SHEET, dormers: 1 }),
  krokOchre: block('#c8a75e', null, { dormers: 1 }),
  krokCorner: block('#c4a158', null, { felt: BROWN, foot: [3.6, '#dcdad2'] }),
  krokPink: block('#e0bda6', null),
  krokPaleBalcony: block('#dadcd2', '#e6e6e0'),
  krokMint: block('#a3bbb1', '#dfe5e0'),
  krokOchreBrown: block('#c69d4c', '#5a4a3c', { felt: BROWN, roof: 'hipped' }),
  krokBrick: block('#b99a60', null, { brick: 1, roof: 'hipped' }),
  krokBrickBrown: block('#a98c5a', null, { brick: 1, roof: 'hipped', felt: BROWN }),
};

// Middle of each house on the map (x east, z south, metres), its look, its height in decimetres where the map only guesses it (1: even where it does not).
const HOUSES = [
  // The curved block on Mölndalsvägen and the two houses behind it.
  [1690, 2171, 'krokArc'], [1670, 2189, 'krokArcBack', 174], [1647, 2131, 'krokArcBack', 174],
  // Mölndalsvägen northwards: a row of shops with two slabs behind it, and the slabs up to Södra vägen.
  [1630, 2011, 'krokShops', 45], [1597, 1978, 'krokSlab', 231], [1635, 2044, 'krokSlab', 231], [1567, 1896, 'krokTiled', 236], [1515, 1809, 'krokAmber'], [1481, 1805, 'krokAmber', 236],
  [1463, 1707, 'krokGrey', 236], [1427, 1726, 'krokRed', 174],
  // The office across the street and those by the river.
  [1731, 2020, 'krokOffice', 191], [1805, 2158, 'krokWorks', 143], [1818, 2186, 'krokWorks', 143], [1810, 2172, 'krokGlass', 129], [1852, 2240, 'krokBeige', 129],
  // Between Gyllenkrooksgatan and Rudedammsgatan: slabs of red brick, white houses, and small ones down the slope.
  [1422, 1911, 'krokTerrace'], [1458, 1952, 'krokTerrace'], [1468, 1904, 'krokTerrace', 98], [1399, 1964, 'krokWhite'], [1408, 1995, 'krokWhite'], [1562, 2007, 'krokCream', 143],
  [1543, 2017, 'krokCream', 143], [1582, 2048, 'krokPale', 109], [1464, 2010, 'krokGreyWood', 80], [1491, 2001, 'krokBlueWood', 80], [1513, 1992, 'krokWhiteWood', 80],
  // The block between Thorburnsgatan and Framnäsgatan with the red corner house.
  [1733, 2314, 'krokHovding', 109], [1722, 2285, 'krokYellow', 143], [1740, 2272, 'krokChalk', 143, 1], [1756, 2268, 'krokChalk', 143, 1], [1773, 2264, 'krokChalk', 143, 1], [1772, 2312, 'krokBalcony', 174],
  [1803, 2281, 'krokCrimson'], [1806, 2304, 'krokCrimson', 196, 1],
  // Two blocks cut into their houses by pipeline/split_blocks.py, both from the west round by the south.
  [1747, 2379, 'krokYellow', 143], [1771, 2400, 'krokButter', 143], [1803, 2382, 'krokYellow', 143], [1801, 2364, 'krokChalkRed', 143], [1788, 2347, 'krokMintRed', 143], [1756, 2345, 'krokChalkRed', 143],
  [1828, 2355, 'krokOchre', 143], [1862, 2366, 'krokCorner', 143], [1857, 2349, 'krokButter', 143], [1844, 2331, 'krokChalk', 143], [1820, 2328, 'krokButter', 143],
  // The blocks south of them, down to the allotments.
  [1715, 2385, 'krokButter', 143], [1736, 2463, 'krokBrick', 143], [1699, 2465, 'krokBrickBrown', 143, 1], [1679, 2406, 'krokRed', 143], [1802, 2446, 'krokPink', 143], [1822, 2468, 'krokPaleBalcony', 143],
  [1876, 2412, 'krokMint', 143], [1889, 2453, 'krokOchreBrown', 143],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
