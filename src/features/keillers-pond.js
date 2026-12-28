// The pond in Keillers park, below Rambergsskolan (T79): a rim of mossy granite boulders round dark water that lies half a metre lower, a bed of dry reeds, black bins and bushes.
// Where they stand: the city's aerial photo of 2025; what they look like: photographs by the owner of the game. docs/reference/rambergsskolan.md says what is a guess.
// The outline and the gravel: src/yards/keillers-pond-ground.js. The water: water.js, lowered by terrain-drape.js (SUNK_BY in core/low-water.js).
import { distSqToSegment, hash01, pointInRing } from '../core/geo.js';
import { createSites, paint } from '../core/landmark-kit.js';
import { SUNK_BY } from '../core/low-water.js';
import { POND } from '../yards/keillers-pond-ground.js';
import { clump } from './pond-shores.js';

const FROM = [-1530, -928], LEVEL = 0.05 - SUNK_BY; // the middle of the model, and the water below the ground
const STONE = ['#6b6b60', '#5b5b52', '#767469', '#646359'], MOSS = ['#5b5d49', '#50533f', '#656755'], WET = '#38352c';
const EARTH = paint('#2c261d', 0), LITTER = paint('#3d3024', 0), BIN = paint('#17191a', 'smooth'), SLOT = paint('#050606', 0), LID = paint('#b7b2a4', 'smooth'), PALE = paint('#a8a59b', 'concrete'), IRON = paint('#8d8b84', 'steel');
const range = (n) => Array.from({ length: n }, (_, i) => i);

const NEAR = 0, ROUGH = 1, WALL = 2; // flat stones level with the gravel; a wall of rough ones to the north; the low mossy wall on the far side
const kindOf = (i) => (i < 5 || i >= 34 ? NEAR : i < 9 ? ROUGH : WALL); // i: the piece of the outline from corner i on
// Length, half height and half depth of a stone, how far apart, height of its middle in each course, share of moss.
const LOOK = [
  { long: 0.95, high: 0.17, deep: 0.42, courses: [0.05], moss: 0.3 },
  { long: 0.72, high: 0.27, deep: 0.3, courses: [-0.32, 0.06], moss: 0.3 },
  { long: 0.7, high: 0.27, deep: 0.28, courses: [-0.36, 0.02], moss: 0.75 },
];
const BINS = [[-1565.1, -944.1, 2.3], [-1505.7, -939.2, 0.4], [-1491, -931.1, 0.4]]; // x, z, which way the slot faces
const LIDS = [[-1513.1, -929.2, 0.45], [-1502.6, -917.2, 0.6]]; // round lids of concrete in the water by the wall
const RING = POND.flat();
const GRATE = [-1557.9, -944.2, 0.5];
const REEDS = { x: -1550.4, z: -928.9, rx: 6.8, rz: 3.9, turn: 0.18, many: 420 };
// Rhododendrons between the lane and the lawn: from x, to x, z of the two rows; and the red-twigged shrub south-west of the pond.
const RHODODENDRONS = [[-1571, -1555.5], [-1551.5, -1539], [-1536, -1527.5]], ROWS = [-956.1, -954.2];

/** The stones: rounded, squarish, with moss on top that thins out down their sides. */
function stones(THREE) {
  const pos = [], nor = [], col = [], [greys, greens, [wet]] = [STONE, MOSS, [WET]].map((list) => list.map((hex) => new THREE.Color(hex))), c = new THREE.Color();
  const SIDES = 9, BANDS = [[-1, 0.62], [-0.45, 0.98], [0.4, 1], [0.86, 0.68]]; // height and width of its rounds
  /** m: its middle; (ax, az): along the rim; r: half length, half height, half depth. */
  const stone = ([x, y, z], [ax, az], [rl, rh, rd], moss, seed) => {
    const lean = (hash01(seed + 5) - 0.5) * 0.3, grey = greys[Math.floor(hash01(seed + 1) * greys.length)], green = greens[Math.floor(hash01(seed + 2) * greens.length)], mossy = hash01(seed + 3) < moss ? 0.75 : 0.15;
    const tone = (k, height, luck) => {
      if (height < LEVEL + 0.12) return wet.toArray();
      return c.copy(grey).lerp(green, Math.min(1, Math.max(0, mossy + (k - 2) * 0.3 + (luck - 0.5) * 0.6))).multiplyScalar(0.85 + 0.3 * luck).toArray();
    };
    const at = (i, k) => {
      const a = ((i % SIDES) / SIDES) * 2 * Math.PI + hash01(seed + 4), [h, w] = BANDS[k], n = 0.88 + 0.24 * hash01(seed * 3 + (i % SIDES) * 17 + k * 5), cos = Math.cos(a), sin = Math.sin(a), square = (Math.abs(cos) ** 3 + Math.abs(sin) ** 3) ** (-1 / 3); // between a round and a square
      const u = cos * square * w * n * rl, v = sin * square * w * n * rd, high = y + h * rh + lean * u * 0.4;
      return [[x + ax * u - az * v, high, z + az * u + ax * v], normal(cos * w, h, sin * w, ax, az), tone(k, high, hash01(seed * 11 + (i % SIDES) * 7 + k * 3))];
    };
    const top = [[x, y + rh * (0.98 + 0.12 * hash01(seed + 6)), z], [0, 1, 0], tone(4, y + rh, hash01(seed + 7))];
    const face = (...corners) => { for (const [p, n, t] of corners) { pos.push(...p); nor.push(...n); col.push(...t); } };
    for (const i of range(SIDES)) for (const k of range(BANDS.length)) {
      const a = at(i, k), b = at(i + 1, k);
      if (k === BANDS.length - 1) face(a, top, b);
      else { const c1 = at(i, k + 1), c2 = at(i + 1, k + 1); face(a, c1, c2, a, c2, b); }
    }
  };
  return { stone, pos, nor, col };
}
/** From a stone's own axes to the model's, one metre long. */
function normal(u, h, v, ax, az) { const l = Math.hypot(u, h * 0.8, v) || 1; return [(ax * u - az * v) / l, (h * 0.8) / l, (az * u + ax * v) / l]; }

/** The rim round the pond: `boulders` and the earth behind them, `skirt`, from the middle of the model. */
function rim(THREE, ring) {
  const { stone, pos, nor, col } = stones(THREE), skirt = [];
  let seed = 1;
  ring.forEach(([x0, z0], i) => {
    const [x1, z1] = ring[(i + 1) % ring.length], l = Math.hypot(x1 - x0, z1 - z0), ax = (x1 - x0) / l, az = (z1 - z0) / l, look = LOOK[kindOf(i)]; // clockwise seen from above: the land is on the left, (az, -ax)
    const a = [x0 + az * 0.04 - ax * 0.05, z0 - ax * 0.04 - az * 0.05], b = [x1 + az * 0.04 + ax * 0.05, z1 - ax * 0.04 + az * 0.05], y = [-1.1, 0.02]; // a little too long: no gap at the corners
    skirt.push(a[0], y[0], a[1], b[0], y[0], b[1], b[0], y[1], b[1], a[0], y[0], a[1], b[0], y[1], b[1], a[0], y[1], a[1]);
    look.courses.forEach((mid, c) => {
      const many = Math.max(1, Math.round(l / look.long)), step = l / many;
      for (const n of range(many)) {
        seed += 13;
        const d = (n + 0.5 + (c % 2 ? 0.45 : 0) + 0.2 * (hash01(seed + 8) - 0.5)) * step, out = (kindOf(i) === NEAR ? 0.08 : c ? 0.12 : -0.02) + 0.12 * (hash01(seed + 9) - 0.5), big = 0.85 + 0.35 * hash01(seed + 10);
        stone([x0 + ax * d + az * out, mid + 0.07 * (hash01(seed + 11) - 0.5), z0 + az * d - ax * out], [ax, az], [step * 0.54 * big, look.high * (0.85 + 0.3 * hash01(seed + 12)), look.deep * big], c || look.courses.length === 1 ? look.moss : look.moss * 0.4, seed);
      }
    });
  });
  const boulders = new THREE.BufferGeometry();
  for (const [name, list] of [['position', pos], ['normal', nor], ['color', col]]) boulders.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
  return { boulders, skirt };
}

const spot = ([x, z]) => [x - FROM[0], z - FROM[1]];
function build(p, skirt) {
  p.tris(skirt, EARTH);
  // Dead leaves and mud that the reeds hold, a finger above the water, as far as the stones in the south-west.
  const [cx, cz] = spot([-1552.2, -928.6]), mud = range(18).map((i) => { const a = (i / 18) * 2 * Math.PI, w = 0.82 + 0.3 * hash01(i * 7 + 3); return [cx + Math.cos(a) * 5.4 * w, LEVEL + 0.015, cz + Math.sin(a) * 3.1 * w]; });
  p.tris(mud.flatMap((c, i) => [...c, cx, LEVEL + 0.05, cz, ...mud[(i + 1) % mud.length]]), LITTER);
  for (const [x, z, r] of LIDS) { const [u, v] = spot([x, z]); p.cyl(r, r, 0.5, 16, PALE, u, LEVEL - 0.13, v); }
  bins(p);
  // The drain in the gravel: a frame, and bars over the dark.
  const [gx, gz] = spot(GRATE), c = Math.cos(GRATE[2]), s = Math.sin(GRATE[2]), slab = (u0, u1, v0, v1, y, hex) => p.tris([[u0, v0], [u0, v1], [u1, v1], [u0, v0], [u1, v1], [u1, v0]].flatMap(([u, v]) => [gx + u * c + v * s, y, gz - u * s + v * c]), hex);
  slab(-0.4, 0.4, -0.13, 0.13, 0.15, SLOT);
  for (const i of range(11)) slab(-0.4 + i * 0.077, -0.37 + i * 0.077, -0.13, 0.13, 0.156, IRON);
  for (const v of [-0.13, 0.1]) slab(-0.4, 0.4, v, v + 0.03, 0.157, IRON);
}

/** A round black bin with a sloping lid and a slot below it, on a plate of concrete. */
function bins(p) {
  for (const [x, z, turn] of BINS) {
    const [u, v] = spot([x, z]), y = p.ground(u, v), R = 0.27, N = 16, at = (i, h) => { const a = (i / N) * 2 * Math.PI + turn; return [u + Math.cos(a) * R, y + h, v + Math.sin(a) * R]; };
    const high = (i) => 1.08 + 0.06 * Math.cos((i / N) * 2 * Math.PI), quad = (i, h0, h1) => { const [a, b, c, d] = [at(i, h0(i)), at(i, h1(i)), at(i + 1, h1(i + 1)), at(i + 1, h0(i + 1))]; return [...a, ...b, ...c, ...a, ...c, ...d]; };
    const open = (i) => i < 3 || i > N - 4, black = [], slot = [], lid = [];
    for (const i of range(N)) {
      if (open(i)) { black.push(...quad(i, () => 0.06, () => 0.8), ...quad(i, (k) => high(k) - 0.06, high)); slot.push(...quad(i, () => 0.8, (k) => high(k) - 0.06)); } else black.push(...quad(i, () => 0.06, high));
      lid.push(...at(i, high(i)), u, y + 1.09, v, ...at(i + 1, high(i + 1)));
    }
    p.tris(black, BIN); p.tris(slot, SLOT); p.tris(lid, LID);
    p.box(0.62, 0.12, 0.62, PALE, u, y + 0.01, v);
  }
}

/** Is a spot inside the pond, at least `off` m from its rim? */
const inPond = (x, z, off) => pointInRing(x, z, RING) && POND.every((b, i) => { const a = POND.at(i - 1); return distSqToSegment(x, z, ...a, ...b) > off * off; });

/** Straw of last year, bent every way, with little green in it. */
function reeds(THREE, y) {
  const spots = [];
  for (let i = 0; spots.length < REEDS.many && i < REEDS.many * 4; i++) {
    const r = Math.sqrt(hash01(i * 3 + 1)), a = hash01(i * 5 + 2) * 2 * Math.PI, u = r * Math.cos(a) * REEDS.rx, v = r * Math.sin(a) * REEDS.rz, c = Math.cos(REEDS.turn), s = Math.sin(REEDS.turn);
    const x = REEDS.x + u * c - v * s, z = REEDS.z + u * s + v * c;
    if (inPond(x, z, 0.7)) spots.push([x, z, 1 - 0.35 * r * r]);
  }
  const mesh = new THREE.InstancedMesh(clump(THREE, { blades: 14, tall: 1.5, wide: 0.012, lean: 0.95, spread: 0.4, colour: '#a39474', heads: 0 }), new THREE.MeshLambertMaterial({ name: 'dry reeds', vertexColors: true, side: THREE.DoubleSide }), spots.length);
  const at = new THREE.Matrix4(), turn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), tint = new THREE.Color();
  spots.forEach(([x, z, k], i) => {
    const s = k * (0.85 + 0.3 * hash01(i * 7 + 4)), green = hash01(i * 11 + 5) < 0.2;
    mesh.setMatrixAt(i, at.compose(new THREE.Vector3(x, y - 0.05, z), turn.setFromAxisAngle(up, hash01(i * 13 + 6) * 6.283), new THREE.Vector3(1, s, 1)));
    mesh.setColorAt(i, green ? tint.setRGB(0.72, 0.95, 0.62) : tint.setRGB(0.9 + 0.25 * hash01(i * 17 + 7), 0.9 + 0.2 * hash01(i * 17 + 7), 0.85 + 0.2 * hash01(i * 19 + 8)));
  });
  mesh.name = 'keillers-reeds';
  mesh.receiveShadow = true;
  return mesh;
}

export default {
  name: 'keillers-pond',
  order: 9,
  async init(ctx) {
    const { site, circle } = await createSites(ctx, 'keillers-pond', { flood: 0 }), ring = Float64Array.from(POND.flat());
    const { boulders, skirt } = rim(ctx.THREE, POND.map(spot)), model = site('Pond in Keillers park', ...FROM, 0, ring, (p) => build(p, skirt));
    const stone = new ctx.THREE.Mesh(boulders, ctx.materials.cover(new ctx.THREE.MeshLambertMaterial({ name: 'boulders', vertexColors: true }), 'rock', { relief: 1.2 }));
    ctx.materials.near('rock', (x, z) => Math.hypot(x - FROM[0], z - FROM[1]) < 130);
    stone.name = 'keillers-boulders';
    stone.position.copy(model.position);
    stone.castShadow = stone.receiveShadow = true;
    ctx.scene.add(stone, reeds(ctx.THREE, model.position.y + LEVEL));
    for (const [x, z] of BINS) ctx.addCollider(circle(x, z, 0.3, 8), 'landmark');
    for (const [x0, x1] of RHODODENDRONS) ctx.addCollider([x0, ROWS[0] - 0.8, x1, ROWS[0] - 0.8, x1, ROWS[1] + 0.8, x0, ROWS[1] + 0.8], 'landmark');
    const row = (x0, x1, z, wide, h, luck, tint) => ({ x: (x0 + x1) / 2, z, rot: Math.PI / 2, len: x1 - x0, wide, h, kind: 'shrubs', luck, tint });
    (ctx.gardenHedges ??= []).push(...RHODODENDRONS.flatMap(([x0, x1], n) => ROWS.map((z, k) => row(x0 + 0.6 * k, x1 - 0.4 * k, z, 2.3, 2.3 - 0.4 * k - 0.15 * n, 0.2 + 0.3 * n, [0.14, 0.25, 0.095]))),
      row(-1562.4, -1558.9, -924.6, 2.2, 1.5, 0.7, [0.34, 0.2, 0.14]));
  },
};
