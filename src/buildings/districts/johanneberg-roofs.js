// The last houses of Johanneberg, Landala and Landala Egnahem that nobody had looked at: small ones in yards and beside roads. The city's aerial picture of
// 2025 shows their roofs; the walls are a guess where docs/reference/johanneberg.md doesn't say otherwise.
import { LAMELLA, MODERN, PLAIN, STONE } from '../styles.js';
import { houseAt, keepDecks, settleHouses } from './settle.js';

const FELT = '#64686a', MOSS = '#6b6040', SAGE = '#9db0a8';
const hut = (wall, deck, more) => ({ style: PLAIN, walls: [wall], roof: 'flat', cap: deck, deck: [deck], ...more });
const flat = (wall, deck, more) => ({ style: MODERN, walls: [wall], seed: 60, roof: 'flat', cap: deck, deck: [deck], ...more });

const nursery = { style: LAMELLA, plain: 1, tiles: 1, walls: ['#c9b48a'], roof: 'gabled', pitch: 0.4 };
const field = (...at) => ({ at: at.slice(0, 4), rows: 4, cols: at[4], fill: [0.94, 0.95] });

export const LOOKS = {
  jrSheet: flat('#a9b2b8', '#8f9aa6', { cap: '#c3cace' }),
  jrMossy: flat('#d5cfbf', '#7d6c3a'),
  jrBridge: flat('#8f9a9e', '#a7afb4'),
  jrNursery: { ...nursery, wings: 1 },
  // The day nursery on Landalabergen: three fields towards its yard, on both sides of the bend.
  jrNurseryWest: { ...nursery, stack: 0, cells: [field([37.2, 1600.5], [49.6, 1600.4], [49.5, 1596.2], [37.1, 1596.3], 12)] },
  jrNurserySouth: { ...nursery, stack: 0, cells: [field([51.6, 1601.1], [57.6, 1610.4], [61.2, 1608.1], [54.1, 1597], 12), field([58.2, 1611.3], [63.9, 1620.1], [67.5, 1617.7], [61.8, 1608.9], 10)] },
  jrNurseryFlat: flat('#b9ad95', '#6c6b63', { cap: '#d8d8d2' }),
  jrPavilion: { style: LAMELLA, villa: 1, plain: 1, walls: ['#d9d3c2'], roof: 'hipped', pitch: 0.35, sheet: '#b8635a' },
  jrVilla: { style: STONE, plain: 1, grounded: 1, walls: ['#d9d3c2'], roof: 'hipped', pitch: 0.35, sheet: '#b7d0c2', foot: [1, '#8b8782'] },
  jrBarrack: { style: MODERN, walls: ['#b9b7b4'], seed: 60, roof: 'gabled', pitch: 0.08, sheet: '#85828a' },
  jrTiles: { style: LAMELLA, plain: 1, tiles: 1, walls: ['#d9d3c2'], roof: 'hipped', pitch: 0.6 },
  jrShop: flat('#cfcac0', '#5f6463'),
  jrPale: hut('#c9c6bd', '#c9d2d0'), jrWhite: hut('#c9c6bd', '#d3d0c6'), jrFelt: hut('#b7b1a6', FELT), jrMoss: hut('#c4bfb3', MOSS), jrGreen: hut('#b7b1a6', '#82742f'),
  jrSky: hut('#b7b1a6', '#9aa6ac'), // a pale roof with strips of glass, north of a high block
  // The three sheds behind Vidblicksgatan, always in the shade of the block: pale grey-green in the photo made brighter, and the two long ones with a ridge.
  jrSage: hut('#b7b1a6', SAGE), jrSageRidge: { style: PLAIN, walls: ['#b7b1a6'], roof: 'gabled', pitch: 0.12, sheet: SAGE },
  // Beside the slabs over Eklandagatan: a narrow block in the slope, its roof all solar panels.
  jrSolar: hut('#a9a69e', '#8b9094', { noPlant: 1, solar: { at: [[1220.2, 1907.4, 1224.8, 1934, 4], [1224.1, 1906, 1228.5, 1933.2, 2.6]] } }), jrBlack: hut('#8f8b82', '#33383b'),
  jrShed: { style: PLAIN, walls: ['#74402f'], roof: 'gabled', pitch: 0.4, sheet: '#7f6a5f' },
  // Out in the yards: pavilions with hipped roofs of copper or grey-blue sheet, sheds with tiles, stores for bicycles with a flat roof.
  jrCopper: { style: PLAIN, walls: ['#d9d3c2'], roof: 'hipped', pitch: 0.4, sheet: '#a9c9b8' },
  jrBlue: { style: PLAIN, walls: ['#c9c6bd'], roof: 'hipped', pitch: 0.3, sheet: '#8f9bab' },
  jrRed: { style: PLAIN, walls: ['#74402f'], roof: 'gabled', pitch: 0.4, tiles: 1, clay: [0.76, 0.85] },
  // The store in the yard behind the hall at 760,2190: where its gates are is a guess, from where there is room to turn.
  jrSlope: { style: PLAIN, gates: [0.42, -0.9], walls: ['#a9a69e'], roof: 'gabled', pitch: 0.12, sheet: '#6a6f75' },
  jrMossHip: { style: PLAIN, walls: ['#8f8b82'], roof: 'hipped', pitch: 0.3, sheet: MOSS },
};

const HOUSES = [
  [428, 1740, 'jrSheet'], [463, 1739, 'jrSky'], [505, 1650, 'jrMossy'], [512, 1832, 'jrBridge'],
  [45, 1596, 'jrNurseryWest', 0, 0, '#b5674f'], [63, 1606, 'jrNurserySouth', 0, 0, '#b5674f'], [374, 1687, 'jrNurseryFlat'], [345, 2130, 'jrPavilion'], [9, 1358, 'jrVilla'], [326.5, 1885.5, 'jrBarrack'],
  [1044, 1893, 'jrTiles', 0, 0, '#cf7c4a'], [433, 1645, 'jrTiles', 0, 0, '#c97a50'], [414, 2487.8, 'jrNursery', 0, 0, '#8a5a48'], [1124, 2271, 'jrShop'],
  [1014, 1769, 'jrPale'], [925, 1712, 'jrWhite'], [616, 1742, 'jrFelt'], [1126, 2157, 'jrGreen'], [893, 1662, 'jrMoss'],
  [1223.5, 1920.2, 'jrSolar'], [551.4, 2213.4, 'jrBlack'],
  [783, 2234, 'jrSlope'], [824, 2263, 'jrShed'], [514.2, 2473.2, 'jrShed'], [623, 2704, 'jrMossHip'], [185, 1483, 'jrMossHip'],
  [675.6, 1639.0, 'jrCopper'], [729.3, 1640.4, 'jrBlue'], [665.2, 1627.9, 'jrBlue'], [707.6, 1557.7, 'jrMoss'], [708.0, 1532.7, 'jrGreen'], [711.9, 1544.2, 'jrRed', 0, 0, '#b5674f'],
  [706.4, 1589.1, 'jrPale'], [757.0, 1980.7, 'jrGreen'], [904.5, 2033.4, 'jrMoss'], [-45.6, 1580.3, 'jrMoss'], [718.7, 1661.3, 'jrSageRidge'], [706.6, 1666.3, 'jrSage'],
  [691.7, 1672.8, 'jrSageRidge'], [301.3, 1445.3, 'jrFelt'], [375.6, 1788.2, 'jrRed', 0, 0, '#c98672'], [381.6, 1781.5, 'jrRed', 0, 0, '#b98468'], [371.4, 1795.1, 'jrRed', 0, 0, '#b98468'],
  [22.4, 1466.8, 'jrWhite'], [236.6, 1461.3, 'jrGreen'], [917.7, 1701.7, 'jrFelt'], [623.5, 1730.9, 'jrBlack'], [71.4, 1620.5, 'jrWhite'], [101.1, 1493.3, 'jrWhite'],
  [79.7, 1466.2, 'jrPale'],
];

// Low roofs that a higher house shades in the photo: the layer 'roofs' has that shade for their colour, and the game drew them black. What the shade leaves of the colour, made brighter by eye.
const SHADED = [
  [465.6, 2290.6, '#6f4d44'], [426.6, 1909.8, '#a09a95'], [608.2, 1965, '#7f9bb0'], [787, 1775, '#7d8183'], [1101.5, 1841.2, '#8a8480'], [900.6, 2302.1, '#8d9092'], [238.6, 1286.4, '#a3a9aa'],
];

export function settle(buildings) {
  const n = settleHouses(buildings, HOUSES, LOOKS);
  keepDecks(buildings, LOOKS, /^jr(Felt|Sage|Sky)$/);
  for (const b of buildings) { const shaded = houseAt(SHADED, b.r[0]); if (shaded) b.rc = shaded[2]; }
  for (const b of buildings) if (b.look === 'jrSlope') b.hut = 1; // an outbuilding, with gates, though the survey has no ground height for it
  return n;
}
