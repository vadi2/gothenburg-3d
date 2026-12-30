// Konstepidemin, the fever hospital of 1886 on its hill in the south of Annedal, now studios; and the lying-in hospital of 1900 and the
// seminary's small houses below it. What is known and what is assumed about each house: docs/reference/konstepidemin.md.
import { LAMELLA, LANDSHOVDING, STONE, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const CLAY = '#c9774f', COPPER = '#a9cbb8', SLATE = '#5d6268', GRANITE = '#8d7f76';
/** The hospital's own houses: greyish yellow brick on a foot of granite. */
const ward = (sheet, more) => ({ style: STONE, walls: ['#9f967f'], brick: 1, seed: 91, foot: [0.9, GRANITE], sheet, ...more });
const boards = (wall, sheet) => ({ style: WOOD, walls: [wall], roof: 'gabled', sheet, pitch: 0.5 });

export const LOOKS = {
  keMain: ward(SLATE, { hall: 2, roof: 'hipped', pitch: 0.4 }),
  kePavilion: ward(COPPER, { hall: 2, roof: 'hipped', pitch: 0.55 }),
  keLow: ward(COPPER, { hall: 1, roof: 'hipped', pitch: 0.5 }),
  keDark: ward(SLATE, { hall: 1, roof: 'hipped', pitch: 0.5 }),
  keGate: ward(undefined, { hall: 1, tiles: 1, felt: CLAY }),
  keSix: { style: LAMELLA, plain: 1, walls: ['#9b9689'], hall: 2, foot: [2.9, '#6d6a66'], roof: 'gabled', tiles: 1, felt: CLAY },
  keBlue: boards('#5c6c80', '#c4cbcd'),
  keWhite: boards('#dedbd0', '#dfe2e2'),
  keGreen: boards('#dedbd0', COPPER),
  keStaff: { style: LANDSHOVDING, walls: ['#d8cba6'], roof: 'hipped', felt: CLAY },
  kbMain: { style: LAMELLA, plain: 1, walls: ['#865a4b'], brick: 1, hall: 4, foot: [0.9, GRANITE], sheet: SLATE }, // three floors over a high cellar
  kbCourt: { style: STONE, walls: ['#865a4b'], brick: 1, seed: 91, foot: [0.9, GRANITE], hall: 2, sheet: '#7d848a' },
  // The student home of 1921: red-brown brick, a hipped roof of red tiles with a gable across its middle, a row of small dormers to the north.
  ksStudents: { style: LAMELLA, plain: 1, walls: ['#7c5245'], brick: 1, foot: [0.9, GRANITE], roof: 'hipped', tiles: 1, felt: CLAY, pitch: 0.9, steep: 1, hall: 2, tin: '#c9c4ba', stack: 0 },
  ksStairs: { style: LAMELLA, plain: 1, walls: ['#7c5245'], brick: 1, hall: 1, roof: 'gabled', tiles: 1, felt: CLAY, pitch: 0.6, stack: 0 },
  ksHome: { style: LAMELLA, plain: 1, walls: ['#d8cca6'], tiles: 1, felt: CLAY },
  ksGym: { style: LAMELLA, plain: 1, walls: ['#94604d'], brick: 1, hall: 1, roof: 'gabled', tiles: 1, felt: '#a5554a' },
  ksWing: { style: LAMELLA, plain: 1, walls: ['#d3cab4'], roof: 'gabled', sheet: '#bcc1c2', pitch: 0.2 },
};

// Middle of each house on the map (x east, z south, metres), its look, and its height in decimetres where the map only guesses it.
const HOUSES = [
  // The hospital of 1886 round its yard with two limes: offices in two high floors, two pavilions, the isolation ward, the stable.
  [-609.3, 1854.5, 'keMain', 92], [-560.8, 1868.5, 'kePavilion', 66], [-574.5, 1893.6, 'kePavilion', 66], [-525.2, 1906.5, 'kePavilion', 68], [-551.4, 1937.1, 'keDark'],
  // Below the hill, by the lower gate; the observation wards of 1896 and 1917.
  [-471.7, 1868.2, 'keGate', 42], [-622.4, 1941.5, 'keDark', 52], [-510.8, 1955.1, 'keLow', 52],
  // No. 6 with the sign over the entrance, and the timber: the Blue House and the two pavilions of 1906.
  [-589.1, 1912.2, 'keSix', 62], [-579.6, 1832.5, 'keBlue'], [-559.1, 1844.2, 'keWhite'], [-542.2, 1848.7, 'keWhite'], [-528.4, 1861.7, 'keWhite'], [-533.5, 1834.3, 'keGreen'],
  // Homes of the staff, 1920.
  [-459.9, 1849.1, 'keStaff'],
  // The lying-in hospital, 1900: the house on the street, and the court behind it.
  [-744.5, 1822, 'kbMain'], [-722.4, 1851.9, 'kbCourt'],
  [-677.6, 1854, 'ksStudents'], [-662.7, 1863.8, 'ksStairs'],
  // The seminary: the caretaker's and the head's houses of 1912 in the garden, the gymnasium of about 1900, and a long later wing.
  [-737.8, 1768, 'ksHome'], [-672.2, 1733.2, 'ksHome'], [-637.7, 1753.3, 'ksGym'], [-626.1, 1796.5, 'ksWing'],
];

// The roof of the student home, off the city's aerial photo of 2025: its gables and dormers in the words of ../gables.js, and its chimneys.
const STUDENTS_ROOF = 'I Hip UD@0:8.5 u@-12.8:1.2 u@-9.3:1.2 u@-5.9:1.2 u@7.8:1.2 u@11:1.2';
const STUDENTS_CHIMNEYS = [{ kind: 'stack', w: 1.2, d: 1.2, up: 1.4, at: [-682.3, 1847.7, -685, 1854.1, -668.2, 1856.9, -673.9, 1862.2] }];

/** Sets look and height of the houses above. Returns how many were found. */
export const settle = (buildings) => {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (b.look === 'ksStudents') Object.assign(b, { gables: STUDENTS_ROOF, tops: STUDENTS_CHIMNEYS, panes: '' });
  for (const b of buildings) if (b.look === 'ksStairs') b.gables = 'V'; // its ridge runs away from the house
  return found;
};
