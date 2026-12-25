// The hill at Lindholmen: the shipyard's workers' houses round Verkmästaregatan and Lindholmsvägen, the two schools and the blocks at the foot.
// Read off slanting air photos and street photos in the city's reports on the cultural environment of Lindholmen (2023 and 2025), used as reference only.
// Heights are those of the map, measured at the eaves (docs/reference/heights.md). Which of the wooden houses is white and which cream is a guess;
// the colour of tiled roofs is the map's.
import { LAMELLA, LANDSHOVDING, WOOD } from '../styles.js';
import { settlePostwar } from '../postwar.js';
import { inside, signedArea } from '../shapes.js';

const RED = '#7f4240';
const SHIPYARD = { frame: '#94625a', door: '#75352f', knee: 1.05, lift: 0.85, h: 1.4, sill: 0.75, foot: '#d3d6d5', canopy: '#2f3133' }; // the windows of the workers' houses: pairs in dull red frames

export const LOOKS = {
  // Three and four floors, the lowest of brick or plaster, under red sheet.
  sheetHouse: { style: LANDSHOVDING, walls: ['#d2c3a2', '#d8ccb2', '#cbbd9f'], roof: 'gabled', sheet: RED },
  newRed: { style: LAMELLA, plain: 1, walls: ['#c4b5aa'], foot: [3.2, '#a39a92'], roof: 'gabled', pitch: 0.6, sheet: RED }, // three blocks of about 1990
  redHouse: { style: LAMELLA, plain: 1, walls: ['#97504a'], roof: 'gabled', pitch: 0.5, sheet: '#4d4e50' },
  stoneSchool: { style: LAMELLA, plain: 1, tight: 1, walls: ['#7d5a4c'], brick: 1, foot: [2, '#8f8a82'], roof: 'hipped', tiles: 1 }, // 1911
  woodSchool: { style: WOOD, walls: ['#b3b5a6'], roof: 'hipped', pitch: 0.45, sheet: '#50555a' }, // 1887
  greyBoards: { style: LAMELLA, fresh: 1, plain: 1, walls: ['#8f9496'], roof: 'flat', cap: '#55595c', deck: ['#54585b'] }, // 2000s
  hillStudents: { style: LAMELLA, fresh: 1, plain: 1, walls: ['#d9dcdb'], foot: [2.4, '#7f8886'], roof: 'gabled', pitch: 0.25, sheet: '#33373c' },
  hillOffice: { style: LAMELLA, plain: 1, walls: ['#b39a68'], brick: 1, roof: 'flat', cap: '#5b5e5f', deck: ['#5a5d5f'] }, // late 1940s, yellow brick
  // Boards for eight families, white to cream: two floors and a low one under the eaves, a plain saddle of red tiles.
  workers: { style: WOOD, walls: ['#dfe0dc', '#dcd6c2', '#d5dad6', '#e2dfd3'], roof: 'gabled', tiles: 1, casements: SHIPYARD },
  workersCream: { style: WOOD, walls: ['#ddc9a4'], roof: 'gabled', tiles: 1, casements: SHIPYARD },
  workersPale: { style: WOOD, walls: ['#e0d3b4'], roof: 'gabled', tiles: 1, casements: SHIPYARD },
  workersOchre: { style: WOOD, walls: ['#c9a666'], roof: 'gabled', tiles: 1, casements: SHIPYARD },
  workersThree: { style: WOOD, walls: ['#ddc9a4'], roof: 'gabled', sheet: RED, hall: 3, casements: { ...SHIPYARD, knee: 0 } }, // by the corner, rebuilt
  workersGreen: { style: WOOD, walls: ['#b4baa6', '#c0c1ad'], roof: 'gabled', tiles: 1, casements: SHIPYARD },
  workersMansard: { style: WOOD, walls: ['#cdc6b4'], roof: 'gambrel', pitch: 0.75, tiles: 1, casements: { ...SHIPYARD, frame: '#d9d8d2', knee: 0 } },
  workersGreyFrames: { style: WOOD, walls: ['#d8d2bd'], roof: 'gabled', tiles: 1, casements: { ...SHIPYARD, frame: '#6f8079' } },
  // The sheds in the yards behind them: red boards, white-edged grey doors, red tiles.
  workersShed: { style: WOOD, walls: ['#7d3a34'], roof: 'gabled', pitch: 0.5, tiles: 1, hearth: 0, stack: 0, eaves: 0.4, casements: { frame: '#d9d8d2', trim: '#dcdbd5', door: '#66635d', leaves: 1, w: 0 } },
  ochreBoards: { style: WOOD, walls: ['#a98350'], roof: 'gabled', tiles: 1, casements: { ...SHIPYARD, frame: '#8d6a55' } },
};

const ROW = new Set(['workersCream', 'workersPale', 'workersOchre', 'workersThree']); // along Förmansgatan: doors only to the yard

const MANSARD = [-2067, -25], SMALL_GABLE = [-2094, -169];
const SLIM = 0.85; // m that a porch stands out at the houses close to a street or a path: those along Förmansgatan, and these
const CLOSE = [[-2022, -122], [-2010, -52], [-2080, -40], [-2082, -146], [-2102, -136], [-2123, -126], [-2041, -14]];

// A point inside each house (metres east and north), its look, its height in metres where the map has none that is measured.
const HOUSES = [
  [-2021, -233, 'newRed'], [-2039, -250, 'newRed'], [-2049, -271, 'newRed'],
  [-2005, -161, 'sheetHouse', 15.3, 2], [-1998, -8, 'sheetHouse'], [-2026, -197, 'sheetHouse'],
  [-2036, -168, 'sheetHouse'], [-2060, -215, 'sheetHouse'], [-2088, -268, 'sheetHouse'], [-2068, -235, 'sheetHouse', 11.3],
  [-2076, -252, 'sheetHouse', 11.3], [-2000, -34, 'sheetHouse'],
  [-1955, -158, 'redHouse'], [-1936, -118, 'stoneSchool'], [-1982, -116, 'woodSchool', 10.3, 2], [-1953, -88, 'greyBoards'],
  [-2022, 43, 'hillStudents'], [-1987, 37, 'hillStudents'], [-1942, 97, 'hillOffice'],
  [-1991, -63, 'workers'], [-2001, -81, 'workers'], [-2012, -104, 'workers'], [-2022, -122, 'workers'],
  [-2041, -141, 'workers'], [-2038, -114, 'workers'], [-2063, -102, 'workers'], [-2061, -80, 'workers'],
  [-2040, -62, 'workers'], [-2029, -96, 'workers'], [-2021, -71, 'workers'], [-2010, -52, 'workers'],
  [-2030, -43, 'workers'], [-2041, -38, 'workers'], [-2065, -52, 'workers'], [-2104, -82, 'workers'],
  [-2084, -92, 'workers'], [-2082, -70, 'workers'], [-2074, -125, 'workers'], [-2095, -115, 'workers'], [-2080, -40, 'workers'],
  [-2094, -169, 'workersPale'], [-2073, -179, 'workersOchre'], [-2051, -190, 'workersPale'], [-2061, -157, 'workersCream'],
  [-2114, -159, 'workersPale'], [-2136, -149, 'workersThree'],
  [-2082, -146, 'workersGreen'], [-2102, -136, 'workersGreen'], [-2123, -126, 'workersGreen'], [-2067, -25, 'workersMansard'], [-2096, -26, 'workers'],
  [-2079, -165, 'workersShed'], [-2079, -159, 'workersShed'], [-2097, -152, 'workersShed'], [-2136, -135, 'workersShed'], [-2119, -143, 'workersShed'], [-2059, -173, 'workersShed'], [-2054, -174, 'workersShed'], [-2045, -181, 'workersShed'],
  [-2055, 29, 'workersGreyFrames'], [-2046, 4, 'ochreBoards'], [-2041, -14, 'ochreBoards'],
];

const isIn = (b) => ([x, y]) => inside(b.r[0], x * 10, y * 10);

/** Sets look and height of the houses above. Returns how many were found. */
export function settle(buildings) {
  const n = settlePostwar(buildings, HOUSES);
  for (const b of buildings) if (LOOKS[b.look]?.casements?.canopy) {
    b.room = 2; // m before a door, for its porch
    if (ROW.has(b.look) && b.r[0].length === 8) b.doors = yardDoors(b.r[0]);
    if (ROW.has(b.look) || CLOSE.some(isIn(b))) b.porch = SLIM;
    if (isIn(b)(MANSARD)) b.doors = [-2078.7, 23.5]; // its other long side stands against a neighbour
    if (isIn(b)(SMALL_GABLE)) b.gables = 'D@0:4.4'; // a small gable in the middle, to the street
  }
  return n;
}

/** Two doors in the long wall that looks north-east, towards the yard. */
function yardDoors(r) {
  for (let i = 0; i < 8; i += 2) {
    const k = (i + 2) % 8, dx = r[k] - r[i], dy = r[k + 1] - r[i + 1], L = Math.hypot(dx, dy), s = signedArea(r) > 0 ? 1 : -1;
    if (L > 120 && (dy * 0.43 - dx * 0.9) * s > 0.8 * L) return [0.25, 0.75].flatMap((m) => [(r[i] + dx * m) / 10, -(r[i + 1] + dy * m) / 10]);
  }
  return undefined;
}
