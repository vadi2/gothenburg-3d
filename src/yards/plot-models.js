// Shapes for the edges of plots: fences of pickets, planks and steel mesh, an iron railing, and walls of split granite, of smooth blocks and of concrete. Each piece is one metre long along z, so that
// the feature can stretch it a little; colours are multiplied with that of the instance.
import { model, box } from '../features/street-models.js';
import { pieces, without, CLEAN, BRICK, PLAIN } from './plot-look.js';
import { DEEP, DOWN } from './garden-steps.js';

export const STEEL = [[0.3, 0.31, 0.3], [0.045, 0.075, 0.05]]; // galvanised, or in green plastic. Linear.
export const PAINT = [[0.8, 0.8, 0.77], [0.8, 0.8, 0.77], [0.74, 0.73, 0.68], [0.24, 0.035, 0.025], [0.33, 0.31, 0.28], [0.1, 0.075, 0.055]]; // white, red, bare wood, tarred. Linear.

const hash = (a, b) => { const v = Math.sin(a * 91.7 + b * 47.3) * 43758.5453; return v - Math.floor(v); };

/** Nine pickets with slanted tops on two rails, and a post at the start. */
export function picketFence(THREE) {
  const parts = [[box(THREE, 0.035, 0.07, 1, 0.03, 0.27, 0), '#d8d8d4'], [box(THREE, 0.035, 0.07, 1, 0.03, 0.72, 0), '#d8d8d4'], [box(THREE, 0.08, 0.98, 0.08, 0.06, 0.44, -0.46), '#e4e4e0']];
  for (let i = 0; i < 9; i++) {
    const g = box(THREE, 0.02, 0.86, 0.062, 0, 0.51, -0.444 + i / 9), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) if (p.getY(k) > 0.9 && p.getZ(k) > -0.444 + i / 9) p.setY(k, 0.9); // cut at a slant, so that rain runs off
    g.computeVertexNormals();
    parts.push([g, ['#ffffff', '#f4f4f0', '#fafaf6'][i % 3]]);
  }
  for (const [g] of parts) without(g, ['-y']);
  return pieces(THREE, model(THREE, parts), parts, (i) => -1 - i);
}

/** An iron railing: thin uprights between two rails, and a post at the start. */
export function railing(THREE) {
  const iron = '#1c1e1f', parts = [[box(THREE, 0.03, 0.035, 1, 0, 0.14, 0), iron], [box(THREE, 0.03, 0.035, 1, 0, 0.94, 0), iron], [box(THREE, 0.05, 1.1, 0.05, 0, 0.45, -0.475), iron]];
  for (let i = 1; i < 8; i++) parts.push([without(box(THREE, 0.014, 0.8, 0.014, 0, 0.54, -0.475 + i / 8), ['y']), iron]);
  return pieces(THREE, model(THREE, parts), parts, () => 0);
}

/** railing() for far away: the two rails, and two faces of each upright. */
export function farRailing(THREE) {
  const iron = '#1c1e1f', parts = [0.14, 0.94].map((y) => [without(box(THREE, 0.03, 0.035, 1, 0, y, 0), ['-y', 'z']), iron]);
  for (let i = 0; i < 8; i++) parts.push([without(box(THREE, 0.014, 0.8, i ? 0.014 : 0.05, 0, 0.54, -0.475 + i / 8), ['y', 'z']), iron]);
  return pieces(THREE, model(THREE, parts), parts, () => 0);
}

/** A low wall of smooth grey blocks, one a metre, under flat slabs that stand out a little. */
export function smoothWall(THREE) {
  const parts = [[without(box(THREE, 0.28, 0.58, 0.99, 0, 0.17, 0), ['y']), '#a3a19b'], [box(THREE, 0.36, 0.08, 0.994, 0, 0.5, 0), '#b4b2ac']];
  return pieces(THREE, model(THREE, parts), parts, (i) => i + 1);
}

/** One step of a stair, a metre wide along z: a slab that stands out a little over the one below. Its top is at 0. */
export function stoneStep(THREE) {
  const parts = [[without(box(THREE, DEEP + 0.03, 0.09, 1, -0.015, -0.045, 0), ['-y']), '#ffffff'], [without(box(THREE, DEEP, DOWN - 0.09, 0.98, 0, -0.09 - (DOWN - 0.09) / 2, 0), ['y']), '#c4c2bc']];
  return pieces(THREE, model(THREE, parts), parts, (i) => i + CLEAN);
}

const LOW = [[0.26, 3], [0.2, 4], [0.13, 2]]; // courses from the ground up: how high, how many stones a metre. The last ones lie flat on top.
const HIGH = [[0.3, 2], [0.22, 3], [0.27, 2], [0.18, 4], [0.24, 3], [0.2, 3], [0.16, 2]];
export const HIGH_DOWN = -0.2; // m: how deep it goes into the ground
export const TERRACE = HIGH.reduce((y, [h]) => y + h, HIGH_DOWN); // m, how high terraceWall() stands: 1.37

/** Courses of rough stones, no two the same, with flat ones on top if `capped`, from y up. */
function courses(THREE, rows, y, mortar, capped = true) {
  const parts = [[mortar, '#6d6a64']], tones = ['#a5a5a3', '#8f8f8e', '#b0ada8', '#98958f', '#a49e98']; // first the mortar behind them
  rows.forEach(([h, many], row) => {
    const top = capped && row === rows.length - 1;
    let z = -0.5;
    for (let i = 0; i < many; i++) {
      const left = many - i, len = left === 1 ? 0.5 - z : ((0.5 - z) / left) * (0.75 + 0.5 * hash(row, i)), wide = (top ? 0.4 : 0.36) + 0.06 * hash(i, row + 5);
      const g = new THREE.BoxGeometry(wide, h - 0.004, len - 0.012), p = g.attributes.position;
      for (let k = 0; k < p.count; k++) { // the same shift for corners that belong together
        const key = Math.sign(p.getX(k)) * 1 + Math.sign(p.getY(k)) * 3 + Math.sign(p.getZ(k)) * 9 + 40 * i + 400 * row;
        p.setXYZ(k, p.getX(k) + 0.03 * (hash(key, 1) - 0.5), p.getY(k) + 0.009 * (hash(key, 2) - 0.5), p.getZ(k));
      }
      g.computeVertexNormals();
      parts.push([without(g, top ? ['-y'] : ['y']).translate(0, y + h / 2, z + len / 2), tones[Math.floor(hash(i + 3, row) * tones.length)]]);
      z += len;
    }
    y += h;
  });
  return pieces(THREE, model(THREE, parts), parts, (i) => i); // 0: the mortar
}

/** Three courses of rough stones. */
export function stoneWall(THREE) {
  return courses(THREE, LOW, -0.08, without(box(THREE, 0.31, 0.56, 1, 0, 0.17, 0), ['y', 'z']));
}

/** The wall of a terrace: seven courses of blasted rock, at its real height, as a stretched stoneWall() has stones like planks. far: its courses in one piece each. */
export const terraceWall = (THREE, far = false) => blasted(THREE, HIGH, HIGH_DOWN, true, far);
/** What stands under a terraceWall() where the terrace is higher: more such courses, from 0 to MORE, without flat stones on top. */
export const moreCourses = (THREE, far = false) => blasted(THREE, UNDER, 0, false, far);
const UNDER = [...HIGH.slice(2, -1), ...HIGH.slice(0, 2)];
export const MORE = UNDER.reduce((y, [h]) => y + h, 0); // m: 1.41

function blasted(THREE, rows, from, capped, far) {
  const high = rows.reduce((y, [h]) => y + h, 0) - (capped ? 0.03 : 0), core = without(box(THREE, 0.31, high, 1, 0, from + high / 2, 0), ['y', 'z']);
  if (!far) return courses(THREE, rows, from, core, capped);
  let y = from;
  const parts = [[core, '#6d6a64']];
  rows.forEach(([h], row) => {
    const top = capped && row === rows.length - 1;
    parts.push([without(box(THREE, top ? 0.43 : 0.39, h - 0.02, 1, 0, y + h / 2, 0), top ? ['-y', 'z'] : ['y', 'z']), ['#8f8d89', '#a3a19d', '#97948e'][row % 3]]);
    y += h;
  });
  return pieces(THREE, model(THREE, parts), parts, () => 0);
}

/** A plain wall of concrete or render under a flat cap, one metre high: for walls too high for stoneWall(). */
export function plainWall(THREE) {
  const parts = [[without(box(THREE, 0.24, 1.2, 1, 0, 0.34, 0), ['y']), '#ffffff'], [box(THREE, 0.32, 0.06, 1, 0, 0.97, 0), '#dcdcdc']];
  return pieces(THREE, model(THREE, parts), parts, () => PLAIN);
}

/** The same with upright ribs on both faces, cast against boards. */
export function ribbedWall(THREE, far = false) {
  const parts = [[without(box(THREE, 0.2, 1.2, 1, 0, 0.4, 0), ['-y']), far ? '#e4e4e4' : '#c4c4c4']];
  if (!far) for (let i = 0; i < 5; i++) parts.push([without(box(THREE, 0.28, 1.2, 0.11, 0, 0.4, (i - 2) / 5), ['-y']), i % 2 ? '#ffffff' : '#f0f0f0']);
  return pieces(THREE, model(THREE, parts), parts, () => PLAIN);
}

/** A wall of brick, one metre high as plainWall(), up to a course that stands out a little. */
export function brickWall(THREE) {
  const parts = [[without(box(THREE, 0.24, 1.2, 1, 0, 0.34, 0), ['y']), '#ffffff'], [box(THREE, 0.27, 0.07, 1, 0, 0.965, 0), '#f0f0f0']];
  return pieces(THREE, model(THREE, parts), parts, () => BRICK);
}

/** A close fence of upright boards, every other one a little further out, under a level cap, one metre high as plainWall(). far: one board for all. */
export function plankFence(THREE, far = false) {
  const parts = [[without(box(THREE, 0.11, 0.035, 1, 0, 0.98, 0), far ? ['z'] : []), '#e6e6e2']];
  if (far) parts.push([without(box(THREE, 0.05, 1.08, 1, 0, 0.42, 0), ['y', 'z']), '#efefeb']);
  for (let i = far ? 10 : 0; i < 10; i++) {
    const [wide, out, tone] = i % 2 ? [0.125, 0.013, i % 4 === 1 ? '#ffffff' : '#f3f3ef'] : [0.095, -0.013, '#dcdcd8'];
    parts.push([without(box(THREE, 0.024, 1.08, wide, out, 0.42, -0.45 + i / 10), ['y']), tone]);
  }
  return pieces(THREE, model(THREE, parts), parts, (i) => -1 - i);
}

/** A fence of steel mesh, for what lies along a track, a school or a sports ground: posts, three rails and thin wires, a third higher than the pickets.
 * Each piece is stretched to two metres. */
export function steelFence(THREE, far = false) {
  const parts = [[without(box(THREE, 0.05, 1.36, 0.025, 0, 0.62, -0.4875), ['-y']), '#c8c8c8']];
  for (const y of far ? [0.08, 1.24] : [0.08, 0.66, 1.24]) parts.push([without(box(THREE, 0.03, 0.035, 1, 0, y, 0), ['z']), '#ffffff']);
  for (let i = far ? 16 : 0; i < 16; i++) parts.push([without(box(THREE, 0.007, 1.16, 0.0035, 0, 0.66, -0.43 + i * 0.058), ['y']), '#e8e8e8']);
  return pieces(THREE, model(THREE, parts), parts, () => 0);
}

/** stoneWall() for far away: three courses in one piece each. */
export function farStoneWall(THREE) {
  let y = -0.08;
  const parts = [[0.26, '#8f8d89'], [0.2, '#a3a19d'], [0.13, '#a09c96']].map(([h, tone], row) => {
    const g = without(box(THREE, row === 2 ? 0.43 : 0.39, h - 0.01, 1, 0, y + h / 2, 0), row === 2 ? ['-y', 'z'] : ['y', 'z']);
    y += h;
    return [g, tone];
  });
  return pieces(THREE, model(THREE, parts), parts, () => 0);
}

/** picketFence() for far away: only the two faces of each board. */
export function farPicketFence(THREE) {
  const parts = [[without(box(THREE, 0.035, 0.07, 1, 0.03, 0.72, 0), ['y', 'z']), '#d8d8d4']];
  for (let i = 0; i < 9; i++) parts.push([without(box(THREE, 0.02, 0.84, 0.062, 0, 0.5, -0.444 + i / 9), ['y', 'z']), '#f8f8f4']);
  return pieces(THREE, model(THREE, parts), parts, () => 0);
}
