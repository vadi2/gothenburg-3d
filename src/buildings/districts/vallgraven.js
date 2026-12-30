// Houses inside the moat as photos show them: docs/reference/curiosa-artilleriet-old-library.md (the yard behind Magasinsgatan), wall-paintings.md (the hotel
// at Grönsakstorget), sveahuset-dickson-auction-house.md (Victoriapassagen) rosenlund-canal.md and botanic-pool-ship-hotel.md (Kungstorget). Heights are the city's; colours seen at dusk are made lighter.
import { LAMELLA, MODERN, STONE } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { houseAt } from './settle.js';

// Windows that several walls share, see grid() in wall-art.js.
const ARKADEN = { kind: 'grid', wall: '#b8ad92', every: 2.7, w: 1.15, h: 1.95, frame: '#3d3a37' };

const LARM = (to, only) => ({ kind: 'grid', to, only, wall: '#858d99', every: 2.75, w: 1, h: 1.9, frame: '#c9ced3', bars: 2 }); // blue-grey plaster on Östra Larmgatan
const EAST = [0.96, 0.28], SLATE = '#5d5a55', shops = (more) => ({ style: MODERN, walls: ['#4a4643'], seed: 220, ...more });

const K = { style: MODERN, walls: ['#3f3a35'], seed: 220, hall: 3, roof: 'flat', cap: '#8f8577', board: 0.7, art: [{ kind: 'grid', wall: '#b5ab9c', every: 4.2, pair: 1.7, w: 1.3, h: 1.9, frame: '#4b4038', joints: '#8f8475' }] };

// Seeds for STONE: 110 plain with red-brown casements, 85 the same with mouldings over the windows, 76 wine red.
export const LOOKS = {
  // The yard: two low houses with blind end walls that each carry a painting of flowers (ours, not the artist's).
  yardPink: { style: STONE, walls: ['#d3b699'], seed: 110, hall: 2, sheet: '#aebcbe', art: [{ kind: 'flowers', to: [0.28, -0.96], near: [-275, -480], wall: '#e2d8c2', seed: 3 }] },
  yardCream: { style: STONE, walls: ['#e3d6b8'], seed: 110, hall: 3, sheet: '#9a4a40', art: [
    { kind: 'flowers', to: [0.28, -0.96], near: [-267, -460], wall: '#e2d8c2', seed: 11 }, { kind: 'stair', near: [-265, -456], hex: '#6e3529' }] },
  // Grönsakstorget: one outline on the map, three houses.
  moatHotel: { style: STONE, walls: ['#dfddd6'], plain: 1, seed: 85, hall: 4, sheet: '#93a89b', dormers: 0, art: [{ kind: 'hotel', to: [0.45, -0.89] }] },
  moatNeighbour: { style: STONE, walls: ['#dccfae'], plain: 1, seed: 101, hall: 4, sheet: '#a5cdb9', dormers: 0, corners: '#cfccc3', foot: [4.6, '#cdcac2', 0, 0, 1] },
  moatLow: { style: STONE, walls: ['#d3d0c8'], plain: 1, seed: 110, hall: 4, sheet: '#a5cdb9' },
  // The street east of it: a smooth white house round a small yard, round dormers in a green roof; then the store on Kungstorget and its rebuilt corner of the 1980s.
  basarWhite: { style: LAMELLA, walls: ['#dbdad5'], plain: 1, sober: 2, seed: 85, hall: 4, roof: 'mansard', sheet: '#a9cdb6', dormers: 0, grounded: 2, noPlant: 1, art: [{ kind: 'lucarnes', to: [-0.89, -0.46], min: 10, hex: '#a9cdb6', every: 2.4, w: 1.1, h: 1.2, back: 0.6, y: 0.3, deep: 2 }] },
  squareStoreCorner: { style: LAMELLA, walls: ['#d8cfc8'], plain: 1, sober: 2, seed: 85, hall: 5, roof: 'hipped', sheet: '#b3d6c6', dormers: 0, grounded: 2, noPlant: 1, foot: [3.6, '#a9a49b', 0, 0, 1], art: [
    { kind: 'grid', to: [0.83, -0.56], near: [26.3, -503.5], wall: '#8b9d9d', every: 1.25, w: 1.1, h: 2.3, frame: '#dfe6e4', bars: 1 }] },
  squareStore: { style: STONE, walls: ['#d9ceb4'], plain: 1, seed: 85, hall: 5, sheet: '#a9cdb6', roof: 'flat', skirt: [5, 2, '#a3c9bf'], deck: ['#bcd3bf'], dormers: 0, noPlant: 1, works: [
    { at: [-30.5, 448.8, -5, 435.6, -2.9, 439.6, -28.4, 452.8], skin: 'panel', walls: 2.9, rise: 0.4 }, { at: [-28.4, 453.2, -2.9, 440, 0.2, 446.4, -25, 459.6], skin: 'white', walls: 2.9, rise: 0.3 },
    { at: [-0.5, 454, 6.3, 451.6, 9.2, 459.8, 2.4, 462.4], skin: 'dark', walls: 3.2 }, { at: [-14.5, 456.6, -8, 453, -5, 458.4, -11.5, 462], skin: 'steel', walls: 3.6 }, { at: [-9, 462, -4.8, 460.4, -2.8, 465.8, -7.2, 467.4], skin: 'steel', walls: 3.6 }] },
  // Beside Sveahuset: white, that is all the photo shows of it.
  besideSveahuset: { style: STONE, walls: ['#e3e0d8'], seed: 76, hall: 5 },
  // Victoriapassagen, and the east end of the house beside it clad in black slabs.
  victoria: { style: STONE, walls: ['#f0dfc4'], seed: 85, hall: 3, art: [{ kind: 'frieze', to: [-0.27, 0.96] }, { kind: 'lattice', to: [-0.27, 0.96] }] },
  victoriaNext: { style: STONE, walls: ['#d2c7b2'], seed: 76, hall: 3, art: [{ kind: 'slabs', to: [-0.27, 0.96], wide: 6 }] },
  // East of Feskekörka: long and flat, dark glass behind thin upright bars.
  barredGlass: { style: MODERN, walls: ['#2f343c'], seed: 220, hall: 2, roof: 'flat', cap: '#3b414d', board: 1, art: [{ kind: 'bars', hex: '#8f979c', every: 0.9 }] },
  // East side of Östra Hamngatan, by the city's heritage survey of 2015 and its base map. Arkaden, 1973: yellow-brown stone, dark boxes of windows
  // up the street front, a skirt of red-brown copper round a grey roof with a yard under six ridges of glass, solar panels on three sides of it (aerial photo of 2025). Of its two houses behind, only heights and green roofs are known, so they stay plain.
  arkaden: { style: MODERN, walls: ['#3a3632'], seed: 220, hall: 5, sheet: '#86685f', skirt: [6, 2.4, '#5d6164'], noPlant: 1, works: [{ at: [124, 97.5, 130, 115.5, 147, 110.5, 142, 92.5], skin: 'glass', walls: 3.3, rise: 1, rows: 6 },
    { at: [110.5, 90.4, 114.9, 89.1, 122.4, 113.4, 118, 114.8], skin: 'panel', walls: 3.3 }, { at: [144, 92, 158, 88, 162.5, 104, 149, 108], skin: 'panel', walls: 3.3 }, { at: [121.6, 89.2, 154, 80, 155.4, 84.6, 123, 94], skin: 'panel', walls: 3.3 }], art: [
    { ...ARKADEN, to: [-0.28, 0.96] }, { ...ARKADEN, to: [0.28, -0.96] },
    { ...ARKADEN, to: [-0.96, -0.28], every: 2.86, w: 1.7 }, { kind: 'boxes', to: [-0.96, -0.28], hex: '#33302f', n: 5, w: 4.6, out: 1.5 },
    // Towards the park three dark joints and the clock tower.
    { kind: 'patch', to: [-0.28, 0.96], min: 50, at: [21.57, 35.05, 48.53].map((u) => [u - 0.18, u + 0.18, 4, 16.6, '#2e2b2a', 0.1]) }, { kind: 'clocktower', to: [-0.28, 0.96], min: 50, from: 52.3, wide: 2.8 }] },
  arkadenBack: { style: STONE, walls: ['#cdc2aa'], seed: 76, hall: 4, sheet: '#86aa99' },
  arkadenLow: { style: STONE, walls: ['#cdc2aa'], seed: 76, hall: 3, sheet: '#86aa99' },
  // White with mouldings, red roof; beside it a small grey house under green copper, its white gable off centre.
  whiteRow: { style: STONE, walls: ['#dcd8d0'], seed: 85, hall: 4, sheet: '#74453f' },
  greyGable: { style: STONE, walls: ['#89939a'], seed: 76, hall: 2, foot: [4, '#dcdad4'], roof: 'mansard', ridge: [0.27, -0.96], sheet: '#7eab98', dormers: 1, art: [{ kind: 'gable', to: [-0.96, -0.28], hex: '#dedcd6', from: 0.2, w: 2.9, up: 3.4 }] },
  // The corner house, 1910: yellow plaster between lighter strips, wine-red windows, two red bays at the corner, green copper.
  cornerCafe: { style: MODERN, walls: ['#b5a17a'], seed: 220, hall: 4, roof: 'mansard', pitch: 0.75, sheet: '#7eab98', art: [
    { kind: 'grid', to: [-0.96, -0.28], wall: '#cbb487', every: 4.7, w: 3.3, h: 2, frame: '#7c3532', bars: 4, pier: '#d6c6a0' }, { kind: 'grid', to: [0.28, -0.96], wall: '#cbb487', every: 3.3, w: 1.75, h: 2, frame: '#7c3532', bars: 2, pier: '#d6c6a0' },
    { kind: 'bay', to: [-0.96, -0.28], hex: '#7c3532', at: -1.35 }, { kind: 'bay', to: [0.28, -0.96], hex: '#7c3532', at: 1.35 }] },
  besideCafe: { style: STONE, walls: ['#9b8468'], seed: 76, hall: 4, foot: [3.5, '#3a342e'], sheet: '#7eab98', dormers: 1 },
  // Kungstorget's north side beside the hotel: yellow plaster with pale bands, a steep grey roof with a row of dormers and one tall gable.
  squareYellow: { style: STONE, walls: ['#e3bd7c'], seed: 76, hall: 4, sheet: '#6f7c88', dormers: 1, art: [{ kind: 'gable', to: [0.46, -0.89], hex: '#e3bd7c', from: 23.3, w: 3.4, up: 5.4, deep: 5 }] },
  squareYellowBack: { style: STONE, walls: ['#e3bd7c'], seed: 76, hall: 3, sheet: '#6f7c88' },
  // Kompassen, early 1970s: panels of beige concrete, windows in pairs, dark shops below.
  kompassen: K,
  kompassenWest: { ...K, cap: undefined, sheet: '#c9c2b0', skirt: [3, 0.35, '#56616b'] }, // a dark blue-grey roof in a pale rim, on the aerial photo
  // The glass house on Kvarnberget: two glazed floors over a dark one, terraces on the roof round a top floor that stands back, a long glass roof on that.
  // Height off the base map (roof edge 8 m over the school's yard); the top floor's height and the walls to the yard are guesses.
  kvarnGlass: { style: MODERN, walls: ['#55585a'], blind: 1, gable: '#55585a', plain: 1, shut: 1, roof: 'flat', cap: '#d5d6d2', board: 0.2, noPlant: 1,
    tower: [[-216.4, 154.1, -239, 118.5, -222, 107.7, -199.4, 143.4], [-277.3, 125.7, -255.2, 111.3, -250.6, 118.5, -272.7, 132.9]].map((ring) => ({ ring, h: 12.4, wall: '#34383a', style: MODERN, cap: '#5b6366', deck: '#69747a', noPlant: 1 })),
    art: [{ kind: 'slabglass', to: [0.845, -0.535], out: 1.5 }, { kind: 'slabglass', to: [-0.535, -0.845], out: 1, before: 0.3, after: 1.5 }, { kind: 'slabglass', to: [-0.845, 0.535] }, { kind: 'slabglass', to: [0.535, 0.845], before: 1.5, after: 0.3 },
      { kind: 'ridgeglass', to: [-0.845, 0.535], min: 40, a: 16.4, b: 49.3, o0: 8.9, o1: 14.9, y: 11.75, rise: 1.5 }] },
  // East side of Östra Larmgatan: blue-grey plaster, windows in pale frames, a grey roof with small gabled dormers; the hotel on the corner is a floor higher and round.
  larmHotel: { style: STONE, walls: ['#8b949f'], seed: 85, hall: 4, dormers: 1, towers: [[322.4, -91.8, 3.4, 'shell', 0.4, 0, '#687078']], art: [LARM([-0.93, 0.36], [1, 4]), LARM([-0.28, 0.96], [1, 4])] },
  larmLong: { style: STONE, walls: ['#828a96'], seed: 85, hall: 3, dormers: 1, art: [LARM([-0.93, 0.36], [1, 3]), LARM([-0.39, -0.92], [1, 3])] },
  // The car park in its new coat of 2014: large framed windows in two greys to the north, upright lamellas to the south; a white roof with solar panels.
  carPark: { style: MODERN, walls: ['#4c5155'], seed: 220, hall: 4, cap: undefined, sheet: '#e2e3e1', skirt: [0.6, 0.1, '#eeeeeb'], noPlant: 1, works: [{ at: [223, 139.5, 228, 138, 230, 148.5, 224, 150.5], skin: 'panel', walls: 1.05 }, { at: [231.5, 142, 251, 137.5, 253, 146.5, 235, 150.5], skin: 'panel', walls: 1.05 }, { at: [224.5, 158.5, 250, 151, 252.5, 160, 227.5, 167], skin: 'panel', walls: 1.05 },
      { at: [260.5, 132.6, 277.3, 127.7, 278.3, 131.1, 261.5, 136.0], skin: 'panel', walls: 1.05 }, { at: [260.0, 129.1, 274.9, 124.8, 275.9, 128.2, 261.0, 132.5], skin: 'panel', walls: 1.05 }, { at: [260.5, 125.4, 271.0, 122.3, 272.0, 125.6, 261.5, 128.7], skin: 'panel', walls: 1.05 }, { at: [262.2, 122.3, 267.5, 120.7, 268.2, 123.1, 262.9, 124.7], skin: 'panel', walls: 1.05 },
      { at: [255, 145.5, 273, 140, 276, 150, 257, 157], skin: 'steel', walls: 2.6 }], art: [
    { kind: 'grid', to: [-0.27, 0.96], wall: '#55585c', wall2: '#b4b7ba', sheet: 1, split: 0.62, every: 4.6, w: 3.5, h: 2.15, frame: '#24272a', bars: 3 }, { kind: 'lamellas', to: [0.27, -0.96], hex: '#cfd1cf' },
    { kind: 'grid', to: [-0.96, -0.28], wall: '#b4b7ba', sheet: 1, every: 4.6, w: 3.5, h: 2.15, frame: '#24272a', bars: 3 }, { kind: 'lamellas', to: [0.93, -0.36], hex: '#cfd1cf' },
    { kind: 'drum', min: 0.5, max: 2.2, wall: '#2c2d31', bar: '#85888a', ribbons: [[4.4, 5.8], [7.1, 8.5], [9.6, 10.9]] }] },
  // West side of Östra Hamngatan, read off three photos in the same survey: glass below everywhere, plaster above. What the photos do not show
  // (the fronts on the side streets and yards) follows the front.
  ochreCorner: shops({ hall: 3, sheet: SLATE, art: [{ kind: 'grid', wall: '#d9bf86', every: 2.45, w: 1.05, h: 1.95, frame: '#cfc8b8', bars: 2, band: [0.9, '#cbc6ba'] }] }),
  pinkWhite: shops({ hall: 4, sheet: '#7b978b', gable: '#d9cdc6', across: { to: [0.28, -0.96] }, art: [EAST, [-0.96, -0.28]].map((to) => ({ kind: 'grid', to, wall: '#d9cdc6', every: 2.9, w: 1.05, h: 1.65, frame: '#b9aaa2', bars: 2 })) }),
  greenMansard: shops({ hall: 3, sheet: '#8fb5a4', skirt: [1.5, 2.6, '#b4cabd'], dormers: 1, dormerBay: 2.9, art: [
    { kind: 'grid', wall: '#dbd8d1', every: 2.9, w: 1.1, h: 1.9, frame: '#8f8a83', bars: 2, band: [0.4, '#c4c1ba'] }, { kind: 'balcony', to: EAST, hex: '#2f3133', k: 2, w: 7, band: 0.4 }] }),
  slateCorner: shops({ hall: 2, sheet: SLATE, skirt: [1.3, 3.2, '#b9bdb3'], dormers: 1, dormerBay: 2.9, art: [
    { kind: 'grid', to: EAST, wall: '#dedcd5', every: 2.9, w: 1.9, h: 2.1, frame: '#8d8a84', bars: 2, band: [0.4, '#e8e6e0'] }, { kind: 'grid', to: [-0.28, 0.96], wall: '#dedcd5', every: 2.9, w: 1.05, h: 1.9, frame: '#8d8a84', bars: 2, band: [0.4, '#e8e6e0'] }] }),
  // The cinema Scala of the 1920s: smooth red-brown plaster on the street, white behind.
  scala: { style: MODERN, walls: ['#d2d0c8'], blind: 1, shut: 1, gable: '#d2d0c8', roof: 'flat', cap: '#dddbd4', board: 0.5, deck: ['#b3b8ae'], art: [{ kind: 'cinema', to: EAST, wall: '#b5897a', trim: '#d8d2c4', attic: 1.6, canopy: '#5d6a62' }] },
  creamCorner: shops({ hall: 3, sheet: SLATE, skirt: [1.4, 2.8, '#4d5057'], dormers: 1, dormerBay: 3, pyramid: { at: [98, 255], half: 4.5, rise: 2.4, way: EAST }, noPlant: 1, art: [{ kind: 'grid', wall: '#d9cfb0', every: 3, w: 1.1, h: 1.85, frame: '#6b5a4c', bars: 2, band: [0.35, '#e0d9c4'] }] }),
  whiteAttic: shops({ hall: 3, sheet: SLATE, skirt: [2.2, 2.2, '#4d5057'], art: [{ kind: 'grid', wall: '#dddad4', every: 2.6, w: 1.1, h: 2.1, frame: '#77726c', bars: 2, band: [2.7, '#c0afa9'] }] }),
};

// A point inside each house (metres east and north) and its look. Heights are the map's.
const HOUSES = [
  [-281, -465, 'yardPink'], [-249, -447, 'yardCream'],
  [-70, -488, 'moatHotel', 17.5, 2], [-110, -480, 'moatNeighbour', 17.5, 2], [-75, -461, 'moatLow', 12.7, 2], [-48, -472, 'basarWhite', 11.2, 2], [-10, -430, 'squareStore', 15.8, 2], [5, -500, 'squareStoreCorner', 18, 2],
  [-248, -205, 'besideSveahuset'],
  [-68, -392, 'victoria'], [-90, -399, 'victoriaNext'],
  [-460, -704, 'barredGlass'],
  [120, -115, 'arkaden', 16.7, 2], [185, -80, 'arkadenBack', 16.2, 2], [185, -110, 'arkadenLow', 11.3, 2],
  [150, -212, 'whiteRow'],
  [152, -234, 'greyGable', 8.2, 2], [155, -245, 'cornerCafe', 14.6, 2], [178, -235, 'besideCafe', 14, 2],
  [43, -376, 'squareYellow'], [46, -361, 'squareYellowBack'],
  [215, -205, 'kompassen', 13.1, 2], [250, -190, 'kompassenWest', 13.1, 2], [255, -135, 'carPark', 12.5, 2],
  [80, -163, 'ochreCorner', 11.8, 2], [88, -174, 'pinkWhite', 13.2, 2], [90, -198, 'greenMansard', 11.5, 2],
  [-225, 130, 'kvarnGlass', 9.2, 2], [322, -95, 'larmHotel', 15, 2], [313, -112, 'larmLong', 11.8, 2],
  [100, -223, 'slateCorner', 8.2, 2], [100, -237, 'scala', 12.4, 2], [105, -255, 'creamCorner', 10.4, 2], [112, -280, 'whiteAttic', 14.2, 2],
];

/** Sets the looks above. Returns how many houses were found. */
export function settle(buildings) {
  const annex = buildings.find((b) => houseAt([[-20, -53.5]], b.r[0])); // round the yard behind Stadshuset: orange tiles like the wings beside it, which one mean of sun and shade made brown
  if (annex) { annex.rc = '#c47a5a'; annex.clay = [0.87, 0.78]; }
  return settlePostwar(buildings, HOUSES);
}
