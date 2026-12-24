// Shapes for the edges of plots: a picket fence and a low wall of split granite round those of villas, a fence of steel bars elsewhere. Each piece is one metre long along z, so that
// the feature can stretch it a little; colours are multiplied with that of the instance.
import { model, box } from '../features/street-models.js';
import { pieces, without } from './plot-look.js';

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

/** Three courses of rough stones, no two the same, with flat ones on top. */
export function stoneWall(THREE) {
  const parts = [[without(box(THREE, 0.31, 0.56, 1, 0, 0.17, 0), ['y', 'z']), '#6d6a64']], tones = ['#a5a5a3', '#8f8f8e', '#b0ada8', '#98958f', '#a49e98']; // first the mortar behind them
  let y = -0.08;
  [[0.26, 3], [0.2, 4], [0.13, 2]].forEach(([h, many], row) => {
    let z = -0.5;
    for (let i = 0; i < many; i++) {
      const left = many - i, len = left === 1 ? 0.5 - z : ((0.5 - z) / left) * (0.75 + 0.5 * hash(row, i)), wide = (row === 2 ? 0.4 : 0.36) + 0.06 * hash(i, row + 5);
      const g = new THREE.BoxGeometry(wide, h - 0.004, len - 0.012), p = g.attributes.position;
      for (let k = 0; k < p.count; k++) { // the same shift for corners that belong together
        const key = Math.sign(p.getX(k)) * 1 + Math.sign(p.getY(k)) * 3 + Math.sign(p.getZ(k)) * 9 + 40 * i + 400 * row;
        p.setXYZ(k, p.getX(k) + 0.03 * (hash(key, 1) - 0.5), p.getY(k) + 0.009 * (hash(key, 2) - 0.5), p.getZ(k));
      }
      g.computeVertexNormals();
      parts.push([without(g, row === 2 ? ['-y'] : ['y']).translate(0, y + h / 2, z + len / 2), tones[Math.floor(hash(i + 3, row) * tones.length)]]);
      z += len;
    }
    y += h;
  });
  return pieces(THREE, model(THREE, parts), parts, (i) => i); // 0: the mortar
}

/** A plain wall of concrete or render under a flat cap, one metre high: for walls too high for stoneWall(). */
export function plainWall(THREE) {
  const parts = [[without(box(THREE, 0.24, 1.2, 1, 0, 0.34, 0), ['y', 'z']), '#ffffff'], [without(box(THREE, 0.32, 0.06, 1, 0, 0.97, 0), ['z']), '#dcdcdc']];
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

/** A post, two rails and upright bars. `far`: fewer of them, without the ends. */
export function steelFence(THREE, far = false) {
  const hidden = far ? ['y', 'z'] : ['-y'], bars = far ? 5 : 9, paint = '#ffffff';
  const parts = [[without(box(THREE, 0.012, 0.045, 1, 0, 0.16, 0), hidden), paint], [without(box(THREE, 0.012, 0.045, 1, 0, 1.1, 0), hidden), paint], [without(box(THREE, 0.05, 1.3, 0.05, 0, 0.58, -0.475), hidden), paint]];
  for (let i = 0; i < bars; i++) parts.push([without(box(THREE, 0.016, 0.94, 0.016, 0, 0.63, -0.444 + (i + 0.5) / bars), far ? hidden : ['y']), paint]);
  return pieces(THREE, model(THREE, parts), parts, () => 0);
}

/** picketFence() for far away: only the two faces of each board. */
export function farPicketFence(THREE) {
  const parts = [[without(box(THREE, 0.035, 0.07, 1, 0.03, 0.72, 0), ['y', 'z']), '#d8d8d4']];
  for (let i = 0; i < 9; i++) parts.push([without(box(THREE, 0.02, 0.84, 0.062, 0, 0.5, -0.444 + i / 9), ['y', 'z']), '#f8f8f4']);
  return pieces(THREE, model(THREE, parts), parts, () => 0);
}
