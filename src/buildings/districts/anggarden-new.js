// Houses round Änggården that the map did not have, see pipeline/missing_houses.json, and a kiosk in Slottsskogen that was drawn as a shed without a door or window: docs/reference/slottsskogen-houses.md. Roofs and the blue
// frames are read off the city's aerial photo of 2025; no photo shows the walls, so their colours are guesses, but for the kiosk's, which the map gives.
import { LAMELLA, WOOD } from '../styles.js';
import { settleHouses } from './settle.js';

const flat = (deck, cap, more) => ({ style: LAMELLA, roof: 'flat', deck: [deck], cap, board: 0.3, plain: 1, noPlant: 1, fresh: 1, ...more });
export const LOOKS = {
  anHall: flat('#8a888c', '#6f7074', { walls: ['#a9abab'], hall: 1 }),
  anHallLow: flat('#8a888c', '#6f7074', { walls: ['#a9abab'], shut: 1 }),
  anModules: flat('#5f656a', '#3f9cc0', { walls: ['#d3d5d4'] }),
  anGardenHall: flat('#7f8b94', '#5b5148', { style: WOOD, walls: ['#6d5846'], brick: 1 }),
  anKiosk: { style: WOOD, walls: ['#778899'], roof: 'hipped', pitch: 0.4, sheet: '#c07878', plain: 1 },
  anBlackShed: flat('#33393c', '#2a2e30', { style: WOOD, walls: ['#4b4d4c'], brick: 1 }),
};

// Middle of each on the map (x east, z south, metres) and its look.
const HOUSES = [
  [-404.7, 2665.2, 'anHall'], [-417.3, 2669.8, 'anHallLow'], [-440.8, 2183.9, 'anModules'], [-452.4, 2192.7, 'anModules'], [-990.1, 2725, 'anGardenHall'], [-1908.5, 2719.5, 'anBlackShed'],
  [-1452.6, 2212.5, 'anKiosk', 39, 1], // the city measured 2.8 m over the lowest ground: here the ground falls more across the house, and there would be no room for its doors
];

/** Sets the look of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
