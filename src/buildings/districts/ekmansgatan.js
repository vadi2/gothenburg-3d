// The houses round Ekmansgatan 5 on the hill behind Götaplatsen: one in red plaster under a high mansard of tiles, and two of brick above it, all three seen behind no. 5 in photographs of it.
// See docs/reference/merkurhuset-ekmansgatan.md, also for what is a guess. Heights are the map's; that of the red house goes by its eaves on the base map.
import { LAMELLA } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const base = { style: LAMELLA, plain: 1, sober: 2, dormers: 0, tiles: 1, grounded: 2 };
const WEST = [-0.99, -0.16], EAST = [0.99, 0.16], NORTH = [-0.42, 0.91], VIOLET = '#4a4048', GREEN = '#6f9a94';

export const LOOKS = {
  // Two floors of red plaster on a pale plinth, green windows, arched dormers of dark sheet in a steep roof of tiles.
  ekmanRed: { ...base, walls: ['#8a4238'], hall: 2, roof: 'mansard', pitch: 0.75, stack: 3, foot: [1.1, '#b3aca0', 0, 0, 1], art: [{ kind: 'grid', wall: '#8a4238', every: 3.3, w: 1.15, h: 1.75, bars: 2, frame: GREEN },
    ...[WEST, EAST].map((to) => ({ kind: 'lucarnes', to, min: 10, hex: VIOLET, every: 5, w: 1.3, h: 1.7, back: 0.4, y: 0.5, deep: 1.8 }))] },
  // Purple-brown brick, brown windows set straight into it, a hipped roof with two chimneys.
  ekmanBrick: { ...base, walls: ['#8a635c'], brick: 1, hall: 4, roof: 'hipped', pitch: 0.5, stack: 2, art: [{ kind: 'grid', wall: '#8a635c', brick: 1, every: 3.4, w: 1.15, h: 1.45, bars: 2, frame: '#4a4038' }] },
  // A steep brick gable towards the street below, its verges in green copper.
  ekmanGable: { ...base, walls: ['#95604c'], brick: 1, hall: 3, roof: 'gabled', ridge: NORTH, pitch: 0.95, steep: 1, cap: '#7fa593', stack: 2, art: [{ kind: 'grid', wall: '#95604c', brick: 1, every: 3.4, w: 1.2, h: 1.2, bars: 2, frame: '#7d3a34' }] },
};

// A point inside each house (metres east and north) and its look.
const HOUSES = [[747, -1255, 'ekmanRed', 7.7, 2], [732, -1289, 'ekmanBrick'], [702, -1298, 'ekmanGable']];

/** Sets the looks above. Returns how many houses were found. */
export const settle = (buildings) => {
  const found = settlePostwar(buildings, HOUSES);
  for (const b of buildings) if (b.look === 'ekmanRed') { b.rs = 'mansard'; b.rc = '#b8683f'; b.e = b.h; } // the map has a plain gabled roof
  return found;
};
