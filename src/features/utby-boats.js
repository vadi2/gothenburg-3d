// The boat yard of Utby on the northern bank of Säveån, x 4990 to 5119, z -2990 to -2943 (T56): boats on trestles, most of them under a cover, and nine afloat.
// Where each lies, how long and wide it is and the colour of its cover are read off the city's aerial photo of 2025 (CC0), to about half a metre. How high they stand is a guess, and so are their hulls. Five of those afloat lie up to 3 m farther out than in the photo: the bank of the game reaches farther into the water.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { lowWater } from '../core/low-water.js';

const WHITE = '#dfe2df', PALE = '#cdd2cf', TARP = '#2f5f9e', TEAL = '#6b8f8f', DARK = '#566a68', BROWN = '#6e5646', TAN = '#97734f', RED = '#9c4038';
/** x, z of the middle, length, width, colour of the cover, degrees from east towards north. */
const ASHORE = [
  [5054.4, -2985.9, 7, 2.8, BROWN], [5054, -2981.5, 6.5, 2.4, WHITE], [5054.4, -2978.7, 5.5, 2, PALE], [5054.6, -2975.6, 5.8, 2.4, TARP], [5061.9, -2986.4, 6, 1.8, WHITE], [5067.6, -2986.9, 5, 2, DARK],
  [5063.1, -2983.6, 7.5, 2.6, WHITE], [5062.8, -2979.7, 6.8, 2.6, TEAL], [5063.1, -2976, 7.5, 2.8, WHITE], [5071.2, -2984.4, 6.5, 1.6, TAN], [5071.2, -2981.4, 6.5, 1.6, TAN], [5072.1, -2978.7, 6.2, 2, PALE],
  [5072.5, -2975.8, 6, 2.4, PALE], [5075.6, -2987.7, 5, 1.8, WHITE], [5079, -2983, 4.6, 2, DARK], [5079, -2979.1, 5.5, 2.6, WHITE], [5079.8, -2973.6, 7, 2.8, WHITE], [5069.6, -2972.2, 7.5, 2.8, PALE],
  [5059.7, -2971.6, 9.5, 3.4, WHITE], [5053, -2970.6, 6, 2.2, DARK, 82], [5060.6, -2967.5, 8.6, 3, DARK], [5055.9, -2963.6, 7, 2.6, PALE], [5064, -2963.8, 6.5, 2.8, TEAL], [5074.7, -2965, 5.5, 2.4, WHITE],
  [5083.7, -2968.6, 8.3, 3, WHITE], [5102.5, -2971.2, 5.5, 2.2, TARP], [5096.9, -2970.4, 5, 2, WHITE], [5101.6, -2975.6, 7, 3.2, WHITE], [5000.6, -2963, 6.5, 2.4, TARP], [4990.3, -2961.9, 5, 2.4, WHITE],
];
/** The same of those in the water. */
export const AFLOAT = [
  [5055.6, -2956, 6, 2, WHITE], [5064.6, -2956.4, 6.8, 2.2, WHITE, 20], [5012.2, -2943.3, 8.6, 2.6, WHITE, 8], [5001.5, -2942.9, 5, 1.9, TARP, 15], [5002, -2940.4, 5.5, 2, WHITE, 20], [5034.6, -2951.4, 6, 2, PALE, 15], [5039.4, -2952.9, 4.5, 1.7, TAN, 20],
  [5045, -2954.6, 4.5, 1.8, WHITE, 15], [5045.3, -2952.5, 4.5, 1.6, RED, 5],
];
const SLANT = 6;                  // degrees: how most of them lie
const KEEL = 0.45, DRAUGHT = 0.3; // m that a hull stands above the ground, and how deep it lies in the water

export default {
  name: 'utby-boats',
  order: 13, // before the outskirts ask what stands here
  async init(ctx) {
    if (!ctx.outskirtsComing) return; // no ground there
    let stands = true;
    const mine = new Set();
    for (const boat of ASHORE) {
      const [x, z, long, wide] = boat, a = angle(boat), u = [Math.cos(a) * long / 2, -Math.sin(a) * long / 2], v = [Math.sin(a) * wide / 2, Math.cos(a) * wide / 2], data = { boat };
      mine.add(data);
      ctx.addCollider(Float64Array.from([[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([i, j]) => [x + i * u[0] + j * v[0], z + i * u[1] + j * v[1]])), 'landmark', data);
    }
    ctx.addPassRule((x, z, c) => mine.has(c.data) && !stands);
    ctx.later('utby-boats', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      stands = !!ctx.terrain?.beyond;
      if (!stands) throw new Error('no ground beyond the map');
      const all = [...ASHORE.map((b) => [b, ctx.farGround(b[0], b[1]) + KEEL]), ...AFLOAT.map((b) => [b, lowWater(0) - DRAUGHT])];
      const parts = [[hull(), all, ([, , , , cover]) => (cover === TARP ? '#27405f' : cover === BROWN || cover === TAN ? '#7b4f33' : '#e4e4de')], [cover(), all, ([, , , , colour]) => colour], [props(), all.slice(0, ASHORE.length), () => '#6b6258']];
      const paintwork = new THREE.MeshStandardMaterial({ name: 'utby-boats', roughness: 0.7, side: THREE.DoubleSide });
      for (const [shape, boats, paint] of parts) {
        const mesh = new THREE.InstancedMesh(shape, paintwork, boats.length);
        boats.forEach(([boat, y], i) => {
          const [x, z, long, wide] = boat;
          mesh.setMatrixAt(i, new THREE.Matrix4().makeRotationY(angle(boat)).scale(new THREE.Vector3(long, Math.min(1.25, 0.55 + wide * 0.22), wide)).setPosition(x, y, z));
          mesh.setColorAt(i, new THREE.Color(paint(boat)));
        });
        mesh.name = 'utby-boats';
        mesh.castShadow = mesh.receiveShadow = true;
        mesh.computeBoundingSphere();
        await add(mesh);
      }
    }, { standard: true });
  },
};

const angle = ([, , , , , turn = SLANT]) => (turn * Math.PI) / 180;

/** Skin over ribs, each a list of as many points, from stern to bow. Every face has a tone of its own. */
function skin(ribs) {
  const at = [];
  for (let i = 0; i + 1 < ribs.length; i++) for (let k = 0; k + 1 < ribs[i].length; k++) {
    const [a, b, c, d] = [ribs[i][k], ribs[i + 1][k], ribs[i + 1][k + 1], ribs[i][k + 1]];
    at.push(...a, ...b, ...c, ...a, ...c, ...d);
  }
  const stern = ribs[0];
  for (let k = 1; k + 1 < stern.length; k++) at.push(...stern[0], ...stern[k], ...stern[k + 1]);
  const shape = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  shape.computeVertexNormals();
  return shape;
}
const RIBS = [[-0.5, 0.86], [-0.2, 1], [0.12, 0.96], [0.33, 0.66], [0.5, 0.02]]; // along a boat one metre long: how much of its width it has there

/** A hull of one metre by one: a keel, two chines, the gunwale 1 m up and a little higher at the bow. */
function hull() {
  return skin(RIBS.map(([x, w], i) => { const bow = i / 4, y = 1 + bow * 0.18, keel = bow ** 4 * 0.75; return [[x, y, -w / 2], [x - bow * 0.02, 0.45 + keel * 0.6, -w * 0.41], [x - bow * 0.06, keel, 0], [x - bow * 0.02, 0.45 + keel * 0.6, w * 0.41], [x, y, w / 2]]; }));
}

/** A cover over it: a ridge from stern to bow, hanging a hand down the hull. */
function cover() {
  return skin(RIBS.map(([x, w], i) => { const bow = i / 4, y = 1 + bow * 0.18, ridge = [1.55, 1.85, 1.8, 1.5, 1.24][i], half = w / 2 + 0.02; return [[x, y - 0.16, half], [x, y + 0.05, half], [x, ridge, 0.03], [x, ridge, -0.03], [x, y + 0.05, -half], [x, y - 0.16, -half]]; }));
}

/** Two trestles under it, down into the ground. */
const props = () => mergeGeometries([-0.28, 0.2].map((x) => new THREE.BoxGeometry(0.03, 1.1, 0.72).translate(x, -0.3, 0)));
