// The western half of "Hängmattan": Ankaret, Hoppet and Sågängen, three blocks of flats of 1988 to 1992 between Såggatan and Kaptensgatan. Red brick to the street and yellow brick to the yard, white
// balconies on the sunny sides, low roofs of pale green sheet. docs/reference/hangmattan.md says what is measured, seen on photos and assumed. The outlines are cut in pipeline/blocks/hangmattan.py.
import { LAMELLA } from '../styles.js';
import { houseAt, settleHouses } from './settle.js';

const N = [-0.49, 0.872], E = [0.872, 0.49], S = [0.49, -0.872], W = [-0.872, -0.49], SOUTH = [0.394, -0.919]; // the ways the walls face, [east, north]; `SOUTH`: Hoppet's side towards the hill
const RED = '#9a5a46', TAN = '#a97a63', YELLOW = '#c0a982', PALE = '#cbbfa8', WHITE = '#e6e8e3', GREEN = '#9ab5a7', CREAM = '#adb9ac';
/** A wing: its brick, that of the yard on the side `yard`, its roof, and the side with the balconies. */
const wing = (walls, inner, yard, sheet, sunny, more) => ({
  style: LAMELLA, walls: [walls], brick: 1, sober: 1, stack: 0, lights: 0, roof: 'gabled', pitch: 0.24, sheet, felt: sheet, cap: sheet, streetFoot: 2,
  ...(yard && { clad: { col: inner, brick: 1, faces: [{ to: yard, min: 4 }] } }), balcony: { cols: [WHITE], to: sunny, every: 3, from: 1, min: 9 }, ...more,
});
/** Towards Karl Johansgatan the windows are narrow and close, and the wall ends a floor lower, at a steep roof with a floor of flats in it. */
const front = (low, more) => ({ falls: [-2400, -1000], higher: low, steeper: 4, tight: 1, ...more });
/** The glazed top floor on a corner of the front, blue between its windows; `h` from the floor of the house. */
const pavilion = (ring) => ({ ring, h: 17.7, wall: '#7d9ac9', cap: '#dfe3d8', top: CREAM });

export const LOOKS = {
  hangAnkaretFront: wing(RED, YELLOW, S, GREEN, S, front(2.6, { foot: [3.2, '#d8cfb8'],
    art: [{ kind: 'bayed', to: N, min: 40, hex: RED, frame: '#e9ebe6', lid: '#e9ebe6', out: 0.75, up: 0, bays: [[6.2, 8.4, 2], [20, 22.2, 2], [24.1, 26.3, 2], [43.4, 45.6, 2], [57, 59.2, 2]] }] })),
  hangAnkaretEast: wing(RED, YELLOW, W, GREEN, W), hangAnkaretWest: wing(RED, YELLOW, E, GREEN, W), hangAnkaretSouth: wing(RED, YELLOW, [-0.15, 0.99], GREEN, [0.15, -0.99]), hangAnkaretYard: wing(YELLOW, YELLOW, null, GREEN, S),
  hoppetFront: wing(RED, YELLOW, S, CREAM, S, front(3.1, { tower: [pavilion([-2410.4, -1176.6, -2408.6, -1179.9, -2404.2, -1177.4, -2406, -1174.2]), pavilion([-2348.6, -1142.2, -2353, -1144.6, -2351.1, -1147.9, -2346.7, -1145.5])],
    boxes: { col: RED, lid: CREAM, at: [0.3, 0.55], wide: 3, to: N, sill: 0.3 } })),
  hoppetWest: wing(RED, YELLOW, E, CREAM, W), hoppetEast: wing(RED, YELLOW, W, CREAM, W), hoppetSouth: wing(RED, YELLOW, [-0.394, 0.919], CREAM, SOUTH), hoppetYard: wing(YELLOW, YELLOW, null, CREAM, S),
  sagangenFront: wing(TAN, PALE, S, CREAM, S, { plain: 1, balcony: null }), sagangenWest: wing(TAN, PALE, E, CREAM, W), sagangenEast: wing(TAN, PALE, W, CREAM, W), sagangenSouth: wing(TAN, PALE, [-0.6, 0.8], CREAM, [0.6, -0.8]), sagangenYard: wing(TAN, PALE, E, CREAM, W),
};

/** Middle of each wing on the map (x east, z south, metres), its look, its floor and its eaves on the lower side in metres over the game's sea, which are those over the real one less 2; its storeys. */
const HOUSES = [
  [-2451.2, 1206.1, 'hangAnkaretFront', 4.2, 18.1, 5], [-2418.4, 1212.2, 'hangAnkaretEast', 4.6, 18.1, 5], [-2423.7, 1224.2, 'hangAnkaretYard', 4.6, 18.1, 5], [-2462.2, 1238.8, 'hangAnkaretWest', 6.2, 20.7, 5],
  [-2432, 1257.7, 'hangAnkaretSouth', 7.2, 18.4, 4], [-2400, 1246.4, 'hangAnkaretEast', 5.7, 17.4, 4],
  [-2376.2, 1164.4, 'hoppetFront', 3.6, 16.9, 5], [-2390.4, 1195.3, 'hoppetWest', 4.3, 20.1, 6], [-2377.3, 1195.9, 'hoppetYard', 4.3, 16.8, 5], [-2341.6, 1169.8, 'hoppetEast', 4, 20, 6],
  [-2329.9, 1190.5, 'hoppetEast', 4.8, 18.8, 5], [-2321.4, 1205.3, 'hoppetEast', 6, 17.6, 4], [-2341.7, 1227.9, 'hoppetSouth', 6.4, 17.4, 4], [-2374, 1224.3, 'hoppetWest', 5, 18.7, 5], [-2366.7, 1215.1, 'hoppetYard', 5, 15.8, 4],
  [-2299.6, 1122.5, 'sagangenFront', 3.2, 17, 5], [-2309.7, 1155, 'sagangenWest', 4.4, 15.7, 4], [-2261.2, 1138.4, 'sagangenEast', 4.2, 15, 4], [-2268.8, 1181.1, 'sagangenSouth', 6.6, 14.7, 3], [-2294.7, 1183.5, 'sagangenYard', 6.2, 14.7, 3],
];

/** For tests/solar-panels.mjs: the houses whose floors are set here. */
export const FLOORS = HOUSES.map(([x, z, , floor]) => [x, z, floor]);

export function settle(buildings) {
  const found = settleHouses(buildings, HOUSES.map((h) => h.slice(0, 3)), LOOKS);
  for (const b of buildings) {
    const house = LOOKS[b.look] && houseAt(HOUSES, b.r[0]);
    if (house) { b.floor = house[3]; b.exact = 1; b.h = b.e = Math.round((house[4] - house[3]) * 10); b.f = house[5]; }
  }
  return found;
}
