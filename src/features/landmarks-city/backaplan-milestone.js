// Backaplan's old signpost of stone, protected by law (L1960:1936): a square granite post with a rough head, "Göteborg" and an arrow on its south-east side, "Backa" and an arrow
// on its north-east. Place from its shadow in the city's aerial photos of 2019 to 2025, moved 0.2 m so that it stands on the game's strip of slabs and not across its edge; size, shape and colours from the photo in the plan for Backaplan of 2025 (docs/reference/backaplan.md).
// Which way the two arrows point is a guess: towards the city along the street, and towards Backa.
import { noise } from '../../landmarks/klippan-rock.js';
import { roundNormals } from './fogelberg-tower.js';
import { capitals } from '../landmarks/stroke-letters.js';

export const POST = { x: -718.93, z: -1601.46, rot: Math.PI / 4, half: 0.2, high: 1.4 };
const SLABS = 0.11; // m from the ground to the top of the slabs round it
const HEAD = 1.06, BAND = 0.74; // m above the ground: the rough head begins, the smooth band with the letters begins
const GRANITE = '#8c8074', CUT = '#4b4037', GRASS = '#7c7a41', STRAW = '#a3915a';

export function buildMilestone(p) {
  let seed = 1936;
  const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, n = 11, { half, high } = POST, base = p.ground(0, 0) + SLABS, rows = [];
  // Rings of points up the post, n along each side. The stone is split by hand below and at the head, and dressed in between.
  const row = (y, size, rough) => rows.push([[0, 1], [1, 0], [0, -1], [-1, 0]].flatMap(([nx, nz], side) => Array.from({ length: n }, (_, i) => {
    const u = (i / n) * 2 - 1, corner = 1 - 0.07 * Math.max(0, Math.abs(u) * 6 - 5), o = size * corner + rough * (0.55 * noise(u * 1.6 + side * 7, y * 9) + 0.3 * noise(u * 4 + side * 7, y * 21) + 0.15 * (r() - 0.5)), w = u * size * corner;
    return [nx * o + nz * w, base + y + rough * 0.4 * (r() - 0.5), nz * o - nx * w];
  })));
  for (let y = -0.3; y < BAND - 0.03; y += y < 0 ? 0.3 : 0.045) row(y, half + 0.004, 0.022);
  for (const y of [BAND, 0.82, 0.9, 0.98, HEAD - 0.025]) row(y, half, 0.003);
  row(HEAD - 0.012, half - 0.012, 0.004); row(HEAD, half - 0.012, 0.006);
  for (let y = HEAD + 0.02; y < high - 0.05; y += 0.04) row(y, half + 0.012 - 0.03 * Math.max(0, (y - 1.24) / 0.12) ** 2, 0.028);
  row(high - 0.03, half - 0.03, 0.02); row(high - 0.008, half - 0.075, 0.016);
  const index = [], around = 4 * n, last = rows.length * around;
  for (let k = 0; k + 1 < rows.length; k++) for (let i = 0; i < around; i++) { const [a, b] = [k * around + i, k * around + ((i + 1) % around)]; index.push(a, b, b + around, a, b + around, a + around); }
  for (let i = 0; i < around; i++) index.push(last - around + i, last - around + ((i + 1) % around), last);
  const pos = [...rows.flat(2), 0.01, base + high, -0.02];
  p.put({ pos: new Float32Array(pos), nor: roundNormals(pos, index), index: new Uint16Array(index) }, GRANITE);
  const by = new Map(), face = (hex, ...v) => { let l = by.get(hex); if (!l) by.set(hex, l = []); for (let i = 2; i < v.length; i++) l.push(...v[0], ...v[i - 1], ...v[i]); };
  const quad = (hex, a, b, c, d, N) => {
    const e = b.map((v, i) => v - a[i]), f = c.map((v, i) => v - a[i]), up = (e[1] * f[2] - e[2] * f[1]) * N[0] + (e[2] * f[0] - e[0] * f[2]) * N[1] + (e[0] * f[1] - e[1] * f[0]) * N[2];
    if (up > 0) face(hex, a, b, c, d); else face(hex, a, d, c, b);
  };
  for (const [words, nx, nz, way, size] of [['GÖTEBORG', 0, 1, 1, 0.0078], ['BACKA', 1, 0, 1, 0.0092]]) {
    const P = (y0) => (u, v, d) => [nx * (half + 0.007 + d) + nz * u, base + y0 + v, nz * (half + 0.007 + d) - nx * u], w = 0.0045, N = [nx, 0, nz];
    capitals({ quad }, P(0.93), words, size, 0, CUT);
    const A = P(0.86), arm = (u0, v0, u1, v1) => { const l = Math.hypot(u1 - u0, v1 - v0), eu = (-(v1 - v0) / l) * w, ev = ((u1 - u0) / l) * w; quad(CUT, A(u0 - eu, v0 - ev, 0), A(u1 - eu, v1 - ev, 0), A(u1 + eu, v1 + ev, 0), A(u0 + eu, v0 + ev, 0), N); };
    arm(-0.11 * way, 0, 0.11 * way, 0); arm(0.11 * way, 0, 0.065 * way, 0.032); arm(0.11 * way, 0, 0.065 * way, -0.032);
  }
  for (let i = 0; i < 90; i++) { // grass in the joint round its foot
    const side = i % 4, u = (r() * 2 - 1) * 0.24, o = half + 0.01 + 0.05 * r(), [x, z] = [[u, o], [o, u], [u, -o], [-o, u]][side], h = 0.05 + 0.1 * r(), lean = 0.05 * (r() - 0.3), t = r() * 3.14, c = Math.cos(t) * 0.006, s = Math.sin(t) * 0.006;
    const tip = [x * (1 + lean * 4), base + h, z * (1 + lean * 4)], a = [x - c, base - 0.02, z - s], b = [x + c, base - 0.02, z + s];
    face(i % 3 ? GRASS : STRAW, a, b, tip); face(i % 3 ? GRASS : STRAW, b, a, tip);
  }
  by.forEach((l, hex) => p.tris(l, hex));
}

/** `sites`: what createSites() returned. */
export function addMilestone(ctx, { site, solid }) {
  const post = site('Backaplan, milestone', POST.x, POST.z, POST.rot, solid(POST.x, POST.z, 0.27, 8), buildMilestone);
  post.material = ctx.materials.cover(new ctx.THREE.MeshLambertMaterial({ vertexColors: true }), 'plaster-rough', { relief: 1.4 }); // the grain of granite, as on the gravestones
}
