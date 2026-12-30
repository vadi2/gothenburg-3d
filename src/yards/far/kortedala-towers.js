// Kalendervägen before its seven towers (T68), a street of outskirts.bin but for 60 m that the map has as a path: those, the car park before the two southern towers and the
// cars at the kerb. Traced off the city's aerial photo of 2025 (CC0), m, x east and z south; docs/reference/kortedala.md
import { band } from '../kortedala-torg.js';

/** Its middle where cars stand along it, as outskirts.bin has it, and the same line so many metres to the south-east. */
const STREET = [[3875, -4510.7], [3933, -4557.5], [3965.5, -4591.1]];
const beside = ([x0, z0], [x1, z1], off) => { const long = Math.hypot(x1 - x0, z1 - z0), ex = (x1 - x0) / long, ez = (z1 - z0) / long; return [long, (s) => [x0 + ex * s - ez * off, z0 + ez * s + ex * off]]; };
const SIDES = STREET.slice(1).map((to, i) => beside(STREET[i], to, 3.8));
const GAP = [[3976, -4602], [3983.4, -4607.5], [3995.7, -4621.4], [4005.8, -4638.8], [4013.6, -4649]];
export const YARDS = [[band(GAP, 5.5)], ...SIDES.map(([long, at]) => [band([at(0), at(long)], 2.2)]), [[[3844, -4508], [3849, -4498], [3852, -4495], [3897.6, -4531.9], [3895, -4534], [3883, -4530.5], [3873, -4526]]]];
export const ROWS = [[3852.7, -4505, 3878, -4524.5, 12, -55, 65]];
/** Cars along the south-eastern kerb, a row for each straight piece of the street. */
export const KERBS = SIDES.map(([long, at]) => [...at(3), ...at(long - 3), Math.floor((long - 6) / 6) + 1, 55]);
