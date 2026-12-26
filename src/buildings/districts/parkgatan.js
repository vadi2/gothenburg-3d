// The south end of Krokslätt: the blocks at Krokslätts Parkgata, the works along the river, and the estate at Marielundsgatan down to the old mill.
// Colours, floors and roofs after a photo of 2017 from the hill across the valley; see docs/reference/krokslatts-parkgata.md, also for what is a guess.
// Thirteen roofs after the city's photo of 2021, from straight above.
import { INDUSTRY, LAMELLA, LANDSHOVDING, MODERN, PLAIN, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const ORANGE = '#d9976f', ROSE = '#b5867a', BROWN = '#83594f', RED = '#a4615a', GREY = '#a9aaa8', BLACK = '#3c3e42', DARK = '#5a5c61', // roofs, before the game darkens them
  PALE_RED = '#cd8f78', DUN = '#968a7e', TAUPE = '#8f7161', STONE_GREY = '#75706b';

const block = (wall, felt, more) => ({ style: LAMELLA, felt, walls: [wall], roof: 'gabled', tiles: 1, plain: 1, ...more });
const flat = (style, wall, felt, more) => ({ style, walls: [wall], roof: 'flat', felt, cap: felt, board: 0.4, plain: 1, ...more });
const villa = (wall, felt, gambrel) => ({ style: WOOD, felt, walls: [wall], roof: gambrel ? 'gambrel' : 'gabled' });
/** A long strip of glass to the east on a flat roof, under a roof of sheet that slopes down to the west. */
const tooth = (sheet, falls) => ({ style: LAMELLA, hall: 1, walls: ['#6d7370'], roof: 'skillion', stack: 0, pitch: 0.6, sheet, falls, gable: '#8fa3ab', across: { to: [1, 0] } });

// Low dark ribs across the roof of the works at 2223, 3738: the ends of each on the photo of 2021.
const RIBS = [
  [2208.1, 3725.3, 2224.7, 3718.9], [2210.4, 3730.8, 2227.2, 3724.2], [2212.5, 3736.1, 2229.1, 3729.5], [2214.4, 3741.5, 2231.2, 3735], [2216.7, 3746.8, 2233.3, 3740.3], [2218.8, 3752.2, 2235.6, 3745.6], [2221.4, 3757.4, 2238, 3750.9],
].map(([ax, az, bx, bz]) => ({ at: [ax, az, bx, bz, bx + 0.1, bz + 0.25, ax + 0.1, az + 0.25], skin: 'dark', walls: 0.35 }));
const WORKSHOP_GREY = { style: LAMELLA, hall: 2, walls: ['#c5b282'], roof: 'flat', felt: '#7d807d', cap: '#8a8d8a', board: 0.4 };

export const LOOKS = {
  parkWhite: flat(LAMELLA, '#e2e3e0', GREY, { cap: '#cfd0cd' }),
  parkTower: flat(LAMELLA, '#8a4f3a', GREY, { brick: 1, cap: '#6d5a52', street: 1 }),
  // The block on Göteborgsvägen: every house another.
  parkRed: { style: LAMELLA, walls: ['#96543f'], brick: 1, roof: 'hipped', sheet: '#c08478', balcony: { cols: ['#dcdcd6'], every: 3, min: 5 } },
  parkOrange: block('#b27a50', ORANGE, { brick: 1, dormers: 1, plain: 0, balcony: { cols: ['#e0ded6'], every: 4, min: 9 } }),
  parkGreyHovding: { style: LANDSHOVDING, felt: '#c98c7c', walls: ['#99a1a8'], seed: 60, roof: 'gabled', tiles: 1 },
  parkPaleBrown: block('#e0cfa6', '#a27e6d'),
  parkPaleOrange: block('#e2dccb', ORANGE, { dormers: 1 }),
  parkNewWhite: flat(LAMELLA, '#e2e1db', GREY),
  parkCream: block('#e6dfc6', '#c08374', { dormers: 1 }),
  // The blocks at Fabriksgatan: dormers with red sheet in roofs of rose or orange tiles.
  parkPink: block('#d0a89e', ROSE, { dormers: 1 }),
  parkIvory: block('#e3d9c6', ROSE, { dormers: 1 }),
  parkMustard: block('#bd9c5e', ORANGE, { joined: [6, 0.55], dormers: 5 }), // one ridge with the next house, round the corners
  parkIvoryJoined: block('#e6d9b4', ORANGE, { joined: [6, 0.55], dormers: 5 }),
  parkIvoryOrange: block('#e6d9b4', ORANGE, { roof: 'hipped' }),
  parkBeige: block('#cfae90', ROSE, { roof: 'hipped', dormers: 1, plain: 0, balcony: { cols: ['#e6e4dc'], every: 5, min: 9 } }),
  // Pale boxes for the air along the ridge and no windows in the roof, on the photo of 2021
  parkYellow: block('#dfca98', ORANGE, { roof: 'hipped', lights: 0, stack: 0, chimneys: [[0.14, 0.6, [0.1, 0.29, 0.41, 0.675, 0.88]], [-0.14, 0.6, [0.21, 0.5]], [0, 0.6, [0.795]], [0.04, 0.45, [0.13, 0.2, 0.28, 0.57]]].map(([off, half, at]) => ({ at, off, size: [half, 0.45], up: 0.8, col: '#d4d3ce' })) }),
  parkRow: block('#dcdcd8', BROWN),
  parkRowOrange: block('#d5d5d1', ORANGE),
  // Offices, dealers and works.
  parkOffice: { style: LAMELLA, hall: 3, walls: ['#92938f'], roof: 'hipped', sheet: '#3e3f43', plain: 1 },
  parkWhiteSlab: flat(LAMELLA, '#e8e9e7', GREY, { gable: '#e8e9e7', fresh: 1 }),
  parkHall: { style: INDUSTRY, hall: 1, walls: ['#7d675c'], brick: 1, roof: 'flat', felt: '#b4b6b6', cap: '#8f9192', board: 0.5 },
  parkBlack: { style: MODERN, hall: 3, seed: 80, walls: ['#33353a'], roof: 'flat', felt: '#c9cac9', cap: BLACK },
  parkBlackTower: { style: MODERN, hall: 5, seed: 80, walls: ['#33353a'], roof: 'flat', felt: '#c9cac9', cap: BLACK },
  parkWorksWhite: { style: INDUSTRY, hall: 1, walls: ['#8d8f90'], roof: 'flat', felt: '#d6d7d6', cap: '#7f8183', board: 0.5 },
  parkWorksRed: { style: INDUSTRY, hall: 1, walls: ['#9d917b'], roof: 'gabled', sheet: '#8d4540' },
  parkWorksDark: { style: INDUSTRY, hall: 2, walls: ['#3a3c40'], roof: 'flat', felt: '#b9bab8', cap: BLACK, board: 0.6 },
  parkGarage: { style: INDUSTRY, hall: 1, walls: ['#8f836c'], roof: 'gabled', sheet: '#874842' },
  parkBrick: { style: MODERN, hall: 4, seed: 80, walls: ['#7d4335'], brick: 1, roof: 'hipped', felt: '#bb8f74', tiles: 1, tower: { style: PLAIN, ring: [2443.5, -3692.5, 2451.9, -3690.1, 2460, -3718.3, 2453.5, -3720], h: 18.9, wall: '#bb8f74', cap: '#6f757b', top: '#6a7278', noPlant: 1 } }, // along the western wing a flat grey roof
  parkPavilion: { style: MODERN, hall: 1, walls: ['#5e4a44'], roof: 'flat', felt: '#c4d8d0', cap: '#d5e2dc', board: 0.6 },
  parkLongOffice: { style: LAMELLA, hall: 4, walls: ['#ab9c78'], tight: 1, plain: 1, roof: 'flat', felt: '#5f6462', cap: '#5d6064', board: 0.5 },
  parkLow: { style: LAMELLA, hall: 1, walls: ['#e0d8bf'], roof: 'flat', felt: '#5c5f62', cap: '#c9cbca', board: 0.4 },
  parkWorkshop: { style: LAMELLA, hall: 2, walls: ['#c5b282'], roof: 'flat', felt: '#5b605f', cap: '#5f6463', board: 0.4 },
  parkWorkshopGrey: WORKSHOP_GREY,
  parkWorkshopYard: { style: LAMELLA, hall: 1, walls: ['#c5b282'], roof: 'flat', felt: '#4d5254', cap: '#5f6463', board: 0.4, noPlant: 1 }, // between the two, in deep shade on the photos
  parkTooth: tooth('#7d807d', [1294, -4165]),
  parkWorkshopRibs: { ...WORKSHOP_GREY, works: RIBS },
  parkLantern: tooth('#646a6d', [1281, -4072]),
  // The estate of the 1960s: slabs with bands of white balconies, towers with pink fields between white ones and end walls of yellow-brown brick.
  parkBand: { style: LAMELLA, walls: ['#b98e60'], brick: 1, roof: 'hipped', pitch: 0.36, sheet: '#4c4e51', plain: 1, gable: '#b98e60', bands: { col: '#dddbcf', from: 0.02, to: 0.36, fronts: 1 }, boxes: { col: '#7d929f', at: [0.52], wide: 11, sill: 0.7, to: [-0.27, -0.96] } }, // one raised piece of blue-grey sheet, 14 m long (`wide` counts windows of 1.3 m)
  parkPoint: { style: LAMELLA, walls: ['#dcd9cb'], roof: 'flat', felt: '#858b8e', cap: '#dcdcd6', board: 0.5, plain: 1, gable: '#b48b62', ends: 0.45, fields: { col: '#c99c8d', at: [[0.02, 0.32], [0.61, 0.87]] } },
  parkHipped: { style: LAMELLA, walls: ['#b8a078'], brick: 1, roof: 'hipped', tiles: 1, pitch: 0.36, sheet: '#686e71', balcony: { cols: ['#e2e0d2'], every: 3, min: 9 } },
  parkNursery: { style: LAMELLA, walls: ['#b8a078'], brick: 1, roof: 'hipped', pitch: 0.4, felt: '#8a7a6c', tiles: 1, plain: 1 },
  parkBrickGlass: { style: MODERN, seed: 80, walls: ['#6d4339'], brick: 1, roof: 'flat', felt: '#66696e', cap: BLACK },
  parkGlassOffice: { style: MODERN, walls: ['#41484e'], roof: 'flat', felt: '#66696e', cap: BLACK },
  parkForest: { style: LAMELLA, walls: ['#ae8f59'], brick: 1, roof: 'hipped', felt: '#8b7c6e', balcony: { cols: ['#5f4438'], every: 2, min: 9 } },
  parkPassage: { style: LAMELLA, walls: ['#ae8f59'], brick: 1, blind: 1, gable: '#ae8f59', roof: 'flat', felt: '#5f645e', cap: '#5f645e', shut: 1, noPlant: 1 },
  parkForestSlate: { style: LAMELLA, walls: ['#ae8f59'], brick: 1, roof: 'hipped', felt: '#5f645e', lights: 0, balcony: { cols: ['#5f4438'], every: 2, min: 9 } },
  // Villas: boards or render, the photo does not tell; boards here.
  parkVillaWhiteBrown: villa('#e4e4df', BROWN),
  parkVillaWhiteOrange: villa('#e4e4df', ORANGE),
  parkVillaWhiteRed: villa('#e4e4df', RED),
  parkVillaWhiteDark: villa('#e4e4df', DARK),
  parkVillaWhiteOrangeGambrel: villa('#e4e4df', ORANGE, 1),
  parkVillaWhiteBrownGambrel: villa('#e4e4df', BROWN, 1),
  parkVillaCreamBrown: villa('#e4dcc4', BROWN),
  parkVillaCreamBrownGambrel: villa('#e4dcc4', BROWN, 1),
  parkVillaCreamRed: villa('#e4dcc4', RED),
  parkVillaCreamDark: villa('#e4dcc4', DARK),
  parkVillaYellowOrangeGambrel: villa('#d9c491', ORANGE, 1),
  parkVillaYellowBrown: villa('#d9c491', BROWN),
  // Two houses newer than the villas they stand among: white flats of three floors under dark tiles with their garage, and a broad low roof of pale sheet.
  parkFlatsDark: block('#e4e4df', '#4a5054', { dormers: 2 }),
  parkGarageFlat: flat(PLAIN, '#d5d5d1', '#7d8388', { hall: 1 }),
  parkPaleSheet: { style: WOOD, walls: ['#cfd3d4'], roof: 'gabled', pitch: 0.2, sheet: '#98a1a9' },
  parkShed: { style: PLAIN, walls: ['#8b8f90'], roof: 'gabled', pitch: 0.3, sheet: '#6d7478', stack: 0 },
  parkVillaYellowDark: villa('#d9c491', DARK),
  parkVillaGreyRed: villa('#cdd0ce', RED),
  parkVillaGreyBrown: villa('#cdd0ce', BROWN),
  parkVillaGreyDark: villa('#cdd0ce', DARK),
  parkVillaGreyOrange: villa('#cdd0ce', ORANGE),
  parkVillaSlateDark: villa('#7d8791', DARK),
  parkVillaSlateDarkGambrel: villa('#7d8791', DARK, 1),
  parkVillaRustDark: villa('#7b4d40', DARK),
  parkVillaWhiteFlat: flat(LAMELLA, '#e4e4df', DARK, { cap: '#e4e4df' }),
  parkVillaRustBrown: villa('#7b4d40', BROWN),
  parkVillaRustBrownGambrel: villa('#7b4d40', BROWN, 1),
};
for (const look of Object.values(LOOKS)) if (look.style === LAMELLA && !look.tight) look.grounded = 1; // doors on the real ground, see ground-doors.js

// The five towers, all of one plan: a strip along the middle of the roof stands higher. Four have panels on it, and a field of them to the south. After the photo of 2021.
const POINTS = [[2294.65, 3903.1, 1], [2342.45, 3903.6, 1], [2381.55, 3877.7, 1], [2428.1, 3876.6, 1], [2467.6, 3851.05]], RAISED = 1.2;
const point = ([x, z, panels]) => {
  const at = (u, v) => [x + 0.28 * u - 0.96 * v, z + 0.96 * u + 0.28 * v], look = `parkPoint${Math.round(x)}`; // metres along the house, to the south, and across it, to the west
  LOOKS[look] = {
    ...LOOKS.parkPoint, noPlant: 1,
    tower: { style: PLAIN, ring: [[7, 2], [7, -3.6], [-6, -3.6], [-6, 2]].flatMap(([u, v]) => { const [e, s] = at(u, v); return [e, -s]; }), h: 22.2 + RAISED, wall: '#d5d6d4', cap: '#858b8e' },
    ...(panels && { solar: { at: [[...at(-5.4, 0.4), ...at(6.4, 0.4), 2.6, RAISED], [...at(-4, -2.2), ...at(6.4, -2.2), 2.2, RAISED], [...at(8.3, -2.6), ...at(12.6, -2.6), 9]] } }),
  };
  return [x, z, look, 222];
};

// Middle of each house on the map (x east, z south, metres), its look, and its height in decimetres where the map only guesses it (1: is wrong on the map).
const HOUSES = [
  // The long house at Baldersgatan: five towers of brick with their wings, white stretches between them.
  [2111, 3349, 'parkTower', 180], [2121, 3376, 'parkTower', 180], [2131, 3403, 'parkTower', 180],
  [2140, 3430, 'parkTower', 180], [2150, 3456, 'parkTower', 180], [2107, 3341, 'parkWhite', 155], [2115, 3364, 'parkWhite', 155],
  [2125, 3390, 'parkWhite', 155], [2134, 3418, 'parkWhite', 155], [2144, 3443, 'parkWhite', 155], [2152, 3465, 'parkWhite', 155],
  // The block south of Krokslätts Parkgata, from the red corner house round by the north, and the block north of Sörgårdsgatan.
  [2421, 3555, 'parkRed'], [2417, 3535, 'parkOrange', 143], [2394, 3510, 'parkGreyHovding', 109], [2362, 3523, 'parkPaleBrown', 134], [2371, 3549, 'parkPaleOrange', 134], [2396, 3567, 'parkNewWhite', 143],
  [2378, 3476, 'parkCream'], [2348, 3467, 'parkPaleBrown', 134],
  // The two blocks at Fabriksgatan, and the houses round them.
  [2401, 3675, 'parkPink', 143], [2368, 3649, 'parkIvory', 143], [2318.2, 3577.2, 'parkMustard'], [2337, 3569, 'parkIvoryJoined', 109], [2399, 3711, 'parkBeige', 143, 1], [2415, 3745, 'parkYellow', 143, 1],
  [2351, 3765, 'parkIvoryOrange', 109, 1], [2363.6, 3631, 'parkShed'], [2378.5, 3664.5, 'parkShed'],
  // Krokslätts Parkgata: rendered houses of two floors under tiles, two offices and the car dealer.
  [2289, 3467, 'parkRowOrange'], [2247, 3478, 'parkRowOrange'], [2205, 3488, 'parkRowOrange'], [2158, 3500, 'parkRow', 72], [2122, 3509, 'parkRow', 72], [2310, 3402, 'parkOffice', 124],
  [2233, 3429, 'parkWhiteSlab', 205],
  // Along the river: a car hall, a shop, a black office with its tower, three works end to end and a long garage.
  [2460, 3370, 'parkHall', 80], [2525, 3532, 'parkBlack', 128], [2543, 3574, 'parkBlackTower', 195], [2532, 3673, 'parkWorksWhite', 75], [2544, 3711, 'parkWorksRed', 50],
  [2561, 3743, 'parkWorksDark', 90], [2514, 3819, 'parkGarage', 42],
  // Offices and works between Krokslättsgatan and Åbäcksgatan.
  [2466, 3705, 'parkBrick', 145], [2446, 3619, 'parkPavilion', 65, 1], [2300, 3695, 'parkLongOffice', 155], [2250, 3654, 'parkLow', 50], [2224.5, 3738, 'parkWorkshopRibs', 75], [2220.5, 3738.3, 'parkLantern', 82],
  [2149, 3707.9, 'parkWorkshop', 75], [2162.3, 3699, 'parkWorkshopYard', 34], [2181.5, 3697, 'parkWorkshopGrey', 75], [2185.7, 3692.3, 'parkTooth', 109], [2178, 3696.8, 'parkTooth', 94], [2170.9, 3700.7, 'parkTooth', 80],
  [2196, 3749, 'parkWorkshop', 67],
  // The estate at Marielundsgatan: three slabs, five towers, two lower houses.
  ...POINTS.map(point), [2432, 3809, 'parkBand', 135], [2362, 3830, 'parkBand', 135], [2292, 3851, 'parkBand', 135],
  [2431, 3925, 'parkHipped', 135], [2381, 3941, 'parkHipped', 135], [2336, 3952, 'parkNursery'], [2341, 3968, 'parkNursery'], [2345, 3984, 'parkNursery'],
  // South of Berghemsgatan: the office of brick and glass, a sheet hall, and five houses at the edge of the wood.
  [2430, 4012, 'parkBrickGlass', 165], [2461, 4017, 'parkGlassOffice', 130], [2326, 4037.4, 'parkForestSlate'], [2315.3, 4011.7, 'parkPassage'], [2335, 4098, 'parkForestSlate', 143], [2348.6, 4157.8, 'parkForestSlate', 164, 1], [2282, 4096, 'parkForest', 143],
  [2277, 4060, 'parkForest', 143], [2283, 4023, 'parkForest', 143],
  // The villas up the slope, those that show in the photo.
  [2216, 3628, 'parkVillaWhiteOrange'], [2198, 3637, 'parkVillaWhiteBrown', 0, 0, ORANGE], [2094, 3664, 'parkVillaWhiteBrown', 0, 0, ORANGE], [2145, 3583, 'parkVillaWhiteDark'], [2250, 3508, 'parkVillaWhiteBrown', 0, 0, TAUPE],
  [2280, 3500, 'parkVillaWhiteBrown', 0, 0, TAUPE], [2011, 3449, 'parkVillaWhiteOrange'], [2044, 3449, 'parkVillaWhiteBrown', 0, 0, ORANGE], [1945, 3511, 'parkVillaWhiteRed', 0, 0, '#747b7d'], [1980, 3422, 'parkVillaWhiteBrown', 0, 0, '#a3bab4'],
  [2059, 3557, 'parkVillaWhiteOrange'], [2025, 3571, 'parkVillaWhiteOrange'], [2040, 3563, 'parkVillaWhiteOrange'], [1841, 3540, 'parkVillaWhiteBrown', 0, 0, ORANGE], [2262, 3546, 'parkVillaWhiteDark'],
  [2140, 3664, 'parkVillaWhiteDark'], [2145, 3628, 'parkVillaWhiteDark'], [2058, 3673, 'parkVillaWhiteFlat'], [1994, 3585, 'parkVillaWhiteDark', 0, 0, '#bdb8b4'], [2263, 3606, 'parkVillaWhiteOrange'],
  [2167, 3577, 'parkVillaWhiteDark'], [2165, 3617, 'parkVillaWhiteBrownGambrel', 0, 0, TAUPE], [2202, 3520, 'parkVillaWhiteDark'], [1760, 3617, 'parkVillaWhiteDark', 0, 0, ORANGE], [2203, 3597, 'parkVillaWhiteOrangeGambrel'],
  [2225, 3514, 'parkVillaWhiteBrownGambrel', 0, 0, ORANGE], [1824, 3572, 'parkVillaWhiteBrownGambrel', 0, 0, PALE_RED], [2125, 3591, 'parkVillaCreamBrown', 0, 0, TAUPE], [2084, 3516, 'parkVillaCreamDark'], [2034, 3617, 'parkVillaCreamRed', 0, 0, ORANGE],
  [1963, 3493, 'parkVillaCreamBrownGambrel', 0, 0, '#bb8579'], [1940, 3484, 'parkVillaCreamBrownGambrel', 0, 0, '#98836e'], [2066, 3442, 'parkVillaCreamDark', 72], [2180, 3646, 'parkVillaYellowBrown', 0, 0, ORANGE], [2124, 3679, 'parkVillaYellowBrown', 0, 0, STONE_GREY],
  [2237, 3555, 'parkVillaYellowBrown', 0, 0, ORANGE], [2228, 3586, 'parkVillaYellowBrown', 0, 0, DUN], [2176, 3528, 'parkVillaYellowBrown', 0, 0, ORANGE], [1964, 3454, 'parkVillaYellowBrown', 0, 0, '#91847b'], [2159, 3659, 'parkVillaYellowDark'],
  [2156, 3534, 'parkVillaYellowDark'], [2049, 3491, 'parkVillaYellowDark', 0, 0, STONE_GREY], [2078, 3615, 'parkVillaGreyRed', 0, 0, PALE_RED], [2055, 3624, 'parkVillaGreyRed', 0, 0, ORANGE], [2025, 3493, 'parkVillaGreyBrown', 86, 0, DUN],
  [1990, 3451, 'parkVillaGreyBrown', 66, 1, ORANGE], [2056, 3525, 'parkVillaYellowOrangeGambrel'], [1912, 3501, 'parkVillaGreyBrown', 0, 0, '#4d5356'], [2304.6, 3494.3, 'parkPaleSheet'], [2217, 3561, 'parkVillaGreyDark', 0, 0, DUN],
  [2074, 3645, 'parkVillaGreyDark'], [2095, 3633, 'parkVillaGreyBrown', 0, 0, DUN], [2118, 3624, 'parkVillaRustDark'], [1924, 3523, 'parkVillaGreyDark', 0, 0, '#a4babb'], [1850, 3579, 'parkVillaGreyOrange', 0, 0, '#cd8672'],
  [2316, 3524, 'parkVillaSlateDark'], [2035, 3526, 'parkVillaSlateDarkGambrel', 66, 1, DUN], [2078.4, 3478.9, 'parkFlatsDark'], [2082.3, 3459, 'parkGarageFlat'], [2087, 3699, 'parkVillaRustDark'], [1946, 3438, 'parkVillaRustBrown', 66, 1, '#4a4e52'],
  [1886, 3537, 'parkVillaRustBrownGambrel', 0, 0, ORANGE],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
