// Houses in the north of Änggården and in Slottsskogen, closer to the city's aerial photo of 2025 than in the lists for the whole district: docs/reference/slottsskogen-houses.md.
// Roofs and the blue frames are read off that photo; no photo shows the walls, so their colours are guesses, but for the kiosk's, which the map gives.
import { LAMELLA, WOOD } from '../styles.js';
import { keepDecks, settleHouses } from './settle.js';

const flat = (deck, cap, more) => ({ style: LAMELLA, roof: 'flat', deck: [deck], cap, board: 0.3, plain: 1, noPlant: 1, fresh: 1, ...more });
export const LOOKS = {
  anModules: flat('#5f656a', '#3f9cc0', { walls: ['#d3d5d4'] }),
  anSheetHall: { style: LAMELLA, walls: ['#dedcd5'], roof: 'hipped', pitch: 0.14, sheet: '#66757f', plain: 1, chimneys: [{ at: [0.27, 0.43, 0.58, 0.74], size: [0.35, 0.35], up: 0.7, col: '#cfd3d4' }], stack: 0 },
  anKiosk: { style: WOOD, walls: ['#778899'], roof: 'hipped', pitch: 0.4, sheet: '#c07878', plain: 1 },
  anBlackShed: flat('#33393c', '#2a2e30', { style: WOOD, walls: ['#4b4d4c'], brick: 1 }),
};

// Middle of each on the map (x east, z south, metres) and its look.
const HOUSES = [
  [-440.8, 2183.9, 'anModules'], [-452.4, 2192.7, 'anModules'], [-1908.5, 2719.5, 'anBlackShed'], [-770, 2435, 'anSheetHall'],
  [-1452.6, 2212.5, 'anKiosk', 39, 1], // the city measured 2.8 m over the lowest ground: here the ground falls more across the house, and there would be no room for its doors
];

/** Sets the look of the houses above. Returns how many were found. */
export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  keepDecks(buildings, LOOKS, /^an(Modules|BlackShed)$/);
  return found;
}
