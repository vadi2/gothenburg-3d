// Ljungkullen, south of Vallhamra torg in Partille: flats of three floors from 1968, some stepped down to terraces, service houses, a hall and a parking deck; and the white villas of Fröjas backe (T67).
// Shapes, roofs and floors: the city's aerial photo of 2021. The pale yellow gables show in it; the other walls, and what the hall is, are guesses. docs/reference/savedalen.md
import { INDUSTRY, LAMELLA, MODERN, WOOD } from '../styles.js';
import { all, settleHouses } from './settle.js';

const WEST = [-0.97, -0.24], SOUTH = [0.24, -0.97]; // [east, north]
const slab = (to) => ({ style: LAMELLA, walls: ['#ded2a8'], plain: 1, roof: 'gabled', sheet: '#4c5053', pitch: 0.16, eaves: 0.4, stack: 0, balcony: { cols: ['#8f8d80'], every: 2, from: 1, to } });
const flat = { style: LAMELLA, walls: ['#ded2a8'], plain: 1, roof: 'flat', felt: '#6d7174', cap: '#54585a', noPlant: 1 };

const court = { style: LAMELLA, walls: ['#d8cfb4'], plain: 1, roof: 'flat', felt: '#6f787d', cap: '#5b6266', noPlant: 1, balcony: { cols: ['#dfe3e2'], every: 2, from: 1, to: WEST } };

// The court's roof of glass and its white bars, as in the photo of 2021: 1.5 m apart along the ridge, 2.6 m up the slope. How high the ridge lies is a guess.
const GLASS = [[6338.4, -892.5], [6313.4, -851.7], [6284.8, -869.2], [6309.8, -909.9]], RISE = 1.6; // m, x east and z south: the two ends of its eastern side, then those of the western one
/** A piece of that roof, from u0 to u1 along the ridge and v0 to v1 across it (0 to 1). */
const pane = (u0, u1, v0, v1, more) => {
  const [a, b, c, d] = GLASS, at = (u, v) => [0, 1].map((i) => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v);
  return { at: [...at(u0, v0), ...at(u1, v0), ...at(u1, v1), ...at(u0, v1)], ...more };
};
const BAR = { skin: 'white' }, ACROSS = 32, ALONG = 13;
const glazed = [
  pane(0, 1, 0, 1, { skin: 'glass', walls: 0.2, rise: RISE }),
  ...Array.from({ length: ACROSS + 1 }, (_, i) => pane((i / ACROSS) * 0.997, (i / ACROSS) * 0.997 + 0.003, 0, 1, { ...BAR, walls: 0.25, rise: RISE })),
  ...Array.from({ length: ALONG + 1 }, (_, i) => { const v = (i / ALONG) * 0.995; return pane(0, 1, v, v + 0.005, { ...BAR, walls: 0.27 + RISE * (1 - Math.abs(2 * v - 1)) }); }),
];

export const LOOKS = {
  // Kvarnhjulsvägen: flats round a court under a roof of glass, and a low house under pale sheet.
  ljungCourt: court, ljungGlass: { style: MODERN, walls: ['#a9c4c0'], plain: 1, roof: 'flat', felt: '#3c5257', cap: '#c9d6d4', noPlant: 1, works: glazed },
  ljungBelow: { style: LAMELLA, walls: ['#d8cfb4'], plain: 1, roof: 'gabled', sheet: '#c3c8cb', pitch: 0.14, eaves: 0.5, stack: 0, sober: 1 },
  ljungWest: slab(WEST), ljungSouth: slab(SOUTH),
  ljungTop: flat, ljungStep: { ...flat, paved: 1, deck: ['#a39c90'], board: 0.9, cap: '#8f8d80' }, // the lower floors come forward, with terraces on them
  ljungLow: { ...flat, walls: ['#8f6d55'], brick: 1, felt: '#7c8082' },
  ljungHall: { style: MODERN, walls: ['#c9c3b2'], plain: 1, roof: 'flat', felt: '#c3cfc8', cap: '#a9b4ae', noPlant: 1 },
  ljungDeck: { style: INDUSTRY, plain: 1, blind: 1, walls: ['#3b3c3c'], gable: '#3b3c3c', roof: 'flat', cap: '#a9a79f', hall: 2, bands: { col: '#a9a79f', from: 0, to: 0.4 }, board: 1.0, deck: ['#a3a6a6'], noPlant: 1, paved: 1, street: 1, tower: [[6189.4, 1264.6, 6192.6, 1265.3, 6193.7, 1260.3, 6190.4, 1259.6], [6242.6, 1277.6, 6245.2, 1278.3, 6246.2, 1273.2, 6243, 1272.6], [6197.8, 1232.6, 6201, 1233.4, 6202.6, 1229.8, 6198.6, 1228.8], [6250.2, 1246, 6253.4, 1246.8, 6254.8, 1243, 6250.6, 1242]].map((ring) => ({ ring, h: 7.2, wall: '#c9cfd0', gable: '#c9cfd0', blind: 1, cap: '#aeb5b6', noPlant: 1 })) }, // its two halves differ by half a floor in the photo, here they are level
  frojasBacke: { style: WOOD, walls: ['#e9e8e3'], fresh: 1, plain: 1, roof: 'gabled', sheet: '#4a4d50', pitch: 0.2, eaves: 0.4, stack: 0 },
};

const HOUSES = [ // x, z, look
  ...all('ljungWest', [[6191.2, -1311.5], [6250.6, -1326.7], [6307.9, -1341.7], [6131.9, -1296.5], [6325.0, -1228.5], [6367.6, -1356.25], [6363.75, -1262.8], [6194.8, -1199.0], [6240.7, -1202.5], [6284.1, -1213.2]]),
  ...all('ljungSouth', [[6227.3, -1292.0], [6285.2, -1307.1], [6344.7, -1321.8], [6168.3, -1277.0]]),
  ...all('ljungTop', [[6327.8, -1388.5], [6151.65, -1343.4], [6211.0, -1358.05], [6269.45, -1372.95], [6099.6, -1342.9], [6102.9, -1281.5]]),
  ...all('ljungStep', [[6329.05, -1383.55], [6329.95, -1380.05], [6152.85, -1338.45], [6153.7, -1334.95], [6212.25, -1353.1], [6213.1, -1349.85], [6270.7, -1368.0], [6271.6, -1364.6]]),
  ...all('ljungLow', [[6257.8, -1294.8], [6316.1, -1309.5], [6139.7, -1264.8], [6198.9, -1279.8]]),
  ...all('ljungHall', [[6293.6, -1269.2]]),
  ...all('ljungDeck', [[6205.1, -1248.9]]),
  ...all('frojasBacke', [[6125.5, -1134.0], [6137.0, -1142.8], [6091.1, -1097.4], [6100.9, -1115.0], [6114.4, -1125.3], [6066.1, -1051.3], [6119.6, -1083.5], [6126.3, -1071.5], [6133.4, -1056.4], [6171.1, -1063.1], [6177.6, -1052.3], [6052.9, -1036.8], [6054.7, -1019.2], [6086.0, -1046.3], [6092.5, -1030.8], [6093.1, -1015.6], [6142.3, -1022.9], [6143.4, -1008.8], [6182.6, -1038.2], [6186.2, -1023.7], [6187.1, -1008.8]]),
  ...all('frojasBacke', [[6071.65, -992.9], [6083.3, -983.65], [6113.8, -970.75], [6115.4, -995.35], [6128.5, -967.8], [6144.75, -995.0], [6143.85, -968.1], [6159.1, -970.15]]),
  ...all('ljungCourt', [[6293.15, -893.4], [6331.4, -871.25], [6295.75, -856.4]]),
  ...all('ljungGlass', [[6311.6, -880.8]]),
  ...all('ljungBelow', [[6278.25, -1001.3]]),
];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if ((b.look?.startsWith('ljung') || b.look === 'frojasBacke') && b.words && b.words !== 'flat') b.gables = b.words; // which way the ridge runs
  for (const b of buildings) if (b.look === 'ljungCourt' || b.look === 'ljungGlass') { b.floor = 47.5; b.exact = 1; } // one house on a slope: all its roofs lie level
  for (const b of buildings) if (LOOKS[b.look]?.deck) b.rc = undefined; // `deck` instead of the colour of the list
  return found;
}
