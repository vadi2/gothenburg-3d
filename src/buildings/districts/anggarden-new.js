// Houses in the north of Änggården and in Slottsskogen, closer to the city's aerial photo of 2025 than in the lists for the whole district: docs/reference/slottsskogen-houses.md.
// Roofs and the blue frames are read off that photo; no photo shows the walls, so their colours are guesses, but for the kiosk's, which the map gives.
import { LAMELLA, PLAIN, WOOD } from '../styles.js';
import { keepDecks, settleHouses } from './settle.js';

const flat = (deck, cap, more) => ({ style: LAMELLA, roof: 'flat', deck: [deck], cap, board: 0.3, plain: 1, noPlant: 1, fresh: 1, ...more });
export const LOOKS = {
  anModules: flat('#5f656a', '#3f9cc0', { walls: ['#d3d5d4'] }),
  anSheetHall: { style: LAMELLA, walls: ['#dedcd5'], roof: 'hipped', pitch: 0.14, sheet: '#4c5862', lights: 0, plain: 1, chimneys: [{ at: [0.27, 0.43, 0.58, 0.74], size: [0.35, 0.35], up: 0.7, col: '#cfd3d4' }], stack: 0 },
  anKiosk: { style: WOOD, walls: ['#778899'], roof: 'hipped', pitch: 0.4, sheet: '#c07878', plain: 1 },
  anBlackShed: flat('#33393c', '#2a2e30', { style: WOOD, walls: ['#4b4d4c'], brick: 1 }),
  anGardenShed: flat('#454745', '#33393c', { style: PLAIN, walls: ['#6f675b'], street: 1, gates: [-1, 0] }), // along the fence east of the university's yard, open to the yard
  // The work yard of the parks department on Vedbacken: docs/reference/stora-anggarden.md.
  anCartShed: { style: PLAIN, walls: ['#8f948c'], roof: 'gabled', pitch: 0.22, eaves: 0, street: 1, sheet: '#5f7683', gates: [-1, 0], solar: { to: [-1, 0], over: [0.2, 0.72] } },
  anYardShed: { style: PLAIN, walls: ['#8b8f8b'], roof: 'gabled', pitch: 0.3, street: 1, sheet: '#49535c', gates: [1, 0] },
  anYardHouse: { style: WOOD, walls: ['#8d3b30'], roof: 'gabled', tiles: 1, felt: '#7d6552', solar: { to: [0, 1], over: [0.3, 0.7] } },
  anYardWings: { style: WOOD, walls: ['#8d3b30'], tiles: 1, felt: '#857058' },
};

// Middle of each on the map (x east, z south, metres) and its look.
const HOUSES = [
  [-440.8, 2183.9, 'anModules'], [-452.4, 2192.7, 'anModules'], [-1908.5, 2719.5, 'anBlackShed'], [-770, 2435, 'anSheetHall'],
  [-1452.6, 2212.5, 'anKiosk', 39, 1], // the city measured 2.8 m over the lowest ground: here the ground falls more across the house, and there would be no room for its doors
  [-935.05, 2876.5, 'anGardenShed'], [-936.95, 2886.85, 'anGardenShed'], [-938.2, 2895.95, 'anGardenShed'], // pipeline/blocks/garden_shed.py
  [-1868.5, 2629.8, 'anYardShed'], [-1874.15, 2642.3, 'anYardHouse'], [-1843.3, 2617.5, 'anYardWings'],
  ...[[-1838.9, 2655.25], [-1840.55, 2664.55], [-1842.2, 2673.9], [-1843.85, 2683.2], [-1845.5, 2692.5]].map((at) => [...at, 'anCartShed']), // pipeline/blocks/vedbacken_shed.py
];

/** Sets the look of the houses above. Returns how many were found. */
export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES, LOOKS);
  keepDecks(buildings, LOOKS, /^an(Modules|BlackShed|GardenShed)$/);
  return found;
}
