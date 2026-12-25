// Slätta Damm on Hisingen: the row houses of about 1962 on Nansensgatan. Two floors, homes 7.3 m wide: garage and entrance to the street in the north, a balcony over the patio in the south.
// What was seen, and what is only assumed (the yellow of the brick, every window): docs/reference/slatta-damm.md. The outlines are cut in pipeline/blocks/nansensgatan.py.
import { LAMELLA } from '../styles.js';
import { settleHouses } from './settle.js';

const FRAME = '#e9e8e2', DOOR = '#5d4636', PANEL = '#6f5a48', BRICK = '#b59a6e', UNIT = 7.25;
const STREET = [
  { box: BRICK, door: '#cfccc2', u: 0.3, w: 3.1, h: 2.4, deep: 0.05 }, { door: DOOR, u: 3.8, w: 0.95, over: 1 }, { win: 1, u: 5.4, w: 0.8, y: [1.1, 2.1] },
  { board: PANEL, raised: 1, u: 0.7, w: 5.8, y: [3.35, 4.85] }, { win: 2, u: 0.9, w: 1.9, y: [3.5, 4.7] }, { win: 2, u: 4.4, w: 1.9, y: [3.5, 4.7] },
];
const GARDEN = [
  { win: 3, u: 0.7, w: 2.9, y: [0.45, 2.2] }, { door: '#dcd9cf', u: 3.8, w: 0.9 }, { win: 2, u: 5.2, w: 1.4, y: [0.95, 2.2] },
  { balcony: '#dddbd3', u: 0.3, w: 3.7, y: 2.75, deep: 1.1 }, { win: 2, u: 0.9, w: 2.2, y: [2.9, 4.75] }, { board: PANEL, raised: 1, u: 4.4, w: 2.3, y: [3.35, 4.85] }, { win: 2, u: 4.6, w: 1.9, y: [3.5, 4.7] },
];
const turned = (parts) => parts.map((p) => ({ ...p, u: UNIT - p.u - p.w }));
/** Every other home is the mirror image of its neighbour; two homes share a chimney. */
const home = (mirrored) => {
  const front = (to, parts) => ({ to, parts: mirrored ? turned(parts) : parts });
  return { style: LAMELLA, seed: 6, walls: [BRICK], brick: 1, blind: 1, plain: 1, lights: 0, sober: 1, roof: 'gabled', pitch: 0.42, ridge: [0.996, -0.09], ...(mirrored && { stack: 0 }),
    terrace: { unit: UNIT, white: FRAME, alike: 1, fronts: [front([0.09, 0.996], STREET), front([-0.09, -0.996], GARDEN)] } };
};
export const LOOKS = { nansen: home(false), nansenMirrored: home(true) };

// The middle of each home, x east and z south in metres, from west to east; four to an outline of the map.
const HOMES = [
  [-1849, -2326.8], [-1841.8, -2326.2], [-1834.5, -2325.4], [-1827.3, -2324.8],
  [-1820.1, -2324], [-1813, -2323.3], [-1805.8, -2322.6], [-1798.5, -2321.8],
  [-1791.4, -2321.2], [-1784.3, -2320.5], [-1777.1, -2319.8], [-1770, -2319.2],
  [-1762.8, -2318.6], [-1755.3, -2317.9], [-1747.8, -2317.2], [-1740.4, -2316.6],
  [-1723.5, -2314.9], [-1716.2, -2314.3], [-1708.9, -2313.7], [-1701.6, -2313.1],
  [-1694.4, -2312.5], [-1687.2, -2311.8], [-1680.1, -2311.3], [-1673, -2310.7],
  [-1665.8, -2310.2], [-1658.6, -2309.4], [-1651.3, -2308.8], [-1644, -2308.2],
  [-1636.9, -2307.5], [-1629.8, -2306.8], [-1622.7, -2306.2], [-1615.5, -2305.6],
];
export const settle = (buildings) => settleHouses(buildings, HOMES.map(([x, z], i) => [x, z, i % 2 ? 'nansenMirrored' : 'nansen']), LOOKS);
