// Kalendervägen before its seven towers (T68): the street, which neither the city's streets nor outskirts.bin have here, the car park before the two southern towers and the cars at the
// kerb. Traced off the city's aerial photo of 2025 (CC0), m, x east and z south; docs/reference/kortedala.md
import { band } from '../kortedala-torg.js';

/** The middle of the street, from the shops in the south to the towers' last car park. */
const STREET = [[3850, -4493], [3858, -4499], [3875, -4511], [3892.8, -4524.7], [3910.5, -4538.7], [3931.9, -4558.4], [3951.8, -4579], [3964.5, -4592], [3983.4, -4607], [3995.7, -4621.4], [4005.8, -4638.8], [4015.2, -4651.8], [4025.4, -4664.9], [4034.1, -4676.5], [4042.8, -4689.5], [4050, -4702.5], [4055.8, -4714.1], [4060.2, -4727.2]];
export const YARDS = [[band(STREET, 8)], [[[3844, -4508], [3849, -4498], [3899, -4530], [3895, -4534], [3883, -4530.5], [3873, -4526]]]];
export const ROWS = [[3852.7, -4505, 3878, -4524.5, 12, -55, 65]];
/** Cars along the south-eastern kerb, a row for each straight piece of the street from its second bend to its seventh. */
export const KERBS = STREET.slice(2, 7).map(([x0, z0], i) => {
  const [x1, z1] = STREET[i + 3], long = Math.hypot(x1 - x0, z1 - z0), ex = (x1 - x0) / long, ez = (z1 - z0) / long, at = (s) => [x0 + ex * s - ez * 2.9, z0 + ez * s + ex * 2.9];
  return [...at(3), ...at(long - 3), Math.floor((long - 6) / 6) + 1, 55];
});
