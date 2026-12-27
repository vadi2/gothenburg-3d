// Ten houses round Björkekärr that would begin half a metre or more too low in their slope: the ground floor from the city's survey, by pipeline/house_floors.py (T67).
import { houseAt } from './settle.js';
import FLOORS from './floors-torpa-east.js';

const LEVEL = [[4167, -1037], [4170, -826]]; // parts of houses whose other parts stand high enough for the tool: the middle of a school under one roof, and the wing of a stepped house. They stay level with those
export const HOUSES = FLOORS.filter(([x, z]) => !LEVEL.some((p) => p[0] === x && p[1] === z));

export const LOOKS = {};
export function settle(buildings) {
  for (const b of buildings) {
    const [x, y] = b.r[0];
    if (x < 38000 || x > 46000 || y < 4000 || y > 20000) continue;
    const floor = houseAt(HOUSES, b.r[0]);
    if (floor) b.floor = floor[2];
  }
  return 0; // it gives no looks
}
