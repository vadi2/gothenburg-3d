// Twelve houses round Björkekärr and Robertshöjd that would begin half a metre or more too low in their slope: the ground floor from the city's survey, by pipeline/house_floors.py (T67, T56).
import { houseAt } from './settle.js';
import SURVEYED from './floors-torpa-east.js';

const OTHERS = [
  [4167, -1037], [4170, -826], // parts of houses whose other parts stand high enough for the tool: the middle of a school under one roof, and the wing of a stepped house. They stay level with those
  [3948, -615], // raised by kalltorp-floors.js
];
export const FLOORS = SURVEYED.filter(([x, z]) => !OTHERS.some((p) => p[0] === x && p[1] === z));

export const LOOKS = {};
export function settle(buildings) {
  for (const b of buildings) {
    const [x, y] = b.r[0];
    if (x < 38000 || x > 46500 || y < 4000 || y > 20000) continue;
    const floor = houseAt(FLOORS, b.r[0]);
    if (floor) b.floor = floor[2];
  }
  return 0; // it gives no looks
}
