// Sävedalen in Partille, what is no villa: Sävedalens kyrka with its parish hall, Ugglums skola, the sports hall, the nursery and two houses of flats (T67). The villas come from western-villas.js.
// Shapes, roofs and their colours: the city's aerial photos of 2015 to 2021. The church: brick, slate and the place of its tower after what the parish and Wikipedia write. Its windows, and the walls of all the others, are guesses. docs/reference/savedalen.md
import { LAMELLA, MODERN, WOOD } from '../styles.js';
import { boxMiddle, settleHouses } from './settle.js';
import { barrel } from './stabbetorget.js';

const BRICK = '#7d4333', SLATE = '#5a6167', OAK = '#5b4030', PANE = '#4b4540';
const slit = (u, w, low, high, win = 1) => ({ u, w, win, y: [low, high] });
const ALONG = [-0.28, 0.96], BACK = [0.28, -0.96], ENTRY = [-0.96, -0.28], CHOIR = [0.96, 0.28]; // [east, north]: the church's sides
const church = (unit, fronts, more) => ({ style: MODERN, walls: [BRICK], brick: 1, blind: 1, gable: BRICK, plain: 1, stack: 0, felt: SLATE, cap: '#4b5257', terrace: { unit, alike: 1, white: PANE, fronts }, ...more });
const slate = (pitch) => ({ roof: 'gabled', pasted: 1, steep: 1, pitch, eaves: 0.25 });
const flat = { roof: 'flat', noPlant: 1, board: 0.35 };
const low = (to) => ({ to, parts: [slit(0.8, 1.6, 0.9, 2.3, 2)] });

export const LOOKS = {
  savedalenNave: church(4.6, [{ to: BACK, parts: [slit(1.8, 0.9, 2.6, 6.8)] }, { to: ALONG, parts: [slit(1.8, 0.9, 2.6, 6.8)] },
    { to: ENTRY, parts: [{ u: 5, w: 2, door: OAK, over: 1 }, slit(5.5, 1, 4.2, 7.6)], unit: 11 }], slate(0.92)),
  savedalenTower: church(6, [{ to: ALONG, parts: [slit(2.4, 0.7, 9.6, 12.1), slit(3.5, 0.7, 9.6, 12.1), slit(2.9, 0.8, 1.6, 3.4)] }, { to: ENTRY, parts: [slit(2.3, 0.7, 9.6, 12.1), slit(3.4, 0.7, 9.6, 12.1)] },
    { to: CHOIR, parts: [slit(2.3, 0.7, 9.6, 12.1), slit(3.4, 0.7, 9.6, 12.1)] }], slate(0.95)),
  savedalenChoir: church(3, [], flat),
  savedalenVestry: church(3.4, [low(BACK)], { ...flat, shut: 1 }),
  savedalenOffice: church(3.6, [ENTRY, CHOIR, BACK].map(low), { ...slate(0.55), roof: 'hipped' }),
  savedalenParish: church(3.6, [{ to: ENTRY, parts: [slit(0.6, 2.2, 0.4, 2.4, 3)] }, { to: ALONG, parts: [slit(0.8, 1.6, 0.9, 2.4, 2)] }, { to: CHOIR, parts: [slit(0.8, 1.6, 0.9, 2.4, 2)] }, { to: BACK, parts: [slit(0.8, 1.6, 0.9, 2.4, 2)] }], flat),
  savedalenEntry: church(8, [{ to: ENTRY, parts: [{ u: 3, w: 2, door: OAK, glass: 1, over: 1 }, slit(5.4, 1.4, 0.3, 2.3)] }, { to: CHOIR, parts: [slit(1, 1.6, 0.9, 2.3, 2), slit(4.6, 1.6, 0.9, 2.3, 2)] }], flat),

  savedalenOldSchool: { style: LAMELLA, walls: ['#e3d3a6'], plain: 1, tiles: 1, roof: 'hipped', pitch: 0.75, eaves: 0.5, stack: 1, dormers: 1, foot: [0.9, '#8d8a83'] },
  savedalenSchoolLink: { style: LAMELLA, walls: ['#e3d3a6'], plain: 1, tiles: 1, roof: 'gabled', pitch: 0.6, eaves: 0.3, stack: 0 },
  savedalenLongSchool: { style: LAMELLA, walls: ['#b98d5c'], brick: 1, plain: 1, roof: 'gabled', sheet: '#7f8f98', pitch: 0.16, eaves: 0.5, stack: 0, sober: 1 },
  savedalenSchoolHall: { style: MODERN, walls: ['#b98d5c'], brick: 1, plain: 1, roof: 'flat', felt: '#c3cad0', cap: '#d5d8da', noPlant: 1 },
  savedalenNewSchool: { style: MODERN, walls: ['#9a8f80'], fresh: 1, plain: 1, roof: 'gabled', sheet: '#76838b', pitch: 0.2, eaves: 0.4, stack: 0 },
  savedalenSportsHall: { style: MODERN, walls: ['#9b5a43'], brick: 1, plain: 1, hall: 1, roof: 'flat', felt: '#7c8488', cap: '#6d7478', noPlant: 1, // a vault over the hall, its rise a guess, and flat roofs beside it
    works: barrel([[6022.4, -2378.8], [6025.2, -2336.5]], [[6049.3, -2377.2], [6051.3, -2338.5]], 2.6, 'ash') },
  savedalenEdgeSchool: { style: MODERN, walls: ['#b98d5c'], brick: 1, plain: 1, roof: 'flat', felt: '#4d5356', cap: '#6d7478', noPlant: 1, // Oxledsskolan: far_layers.py ends it at the edge of the ground. The long slope in the west up to the fold in the roof, as in the photo of 2021; how high it rises and the walls are a guess
    works: [{ at: [6341.6, -1103, 6367.7, -1163.2, 6367.7, -1141.2, 6357.5, -1118], skin: 'dark', walls: 0.1, rise: 1.3, ridge: 1 }, { at: [6357.5, -1118, 6367.7, -1141.2, 6367.7, -1097.5, 6365, -1104], skin: 'dark', walls: 1.4 }] },
  savedalenWestSchool: { style: MODERN, walls: ['#b98d5c'], brick: 1, plain: 1, roof: 'flat', felt: '#565c60', cap: '#6d7478', noPlant: 1, // Vallhamra's school, what of it lies on the ground of the game: a wing along the street in the north and one in the west, both under pale hipped sheet in the photo of 2021; the height of the ridges and the walls are a guess
    works: [[6338.2, -1521.6, 6367.7, -1528.8, 6367.7, -1518.6, 6340.5, -1512], [6339.3, -1510.9, 6355, -1452.6, 6366.3, -1455.3, 6350.8, -1508]].map((at, i) => ({ at, skin: 'zinc', walls: 0.1, rise: 1.9, hip: i ? 0.1 : [0.18, 0] })) },
  savedalenNursery: { style: WOOD, walls: ['#8c3a2c'], plain: 1, roof: 'gabled', pitch: 0.3, eaves: 0.6, stack: 0 },
  savedalenFlats: { style: LAMELLA, walls: ['#c9a676'], brick: 1, roof: 'gabled', tiles: 1, pitch: 0.38, eaves: 0.5, stack: 0, grounded: 1, balcony: { cols: ['#e4e2da'], every: 2, from: 0, to: [-0.29, 0.96] } },
  savedalenShelter: { style: MODERN, walls: ['#7b7f80'], plain: 1, blind: 1, gable: '#7b7f80', roof: 'flat', felt: '#565b60', cap: '#6d7275', rim: 0.08, noPlant: 1 }, // by the ball court
  savedalenPair: { style: WOOD, walls: ['#b9b6ab'], fresh: 1, plain: 1, roof: 'gabled', pitch: 0.6, eaves: 0.4, stack: 0 }, // five houses of two homes each, with a shed before each home
  savedalenWhite: { style: LAMELLA, walls: ['#e8e6e0'], fresh: 1, plain: 1, stack: 0, roof: 'flat', felt: '#b9bcbd', cap: '#dfe0de', noPlant: 1, sober: 1, lights: 0, board: 0.3 }, // a new villa in two steps
  savedalenPairShed: { style: WOOD, walls: ['#b9b6ab'], plain: 1, roof: 'flat', felt: '#5a5d60', cap: '#77797a', rim: 0.08, noPlant: 1 },
  savedalenHomeLink: { style: LAMELLA, walls: ['#e3cba0'], plain: 1, roof: 'flat', felt: '#b9aba2', cap: '#c9b3a6', noPlant: 1, // of the home for the old in the south, most of its roof under solar cells
    solar: { at: [[5897, -1603.4, 5902.2, -1603.7, 7.3], [5904.2, -1604.4, 5912, -1604.8, 8.2], [5912.2, -1603.4, 5918.2, -1603.8, 9.2], [5918.4, -1603.2, 5926.4, -1603.6, 5.4]] } },
  savedalenGreenVilla: { style: WOOD, walls: ['#d8c99f'], plain: 1, roof: 'gabled', sheet: '#4b685f', pitch: 0.5, eaves: 0.4, stack: 1 }, // dark green sheet, a ridge from north to south
  savedalenGarages: { style: MODERN, walls: ['#c9c4b6'], plain: 1, blind: 1, gable: '#c9c4b6', roof: 'gabled', sheet: '#8a6f66', pitch: 0.18, stack: 0, gates: [0.29, -0.96] },
};

const HOUSES = [ // x, z, look; the roofs in the colour of the photo
  [6229.4, -2358.2, 'savedalenNave'], [6221.9, -2364.05, 'savedalenTower'], [6243.35, -2362.7, 'savedalenChoir'], [6237.15, -2351.7, 'savedalenVestry'], [6237.9, -2342.7, 'savedalenOffice'],
  [6257.85, -2367.9, 'savedalenParish'], [6259.5, -2353.8, 'savedalenEntry'], [6262.8, -2343.9, 'savedalenParish'],
  [6132.7, -2414.15, 'savedalenOldSchool'], [6164, -2410.5, 'savedalenOldSchool'], [6147.3, -2408, 'savedalenSchoolLink'],
  [6111.65, -2447.35, 'savedalenLongSchool'], [6077.55, -2414.45, 'savedalenSchoolHall'], [6157, -2381.4, 'savedalenNewSchool'],
  [6039.25, -2360.65, 'savedalenSportsHall'], [6373.55, -1131.65, 'savedalenEdgeSchool'], [6394.9, -1500.45, 'savedalenWestSchool'], [6054.7, -2327.1, 'savedalenNursery'],
  [6122.35, -2496.95, 'savedalenFlats'], [6140.65, -2519.95, 'savedalenFlats'], [6140.1, -2502, 'savedalenGarages'], [6078.2, -2383.5, 'savedalenShelter'],
  [6292.55, -2323.7, 'savedalenWhite'], [6295.55, -2329.35, 'savedalenWhite'],
  [5913.35, -1605.7, 'savedalenHomeLink'], [5623.05, -1513.6, 'savedalenGreenVilla'],
];
// Solar cells on the southern slope of that home's western house, a vent between the two halves of the top row: x, z, `solar` as in panels.js.
const CELLS = [5888.3, -1626.3, '-9.6:9.4,-7.3:-2.6 -9.6:-0.6,-2.6:-1.2 0.6:9.4,-2.6:-1.2'];

// The rows south of it: tiles faded to tan or grown over with moss. How much of the photo's lightness and colour the tan ones keep, by comparing both from straight above.
const ROWS = [5460, -1090, 5790, -570], FADED = [0.74, 0.75];

const PAIRS = [5935, -2240, 5995, -2165]; // x0, z0, x1, z1, m

const within = ([x0, z0, x1, z1], b) => { const [x, z] = boxMiddle(b.r[0]); return x >= x0 && x <= x1 && z >= z0 && z <= z1; };

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS), tower = buildings.find((b) => b.look === 'savedalenTower');
  if (tower) tower.gables = 'V'; // its ridge runs across the nave
  let more = 0;
  for (const b of buildings) {
    if (b.c === 'apartments' && Math.hypot(boxMiddle(b.r[0])[0] - CELLS[0], boxMiddle(b.r[0])[1] - CELLS[1]) < 1) b.solar = CELLS[2];
    if (b.c === 'terrace' && within(ROWS, b)) b.clay = FADED;
    if (b.look || b.c !== 'semidetached_house' && b.c !== 'annexe') continue;
    if (!within(PAIRS, b)) continue;
    more++;
    b.look = b.c === 'annexe' ? 'savedalenPairShed' : 'savedalenPair';
    if (b.c === 'annexe') b.rs = 'flat';
    else b.gables = b.words;
  }
  return found + more;
}
