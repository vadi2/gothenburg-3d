// The office house of 1957 (Erik and Tore Ahlsén) at the corner of Södra Vägen and Storgatan: violet-brown sheet from the 1980s with bands of windows, a low band of larger panes, under it a canopy with a
// green copper edge round the corner, a shop floor, and on the roof an open wheel that turned with an advertisement. Read off a photo from Parkgatan (docs/reference/police-headquarters.md); canopy and
// heights are the city's base map's, the wheel's place the aerial photo's of 2025. Signs and wheel are left without letters. The sides towards the yard are not in the photo and stay plain bands.
import { MODERN } from '../styles.js';
import { settlePostwar } from '../postwar.js';

const NW = [-0.61, 0.79], NE = [0.64, 0.77]; // [east, north]
const art = [
  { kind: 'violetBands', to: NW, min: 20, door: 20 }, { kind: 'violetBands', to: NE, min: 20 }, { kind: 'signWheel', to: NE, min: 20 }];

export const LOOKS = { violetOffice: { style: MODERN, walls: ['#7c6d70'], seed: 70, roof: 'flat', cap: '#8fb0a4', deck: ['#8fb0a4'], shut: 1, art } };

/** [x east, y north, look, height in metres, 2 to use it even so]: the roof's edge lies 28.9 m above the sea, the pavement 5.3 */
const HOUSES = [[451, -592, 'violetOffice', 23.5, 2]];

export function settle(buildings) { return settlePostwar(buildings, HOUSES); }
