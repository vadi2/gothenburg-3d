// Högsbo, 1958 to 1965: nine-floor slabs in yellow brick with green copper on Marklandsgatan, and Pennygången, a low wall of houses along
// the hilltop in level bands of pale concrete and ochre sheet. From the city museum's book, see docs/reference/suburbs.md.
import { INDUSTRY, LAMELLA, MODERN, PLAIN, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const COPPER = '#8ba494';

// Högsbotorp's three-floor slabs of 1951 to 1955: brick (the city's culture office), under gabled roofs of brown tiles (aerial photo), which hardly hang out over the ends.
const slab = (wall, more) => ({ style: LAMELLA, walls: [wall], brick: 1, hall: 3, roof: 'gabled', pitch: 0.4, tiles: 1, felt: '#7f655e', eaves: 0.35, balcony: { cols: ['#cfcabb'], every: 3, to: [-0.5, -0.85] }, ...more });
const STAIR = { to: [0.71, 0.71], wall: '#d2c8b2', frame: '#e6e2d6', stone: '#a7a39a', door: '#6b4a33' }; // colours: guesses
const point = (wall) => ({ style: LAMELLA, stair: STAIR, shut: 1, walls: [wall], brick: 1, roof: 'hipped', wings: 1, pitch: 0.36, tiles: 1, felt: '#84604f', balcony: { cols: ['#8e6e58'], every: 2, min: 6 } });
const garage = (roof, gates) => ({ style: PLAIN, gates, walls: ['#7c5d53'], brick: 1, roof: 'gabled', pitch: 0.12, felt: roof, plain: 1 });
const mint = (wall, roof, cap) => ({ style: LAMELLA, fresh: 1, walls: [wall], roof: 'flat', felt: roof, cap, board: 0.3, balcony: { cols: ['#5b6063'], every: 3, min: 9 } });
const mintHalf = (wall, x) => ({ ...mint(wall), roof: 'skillion', pitch: 0.09, falls: [x, -3870], sheet: '#45494b', eaves: 0.2 });
const mintRidge = (wall, more) => ({ ...mint(wall), roof: 'gabled', wings: 1, pitch: 0.1, sheet: '#b9bdbc', eaves: 0.2, ...more });

// The fields of panels on the slab at -2084,3599 (`marklandsSolar`), measured in the aerial photo: middle of one end, middle of the other (x east, z south), width in metres.
const SOLAR = [[-2084.8, 3570.0, -2085.6, 3580.7, 2.9], [-2085.5, 3581.3, -2085.8, 3588.2, 2], [-2085.8, 3589.6, -2085.9, 3594.8, 2], [-2086.1, 3598.2, -2086.4, 3607.0, 2], [-2087.1, 3610.4, -2087.3, 3617.1, 2.9], [-2087.1, 3618.3, -2087.1, 3621.6, 2], [-2079.6, 3572.3, -2079.6, 3577.7, 3.9], [-2080.2, 3578.9, -2080.6, 3591.3, 3], [-2080.7, 3596.3, -2080.9, 3599.3, 3.3], [-2081.3, 3600.0, -2081.7, 3610.6, 3], [-2081.2, 3612.5, -2081.4, 3616.1, 4.1], [-2082.1, 3617.7, -2082.2, 3622.7, 3]];
const plate = (x0, z0, x1, z1) => ({ at: [x0, z0, x1, z0, x1, z1, x0, z1] }); // a piece of `works` that lies straight
const marklandsFelt = (walls, cap, works) => ({ style: LAMELLA, walls, brick: 1, roof: 'flat', felt: '#66767f', cap, board: 0.3, noPlant: 1, balcony: { cols: ['#c9ccc6'], every: 2, long: 1 }, works });
const PENNY = { style: LAMELLA, walls: ['#b3b1a9'], roof: 'flat', cap: '#35383b', felt: '#3b3e42', board: 0.22, bands: { col: '#9d825f', from: 0.2, to: 0.76 }, plain: 1,
  penny: { frame: '#b0803f', white: '#e6e5e0', sheet: '#c3c3bd', hatch: '#937a5a', seam: '#7d6748', pipe: '#26292b',
    panel: '#c0c4c2', joint: '#a3a7a6', boards: '#8e6e68', green: '#3f7a5c' } };
export const LOOKS = {
  marklands: { style: LAMELLA, walls: ['#a38f69'], brick: 1, sheet: COPPER, skirt: [2.4, 0.9, '#6a6e70'], balcony: { cols: [COPPER], every: 2, long: 1 } },
  // Partly clad anew since: the same brick, plainer fronts.
  marklandsNew: { style: LAMELLA, walls: ['#ab9875', '#a08d6c'], brick: 1, sheet: '#a3aeb3', skirt: [2.4, 0.9, '#54595e'], balcony: { cols: ['#c9ccc6'], every: 2, long: 1 } },
  // Two slabs in the north without the sloping edge, and one whose top floor stands back behind terraces, under white felt full of solar panels.
  marklandsFlat: { style: LAMELLA, walls: ['#a38f69'], brick: 1, roof: 'flat', cap: '#8f9599', felt: '#5d6670', board: 0.3, balcony: { cols: ['#c9ccc6'], every: 2, long: 1 } },
  marklandsSolar: { style: LAMELLA, walls: ['#ab9875'], brick: 1, roof: 'flat', cap: '#d9dcdb', felt: '#cfd4d4', board: 0.3, set: [2.9, 2.3, '#c5c8c6'], solar: { at: SOLAR.map((p) => [...p, 2.9]) }, balcony: { cols: ['#c9ccc6'], every: 2, long: 1 } },
  // Högsbotorp, the two long courts south of the slabs: hipped roofs of bright orange tiles; walls as before, not seen in a photo.
  torpCourt: { style: LAMELLA, walls: ['#b0976c'], brick: 1, roof: 'hipped', tiles: 1, felt: '#f0a070', balcony: { cols: [COPPER], every: 3, min: 8 } },
  pennygangen: PENNY,
  pennygangenStep: { ...PENNY, penny: { ...PENNY.penny, steps: 1 } }, // a part of the long block
  // Axel Dahlströms torg: pale render round the community house and the tower, which are models: src/features/landmarks/axel-dahlstrom.js.
  axelWhite: { style: LAMELLA, walls: ['#dedbd1'], roof: 'gabled', pitch: 0.16, tiles: 1, felt: '#7d6a60', balcony: { cols: ['#d8d5ca'], every: 3 } },
  axelCream: { style: LAMELLA, walls: ['#ddd5bd'], roof: 'gabled', pitch: 0.16, tiles: 1, felt: '#7d6a60', balcony: { cols: ['#cfcabb'], every: 2 } },
  // Low, by the slabs: a shop under pale sheet at the end of one, and a small house on the square under one slope of orange tiles. Walls not seen.
  axelShop: { style: MODERN, walls: ['#ddd5bd'], roof: 'hipped', pitch: 0.22, sheet: '#c3c8c6', plain: 1 },
  axelKiosk: { style: MODERN, walls: ['#8d8a80'], roof: 'skillion', pitch: 0.12, falls: [-2350, -4015], tiles: 1, felt: '#d08f6e', eaves: 0.3, plain: 1 },
  // Three staggered houses beside it; their ridge runs across them, from north-west to south-east.
  axelStep: { style: LAMELLA, walls: ['#ddd5bd'], roof: 'gabled', pitch: 0.34, ridge: [0.83, -0.55], tiles: 1, felt: '#7d6a60', balcony: { cols: ['#d8d5ca'], every: 2, to: [0.83, 0.55] } },
  // Three floors, four on the pale ones (OpenStreetMap). The colours of the brick on Riksdalersgatan are those the map gives five of the houses; for the others the red is a guess.
  torpRed: slab('#7c5d53'),
  torpBrown: slab('#745949'),
  torpPale: slab('#ab8870', { hall: 4 }),
  torpOrange: slab('#7c5d53', { felt: '#a8785f' }),
  torpShop: { style: MODERN, walls: ['#7c5d53'], brick: 1, roof: 'hipped', pitch: 0.3, felt: '#4b4d50', plain: 1 },
  // The low part round the end of a slab on Riksdalersgatan, and the wing of two floors behind the northern slab on Marklandsgatan: roofs off the aerial photo, walls a guess.
  torpLow: { style: MODERN, walls: ['#7c5d53'], brick: 1, roof: 'flat', cap: '#c9c6bc', felt: '#d9d6cb', board: 0.3, plain: 1 },
  // Flat blue-grey roofs with what lies on them in the aerial photo of 2025: a red band along each long side and a dark box; on the other the plant, a red strip and the heads of the stairs.
  marklandsRed: marklandsFelt(['#ab9875', '#a08d6c'], '#6e5254', [
    { at: [-1814.6, 3949.1, -1812.4, 3949.1, -1813.3, 4024.2, -1815.5, 4024.2], skin: 'rose', walls: 0.1 }, { at: [-1805.2, 3949.1, -1803, 3949.1, -1804, 4024.2, -1806.2, 4024.2], skin: 'rose', walls: 0.1 }, { ...plate(-1813, 3981, -1807.6, 3991), skin: 'dark', walls: 1.2 }]),
  marklandsGrey: marklandsFelt(['#ab9875'], '#7d8a92', [
    { ...plate(-1912.6, 3684.4, -1905, 3688.2), skin: 'white', walls: 2.2 }, { ...plate(-1913, 3753, -1905.8, 3757), skin: 'cream', walls: 0.6 },
    ...[[3696, 3706.5], [3711, 3724.5], [3732, 3747.5]].map(([a, b]) => ({ ...plate(-1906.8, a, -1905.3, b), skin: 'rose', walls: 0.1 })),
    ...[3690, 3709, 3727.5, 3750].map((z) => ({ ...plate(-1906.7, z - 0.8, -1905.2, z + 0.8), skin: 'pale', walls: 1 }))]),
  marklandsWing: { style: LAMELLA, walls: ['#ab9875'], brick: 1, roof: 'gabled', wings: 1, pitch: 0.08, sheet: '#a9b990', plain: 1 },
  torpGarage: garage('#8d6257', [-0.88, -0.48]),
  torpGarageGreen: garage('#9aa695', [0.5, -0.85]),
  torpGarageBlue: garage('#8795a0', [1, 0.06]),
  // The blocks of about 2020 between Guldmyntsgatan and Riksdalersgatan, white or dark roofs as in the aerial photo; the pale walls are a guess.
  mintWhite: mint('#c9c5bc', '#c6cac9', '#8d9192'),
  // Those whose walls and roofs show in the aerial photo of 2025: dark halves that fall west and east, and white sheet at a low pitch over red, cream and tan walls.
  mintWest: mintHalf('#cfcac0', -3000),
  mintEast: mintHalf('#8f6a5c', -1800),
  mintRed: mintRidge('#8a675c'),
  mintCream: mintRidge('#d6cdb8'),
  mintTan: mintRidge('#bfae90'),
  mintBrick: mintRidge('#7d5a50', { brick: 1 }),
  mintDark: mint('#b9b0a2', '#565e66', '#4b5054'),
  // Two houses under orange tiles north of the car park, the southern one a floor higher; walls not seen.
  torpHall: { style: LAMELLA, walls: ['#cbc4b4'], roof: 'gabled', wings: 1, pitch: 0.2, tiles: 1, felt: '#b57659', plain: 1 },
  // The long terrace down to the wood: low ridges of dark grey, a step at every few homes. The walls are not seen in any source: a guess.
  torpTerrace: { style: LAMELLA, walls: ['#9b8b7b'], brick: 1, roof: 'gabled', wings: 1, pitch: 0.12, felt: '#686c77', plain: 1 },
  // The brick point houses on Bankogatan (Å. Wahlberg, 1952), a hipped tiled roof over each wing (book, aerial photo). Which of them is red and which yellow is a guess.
  bankRed: point('#7f5a4f'),
  bankYellow: point('#a8946f'),
  // The low house under a flat dark roof on Marklandsgatan, next to an open roof on posts (canopies.js draws that one).
  marklandsLow: { style: MODERN, walls: ['#a9a69c'], roof: 'flat', cap: '#d3d3ce', felt: '#4f5759', board: 0.35, plain: 1 },
  hogsboShed: { style: MODERN, walls: ['#8d8a80'], roof: 'flat', cap: '#5d6163', felt: '#5d6163', board: 0.2, plain: 1 },
  // The parking house under the tram bridge: bare concrete, outline from pipeline/blocks/. noPlant: air handlers on its roof would stand in the tracks.
  hogsboGarage: { style: INDUSTRY, walls: ['#a3a19a'], roof: 'flat', cap: '#8d8b85', felt: '#55575a', board: 0.2, plain: 1, noPlant: 1 },
  hogsboSchool: { style: LAMELLA, walls: ['#a8946c'], brick: 1, roof: 'flat', felt: '#7f8e98', cap: '#8b98a1', board: 0.4, plain: 1, noPlant: 1, solar: { at: [
    ...[[4016.6, 4030.4], [4031, 4044.4], [4045, 4058.5]].flatMap(([a, b]) => [[-1962.6, a, -1962.6, b, 5], [-1956.1, a, -1956.1, b, 7.2], [-1948.8, a, -1948.8, b, 6.6]]),
    [-1923.9, 4042.9, -1929.6, 4057.7, 7.4], [-1930.2, 4059.3, -1935.2, 4072.4, 7.4], [-1935.8, 4074, -1939.6, 4083.8, 7.4], [-1920.3, 4036.5, -1907.9, 4041.2, 5.2]] } },
  // By the tram stop at Marklandsgatan: its roof off the aerial photo of 2025, the brown boards a guess.
  marklandsHut: { style: WOOD, walls: ['#7d4f40'], roof: 'gabled', pitch: 0.55, sheet: '#4c5358', plain: 1 },
  // The newsagent's beside it: a guess, no photo found. Glass and a way in towards the square.
  marklandsKiosk: { style: LAMELLA, plain: 1, hall: 1, walls: ['#d8d4ca'], roof: 'flat', cap: '#3c4247', deck: ['#4d555c'], stack: 0, shop: { to: [[0.85, 0.53]], h: 2.3, min: 8, every: 9, canopy: '#3c4247', portal: '#4d555c' } },
};
// Doors on the real ground in front of them, also on slopes and across hollows: every LAMELLA look, the school and the hall too. Pennygången has doors of its own.
for (const look of Object.values(LOOKS)) if (look.style === LAMELLA && !look.penny) look.grounded = 1;

// Middle of each house on the map (x east, z south, metres) and its look.
const HOUSES = [
  [-2062, 3815, 'marklands'], [-1849, 3902, 'marklands'],
  [-2077, 3482, 'marklands'], [-2030, 3531, 'marklands'], [-1987, 3584, 'marklands'], [-2122, 3543, 'marklandsFlat'], [-2036, 3625, 'marklandsFlat'],
  [-2084, 3599, 'marklandsSolar', 205, 1], // its roof lies as high as those of the others
  [-2044, 3927, 'torpCourt'], [-2039, 4049, 'torpCourt'],
  [-2020, 3759, 'marklandsNew'], [-2001, 3847, 'marklandsNew'], [-1902, 3819, 'marklandsNew'], [-1912, 3722, 'marklandsGrey'], [-1933, 3692, 'marklandsWing'], [-1809, 3987, 'marklandsRed'],
  [-2375, 4006, 'axelWhite'], [-2295, 4032, 'axelCream'], [-2271, 4000, 'axelShop'], [-2308, 4073, 'axelStep'], [-2303, 4085, 'axelStep'], [-2297, 4097, 'axelStep'], [-2341, 4002, 'axelKiosk', 30],
  [-2377, 3964, 'hogsboGarage', 29], // trams cross it on their bridge: no higher
  [-1750, 3655, 'hogsboShed', 32], [-1762, 3674, 'hogsboShed', 27], // small sheds by the tram stop, which the map does not know the height of
  [-1924, 4045, 'hogsboSchool'],
  // Sterlinggatan, Dollargatan and Örtugsgatan, then Riksdalersgatan; in the parts that pipeline/blocks/hogsbotorp.py cuts them into.
  [-2703, 3698, 'torpRed'], [-2651, 3798, 'torpRed'], [-2622, 4172, 'torpRed'], [-2620, 3739, 'torpRed'], [-2615, 3924, 'torpRed'], [-2612, 4058, 'torpRed'],
  [-2610, 3673, 'torpRed'], [-2604, 3987, 'torpRed'], [-2593, 4018, 'torpLow'], [-2599, 3859, 'torpRed'], [-2597, 3924, 'torpRed'], [-2582, 3783, 'torpRed'], [-2577, 3922, 'torpRed'],
  [-2573, 4110, 'torpRed'], [-2552, 3644, 'torpRed'], [-2537, 3925, 'torpRed'], [-2554, 3980, 'torpRed'], [-2564, 4031, 'torpRed'], [-2512, 3654, 'torpRed'], [-2446, 3667, 'torpRed'],
  [-2715, 3646, 'torpOrange'], [-2659, 3666, 'torpOrange'], [-2419, 3611, 'torpOrange'], [-2373, 3614, 'torpOrange'], [-2328, 3616, 'torpOrange'], [-2301, 3636, 'torpOrange'], [-2351, 3683, 'torpOrange'], [-2384, 3702, 'torpOrange'],
  [-2379, 3780, 'torpPale'], [-2356, 3812, 'torpPale'], [-2336, 3837, 'torpPale'], [-2317, 3730, 'torpRed'],
  [-2291, 3931, 'torpBrown'], [-2207, 3890, 'torpBrown'], [-2208, 3929, 'torpBrown'], [-2229, 3959, 'torpBrown'], [-2273, 3865, 'torpBrown'],
  [-2157, 3784, 'torpBrown'], [-2180, 3819, 'torpBrown'],
  [-2312, 3690, 'torpRed'], [-2299, 3682, 'torpRed'], [-2287, 3675, 'torpRed'], [-2274, 3667, 'torpRed'], [-2260, 3676, 'torpRed'],
  [-2252, 3688, 'torpRed'], [-2243, 3700, 'torpRed'], [-2235, 3713, 'torpRed'], [-2228, 3725, 'torpRed'], [-2220, 3738, 'torpRed'],
  [-2487, 3762, 'mintWhite'], [-2537, 3790, 'mintWhite'],
  // Those that pipeline/blocks/hogsbotorp.py cuts after the survey; the care home first.
  [-2499, 3833, 'mintWhite', 0, 0, '#96a0a7'], [-2482, 3836, 'mintWhite'],
  [-2398, 3867, 'mintWest'], [-2400, 3894, 'mintWest'], [-2400, 3839, 'mintWest'], [-2389, 3866, 'mintEast'], [-2392, 3895, 'mintEast'], [-2391, 3837, 'mintEast'],
  [-2426, 3837, 'mintRed'], [-2431, 3815, 'mintCream'], [-2428, 3820, 'mintCream'], [-2446, 3850, 'mintCream'], [-2441, 3849, 'mintCream'],
  [-2478, 3800, 'mintRed'], [-2475, 3814, 'mintRed'], [-2471, 3820, 'mintRed'], [-2468, 3824, 'mintRed'], [-2453, 3787, 'mintTan'], [-2440, 3800, 'mintRed'], [-2437, 3805, 'mintRed'],
  [-2507, 3882, 'mintBrick'], [-2482, 3886, 'mintBrick'],
  [-2460, 3721, 'mintDark'], [-2417, 3789, 'mintDark'],
  [-2396, 3751, 'torpShop'], [-2414, 3667, 'torpGarage'], [-2408, 3678, 'torpGarage'], [-2403, 3688, 'torpGarage'], [-2397, 3698, 'torpGarage'], [-2320, 3666, 'torpGarageGreen'],
  [-2220, 4028, 'torpTerrace'], [-2194, 4058, 'torpTerrace'], [-2192, 4084, 'torpTerrace'], [-2190, 4111, 'torpTerrace'], [-2189, 4137, 'torpTerrace'], [-2188, 4158, 'torpTerrace'],
  [-2419, 3929, 'bankRed'], [-2447, 3970, 'bankYellow'], [-2470, 4014, 'bankRed'], [-2489, 4059, 'bankYellow'], [-2506, 4105, 'bankRed'],
  [-1792, 3722, 'marklandsHut'], [-1862, 3667, 'marklandsKiosk'],
  [-1843, 3810, 'marklandsLow'], [-2190, 3496, 'torpHall'], [-2183, 3514, 'torpHall'], [-2138, 3521, 'torpGarageBlue'], [-2369, 3582, 'torpGarageGreen'],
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
