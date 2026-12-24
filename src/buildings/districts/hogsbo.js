// Högsbo, 1958 to 1965: nine-floor slabs in yellow brick with green copper on Marklandsgatan, and Pennygången, a low wall of houses along
// the hilltop in level bands of pale concrete and ochre sheet. From the city museum's book, see docs/reference/suburbs.md.
import { INDUSTRY, LAMELLA, MODERN } from '../styles.js';
import { settleHouses } from './settle.js';

const COPPER = '#8ba494';

const PENNY = { style: LAMELLA, walls: ['#b3b1a9'], roof: 'flat', cap: '#35383b', felt: '#3b3e42', board: 0.22, bands: { col: '#9d825f', from: 0.2, to: 0.76 }, plain: 1,
  penny: { frame: '#b0803f', white: '#e6e5e0', sheet: '#c3c3bd', hatch: '#937a5a', seam: '#7d6748', pipe: '#26292b',
    panel: '#c0c4c2', joint: '#a3a7a6', boards: '#8e6e68', green: '#3f7a5c' } };
export const LOOKS = {
  marklands: { style: LAMELLA, walls: ['#a38f69'], brick: 1, sheet: COPPER, skirt: [2.4, 0.9, '#6a6e70'], balcony: { cols: [COPPER], every: 2, long: 1 } },
  // Partly clad anew since: the same brick, plainer fronts.
  marklandsNew: { style: LAMELLA, walls: ['#ab9875', '#a08d6c'], brick: 1, sheet: '#a3aeb3', skirt: [2.4, 0.9, '#54595e'], balcony: { cols: ['#c9ccc6'], every: 2, long: 1 } },
  // Högsbotorp, the two long courts south of the slabs: hipped roofs of bright orange tiles; walls as before, not seen in a photo.
  torpCourt: { style: LAMELLA, walls: ['#b0976c'], brick: 1, roof: 'hipped', tiles: 1, felt: '#f0a070', balcony: { cols: [COPPER], every: 3, min: 8 } },
  pennygangen: PENNY,
  pennygangenStep: { ...PENNY, penny: { ...PENNY.penny, steps: 1 } }, // a part of the long block
  // Axel Dahlströms torg: pale render round the community house and the tower, which are models: src/features/landmarks/axel-dahlstrom.js.
  axelWhite: { style: LAMELLA, walls: ['#dedbd1'], roof: 'gabled', pitch: 0.16, tiles: 1, felt: '#7d6a60', balcony: { cols: ['#d8d5ca'], every: 3 } },
  axelCream: { style: LAMELLA, walls: ['#ddd5bd'], roof: 'gabled', pitch: 0.16, tiles: 1, felt: '#7d6a60', balcony: { cols: ['#cfcabb'], every: 2 } },
  // The slab in the wood by Riksdalersgatan, and the brick point houses on Bankogatan: hipped tiles (book), dark brown on the aerial photo. Which of them is red and which yellow is a guess.
  woodSlab: { style: LAMELLA, walls: ['#8c5b4b'], brick: 1, roof: 'gabled', pitch: 0.2, tiles: 1, felt: '#6b5850', balcony: { cols: ['#cfcabb'], every: 3 } },
  bankRed: { style: LAMELLA, walls: ['#8a5645'], brick: 1, roof: 'hipped', pitch: 0.36, tiles: 1, felt: '#84604f', balcony: { cols: ['#8e6e58'], every: 2, min: 6 } },
  bankYellow: { style: LAMELLA, walls: ['#b0976c'], brick: 1, roof: 'hipped', pitch: 0.36, tiles: 1, felt: '#84604f', balcony: { cols: ['#8e6e58'], every: 2, min: 6 } },
  // The low house under a flat dark roof on Marklandsgatan, next to an open roof on posts (canopies.js draws that one).
  marklandsLow: { style: MODERN, walls: ['#a9a69c'], roof: 'flat', cap: '#d3d3ce', felt: '#4f5759', board: 0.35, plain: 1 },
  hogsboShed: { style: MODERN, walls: ['#8d8a80'], roof: 'flat', cap: '#5d6163', felt: '#5d6163', board: 0.2, plain: 1 },
  // The parking house under the tram bridge: bare concrete, outline from pipeline/blocks/. noPlant: air handlers on its roof would stand in the tracks.
  hogsboGarage: { style: INDUSTRY, walls: ['#a3a19a'], roof: 'flat', cap: '#8d8b85', felt: '#55575a', board: 0.2, plain: 1, noPlant: 1 },
  hogsboSchool: { style: LAMELLA, walls: ['#a8946c'], brick: 1, roof: 'flat', cap: COPPER, board: 0.4, plain: 1 },
};

// Middle of each house on the map (x east, z south, metres) and its look.
const HOUSES = [
  [-1926, 3722, 'marklands'], [-2062, 3815, 'marklands'], [-1849, 3902, 'marklands'],
  [-2044, 3927, 'torpCourt'], [-2039, 4049, 'torpCourt'],
  [-2020, 3759, 'marklandsNew'], [-2001, 3847, 'marklandsNew'], [-1902, 3819, 'marklandsNew'], [-1809, 3987, 'marklandsNew'], [-1775, 4082, 'marklandsNew'],
  [-2373, 4006, 'axelWhite'], [-2294, 4048, 'axelCream'], [-2341, 4002, 'hogsboShed', 30],
  [-2377, 3964, 'hogsboGarage', 29], // trams cross it on their bridge: no higher
  [-1750, 3655, 'hogsboShed', 32], [-1762, 3674, 'hogsboShed', 27], // small sheds by the tram stop, which the map does not know the height of
  [-1924, 4045, 'hogsboSchool'],
  [-2601, 3992, 'woodSlab'], [-2419, 3929, 'bankRed'], [-2447, 3970, 'bankYellow'], [-2470, 4014, 'bankRed'], [-2489, 4059, 'bankYellow'],
  [-1843, 3810, 'marklandsLow'],
  [-3138, 3717, 'pennygangen'], [-3058, 3732, 'pennygangen'], [-2977, 3746, 'pennygangen'], [-2897, 3760, 'pennygangen'],
  // The long bent block, in the parts that pipeline/split_blocks.py cuts it into.
  [-3196, 3715, 'pennygangenStep'], [-3189, 3673, 'pennygangenStep'], [-3181, 3632, 'pennygangenStep'], [-3174, 3592, 'pennygangenStep'],
  [-3167, 3553, 'pennygangenStep'], [-3152, 3509, 'pennygangenStep'], [-3115, 3501, 'pennygangenStep'], [-3112, 3545, 'pennygangenStep'],
  [-3119, 3587, 'pennygangenStep'], [-3115, 3634, 'pennygangenStep'], [-3079, 3659, 'pennygangenStep'], [-3046, 3664, 'pennygangenStep'],
  [-3009, 3658, 'pennygangenStep'], [-2990, 3620, 'pennygangenStep'], [-2977, 3587, 'pennygangenStep'], [-2949, 3593, 'pennygangenStep'],
  [-2949, 3629, 'pennygangenStep'], [-2937, 3671, 'pennygangenStep'], [-2889, 3692, 'pennygangenStep'], [-2845, 3706, 'pennygangenStep'],
  [-2836, 3745, 'pennygangenStep'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
