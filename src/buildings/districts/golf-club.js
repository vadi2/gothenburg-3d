// The golf club by Delsjön, a preschool in Kallebäck, a villa's open roof and a low concrete hall dug into a slope, one by one (T55), after the city's aerial photo of 2025.
// Colours of roofs and what stands where are seen; the colours of walls are guesses, as are heights, from shadows.
import { LAMELLA } from '../styles.js';
import { flat, markStores, settleHouses, store } from './settle.js';

const wing = (ring, h) => ({ ring: ring.map(([x, z]) => [x, -z]).flat(), h, ground: 1, wall: '#e2e0d8', cap: '#d5d3ca', blind: 1 }); // a wall that holds back the slope

export const LOOKS = {
  golfHouse: { style: LAMELLA, walls: ['#d9d3c4'], plain: 1, stack: 0, felt: '#3f4447', board: 0.35, noPlant: 1, grounded: 1 },
  golfLink: flat('#8d8f8a', '#6d7f8a', { cap: '#5c6a73' }),
  golfDarkLink: flat('#5a5f61', '#3a4146', { cap: '#33393d' }),
  golfShed: store('#4a4038', '#2e3336'),
  golfStore: store('#5d5a52', '#566066'),
  preschoolHall: { style: LAMELLA, walls: ['#b5583c'], plain: 1, stack: 0, felt: '#6e5a4e', board: 0.4, noPlant: 1, grounded: 1, tiles: 1 },
  preschoolPorch: { style: LAMELLA, walls: ['#b5583c'], plain: 1, stack: 0, felt: '#6e5a4e', board: 0.3, noPlant: 1, grounded: 1, tiles: 1, lights: 0 },
  preschoolWing: flat('#b5583c', '#7d8286', { cap: '#e6e2d8' }),
  preschoolStore: store('#a3553d', '#7d8286'),
  slopeHall: { ...flat('#b9b7ae', '#c9c6bb', { cap: '#d8d6cd' }), tower: [
    wing([[3684, 2838], [3710.4, 2831.9], [3710.6, 2832.5], [3684.1, 2838.6]], 3),
    wing([[3687, 2860.5], [3702, 2860.3], [3702, 2860.9], [3687, 2861.1]], 3),
  ] },
};

const HOUSES = [
  [3442.3, 2822.4, 'golfHouse'],
  [3459.2, 2825.6, 'golfLink'], [3467.5, 2819.5, 'golfDarkLink'], [3491.9, 2843.2, 'golfShed'], [3491.5, 2849.5, 'golfStore'],
  [2737.1, 2783.3, 'preschoolHall'], [2744.1, 2783.2, 'preschoolPorch'], [2723.7, 2761.5, 'preschoolWing'], [2726.4, 2806.3, 'preschoolWing'],
  [2729.4, 2773.3, 'preschoolStore'], [2730.6, 2795.9, 'preschoolStore'],
  [3682.7, 2849.6, 'slopeHall'],
];
const RIDGES = { golfHouse: 'W U@6.7:11 D@-0.3:5', preschoolHall: 'Hip' };

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  for (const b of buildings) if (RIDGES[b.look]) { b.rs = b.look === 'preschoolHall' ? 'hipped' : 'gabled'; b.gables = RIDGES[b.look]; } else if (b.look === 'preschoolPorch') b.rs = 'gabled';
  markStores(buildings, LOOKS);
  return found;
}
