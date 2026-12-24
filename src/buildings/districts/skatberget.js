// The hill at Lindholmen: the shipyard's workers' houses round Verkmästaregatan and Lindholmsvägen, the two schools and the blocks at the foot.
// Read off slanting air photos and street photos in the city's reports on the cultural environment of Lindholmen (2023 and 2025), used as reference only.
// Heights are those of the map, measured at the eaves (docs/reference/heights.md). Which of the wooden houses is white and which cream is a guess;
// the colour of tiled roofs is the map's.
import { LAMELLA, LANDSHOVDING, WOOD } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const RED = '#7f4240';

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
  // Two floors of boards for eight families, white to cream, under a plain saddle of red tiles.
  workers: { style: WOOD, walls: ['#dfe0dc', '#dcd6c2', '#d5dad6', '#e2dfd3'], roof: 'gabled', tiles: 1 },
  workersOchre: { style: WOOD, walls: ['#b89a70', '#c4ab85', '#cdb996'], roof: 'gabled', tiles: 1 },
  workersGreen: { style: WOOD, walls: ['#b4baa6', '#c0c1ad'], roof: 'gabled', tiles: 1 },
  yellowWood: { style: WOOD, walls: ['#cfa35e'], roof: 'gabled', tiles: 1 },
};

// A point inside each house (metres east and north), its look, its height in metres where the map has none that is measured.
const HOUSES = [
  [-2021, -233, 'newRed'], [-2039, -250, 'newRed'], [-2049, -271, 'newRed'],
  [-2005, -161, 'sheetHouse', 15.3, 2], [-1998, -8, 'sheetHouse'], [-2026, -197, 'sheetHouse'], [-2045, -181, 'sheetHouse'],
  [-2036, -168, 'sheetHouse'], [-2060, -215, 'sheetHouse'], [-2088, -268, 'sheetHouse'], [-2068, -235, 'sheetHouse', 11.3],
  [-2076, -252, 'sheetHouse', 11.3], [-2018, -33, 'sheetHouse'], [-2000, -34, 'sheetHouse'],
  [-1955, -158, 'redHouse'], [-1936, -118, 'stoneSchool'], [-1982, -116, 'woodSchool'], [-1953, -88, 'greyBoards'],
  [-2022, 43, 'hillStudents'], [-1987, 37, 'hillStudents'], [-1942, 97, 'hillOffice'],
  [-1991, -63, 'workers'], [-2001, -81, 'workers'], [-2012, -104, 'workers'], [-2022, -122, 'workers'],
  [-2041, -141, 'workers'], [-2038, -114, 'workers'], [-2063, -102, 'workers'], [-2061, -80, 'workers'],
  [-2040, -62, 'workers'], [-2029, -96, 'workers'], [-2021, -71, 'workers'], [-2010, -52, 'workers'],
  [-2030, -43, 'workers'], [-2041, -38, 'workers'], [-2065, -52, 'workers'], [-2104, -82, 'workers'],
  [-2084, -92, 'workers'], [-2082, -70, 'workers'], [-2074, -125, 'workers'], [-2095, -115, 'workers'], [-2080, -40, 'workers'],
  [-2094, -169, 'workersOchre'], [-2073, -179, 'workersOchre'], [-2051, -190, 'workersOchre'], [-2061, -157, 'workersOchre'],
  [-2114, -159, 'workersOchre'], [-2136, -149, 'workersOchre'],
  [-2082, -146, 'workersGreen'], [-2102, -136, 'workersGreen'], [-2123, -126, 'workersGreen'], [-2067, -25, 'yellowWood'],
];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => settlePostwar(buildings, HOUSES);
