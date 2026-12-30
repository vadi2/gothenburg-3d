// Trees for the rays. The drawn ones are leaf cards that only their own shaders place; here each shape is a trunk and a crown of loose clumps, with air
// between them: the shade under a tree is dappled and the outer leaves are in the light. Sizes as the shapes in features/trees/close-up.js, height at size 1.
import { shapeOf, STEMLESS } from '../../../features/trees/close-up.js';

const SHAPES = [ // crown: middle height, half width, half height; trunk: radius; lean: m to the side per m up; leaf colour (LEAF there, darkened by SHADY)
  { crown: [6.3, 2.9, 3.5], trunk: 0.25, leaf: 0x566b38, bark: 0x5d574e }, // linden
  { crown: [6.9, 1.7, 4.2], trunk: 0.16, leaf: 0x6f7f49, bark: 0xd2cfc6 }, // birch
  { crown: [6.6, 2.2, 5.0], trunk: 0.2, leaf: 0x384e37, bark: 0x54483c, cone: true }, // spruce
  { crown: [6.5, 3.3, 3.7], trunk: 0.27, leaf: 0x566b38, bark: 0x5d574e }, // linden, forked
  { crown: [5.45, 3.3, 4.55], trunk: 0.26, leaf: 0x566b38, bark: 0x5d574e }, // linden, full
  { crown: [6.2, 2.75, 3.9], trunk: 0.23, leaf: 0x566b38, bark: 0x5d574e }, // linden, oval
  { crown: [7.55, 3.1, 2.35], trunk: 0.21, leaf: 0x46543c, bark: 0x7a5d46 }, // Scots pine
  { crown: [7.25, 2.6, 2.75], trunk: 0.125, lean: 0.075, leaf: 0x566b38, bark: 0x776d5b }, // inside a wood
  { crown: [6.3, 2.9, 3.5], trunk: 0, leaf: 0x566b38, bark: 0x5d574e }, // linden, only its crown
];
const FAR = 600, DETAIL = [25, 45, 120]; // m: no trees beyond; fewer and larger clumps beyond each of these. The nearest are seen in puddles and panes
const CLUMPS = [2400, 800, 120, 30];
const SHADY = 0.82; // in sRGB: the drawn leaves are a third darker than their colour, measured as DYES in kinds.js
const AIR = 0.15; // share of light that passes a clump
const SHELL = 1 / 255; // rays from inside come out (docs/webgpu/rays.md): the drawn trunk bends a little, and its bark may lie inside this straight one

/** Trunk and clumps of one shape: detail 0 beside the rider to 3 far off. */
function crown(THREE, { crown: [cy, rx, ry], trunk, lean = 0, leaf, bark, cone }, detail, seed) {
  const clumps = CLUMPS[detail], size = Math.sqrt(2.5 * Math.PI * rx * ry / clumps * 2); // together 2.5 times the crown's outline (a spruce, a cone in it, 4 times); leaning every way, they show half of that
  const positions = [], colours = [], srgb = (hex, clear) => ((hex >> 16 & 255) | (hex & 0xff00) | (hex & 255) << 16 | Math.round(clear * 255) << 24) >>> 0;
  let s = seed; const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const sides = detail > 2 ? 3 : 6, high = cone ? cy : cy - ry * 0.2;
  for (let i = 0; i < sides && trunk; i++) {
    const a = i / sides * 2 * Math.PI, b = (i + 1) / sides * 2 * Math.PI, p = (t, y, r) => [Math.cos(t) * r + lean * y, y, Math.sin(t) * r];
    positions.push(...p(a, 0, trunk), ...p(b, high, trunk * 0.6), ...p(b, 0, trunk), ...p(a, 0, trunk), ...p(a, high, trunk * 0.6), ...p(b, high, trunk * 0.6)); // facing outward
    colours.push(srgb(bark, SHELL), srgb(bark, SHELL));
  }
  const shade = [16, 8, 0].reduce((all, at) => all | Math.round((leaf >> at & 255) * SHADY) << at, 0), u = new THREE.Vector3(), v = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < clumps; i++) {
    let x, y, z;
    do { x = rand() * 2 - 1; y = rand() * 2 - 1; z = rand() * 2 - 1; } while (cone ? Math.hypot(x, z) > (1 - y) * 0.5 : x * x + y * y + z * z > 1);
    x *= rx; y = cy + y * ry; z *= rx;
    n.set(rand() * 2 - 1, rand() * 2 - 1 + 0.6, rand() * 2 - 1).normalize(); // more of them lie than stand, as leaves do
    u.set(n.z, 0.3 * (rand() - 0.5), -n.x).normalize(); v.crossVectors(n, u);
    const turn = rand() * 6.283, r = size * 0.62 * (0.8 + 0.4 * rand());
    for (let k = 0; k < 3; k++) {
      const c = Math.cos(turn + k * 2.094) * r, d = Math.sin(turn + k * 2.094) * r;
      positions.push(x + u.x * c + v.x * d, y + u.y * c + v.y * d, z + u.z * c + v.z * d);
    }
    colours.push(srgb(shade, AIR));
  }
  return { positions: new Float32Array(positions), colours: new Uint32Array(colours) };
}

export function createTrees(THREE) {
  const protos = []; // [shape * CLUMPS.length + detail]
  SHAPES.forEach((shape, i) => { CLUMPS.forEach((tris, detail) => protos.push({ key: `tree.${i}.${detail}`, tris, build: () => crown(THREE, shape, detail, 1234 + i * 77 + detail) })); });
  return {
    protos,
    /** Items for the walk: one per tile of features/trees.js near enough. tiles: what it puts in the userData of 'trees-near'. */
    items(tiles, eye, add) {
      for (const tile of tiles) {
        const d = tile.box.distanceToPoint(eye);
        if (tile.n && d < FAR) add(d, tile);
      }
    },
    /** Writes the trees of a tile: out(proto, column-major matrix, where in it). */
    write(tile, eye, out) {
      const { mat, kind, n } = tile;
      for (let i = 0; i < n; i++) {
        const o = 16 * i, d = Math.hypot(mat[o + 12] - eye.x, mat[o + 14] - eye.z);
        if (d > FAR || (d > 350 && (i & 1))) continue; // any part of a tile is an even thinning of it
        let detail = 0; while (d > DETAIL[detail]) detail++; // none is beyond undefined
        out(protos[(kind[2 * i] === STEMLESS ? SHAPES.length - 1 : shapeOf(kind[2 * i])) * CLUMPS.length + detail], mat, o);
      }
    },
  };
}
