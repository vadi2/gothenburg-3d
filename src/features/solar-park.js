// The solar park in the south of Utby, between the river, the railway and the scrap yard, x 5620 to 6135, z -3335 to -3180 (T66): 69 rows of tables with panels in three fields.
// Where each row begins and ends is read off the city's aerial photo of 2025 (CC0), to about half a metre. Two panels one above the other, facing south; their slope and height are a guess from the width of a table (4 m) and its shadow. docs/reference/savenas-utby.md
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** The fields: rows as [west end, east end, z of the middle], m. */
const FIELDS = [
  [
    [5807, 5833, -3327.1], [5804, 5835, -3321.7], [5777, 5835, -3316.0], [5763, 5837, -3310.1], [5749, 5839, -3304.4], [5738, 5839, -3298.7], [5731, 5826, -3293.0], [5724, 5839, -3287.0],
    [5716, 5840, -3281.3], [5709, 5852, -3275.6], [5702, 5854, -3269.9], [5694, 5855, -3263.9], [5687, 5855, -3258.0], [5680, 5855, -3252.3], [5675, 5855, -3246.4], [5670, 5857, -3240.9],
    [5664, 5859, -3235.0], [5660, 5859, -3229.1], [5656, 5859, -3223.6], [5651, 5860, -3217.6], [5646, 5862, -3212.0], [5641, 5863, -3206.1], [5637, 5863, -3200.1], [5632, 5862, -3194.4],
    [5627, 5863, -3188.9], [5623, 5837, -3183.0],
  ], [
    [5870, 5883, -3274.2], [5871, 5889, -3268.8], [5872, 5895, -3263.2], [5873, 5900, -3258.0], [5873, 5903, -3252.5], [5874, 5906, -3247.0], [5874, 5908, -3241.5], [5876, 5910, -3236.0],
    [5876, 5912, -3230.5], [5876, 5914, -3225.2], [5878, 5916, -3219.8], [5878, 5917, -3214.5], [5879, 5920, -3209.0], [5879, 5922, -3203.5], [5880, 5926, -3198.2], [5881, 5929, -3192.8],
    [5882, 5932, -3187.5],
  ], [
    [5924, 5974, -3334.0], [5862, 5902, -3329.0], [5905, 6004, -3328.2], [5864, 6012, -3322.8], [5874, 6023, -3317.0], [5874, 6023, -3311.2], [5870, 6042, -3305.2], [5877, 6052, -3299.8],
    [5895, 6063, -3293.8], [5894, 6072, -3288.0], [5900, 6082, -3282.5], [5908, 6092, -3276.5], [5914, 6100, -3270.8], [5918, 6110, -3265.0], [5921, 6119, -3259.2], [5929, 6127, -3253.5],
    [5936, 6133, -3247.8], [5936, 6134, -3242.0], [5936, 6134, -3236.0], [5937, 6134, -3230.2], [5936, 6134, -3224.8], [5954, 6128, -3218.8], [5957, 6130, -3213.2], [5950, 6131, -3207.5],
    [5956, 6123, -3201.5], [5960, 6010, -3195.8],
  ],
];
const TABLE = 6.3, PANEL = 1.05, DEEP = 4, LOW = 0.8, HIGH = 2.2; // m: a table of six panels side by side, how far it reaches from south to north, its edges above the ground

export default {
  name: 'solar-park',
  order: 13, // before the outskirts ask what stands here
  async init(ctx) {
    if (!ctx.outskirtsComing) return; // no ground there
    let stands = true;
    const mine = new Set();
    for (const [x0, x1, z] of FIELDS.flat()) {
      const row = { row: z };
      mine.add(row);
      ctx.addCollider(Float64Array.of(x0, z - DEEP / 2, x1, z - DEEP / 2, x1, z + DEEP / 2, x0, z + DEEP / 2), 'landmark', row);
    }
    ctx.addPassRule((x, z, c) => mine.has(c.data) && !stands);
    ctx.later('solar-park', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      stands = !!ctx.terrain?.beyond;
      if (!stands) throw new Error('no ground beyond the map');
      const shape = table(), looks = [new THREE.MeshStandardMaterial({ map: panels(), roughness: 0.22, metalness: 0.35 }), new THREE.MeshStandardMaterial({ color: '#8d9396', roughness: 0.6, metalness: 0.5 })];
      for (const rows of FIELDS) {
        const mesh = new THREE.InstancedMesh(shape, looks, rows.reduce((n, r) => n + tables(r), 0));
        let i = 0;
        for (const r of rows) for (const m of placed(r, ctx.farGround)) mesh.setMatrixAt(i++, m);
        mesh.name = 'solar-park';
        mesh.castShadow = mesh.receiveShadow = true;
        mesh.computeBoundingSphere();
        await add(mesh);
      }
    }, { standard: true });
  },
};

const tables = ([x0, x1]) => Math.max(1, Math.round((x1 - x0) / TABLE));

/** Where the tables of a row stand: each follows the ground from its western end to its eastern one, upright. */
function placed(row, ground) {
  const [x0, x1, z] = row, n = tables(row), long = (x1 - x0) / n, at = Array.from({ length: n + 1 }, (_, i) => ground(x0 + i * long, z));
  return Array.from({ length: n }, (_, i) => new THREE.Matrix4().set(long, 0, 0, x0 + (i + 0.5) * long, at[i + 1] - at[i], 1, 0, (at[i] + at[i + 1]) / 2, 0, 0, 1, z, 0, 0, 0, 1));
}

/** A table one metre long, to be drawn out: glass on top, and in a second group its back and three pairs of posts. */
function table() {
  const along = DEEP / 2, slope = Math.atan2(HIGH - LOW, DEEP), size = Math.hypot(HIGH - LOW, DEEP), grey = [];
  const plane = (up) => new THREE.PlaneGeometry(1, size).rotateX(up * Math.PI / 2 + slope).translate(0, (LOW + HIGH) / 2 + up * -0.03, 0);
  const glass = plane(-1);
  grey.push(plane(1));
  for (const x of [-1 / 3, 0, 1 / 3]) for (const [z, h] of [[along * 0.6, LOW + 0.2 * (HIGH - LOW)], [-along * 0.6, LOW + 0.8 * (HIGH - LOW)]]) grey.push(new THREE.BoxGeometry(0.1 / TABLE, h + 0.5, 0.1).translate(x, h / 2 - 0.27, z)); // half a metre in the ground, which slopes
  return mergeGeometries([glass, mergeGeometries(grey)], true);
}

/** Six panels side by side and two above each other: dark blue cells between fine lines, a pale frame round each panel. */
function panels() {
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d');
  [canvas.width, canvas.height] = [64, 128];
  g.fillStyle = '#c3c9cc'; g.fillRect(0, 0, 64, 128);
  g.fillStyle = '#5d6e86'; g.fillRect(2, 2, 60, 124);
  g.fillStyle = '#26364d';
  for (let i = 0; i < 6; i++) for (let j = 0; j < 12; j++) g.fillRect(2.5 + i * 10, 2.5 + j * 10.33, 9.3, 9.6);
  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(Math.round(TABLE / PANEL), 2);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}
