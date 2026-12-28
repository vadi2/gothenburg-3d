// The scattered houses east of x 5000 in the woods of Delsjön: the transmitter station at Brudaremossen, the yard on the road there, Brudarebacken's lodge, and the farm Helenedal with its neighbours by Boråsvägen (T67).
// Shapes, roofs and the colours of the roofs: the city's aerial photo of 2021, and heights by its shadows. The walls are guesses. docs/reference/brudaremossen.md
import { INDUSTRY, LAMELLA, MODERN, WOOD } from '../styles.js';
import { all, settleHouses } from './settle.js';

const station = { style: MODERN, walls: ['#7c7f7d'], plain: 1, roof: 'flat', felt: '#5f6664', cap: '#4c5150', noPlant: 1 };
const yard = { style: WOOD, walls: ['#4b443c'], plain: 1, blind: 1, gable: '#4b443c', stack: 0 };
const barn = { style: WOOD, walls: ['#7d3327'], plain: 1, sober: 1, roof: 'gabled', tiles: 1, pitch: 0.62, eaves: 0.35, stack: 0 };
const hall = { style: INDUSTRY, walls: ['#a9adab'], plain: 1, roof: 'gabled', pitch: 0.16, eaves: 0.3, stack: 0 };
const riding = (sheet) => ({ ...hall, walls: ['#8f9492'], blind: 1, gable: '#8f9492', sheet });

/** A roof light of the great barn at Helenedal round x, z: 5.6 by 1.3 m, turned by 25 degrees as its ridge line is. */
const roofLight = ([x, z]) => {
  const [ax, az] = [2.54, -1.18], [bx, bz] = [0.27, 0.59]; // half of its length, half of its width
  return { at: [x - ax - bx, z - az - bz, x + ax - bx, z + az - bz, x + ax + bx, z + az + bz, x - ax + bx, z - az + bz], skin: 'pale', walls: 0.2 };
};

export const LOOKS = {
  brudStation: station,
  brudHall: { ...station, walls: ['#9a9d9b'], blind: 1, gable: '#9a9d9b', felt: '#a3a7a9', cap: '#7d8284' },
  brudYard: { ...yard, roof: 'gabled', sheet: '#4a5052', pitch: 0.2, eaves: 0.2 },
  brudYardFlat: { ...yard, roof: 'flat', felt: '#3c4243', cap: '#33383a', noPlant: 1 },
  brudCellar: { style: INDUSTRY, walls: ['#b4b0a6'], plain: 1, blind: 1, gable: '#b4b0a6', roof: 'flat', felt: '#66643f', cap: '#a09b90', noPlant: 1 }, // earth and grass on its roof
  brudLodge: { style: WOOD, walls: ['#6b2f25'], plain: 1, roof: 'gabled', sheet: '#4d565b', pitch: 0.45, eaves: 0.5, stack: 1 },
  brudShed: { style: WOOD, walls: ['#6b2f25'], plain: 1, roof: 'gabled', sheet: '#8d9ba4', pitch: 0.15, eaves: 0.3, stack: 0 },
  brudBarn: barn,
  brudBarnRed: { ...barn, tiles: 0, sheet: '#a4483c', pitch: 0.3 },
  brudWorks: { ...hall, roof: 'flat', felt: '#6c7376', cap: '#4e5659', noPlant: 1, works: [[5220, 3814.5], [5221.5, 3817], [5223, 3819.5], [5210, 3820], [5211.3, 3823]].map(roofLight) }, // one low slope of dark sheet
  brudRiding: riding('#bcc0c4'), // pale sheet, and at its western end an older or newer part under dark
  brudRidingWest: riding('#5c6669'),
  brudRidingPorch: { ...riding('#7f8a8f'), roof: 'flat', felt: '#7f8a8f', cap: '#6d777b', noPlant: 1, shut: 1 },
  brudManor: { style: LAMELLA, walls: ['#e4dcc6'], plain: 1, roof: 'gabled', tiles: 1, pitch: 0.5, eaves: 0.5, stack: 1 },
  brudSod: { style: WOOD, walls: ['#4a4640'], fresh: 1, plain: 1, roof: 'flat', felt: '#6a4a3a', cap: '#3f3c38', noPlant: 1 },
};

const HOUSES = [ // x, z, look
  [5465.75, 1442.35, 'brudHall'], ...all('brudStation', [[5479.55, 1455.3], [5481.2, 1472.1], [5488.25, 1486]]),
  [5035.5, 1018.65, 'brudYard'], ...all('brudYardFlat', [[5084.95, 1026.15], [5012.45, 1035.15], [5020.75, 1039.55]]),
  [5360.75, 344.7, 'brudCellar'], [5366.45, 373.5, 'brudShed'], ...all('brudLodge', [[5294.35, 515.9], [5304.15, 533]]),
  ...all('brudBarn', [[5249.95, 3852.9], [5261.45, 3865.55], [5654, 3847.3], [5659.1, 3867], [5697.35, 3845.4], [5645.8, 3871.4], [5585.9, 3943.95]]),
  ...all('brudBarnRed', [[5220.5, 3846.3], [5246.8, 3833.75]]), [5210.55, 3821.6, 'brudWorks'], [5507.85, 3778.05, 'brudRiding'], [5477.15, 3764.85, 'brudRidingWest'], [5520.05, 3797.1, 'brudRidingPorch'], [5841.5, 3930.2, 'brudShed'],
  [5624.25, 3921.05, 'brudManor'], [5721.5, 3939.35, 'brudSod'], [5813.4, 2461, 'brudShed'],
];

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (b.look?.startsWith('brud') && b.words && b.words !== 'flat') b.gables = b.words; // which way the ridge runs
  return found;
}
