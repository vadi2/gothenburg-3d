// Bosgården in Mölndal south of Hagåkersgatan, x 2000 to 3000 and z 5020 to 5570: the estates of 1950 to 1965 on both sides of Frälsegårdsgatan, their school, the flats round Växthusgatan, the hospital and the town hall.
// Outlines, floors, doors and which house has which look: pipeline/mapped/bosgarden-south.json. What was read off the inventory of 1999 and what is a guess: docs/reference/bosgarden-south.md.
import { INDUSTRY, LAMELLA, MODERN, PLAIN, WOOD } from '../styles.js';

/** The way a wall faces, [east, north], from degrees from east over north. */
const way = (deg) => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
const RED = '#8a5346', BROWN = '#7f5645', YELLOW = '#c4ab78', WHITE = '#e2e0d8', GREY = '#a9adab', FOOT = '#8d8f8f';
const chimneys = (every) => ({ every, rows: [[0.5, 1], [-0.7, 2]], size: [0.45, 0.8], high: 1.2 });

/** A house of three floors in brick under a ridged roof of tiles, its balconies on the sides that face `yards`. */
const brick = (col, yards, balcony, more) => ({ style: LAMELLA, walls: [col], brick: 1, roof: 'gabled', tiles: 1, pitch: 0.42, eaves: 0.35, grounded: 1, dormers: 'gables', cap: '#6f4238', stacks: chimneys(16),
  balcony: yards.map((deg) => ({ every: 3, from: 0, ...balcony, to: way(deg) })), ...more });
/** Doors of garages in the foot of the walls that face `streets`. */
const garagesBelow = (streets, hex, frame) => ({ art: streets.map((deg) => ({ kind: 'cellargates', to: way(deg), min: 14, hex, frame, w: 2.4 })) });
const sergel = (yards, more) => brick(RED, yards, { cols: ['#a24c40', '#54718c'], from: 1 }, { roof: 'hipped', dormers: 0, foot: [2.6, FOOT], stacks: chimneys(24), ...more });
const heidenstam = (yards, streets, more) => brick(RED, yards, { cols: [GREY] }, { loft: 2.4, eaves: 0.25, tip: '#d8a878', stacks: chimneys(18), ...garagesBelow(streets, '#b08a5e', '#e2e0d8'), ...more });
const fiskarna = (yards, more) => brick(BROWN, yards, { cols: [WHITE] }, { loft: 1.2, cap: '#4a4746', stacks: chimneys(20), ...more });
/** Homes in a row, two floors to the street and one to the gardens under a roof with a longer slope that way: a door under a small balcony and a garage each. `garden`: a point far out on their side, east and north. */
const row = (street, garden, more) => ({ style: LAMELLA, walls: [RED], brick: 1, blind: 1, gable: RED, across: { to: way(street + 90), brick: 1 }, roof: 'gabled', tiles: 1, pitch: 0.36, eaves: 0.4, falls: garden, higher: 2.3, plain: 1, stack: 0, cap: '#4a4746',
  terrace: { unit: 11.3, white: '#e0ddd2', fronts: [
    { to: way(street), parts: [{ door: '#6b4a36', over: 1, u: 0.6, w: 1 }, { win: 1, u: 2.1, w: 0.8, y: [1.1, 2] }, { box: '#5a4438', deep: 0.07, h: 2.55, door: '#8a6a4a', u: 3.5, w: 3.3 }, { win: 2, u: 7.6, w: 2, y: [0.95, 2.1] },
      { balcony: '#5d6b72', u: 0.3, w: 2.8, y: 2.95, deep: 1.1 }, { win: 1, u: 0.6, w: 0.9, y: [3, 5] }, { win: 1, u: 1.7, w: 1.1, y: [3.8, 5] }, { win: 2, u: 4.2, w: 1.9, y: [3.8, 5] }, { win: 2, u: 7.7, w: 1.9, y: [3.8, 5] }] },
    { to: way(street + 180), parts: [{ win: 4, u: 0.9, w: 3.8, y: [0.3, 2.3] }, { win: 1, u: 5.4, w: 0.9, y: [0.15, 2.3] }, { win: 2, u: 7.3, w: 2.1, y: [0.95, 2.3] }] }] }, ...more });
const render = (walls, more) => ({ style: LAMELLA, walls, roof: 'gabled', tiles: 1, pitch: 0.42, eaves: 0.4, grounded: 1, dormers: 'gables', stacks: chimneys(12), ...more });
const flat = (style, walls, more) => ({ style, walls, roof: 'flat', cap: '#6b6e70', ...more });

export const LOOKS = {
  // Sergel, south of Hagåkersgatan: red brick on a grey foot, balconies red and blue by turns. Heidenstam: grey balconies of corrugated sheet, apricot boards in the gables, brown garage doors.
  bsuSergelYard: sergel([213, 303], garagesBelow([123], '#e0dfda', '#8b8d8c')),
  bsuSergel: sergel([303]),
  bsuHeidNorth: heidenstam([214, 304], [34]),
  bsuHeidWest: heidenstam([35], [215]),
  bsuHeidSouth: heidenstam([215, 306], [35]),
  bsuHeidShop: heidenstam([215], [], { loft: 0, balcony: undefined, plain: 1, foot: [3, '#8c4a40'], art: [{ kind: 'woodshops', to: way(35), min: 14, wood: '#8a3a32', board: '#e2ddd0', sheet: '#a0382e', stone: '#8c3a34', every: 3.6 }] }),
  // Nobel by Häradsgatan: the grocery in blue mosaic, flats with green balconies beside it.
  bsuGrocery: flat(MODERN, ['#33507c'], { cap: '#2f3133', homes: 0, noPlant: 1 }),
  bsuNobel: brick(RED, [306], { cols: ['#5f7f6a'] }, { dormers: 0, sheet: '#55585a', tiles: undefined, pitch: 0.3, stacks: chimneys(20) }),

  // Platen and Snoilsky on both sides of Pomonagatan: four houses with pointed roofs, and two slabs of yellow brick with garages towards the street.
  bsuPlaten: brick(RED, [179, 269], { cols: [WHITE], every: 2 }, { roof: 'pyramidal', loft: 1.2, dormers: 0, stacks: undefined, stack: 0 }),
  bsuSnoilskyEast: brick(YELLOW, [0], { cols: [WHITE], from: 1 }, { foot: [2.6, FOOT], ...garagesBelow([179], '#7b4a3c', '#e2e0d8') }),
  bsuSnoilskyWest: brick(YELLOW, [35], { cols: [WHITE], from: 1 }, { foot: [2.6, FOOT], ...garagesBelow([215], '#7b4a3c', '#e2e0d8') }),

  // Bosgårdsskolan, 1960: one storey, gables of red brick, pale boards and white panels between them. The nursery of 1979.
  bsuSchool: { style: LAMELLA, walls: ['#d6d3c8'], gable: RED, across: { brick: 1 }, roof: 'gabled', pasted: 1, pitch: 0.2, eaves: 0.7, plain: 1, stack: 0, grounded: 1, soffit: '#e2e0d8', cap: '#4b4c4d', fields: { col: '#a7aba6', at: [[0.12, 0.22], [0.42, 0.52], [0.72, 0.82]] } },
  bsuGym: { style: LAMELLA, walls: [RED], brick: 1, roof: 'gabled', pasted: 1, pitch: 0.16, eaves: 0.5, plain: 1, stack: 0, grounded: 1, soffit: '#e2e0d8', cap: '#4b4c4d' },
  bsuPre: { style: WOOD, walls: ['#b58a52', '#a9563f'], roof: 'gabled', pasted: 1, pitch: 0.3, eaves: 0.6, stack: 0, dormers: 0 }, // colours: a guess
  bsuSchoolHigh: flat(LAMELLA, ['#9a6650', '#b7a27c'], { brick: 1, plain: 1, stack: 0, grounded: 1 }), // a guess
  bsuCover: { style: PLAIN, walls: ['#8f9292'], roof: 'flat', cap: '#4b4c4d', noPlant: 1 },

  // Fiskarna, Jungfruplatsen: brown brick round three courts; the square with shops in dark tiles.
  bsuFiskWest: fiskarna([39, 219, 129]),
  bsuFiskMiddle: fiskarna([39, 219, 130]),
  bsuFiskEast: fiskarna([39, 219, 129]),
  bsuFiskLong: fiskarna([216]),
  bsuLaundry: { style: LAMELLA, villa: 1, walls: [BROWN], brick: 1, roof: 'gabled', tiles: 1, pitch: 0.42, eaves: 0.3, plain: 1, stack: 0 },
  bsuJungfruHigh: fiskarna([308], { stacks: chimneys(14) }),
  bsuJungfruLow: fiskarna([128], { loft: 0, art: [{ kind: 'woodshops', to: way(309), min: 14, wood: '#5a4334', board: '#d9d3c2', sheet: '#4a4746', stone: '#7b7972', every: 3.6 }] }),
  bsuJungfru: { style: LAMELLA, walls: ['#5a4236'], brick: 1, roof: 'gabled', tiles: 1, pitch: 0.36, eaves: 0.5, plain: 1, stack: 0, grounded: 1, tip: '#e0d8c4',
    art: [{ kind: 'woodshops', to: way(309), min: 14, wood: '#d9d6cb', board: '#5a4236', sheet: '#a0583f', stone: '#4c3a31', every: 3.4 }] },

  // Rows of homes: Lenngren, Liljefors and by Terrakottagatan in red brick, Strindberg in yellow, one storey round small gardens; six homes of 1950 on Biskopsbogatan.
  bsuLenngren: row(38, [2284, -5512]),
  bsuLiljefors: row(221, [2338, -5469]),
  bsuTerrakotta: row(313, [2311, -5496]),
  bsuStrindberg: { style: LAMELLA, walls: [YELLOW], brick: 1, roof: 'gabled', pitch: 0.26, eaves: 0.3, sheet: '#4f5254', plain: 1, stack: 0, grounded: 1, tip: '#4f5254' },
  bsuRow: render(['#d9cfb0'], { plain: 1, stacks: chimneys(9) }),
  bsuPilte: render(['#e0dac8'], { fresh: 1, stacks: undefined, stack: 0, balcony: { cols: ['#8f9ca3'], every: 3, from: 0, to: way(212) } }), // late 1990s; colour: a guess

  // Round Växthusgatan and Knarrhögsgatan, 1944 to 1952, and the houses of the eighties by Smörräntegatan. Colours: guesses.
  bsuKnarr: render(['#dccb9c', '#d9d3c2', '#cdb48a'], { loft: 1.1, balcony: { cols: ['#d9d6cb'], every: 3, from: 0, to: way(197) } }),
  bsuVaxthus: render(['#d8c79a', '#cbbfa8'], { roof: 'pyramidal', loft: 1.2, dormers: 0, stacks: undefined, balcony: { cols: ['#c9c6bb'], every: 2, from: 0, to: way(266) } }),
  bsuVaxthusEast: render(['#d9d3c2', '#c9b48a'], { loft: 0.8, balcony: { cols: ['#d9d6cb'], every: 3, from: 0, to: way(198) } }),
  bsuVaxthusWest: render(['#cdb48a', '#dcd6c6'], { loft: 0.8, balcony: { cols: ['#d9d6cb'], every: 3, from: 0, to: way(32) } }),
  bsuSmor: brick('#a06c55', [35], { cols: ['#e0ddd2'] }, { cap: '#5b4a43', stacks: undefined, stack: 0 }),
  bsuLeksk: { style: LAMELLA, walls: [YELLOW], brick: 1, roof: 'gabled', tiles: 1, pitch: 0.36, eaves: 0.5, plain: 1, stack: 0, grounded: 1 },
  bsuPeach: { style: LAMELLA, villa: 1, walls: ['#eecfaf'], roof: 'hipped', tiles: 1, pitch: 0.6, eaves: 0.4, plain: 1 },

  // Mölndals sjukhus: the brick with bands of sheet of its ward block (bosgarden.js), render on the older houses, the house of 1924, the one of 2017 with its round hall, and the bridges between them. Fronts: guesses.
  bsuHospital: flat(LAMELLA, ['#8b5f52'], { brick: 1, cap: '#7f8a95', plain: 1, bands: { col: '#8b97a3', from: 0.02, to: 0.16 } }),
  bsuHospitalPale: flat(LAMELLA, ['#d3c7ac', '#cfcabd'], { plain: 1 }),
  bsuHospitalNew: flat(MODERN, ['#c9c5bb'], { fresh: 1, homes: 0, cap: '#5b5e60' }),
  bsuWave: flat(MODERN, ['#a8794e'], { fresh: 1, homes: 0, cap: '#5b5e60', noPlant: 1 }),
  bsuHospitalOld: { style: LAMELLA, walls: ['#dcc692'], roof: 'hipped', tiles: 1, pitch: 0.7, steep: 1, eaves: 0.5, plain: 1, grounded: 1, stacks: chimneys(16) },
  bsuBridge: flat(MODERN, ['#9aa3a8'], { seed: 255, homes: 0, noPlant: 1, shut: 1 }),

  // The town hall, the house of culture, the care home, offices; halls and a parking house beyond the river. Fronts: guesses.
  bsuTownHall: flat(LAMELLA, ['#8f5f4d'], { brick: 1, plain: 1, bands: { col: '#c9c6bb', from: 0.0, to: 0.14 } }),
  bsuMollan: flat(MODERN, ['#b9b2a2'], { homes: 0 }),
  bsuCare: flat(LAMELLA, ['#c4ab84', '#a9785f'], { brick: 1, fresh: 1, plain: 1, stack: 0, grounded: 1 }),
  bsuOffice: flat(MODERN, ['#a9785f', '#c1beb4'], { homes: 0 }),
  bsuKiosk: flat(MODERN, ['#d9d6cb'], { homes: 0, noPlant: 1 }),
  bsuHall: flat(INDUSTRY, ['#c4c7c6', '#8f9695']),
  bsuDeck: { style: INDUSTRY, plain: 1, blind: 1, walls: ['#46484a'], gable: '#46484a', roof: 'flat', cap: '#a9a79f', deck: ['#8d8a86'], noPlant: 1, paved: 1, hall: 4, bands: { col: '#9c9a93', from: 0, to: 0.4 } }, // open floors: dark between pale edges
  bsuGarages: { style: PLAIN, walls: ['#cfc9ba', '#a98a72'], roof: 'flat', cap: '#4b4a48', noPlant: 1 },
  bsuGaragesRed: { style: PLAIN, walls: ['#8c3f34'], roof: 'flat', cap: '#4b4a48', noPlant: 1 },
};

/** Every house has its look in the list already. */
export const settle = () => 0;
