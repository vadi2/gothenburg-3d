// Schools, nurseries, a clinic and a home for old people in Lundby and Bjurslätt that had the look of blocks of flats.
// Plans, heights at the eaves: the city's base map. Roofs, and the walls that show beside them: the aerial photos of 2021 and 2025.
// Seen there: every roof; pale plaster on Bjurslättsskolan and on the white nursery. No photo of the other walls was found: they are plain on purpose.
import { LAMELLA, MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const GREY = ['#858b8f'], PLAIN_ROOF = { hearth: 0, stack: 0, lights: 0 };

export const LOOKS = {
  // Bjurslättsskolan, 1949: long houses of pale plaster under orange tiles.
  bjurslattSchool: { style: LAMELLA, hall: 2, plain: 1, walls: ['#e0d6bb'], roof: 'gabled', pitch: 0.45, felt: '#c9764f', ...PLAIN_ROOF },
  bjurslattHip: { style: LAMELLA, hall: 2, plain: 1, walls: ['#e0d6bb'], roof: 'hipped', pitch: 0.45, felt: '#c9764f', ...PLAIN_ROOF },
  // The clinic at Virvelvindsgatan: since 2021 with new orange sheet on its hipped roof.
  virvelClinic: { style: LAMELLA, hall: 2, plain: 1, walls: ['#d9d2c0'], roof: 'hipped', tiles: 1, pitch: 0.32, sheet: ['#c8642e'], ...PLAIN_ROOF },
  // Sockenvägen: wings with low ridges of grey sheet.
  sockenHome: { style: LAMELLA, hall: 2, plain: 1, walls: ['#ddd0b4'], roof: 'gabled', wings: 1, pitch: 0.26, sheet: GREY, ...PLAIN_ROOF },
  sockenNursery: { style: LAMELLA, hall: 1, plain: 1, walls: ['#cfc8b6'], roof: 'gabled', wings: 1, pitch: 0.24, sheet: GREY, ...PLAIN_ROOF },
  // White, two floors, under nearly flat grey sheet.
  whiteNursery: { style: MODERN, hall: 2, walls: ['#e6e5df'], seed: 60, roof: 'flat', cap: '#d9dad7', board: 0.25, deck: ['#7f888c'], noPlant: 1 },
  // Fjärdingsgatan: moss on the northern half of the roof; the panels on the southern half are drawn as such.
  mossNursery: { style: MODERN, hall: 2, walls: ['#c9ccc8'], seed: 60, roof: 'flat', cap: '#7f9298', board: 0.25, deck: ['#6d5f45'], noPlant: 1, solar: { at: [[-1421.5, -1776.4, -1366, -1776.8, 7.4, 0.15]] } },
  // The older half of Lundbyskolan, and the nursery behind it: grey sheet laid nearly flat. Red brick like the piers of the new half is a guess.
  lundbyOld: { style: MODERN, hall: 2, walls: ['#83503f'], brick: 1, seed: 60, roof: 'flat', cap: '#4a5056', board: 0.3, deck: ['#6d767c'], noPlant: 1 },
  // Shops and a dentist at Wieselgrensplatsen: one floor under black felt.
  wieselgrenShops: { style: MODERN, hall: 1, walls: ['#b9b3a6'], seed: 210, roof: 'flat', cap: '#3f4346', board: 0.5, deck: ['#55585a'] },
};

// A point inside each house (metres east and north) and its look.
const HOUSES = [
  [-1789, 1838, 'bjurslattSchool'], [-1823, 1839, 'bjurslattSchool'], [-1743, 1833, 'bjurslattHip'],
  [-1590, 1469, 'virvelClinic'],
  [-2198, 1908, 'sockenHome'], [-2245, 1873, 'sockenNursery'],
  [-1857, 1857, 'whiteNursery'], [-1395, 1782, 'mossNursery'],
  [-2372, 1508, 'lundbyOld'], [-2401, 1498, 'lundbyOld'], [-2324, 1568, 'lundbyOld'],
  [-1968, 1592, 'wieselgrenShops'],
];

export const settle = (buildings) => settlePostwar(buildings, HOUSES);
