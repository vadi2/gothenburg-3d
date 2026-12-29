// Two houses among the works in Lundby that the map lacked or had as a low hall. Outlines and height of the first: the city's base map; the second
// was a building site in its aerial photo of 2025, finished outside: outline off that photo, height off its shadow. Roofs: that photo.
// Their walls are not known, so they are plain and grey.
import { MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';

export const LOOKS = {
  // Volvo Penta's long house: sedum, brown in spring, and a grey plant room on top of it.
  lundbySedum: { style: MODERN, homes: 0, walls: ['#a9adad'], seed: 45, roof: 'flat', cap: '#c9cbc8', deck: ['#5f4638'], planted: 1, noPlant: 1,
    tower: [{ ring: [-2616, 1085.2, -2612.5, 1075.5, -2578.6, 1087.6, -2575, 1097.6], h: 15.6, wall: '#8d9396', blind: 1, cap: '#6c747a', noPlant: 1 }] },
  lundbyAngle: { style: MODERN, homes: 0, walls: ['#8f9496'], seed: 45, roof: 'flat', cap: '#5b6065', deck: ['#4d5359'] },
};

const HOUSES = [[-2602, 1085, 'lundbySedum'], [-2473, 540, 'lundbyAngle']];

export const settle = (buildings) => settlePostwar(buildings, HOUSES);
