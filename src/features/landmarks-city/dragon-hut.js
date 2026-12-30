// Seven leaning pillars of coloured concrete on the lawn at Linnéplatsen: they meet high up like the poles of a hut, wind round each other once and open towards the sky.
// 11 m high, by Ralph Lundquist, 1995; place, size, number and subject from the city's survey of the square (2022), the place also from their shadow in its aerial photo of 2025.
// The ornament of the real ones is not copied: ours have plain grooves, and where each pillar stands is read off a photo and that shadow, to about half a metre.
// Beside the walk that passes there: the row of boulders which keeps cars off the lawn, by the same photo.
import { paint } from '../../core/landmark-kit.js';
import { noise } from '../../landmarks/klippan-rock.js';
import { rounded } from './fogelberg-tower.js';

const LAWN = { x: -907.5, z: 1913 }, HIGH = 11, KNOT = 7.4, OPEN = 9.1, THICK = 0.17;
/** Foot of each pillar, m east and south of the middle, and its colour. */
const PILLARS = [[-4.1, -0.7, '#5a3f39'], [-3.6, 1.9, '#6f644c'], [-0.6, 3.2, '#665b52'], [2.1, 2.8, '#735b51'], [4.3, 0.6, '#4b3834'], [2, -2.7, '#3c4438'], [-1.6, -2.9, '#4d573e']];
/** Boulders: x, z, half their length in m. */
const BOULDERS = [[-937.7, 1904.8, 0.4], [-936.5, 1904.6, 0.45], [-935, 1904, 0.38], [-933.5, 1903.5, 0.42], [-931, 1903.6, 0.6], [-921.6, 1904.1, 0.5], [-920, 1903.7, 0.4]];
const GRANITE = ['#6d6a65', '#77716a', '#64625e'].map((hex) => paint(hex, 'plaster'));
const LEAN = [-2, -0.6]; // m that the middle of the knot lies to the side of the lawn's
const STEP = Math.PI / 6, TURNS = 7; // steps of the winding

/** The points along pillar i, from the ground up. */
function course(p, i) {
  const [x, z] = PILLARS[i], from = Math.atan2(z - LEAN[1] * 0.5, x - LEAN[0] * 0.5), middle = (y) => LEAN.map((v) => (v * y) / KNOT);
  const round = (n) => { const y = KNOT + ((OPEN - KNOT) * n) / TURNS, a = from + n * STEP, [u, v] = middle(y); return [u + 0.3 * Math.cos(a), y, v + 0.3 * Math.sin(a)]; };
  const a = from + (TURNS + 1) * STEP, [u, v] = middle(OPEN), out = 0.9 + 0.12 * (i % 3), top = HIGH - 0.22 * (i % 4);
  return [[x, p.ground(x, z) - 0.25, z], ...Array.from({ length: TURNS + 1 }, (_, n) => round(n)), [u + out * Math.cos(a), top, v + out * Math.sin(a)]];
}

function buildHut(p) {
  PILLARS.forEach(([, , hex], i) => {
    const line = course(p, i), stone = paint(hex, 'plaster'), last = line.length - 2;
    for (let n = 0; n <= last; n++) p.limb(line[n], line[n + 1], n ? THICK * 0.8 : THICK, THICK * 0.8, stone, 4);
    const [a, b] = line, shade = paint(dark(hex), 'plaster'), at = (t) => a.map((v, k) => v + (b[k] - v) * t);
    for (let t = 0.06; t < 0.97; t += 0.024) p.limb(at(t), at(t + 0.005), THICK * (1 - 0.2 * t) + 0.006, THICK * (1 - 0.2 * t) + 0.006, shade, 4); // the grooves
  });
  BOULDERS.forEach((_, i) => boulder(p, i));
}
/** Boulder i: rings of points over a low dome, pushed in and out. */
function boulder(p, i) {
  const [wx, wz, size] = BOULDERS[i], x = wx - LAWN.x, z = wz - LAWN.z, y = p.ground(x, z), N = 10, RISE = [[-0.4, 1.05], [0.1, 1], [0.42, 0.9], [0.66, 0.66], [0.78, 0.34]], turn = i * 1.3, pos = [], index = [];
  for (const [h, r] of RISE) for (let k = 0; k < N; k++) {
    const a = (k * 2 * Math.PI) / N, out = r * size * (1 + 0.22 * noise(Math.cos(a) * 1.4 + 9 * i, Math.sin(a) * 1.4 + h)), u = out * Math.cos(a), v = 0.78 * out * Math.sin(a);
    pos.push(x + u * Math.cos(turn) - v * Math.sin(turn), y + size * h * (1 + 0.14 * noise(k, 5 * i)), z + u * Math.sin(turn) + v * Math.cos(turn));
  }
  for (let j = 0; j + 1 < RISE.length; j++) for (let k = 0; k < N; k++) { const a = j * N + k, b = j * N + ((k + 1) % N); index.push(a, a + N, b, b, a + N, b + N); }
  for (let k = 0; k < N; k++) index.push((RISE.length - 1) * N + k, RISE.length * N, (RISE.length - 1) * N + ((k + 1) % N));
  p.add(rounded([...pos, x, y + size * 0.82, z], index), GRANITE[i % 3]);
}
const dark = (hex) => `#${[1, 3, 5].map((k) => Math.round(parseInt(hex.slice(k, k + 2), 16) * 0.82).toString(16).padStart(2, '0')).join('')}`;

/** `sites`: what createSites() returned, without floodlights. */
export function addDragonHut({ site, solid }) {
  const [first] = PILLARS.map(([x, z]) => solid(LAWN.x + x, LAWN.z + z, THICK + 0.05, 6));
  for (const [x, z, size] of BOULDERS) solid(x, z, 0.85 * size, 8);
  site('Linnéplatsen, seven pillars', LAWN.x, LAWN.z, 0, first, buildHut);
}
