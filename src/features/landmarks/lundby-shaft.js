// The brick shaft on the factory ground at Lundby: a wide round chimney, open at the top, that rises out of a low eight-sided house.
// Plan and both heights off the city's base map, the flat roof behind its pale edge and the black mouth off the aerial photos of 2021 and 2025.
// What it was for is not known here. Guesses: that the house is of the same brick as the chimney, its door and gratings, the band under the rim.
import { paint } from '../../core/landmark-kit.js';
import { edges } from './facade.js';
import { at, round } from './school-jarntorget.js';

const BRICK = paint('#b57a5f', 'brick'), COURSE = paint('#8a5a47', 'brick'), RIM = paint('#bdb9b0', 'step'), FELT = paint('#6c7074', 'roofing'), FOOT = paint('#94908a', 'granite'), SOOT = paint('#191817', 0);
const STEEL = paint('#66706f', 0), SLAT = paint('#3d4342', 0), HATCH = paint('#a9b7bd', 0);
const UP = [0, 1, 0];

// Local frame: x east, z south, the middle of the eight-sided house at 0; y = 0 is the ground at the door, TOP and MOUTH are heights over that.
const HOUSE = round(0, 0, [Math.sin(-0.21), Math.cos(-0.21)], 4.35, 8), SHAFT = [-1, 4.05], R = 2.75, TOP = 4.8, MOUTH = 14.8;
const circle = (r, n = 40) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [SHAFT[0] + Math.cos(a) * r, SHAFT[1] + Math.sin(a) * r]; });
/** A flat ring between two outlines with the same number of corners. */
const flat = (f, outer, inner, y, hex) => outer.forEach((a, i) => { const k = (i + 1) % outer.length; f.quad(hex, [a[0], y, a[1]], [outer[k][0], y, outer[k][1]], [inner[k][0], y, inner[k][1]], [inner[i][0], y, inner[i][1]], UP); });

function shaft(p, f, drop) {
  const inside = p.grow(HOUSE, -0.38), pipe = circle(R), bore = circle(2.2), E = edges(HOUSE);
  f.walls(HOUSE, -drop, 0.35, FOOT); f.walls(HOUSE, 0.35, TOP, BRICK); f.band(HOUSE, 0.25, 0.37, 0.05, FOOT); f.band(HOUSE, TOP - 0.62, TOP - 0.5, 0.05, COURSE);
  f.band(HOUSE, TOP - 0.1, TOP, 0.06, RIM); flat(f, p.grow(HOUSE, 0.06), inside, TOP, RIM); f.walls(inside, TOP - 0.45, TOP, RIM, true);
  for (let i = 1; i < 7; i++) f.tri(FELT, ...[0, i, i + 1].map((k) => [inside[k][0], TOP - 0.45, inside[k][1]]), UP);
  p.box(1, 0.35, 1.2, HATCH, 0.6, TOP - 0.28, -1.2);

  f.walls(pipe, -drop, MOUTH, BRICK); for (const y of [MOUTH - 1.3, MOUTH - 1.05]) f.band(pipe, y, y + 0.14, 0.05, COURSE);
  f.band(pipe, MOUTH - 0.3, MOUTH, 0.08, RIM); flat(f, circle(R + 0.08), bore, MOUTH, RIM); f.walls(bore, MOUTH - 5, MOUTH, SOOT, true);
  flat(f, bore, circle(0.01), MOUTH - 5, SOOT);

  for (const [i, e] of E.entries()) {
    const m = at(e, e.len / 2);
    if (Math.hypot(m[0] - SHAFT[0], m[1] - SHAFT[1]) < R + 0.9) continue; // behind the chimney
    if (i === DOOR) { f.window(...m, ...e.n, 0.05, 1.25, 2.25, { glass: STEEL, frame: SLAT, fw: 0.1, out: 0.03, bars: [0, 0], depth: 0.14, lit: 0 }); f.block(...m, ...e.n, 1.7, 2.62, 2.76, 0.35, RIM); continue; }
    f.block(...m, ...e.n, 1.56, 2.72, 3.78, 0.05, RIM); f.block(...m, ...e.n, 1.4, 2.8, 3.7, 0.06, SLAT);
    for (let y = 2.86; y < 3.65; y += 0.14) f.block(...m, ...e.n, 1.36, y, y + 0.05, 0.09, STEEL);
  }
}

const DOOR = edges(HOUSE).reduce((best, e, i, all) => (e.n[0] > all[best].n[0] ? i : best), 0); // the side to the road
const [DX, DZ] = at(edges(HOUSE)[DOOR], 1.65);
export default [{ name: 'Lundby shaft', at: [-3004, -836.7], origin: [-3003.9, -836.65], heading: 0, door: [DX + 0.6, DZ], open: true, solids: [HOUSE, circle(R, 12)], build: shaft }];
