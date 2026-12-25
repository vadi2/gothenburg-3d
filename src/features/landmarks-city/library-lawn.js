// The two works on the lawn before the humanities library at Näckrosen: a brown steel ring that stands upright on its edge, and a row of six stone slabs that
// step up the slope towards it, where people sit. Place, outline and joints from the city's aerial photos of 2015 to 2025; the ring's 4.7 m worked out from a
// photo of the lawn and the corners of the library behind it (give or take 0.4 m). Guesses: how thick the ring and how high the slabs are.
import { paint } from '../../core/landmark-kit.js';

const RING = { x: 1061.7, z: 1348.9, rot: 1.37, r: 2.35, thick: 0.13 }; // its plane runs almost north to south
const SLABS = { x: 1057.2, z: 1334.5, rot: 0.661, half: 2.45, long: 20.5, n: 6, joint: 0.12 }; // local +z climbs towards the ring
const STEEL = paint('#5d4a3d', 0), STONE = paint('#b3a58f', 'step'), PALE = paint('#cfc6b6', 'step'), GAP = paint('#4a443b', 0);

function buildRing(THREE, p) {
  const { r, thick } = RING, low = p.ground(0, 0);
  p.add(new THREE.TorusGeometry(r - thick, thick, 10, 72), STEEL, new THREE.Matrix4().makeTranslation(0, low + r - 0.05, 0));
  p.block(-1.05, 1.05, low - 0.6, low + 0.05, -0.5, 0.5, PALE);
}

function buildSlabs(p) {
  const { half, long, n, joint } = SLABS, deep = long / n;
  for (let i = 0; i < n; i++) {
    const z0 = i * deep - long / 2, z1 = z0 + deep, sides = [-half, 0, half], top = Math.max(...sides.map((x) => p.ground(x, z1))) + 0.1, foot = Math.min(...sides.map((x) => p.ground(x, z0))) - 0.4;
    p.block(-half, half, foot, top, z0 + joint, z1, STONE);
    p.block(-half + 0.05, half - 0.05, foot, top - 0.12, z0, z0 + joint, GAP);
  }
  const end = Math.max(p.ground(-half, long / 2), p.ground(half, long / 2));
  p.block(-half, half, end - 0.5, end + 0.22, long / 2 - 0.02, long / 2 + 0.38, PALE); // a pale kerb closes the upper end
}

/** `sites`: what createSites() returned. */
export function addLibraryLawn(ctx, { site }) {
  const box = ({ x, z, rot }, a, b) => { // the world corners of a box round the middle
    const c = Math.cos(rot), s = Math.sin(rot), ring = Float64Array.from([[-a, -b], [a, -b], [a, b], [-a, b]].flatMap(([u, v]) => [x + u * c + v * s, z - u * s + v * c]));
    ctx.addCollider(ring, 'landmark');
    return ring;
  };
  site('Library lawn, ring', RING.x, RING.z, RING.rot, box(RING, RING.r, 0.3), (p) => buildRing(ctx.THREE, p));
  site('Library lawn, slabs', SLABS.x, SLABS.z, SLABS.rot, box(SLABS, SLABS.half, SLABS.long / 2 + 0.4), buildSlabs);
}
