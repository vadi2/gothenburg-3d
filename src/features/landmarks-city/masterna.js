// "Masterna" (the masts) on Masthuggstorget, by Erling Torkelsen, 1971: seven tapering bundles of dark, weathered planks on short feet of steel, in memory of the yards
// that made masts here. The place of each: the city's aerial photo of 2025, their tops taken back to the ground by how far the photo leans. The highest are about 10.5 m,
// by their shadows there; which one is how high, their width and colour: two photos from the square (docs/reference/masthuggstorget.md).
import { paint } from '../../core/landmark-kit.js';
import { hash, pick } from '../../landmarks/falling-water.js';

const X = -1406.4, Z = 915.6, FOOT = 0.38, SIDES = 12;
/** World x, z and height, m. */
const MASTS = [[-1406.6, 913.9, 9.6], [-1408.5, 915.3, 8.9], [-1405.2, 914.5, 10.2], [-1406.7, 915.8, 10.5], [-1404.5, 915.6, 10.5], [-1407.5, 917.1, 8.9], [-1405.6, 917.4, 9.4]];
const LOW = 0.56, HIGH = 0.4; // m: half their width at the foot and at the top
const PLANKS = ['#4f453b', '#5c5146', '#453b33', '#675a4c', '#51483f', '#6f6456'].map((c) => paint(c, 'wood')), CAP = '#a9a8a2', STEEL = '#2c2d2f';

function mast(p, n, x, z, base, top) {
  const y0 = base + FOOT, turn = hash(n, 1) * 6.28, deep = Array.from({ length: SIDES }, (_, i) => 0.8 + 0.2 * hash(n, i + 2)); // some planks stand back
  const at = (i, k, t) => { const a = turn + (i / SIDES) * 2 * Math.PI, r = (LOW + (HIGH - LOW) * t) * deep[(k + SIDES) % SIDES]; return [x + Math.sin(a) * r, y0 + (top - y0) * t, z + Math.cos(a) * r]; };
  const quad = (a, b, c, d, hex) => p.tris([...a, ...b, ...c, ...a, ...c, ...d], hex);
  for (let i = 0; i < SIDES; i++) {
    const joints = [0, 0.2 + 0.25 * hash(n + i, 20), 0.55 + 0.3 * hash(n + i, 21), 1];
    for (let j = 0; j < 3; j++) quad(at(i, i, joints[j]), at(i + 1, i, joints[j]), at(i + 1, i, joints[j + 1]), at(i, i, joints[j + 1]), pick(PLANKS, 7 * n + i, j));
    const [a, b] = deep[i] > deep[(i + 1) % SIDES] ? [i, i + 1] : [i + 1, i]; // the edge of the one that stands out
    const side = [at(i + 1, a, 0), at(i + 1, b, 0), at(i + 1, b, 1), at(i + 1, a, 1)];
    quad(...(a === i ? side : [side[1], side[0], side[3], side[2]]), PLANKS[2]);
    p.tris([...at(i, i, 1), ...at(i + 1, i, 1), x, top, z], CAP);
    p.tris([...at(i + 1, i, 0), ...at(i, i, 0), x, y0, z], STEEL);
  }
  p.cyl(0.18, 0.18, FOOT + 0.4, 10, STEEL, x, base + FOOT / 2 - 0.2, z);
}

/** `sites`: what createSites() returned, without floodlights. */
export function addMasterna({ site, solid }) {
  MASTS.forEach(([x, z]) => solid(x, z, LOW, 8));
  site('Masterna', X, Z, 0, solid(X, Z, 1.2, 8), (p) => MASTS.forEach(([x, z, h], n) => { const base = p.ground(x - X, z - Z); mast(p, n, x - X, z - Z, base, base + h); }));
}
