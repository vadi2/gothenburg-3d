// Where the ground ends north of Kortedala (T54): the tall house beside the store on the square, a long one under red tiles with a low one before it, in pipeline/far/kortedala-north-houses.json.
// Outlines and heights are surveyed, cut off where the ground ends (z -5151.5); roofs and what lies on them are read off the city's aerial photo of 2025 (CC0). Walls, windows and doors are a guess: docs/reference/utby-rim.md.
import { LAMELLA, MODERN } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';

const PALE = '#dfe3da';
const HOME = { style: LAMELLA, walls: ['#b9705a'], brick: 1, roof: 'gabled', tiles: 1, felt: '#96584a', pitch: 0.42, grounded: 1, balcony: { cols: ['#e0ded6'], every: 3, from: 1, min: 14, to: [0.69, -0.72] } }; // the balconies look onto the main road

export const { LOOKS, named: HOUSES } = nameLooks('kortedalaNorth', [
  [3907, -5133.5, { style: MODERN, walls: [PALE], roof: 'flat', felt: '#66757d', cap: PALE, noPlant: 1, works: [
    { at: [3903, -5144.5, 3908.3, -5151.2, 3912, -5146.4, 3907.8, -5140.6], skin: 'steel', walls: 2.6 }, { at: [3912.5, -5146.6, 3915, -5149.2, 3917, -5146.6, 3914.4, -5143.8], skin: 'white', walls: 1.6 },
    { at: [3903.6, -5132.4, 3904.9, -5131.4, 3904, -5130.3, 3902.7, -5131.3], skin: 'light', walls: 1 }, { at: [3919, -5151, 3920.4, -5150, 3919.6, -5149, 3918.2, -5150], skin: 'light', walls: 1 },
  ] }],
  // Its panels lie on the slope towards the main road, a field on each of the two parts
  [4312.5, -5135, { ...HOME, solar: { parts: [[0.69, -0.72, 0.1, 0.95, 0.12, 0.6]] } }],
  [4286.2, -5116.2, { ...HOME, solar: { parts: [[0.69, -0.72, 0.05, 0.66, 0.12, 0.6]] } }],
  [4260, -5136, { style: LAMELLA, walls: ['#b98a72'], brick: 1, roof: 'gabled', tiles: 1, felt: '#8d6154', pitch: 0.3, plain: 1, lights: 0, stack: 0 }],
]);

/** Sets the look of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
