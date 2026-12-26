// Small houses between the big ones in the inner city, which came out as blind boxes of sheet metal: roofs and shapes as the city's aerial photo of 2025 shows them.
// The photo looks straight down: colours of walls, and which side has the door, are guesses. docs/reference/city-huts.md has the list.
import { LAMELLA, MODERN, PLAIN, STONE } from '../styles.js';
import { keepDecks, settleHouses } from './settle.js';

const flat = { style: LAMELLA, plain: 1, hall: 1, roof: 'flat', noPlant: 1 };
const PLANTED = { planted: 1, deck: ['#6b6540'] }, CONCRETE = '#aaa79f';
const counter = (band, front) => ({ dress: { kiosk: { band, front } } });

export const LOOKS = {
  busHall: { style: MODERN, walls: ['#8f979b'], hall: 1, seed: 255, plain: 1, roof: 'flat', deck: ['#8b9da5'], cap: '#d3d6d5', noPlant: 1 },
  busHouse: { style: MODERN, walls: ['#55595b'], hall: 2, plain: 1, roof: 'flat', deck: ['#77736e'], cap: '#55595b', noPlant: 1 },
  squareToilet: { ...flat, ...PLANTED, walls: ['#6d706a'], cap: '#4c4f4b' },
  squareKiosk: { style: PLAIN, walls: ['#dcdad2'], roof: 'flat', deck: ['#e4e3de'], cap: '#eceae4', ...counter('#3d4244', '#c9c6bc') },
  siteShaft: { ...flat, walls: [CONCRETE], blind: 1, gable: CONCRETE, deck: ['#5b4438'], cap: '#d3cfc4' },
  siteCabin: { ...flat, walls: ['#c6c8c4'], shut: [-0.1, 1], cap: '#8d9294', deck: ['#7f8275'] },
  lockCottage: { ...flat, shut: [0, 1], walls: ['#d5cab2'], cap: '#e2ddd0', deck: ['#a3a29b'] },
  lawnHouse: { ...flat, shut: [0.61, -0.79], walls: ['#8a8272'], cap: '#3c4043', deck: ['#3f4346'] },
  hedenShed: { ...flat, shut: [0.61, -0.8], walls: ['#7d4a3c'], cap: '#4a4d50', deck: ['#565a5c'] },
  hedenCottage: { ...flat, shut: [-0.61, 0.79], walls: ['#8a4438'], cap: '#c9c8c2', deck: ['#b9b9b4'] },
  plantedHut: { ...flat, ...PLANTED, walls: ['#7a6a55'], cap: '#4f4a40' },
  tentHut: { style: LAMELLA, plain: 1, hall: 1, shut: 1, noPlant: 1, walls: ['#a9a69c'], roof: 'hipped', pitch: 0.4, sheet: '#83878a', art: [{ kind: 'rows', min: 1.7, wall: '#a9a69c', frame: '#6f7478', rows: [{ y: 1.4, w: 1.1, h: 1, at: [1] }] }] },
  vasaPavilion: { ...flat, shut: [-0.28, 0.96], walls: ['#a98a68'], brick: 1, cap: '#6f7478', deck: ['#8f959a'] },
  yardLink: { ...flat, shut: [-0.28, 0.96], walls: ['#cfc8ba'], cap: '#8b9094' },
  frontPorch: { ...flat, shut: 1, walls: ['#c9c2b2'], cap: '#d8d2c4', deck: ['#c4c2b6'] },
  yardGarage: { style: PLAIN, walls: ['#8f8a80'], gates: [-0.59, -0.8], roof: 'flat', cap: '#85888a', deck: ['#8d9093'], noPlant: 1 },
  quayBox: { style: MODERN, walls: ['#4b5257'], hall: 1, plain: 1, roof: 'flat', deck: ['#7d8286'], cap: '#4b5257', noPlant: 1 },
  // Two floors: its roof lies 6.6 m above the yard in the city's base map.
  yardSchool: { ...flat, hall: 0, shut: [0.9, 0.43], walls: ['#c9c4b6'], cap: '#dcdad2', deck: ['#cfcdc4'] },
  // The university's house on Vasagatan: four floors for its 17.4 m, where the map's three left 5 m of bare wall. No source says how many: a guess.
  vasaCollege: { style: STONE, walls: ['#d9c794'], hall: 4 },
  canalStore: { ...flat, ...PLANTED, shut: [0, 1], walls: ['#dedcd3'], cap: '#e6e4dc' },
  courtStore: { ...flat, shut: [-0.49, 0.87], walls: ['#7d756a'], cap: '#8b8e8f', deck: ['#74777a'] },
  parkBox: { ...flat, shut: [1, 0], walls: ['#3a4446'], cap: '#2c3436', deck: ['#33403f'] },
  officeStore: { ...flat, shut: [1, 0], walls: ['#98a2a8'], cap: '#7f8f9c', deck: ['#5f7d97'] },
  groveStore: { ...flat, shut: [0, 1], walls: ['#7d4a3c'], cap: '#8b5544', deck: ['#656c75'] },
  gardenStore: { ...flat, shut: [0.28, 0.96], walls: ['#8a8272'], cap: '#5d6264', deck: ['#70777b'] },
  slopeStore: { ...flat, ...PLANTED, walls: [CONCRETE], cap: '#77756e' },
};

// The middle of the box round each, x east and z south in metres.
const HOUSES = [
  [554.8, -119, 'busHall'], [564.8, -149.3, 'busHouse'],       // Åkareplatsen
  [407, -109, 'squareToilet'], [409.3, -101.4, 'squareKiosk'], // Drottningtorget
  [-238.4, -263.6, 'siteShaft'], [-220.9, -276, 'siteShaft'], [-114.2, -293.9, 'siteCabin', 28, 1], // the works at Operagatan
  [504.2, -14.9, 'lockCottage'], [156.3, 715, 'lawnHouse'],
  [646, 372.5, 'hedenShed'], [657.9, 360.8, 'hedenCottage'], [354.2, 521.8, 'plantedHut'], [340.1, 535.3, 'tentHut'],
  [-490.3, 386.3, 'plantedHut'], [-161.2, 372.2, 'plantedHut'], [181.6, 400.3, 'quayBox'], [-146.6, 83.9, 'frontPorch'], [382.7, 1407.2, 'yardGarage'], [519.8, 1369.2, 'yardSchool'], [77.4, 1000, 'vasaPavilion'], [51.1, 1008, 'vasaPavilion'],
  [1142.4, -18.6, 'canalStore'], [797.6, 1472.2, 'courtStore'], [1053.5, 224, 'parkBox', 28, 1], [1049.6, 113.3, 'officeStore'], [1035, 281.8, 'groveStore', 33, 1],
  [-262.5, 569.4, 'gardenStore'], [-285.3, 579.8, 'gardenStore'],
  [-316.2, 276.2, 'yardLink'], [351.4, 948.4, 'slopeStore'], [441.8, 872.7, 'vasaCollege', 174, 1, undefined, 4],
];

const OURS = new RegExp(`^(${Object.keys(LOOKS).join('|')})$`);
export function settle(buildings) {
  settleHouses(buildings, HOUSES, LOOKS);
  keepDecks(buildings, LOOKS, OURS); // the layer of roof colours has a shadow or a parapet for several of these small roofs
}
