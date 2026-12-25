// Small houses in the yards and streets of Haga, Linnéstaden and Annedal: garages, stores and transformers. Colours of the roofs are read off the city's
// aerial photo of 2025; the walls, and on which side the door is (towards the open ground or the way there), are guesses.
import { PLAIN } from '../styles.js';
import { nameLooks, settleHouses } from './settle.js';

const RENDER = '#bdb6a6', GREY = '#8d908c', SHEET = '#7a8286', BOARDS = '#6b5747';
const flat = (wall, deck, cap, more) => ({ style: PLAIN, plain: 1, walls: [wall], roof: 'flat', deck: [deck], cap, board: 0.2, noPlant: 1, ...more });
/** What the map calls a service building has no doors of its own: a pair of steel ones in the wall that faces `to`, [east, north]; they start on the ground and end `h` metres above the floor, less where the ground falls away before them. */
const steel = (to, h = 2.05) => ({ art: [{ kind: 'doorway', to, hex: '#5f6a6c', stone: '#9a9c98', w: 1.5, h }] });

// Middle on the map (x east, z south, metres) and look.
const { LOOKS, named } = nameLooks('hagaShed', [
  [-978.3, 1108.8, flat(GREY, '#7d8083', '#8f9290', steel([-0.17, -0.98]))], // among the parked cars on Andra Långgatan
  [-868.9, 1188.3, flat(RENDER, '#b9bcba', '#c3c5c2', steel([-0.98, 0.23], 1.1))], // pale ribbed sheet, by the parking house
  [-663.2, 703.4, flat(SHEET, '#6f7f93', '#7d8894', { gates: [-0.29, -0.96] })],
  [-309.9, 1518.6, flat(RENDER, '#a3b1bb', '#b4bec4', steel([0.85, -0.53]))],
  [-788.4, 1312.2, flat(GREY, '#6d6a42', '#b5b1a4', { planted: 1, ...steel([-0.98, -0.19], 1.45) })],
  [-257.9, 1504.1, flat(BOARDS, '#555b57', '#4d524f', { gates: [-0.5, -0.87] })],
  [-313, 1605.1, flat(RENDER, '#5c5f5e', '#6b6d6b', { gates: [0.52, 0.85] })],
  [-586.1, 1292.3, flat(GREY, '#74787a', '#858a8b', steel([0.95, -0.3]))],
]);
export { LOOKS };

/** Sets the looks of the houses above. Returns how many were found. */
export const settle = (buildings) => settleHouses(buildings, named, LOOKS);
