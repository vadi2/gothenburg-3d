// The last houses of Johanneberg, Landala and Landala Egnahem that nobody had looked at: small ones in yards and beside roads. The city's aerial picture of
// 2025 shows their roofs; the walls are a guess where docs/reference/johanneberg.md doesn't say otherwise.
import { LAMELLA, MODERN, PLAIN, STONE } from '../styles.js';
import { settleHouses } from './settle.js';

const FELT = '#64686a', MOSS = '#6b6040';
const hut = (wall, deck, more) => ({ style: PLAIN, walls: [wall], roof: 'flat', cap: deck, deck: [deck], ...more });
const flat = (wall, deck, more) => ({ style: MODERN, walls: [wall], seed: 60, roof: 'flat', cap: deck, deck: [deck], ...more });

export const LOOKS = {
  jrHome: { style: LAMELLA, plain: 1, walls: ['#d3cfc4'], roof: 'flat', cap: '#50565b', deck: ['#50565b'] },
  jrSheet: flat('#a9b2b8', '#8f9aa6', { cap: '#c3cace' }),
  jrMossy: flat('#d5cfbf', '#7d6c3a'),
  jrBridge: flat('#8f9a9e', '#a7afb4'),
  jrNursery: { style: LAMELLA, plain: 1, tiles: 1, walls: ['#c9b48a'], roof: 'gabled', pitch: 0.4, wings: 1 },
  jrNurseryFlat: flat('#b9ad95', '#6c6b63', { cap: '#d8d8d2' }),
  jrPavilion: { style: MODERN, walls: ['#d9d3c2'], seed: 60, roof: 'hipped', pitch: 0.35, sheet: '#b8635a' },
  jrLab: { style: MODERN, walls: ['#7b5243'], brick: 1, seed: 60, roof: 'gabled', pitch: 0.12, sheet: '#5d605f' },
  // Pale yellow render under a dark hipped roof.
  jrIdea: { style: STONE, plain: 1, walls: ['#d8c48f'], roof: 'hipped', pitch: 0.4, sheet: '#565b63', foot: [1, '#8b8782'] },
  jrVilla: { style: STONE, plain: 1, walls: ['#d9d3c2'], roof: 'hipped', pitch: 0.35, sheet: '#b7d0c2', foot: [1, '#8b8782'] },
  jrBarrack: { style: MODERN, walls: ['#b9b7b4'], seed: 60, roof: 'gabled', pitch: 0.08, sheet: '#85828a' },
  jrTiles: { style: LAMELLA, plain: 1, tiles: 1, walls: ['#d9d3c2'], roof: 'hipped', pitch: 0.6 },
  jrShop: flat('#cfcac0', '#5f6463'),
  jrPale: hut('#c9c6bd', '#c9d2d0'), jrWhite: hut('#c9c6bd', '#d3d0c6'), jrFelt: hut('#b7b1a6', FELT), jrMoss: hut('#c4bfb3', MOSS), jrGreen: hut('#b7b1a6', '#82742f'),
  // Beside the slabs over Eklandagatan: a narrow block in the slope, its roof all solar panels.
  jrSolar: hut('#a9a69e', '#4b535c'), jrBlack: hut('#8f8b82', '#33383b'),
  jrShed: { style: PLAIN, walls: ['#74402f'], roof: 'gabled', pitch: 0.4, sheet: '#7f6a5f' },
  jrSlope: { style: PLAIN, walls: ['#a9a69e'], roof: 'gabled', pitch: 0.12, sheet: '#6a6f75' },
  jrMossHip: { style: PLAIN, walls: ['#8f8b82'], roof: 'hipped', pitch: 0.3, sheet: MOSS },
};

const HOUSES = [
  [1148, 1647, 'jrHome'], [428, 1740, 'jrSheet'], [463, 1739, 'jrFelt'], [505, 1650, 'jrMossy'], [512, 1832, 'jrBridge'], [446, 1833, 'jrLab'],
  [56, 1606, 'jrNursery', 0, 0, '#b5674f'], [374, 1687, 'jrNurseryFlat'], [345, 2130, 'jrPavilion'], [708, 2218, 'jrIdea'], [9, 1358, 'jrVilla'], [328, 1885, 'jrBarrack'],
  [1044, 1893, 'jrTiles', 0, 0, '#cf7c4a'], [433, 1645, 'jrTiles', 0, 0, '#c97a50'], [414, 2489, 'jrNursery', 0, 0, '#8a5a48'], [1124, 2271, 'jrShop'],
  [1014, 1769, 'jrPale'], [925, 1712, 'jrWhite'], [293, 1864, 'jrWhite'], [616, 1742, 'jrFelt'], [1126, 2157, 'jrGreen'], [893, 1662, 'jrMoss'],
  [1223.5, 1920.2, 'jrSolar'], [551.4, 2213.4, 'jrBlack'],
  [783, 2234, 'jrSlope'], [824, 2263, 'jrShed'], [515, 2474, 'jrShed'], [623, 2704, 'jrMossHip'], [185, 1483, 'jrMossHip'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
