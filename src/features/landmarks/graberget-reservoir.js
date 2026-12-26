// Gråberget's first water reservoir, 1901: a tank behind a rubble wall under a mound of grass, no house. What shows is the entrance at its eastern
// foot: a low front of smooth red-grey granite with the year on it and three stone balls, at the top of a steep stair of the same stone between lilacs.
// After the city's study of Gråberget (2010, photo 2 on its page 19) and the city's aerial photo of 2025, which has the stair on the east side;
// the ground of the map has the mound and a shallow cut there, and the stair lies on it, so that no grass covers its treads: its slope is that of the ground, and the
// number of steps follows from it. Heights over the landing are read off the photo: good to about 0.3 m. The outline is the gate's own (pipeline/blocks/mariaplan.py).
import { paint } from '../../core/landmark-kit.js';

const STONE = paint('#9c8a80', 'step'), SMOOTH = paint('#a99a90', 'step'), TREAD = paint('#8f837b', 'step'), YEAR = paint('#857469', 'step');
const DOOR = paint('#b9c6cf', 0), RAIL = paint('#8c7f73', 0), DARK = paint('#4c4643', 0);
const HALF = 2.2, DEEP = 4.2, WALL = 1.6; // m: half the front, how far it goes into the mound, height of the front over the landing
const STEPS = 24, RISE = 0.178, TREAD_DEEP = 0.31, LANDING = 1.1, STAIR = 1.4; // STAIR: half its width, m
const END = LANDING + STEPS * TREAD_DEEP;

export default [{
  name: 'Gråberget, the old reservoir', at: [-2599.4, 1839.9], origin: [-2597.4, 1839.2], heading: 108, sea: 55.15, tall: 3, build,
  solids: [[[-STAIR, 0], [STAIR, 0], [STAIR, END], [-STAIR, END]]], // nobody rides up here
  trees: [[-3.2, 2.5, 0.35], [3.1, 2.2, 0.35], [-3.4, 5, 0.35], [3.3, 5.2, 0.35]],
}];

function build(p, f) {
  const foot = -1.7;
  f.block(0, -DEEP, 0, 1, HALF * 2, foot, WALL, DEEP, STONE);
  f.block(0, 0, 0, 1, HALF * 2, WALL * 0.45, WALL * 0.62, 0.08, SMOOTH); // a band, and the coping
  f.block(0, 0, 0, 1, HALF * 2 + 0.2, WALL, WALL + 0.16, 0.12, SMOOTH);
  f.block(0, -0.5, 0, 1, HALF * 2, WALL, WALL + 0.16, 0.5, SMOOTH);
  for (const s of [-1, 1]) {
    f.block(s * (HALF - 0.28), -0.5, 0, 1, 0.56, foot, WALL + 0.55, 0.62, STONE);
    f.block(s * (HALF - 0.28), -0.55, 0, 1, 0.7, WALL + 0.55, WALL + 0.7, 0.72, SMOOTH);
    p.ball(0.19, SMOOTH, s * (HALF - 0.28), WALL + 0.86, -0.19);
  }
  // The stone with the year, on three steps that narrow, under the third ball
  for (const [half, y0, y1] of [[0.95, 0.16, 0.42], [0.66, 0.42, 0.86], [0.42, 0.86, 1]]) f.block(0, -0.45, 0, 1, half * 2, WALL + y0, WALL + y1, 0.5, STONE);
  f.block(0, 0.05, 0, 1, 0.8, WALL + 0.46, WALL + 0.78, 0.02, YEAR);
  p.ball(0.2, SMOOTH, 0, WALL + 1.17, -0.2);
  // The low door under a flat arch
  f.block(0, 0, 0, 1, 1.3, foot, 0.98, 0.05, SMOOTH);
  f.block(0, 0.05, 0, 1, 0.92, foot, 0.8, 0.02, DARK);
  f.block(0, 0.07, 0, 1, 0.8, foot, 0.72, 0.02, DOOR);
  f.block(0, 0, 0, 1, STAIR * 2, foot, 0.02, LANDING, TREAD);
  for (let i = 0; i < STEPS; i++) f.block(0, LANDING + i * TREAD_DEEP, 0, 1, STAIR * 2, foot - i * RISE, -i * RISE, TREAD_DEEP, i % 2 ? TREAD : STONE);
  for (const s of [-1, 1]) {
    const x = s * (STAIR + 0.08), spot = (z, up) => [x, (z < LANDING ? 0 : -((z - LANDING) / TREAD_DEEP) * RISE) + up, z];
    p.limb(spot(LANDING, 0.95), spot(END, 0.95), 0.035, 0.035, RAIL, 6);
    p.limb(spot(0.1, 0.95), spot(LANDING, 0.95), 0.035, 0.035, RAIL, 6);
    for (const z of [0.1, LANDING, (LANDING + END) / 2, END]) p.limb(spot(z, -0.4), spot(z, 0.95), 0.03, 0.03, RAIL, 6);
  }
}
