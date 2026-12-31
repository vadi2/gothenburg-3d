// Two low halls that the map calls no more than "service", and that were drawn as sheds of planks for it: one by the tracks east of the central station, one in the hills behind Krokslätt.
// Roofs, rims and the pale south wall of the second off the city's aerial photo of 2025 (CC0). The other walls, their windows and gates are guesses: no photo from the ground was found.
import { INDUSTRY } from '../styles.js';
import { settleHouses } from './settle.js';

const hall = (wall, cap) => ({ style: INDUSTRY, walls: [wall], hall: 1, noPlant: 1, roof: 'flat', cap, board: 0.25 });
export const LOOKS = { stationTechnicalHall: hall('#b0b2ae', '#cfd0cb'), hillWorkshop: hall('#d3d5d2', '#d3d5d2') };
const HOUSES = [ // as in settle.js
  [938.1, -321.3, 'stationTechnicalHall', 0, 0, '#5e5855'], [3061.1, 3318.2, 'hillWorkshop', 0, 0, '#687681'],
];

export const settle = (buildings) => settleHouses(buildings, HOUSES, LOOKS);
