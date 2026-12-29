// The heating plant at Sävenäs, burning wood chips: its chimney of 99 m, a mark of the whole valley, the blue conveyors from the fuel stores, the ducts and tanks, and the yard with its heaps of chips and bark.
// Places are traced on the city's aerial photo of 2025 (CC0), corrected for how far high things lean in it; the chimney's height is surveyed, the conveyors' read off their shadows, all others are by eye. docs/reference/kviberg.md.
// The houses of the plant are in src/buildings/districts/kviberg.js.
import * as THREE from 'three';
import { createSites, paint } from '../core/landmark-kit.js';
import { slim } from '../yards/slim.js';

const AT = [4075.3, -2518]; // the chimney, x and z in metres; all below is measured from there
const BLUE = paint('#66889f', 'copper'), DEEP = paint('#4a6a80', 'copper'), DUCT = paint('#d5d8d5', 0), STEEL = paint('#7b8386', 0), DARK = paint('#33373a', 0), TANK = paint('#8c9996', 0), PALE = paint('#dbe0e1', 'copper'), RIB = paint('#aab6bc', 0);
const CHIPS = ['#b59868', '#aa8d5e'].map((hex) => paint(hex, 0)), BARK = ['#5f4334', '#573c2f'].map((hex) => paint(hex, 0)), SHEET = paint('#9aa6ac', 'copper'), CONCRETE = paint('#a19d94', 0);

const CHIMNEY = { r: 2.8, top: 99.2, shaft: 95.5 };
const TOWER = [4106, -2465.5], FOOT = [4215.5, -2506]; // where one conveyor hands over to the next, and where the first begins
const STORES = [[4228.9, -2510.8], [4255.7, -2521.1]], ROUND = 11.3, WALL = 10; // of the two round stores in far-houses.json: radius and height of the walls, m
const TANKS = [[4045, -2484], [4053.5, -2486.5]];
const LYING = [0, 1, 2].map((i) => [[4091.8 + i * 3.9, -2537.3 - i * 1.7], [4096.8 + i * 3.9, -2523.7 - i * 1.7]]);
const HEAPS = [ // the ridge from end to end, half the width, height, colour
  { from: [4367, -2550], to: [4403, -2560], half: 9.5, high: 6, skin: CHIPS }, { from: [4319, -2545], to: [4327, -2547], half: 11, high: 5, skin: BARK },
];
const WALLS = [[[4307, -2555.5], [4317, -2559], [4319, -2552], [4332.5, -2556], [4330, -2566], [4430, -2599]]], HIGH = 5.5;
const RIVER = [[3966.6, -2760.6], [3967.5, -2754], [3981.7, -2755], [3984.4, -2701], [4013.7, -2703.6], [4014.6, -2695.5]]; // the pipe bridge over Säveån

export default {
  name: 'savenas-heat',
  order: 13, // before the outskirts ask what stands here, and beside the houses of eastern-estates.js
  async init(ctx) {
    if (!ctx.outskirtsComing) return; // no ground there
    const { kit, mat, circle } = await createSites(ctx, 'savenas-heat', { closed: true });
    let stands = true;
    const mine = new Set(), solid = (ring) => {
      const house = { r: [ring.map((v, i) => Math.round(v * (i % 2 ? -10 : 10)))], h: 80 }; // as in buildings.json
      mine.add(house); ctx.addCollider(Float64Array.from(ring), 'building', house);
    };
    ctx.addPassRule((x, z, c) => !stands && mine.has(c.data));
    for (const [x, z, r] of [[...AT, CHIMNEY.r], ...TANKS.map((t) => [...t, 3])]) solid([...circle(x, z, r)]);
    for (const [a, b] of LYING) solid(strip(a, b, 1.5).flat());
    for (const line of WALLS) for (let i = 1; i < line.length; i++) solid(strip(line[i - 1], line[i], 0.3).flat());
    for (const { from, to, half } of HEAPS) solid(strip(from, to, half * 0.7).flat());
    ctx.later('savenas-heat', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      stands = !!ctx.terrain?.beyond;
      if (!stands) throw new Error('no ground beyond the map');
      const base = ctx.heightAt(...AT), parts = kit.parts();
      plant(parts, (x, z) => ctx.heightAt(x, z) - base, (x, z) => solid([...circle(x, z, 0.5)]));
      const mesh = new THREE.Mesh(parts.merge(), mat);
      mesh.name = 'savenas-heat';
      mesh.position.set(AT[0], base, AT[1]);
      mesh.castShadow = mesh.receiveShadow = true;
      await add(slim(mesh));
    }, { standard: true });
  },
};

/** The four corners of a strip `half` metres to either side of the line from a to b. */
export function strip(a, b, half) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = (-(b[1] - a[1]) / l) * half, v = ((b[0] - a[0]) / l) * half;
  return [[a[0] + u, a[1] + v], [b[0] + u, b[1] + v], [b[0] - u, b[1] - v], [a[0] - u, a[1] - v]];
}

/** `ground(x, z)`: its height there above the foot of the chimney; `post(x, z)`: something to ride into. */
function plant(p, ground, post) {
  const from = ([x, z], y) => [x - AT[0], y, z - AT[1]], onGround = (at, y = 0) => from(at, ground(...at) + y), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  /** A box from a to b with upright sides, `w` wide and `h` high round that line. */
  const gallery = (a, b, w, h, hex) => {
    const way = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)), l = way.length(), side = new THREE.Vector3(way.z, 0, -way.x).normalize(), up = way.normalize().clone().cross(side);
    p.add(new THREE.BoxGeometry(w, h, l), hex, new THREE.Matrix4().makeBasis(side, up, way).setPosition(...mix(a, b, 0.5)));
  };
  const rod = (a, b, r, hex = STEEL, n = 5) => p.limb(a, b, r, r, hex, n);
  const pipe = (points, r, hex = DUCT) => points.forEach((q, i) => { if (i) rod(points[i - 1], q, r, hex, 10); if (i && i < points.length - 1) p.ball(r, hex, ...q); });
  /** Two legs with cross bars under `top`, spread across the line whose direction is [u, v]. */
  const trestle = (top, [u, v]) => {
    const legs = [-1, 1].map((s) => { const at = [top[0] + AT[0] - v * s * (1.2 + top[1] * 0.09), top[2] + AT[1] + u * s * (1.2 + top[1] * 0.09)]; return [onGround(at, -0.3), [top[0] - v * s * 1.2, top[1], top[2] + u * s * 1.2]]; });
    for (const [a, b] of legs) { rod(a, b, 0.17); p.box(1.2, 0.6, 1.2, CONCRETE, a[0], a[1] + 0.4, a[2]); post(a[0] + AT[0], a[2] + AT[1]); }
    const n = Math.max(1, Math.round(top[1] / 5));
    for (let i = 0; i < n; i++) { rod(mix(...legs[0], i / n), mix(...legs[1], (i + 1) / n), 0.09); rod(mix(...legs[1], i / n), mix(...legs[0], (i + 1) / n), 0.09); }
  };

  // The chimney: a blue shaft with platforms round it, five flues that rise out of its top
  p.cyl(CHIMNEY.r, CHIMNEY.r, CHIMNEY.shaft + 1, 24, BLUE, 0, CHIMNEY.shaft / 2 - 0.5, 0);
  for (const y of [32, 64, CHIMNEY.shaft - 1.6]) { p.cyl(CHIMNEY.r + 0.9, CHIMNEY.r + 0.9, 0.12, 20, STEEL, 0, y, 0); p.cyl(CHIMNEY.r + 0.9, CHIMNEY.r + 0.9, 0.08, 20, STEEL, 0, y + 1.1, 0); }
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; p.cyl(0.72, 0.72, CHIMNEY.top - CHIMNEY.shaft + 1, 10, DARK, Math.cos(a) * 1.7, (CHIMNEY.top + CHIMNEY.shaft) / 2, Math.sin(a) * 1.7); }

  // The conveyors: up from the stores to the tower, and over the road into the boiler house
  const foot = onGround(FOOT, 2.6), head = from(TOWER, 21.5), end = from([4069.5, -2555.7], 24.6);
  gallery(foot, head, 3, 2.8, BLUE); gallery(from(TOWER, 22.5), end, 3, 2.8, BLUE);
  const along = ([x0, , z0], [x1, , z1]) => { const l = Math.hypot(x1 - x0, z1 - z0); return [(x1 - x0) / l, (z1 - z0) / l]; };
  for (const t of [0.35, 0.58, 0.8]) { const q = mix(foot, head, t); trestle([q[0], q[1] - 1.4, q[2]], along(foot, head)); }
  for (const t of [0.24, 0.5]) { const q = mix(from(TOWER, 22.5), end, t); trestle([q[0], q[1] - 1.4, q[2]], along(head, end)); }
  const [tx, , tz] = from(TOWER, 0), low = ground(...TOWER);
  p.box(5.4, 5.8, 5.4, DEEP, tx, 21.8, tz); p.box(5, 5, 5, DEEP, end[0], 24.8, end[2]); // the tower's room, and the one on the roof of the boiler house where the chips fall in
  for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    rod([tx + u * 2.4, low - 0.3, tz + v * 2.4], [tx + u * 2.4, 19, tz + v * 2.4], 0.2); post(TOWER[0] + u * 2.4, TOWER[1] + v * 2.4);
    for (let i = 0; i < 4; i++) { const y0 = low + ((19 - low) * i) / 4, y1 = low + ((19 - low) * (i + 1)) / 4, [s, t] = [-v, u]; rod([tx + u * 2.4, y0, tz + v * 2.4], [tx + s * 2.4, y1, tz + t * 2.4], 0.09); rod([tx + u * 2.4, y1, tz + v * 2.4], [tx + s * 2.4, y1, tz + t * 2.4], 0.09); }
  }

  // Roofs of the round stores: a cone with ribs, a cabin on top, a gallery from one to the other and one to the hall
  const tops = STORES.map((at) => {
    const [x, y, z] = onGround(at, WALL);
    p.lathe([[ROUND + 0.3, -0.3], [ROUND + 0.3, 0.1], [1.4, 4.4]], 32, PALE, x, y, z);
    for (let i = 0; i < 16; i++) { const c = Math.cos((i / 8) * Math.PI), s = Math.sin((i / 8) * Math.PI); rod([x + c * ROUND, y + 0.25, z + s * ROUND], [x + c * 1.4, y + 4.5, z + s * 1.4], 0.09, RIB, 4); }
    p.box(4, 3, 4, DEEP, x, y + 5.4, z);
    return [x, y + 5.6, z];
  });
  gallery(...tops, 2.8, 2.4, BLUE);
  const hall = onGround([4266, -2536.5], 13.5), side = onGround([4231, -2523.5], 11.5);
  gallery(side, hall, 1.8, 1.8, SHEET); rod([side[0], side[1] - 12, side[2]], side, 0.25);

  // Two tanks by the road, and three lying ones in the yard
  for (const at of TANKS) { const [x, y, z] = onGround(at); p.cyl(3, 3, 11.5, 20, TANK, x, y + 5.45, z); p.cyl(0.4, 3.05, 0.7, 20, TANK, x, y + 11.55, z); }
  for (const line of LYING) {
    const [a, b] = line.map((at) => onGround(at, 2.5));
    rod(a, b, 1.5, DUCT, 14); p.ball(1.5, DUCT, ...a); p.ball(1.5, DUCT, ...b);
    for (const t of [0.2, 0.8]) { const q = mix(a, b, t); p.box(2.4, 1.8, 0.5, CONCRETE, q[0], q[1] - 1.6, q[2]); }
  }

  // Ducts for the smoke, on the roofs and along the walls
  const main = [[4055.5, -2523.7, 17], [4066.5, -2531.5, 17], [4068.4, -2518, 17], [4073.2, -2518, 17]], west = [[4029.5, -2531, 9], [4030, -2521.6, 9], [4036, -2512.9, 9.5], [4047, -2517, 10.5], [4052, -2510.9, 10.5]];
  pipe(main.map(([x, z, y]) => from([x, z], y)), 1.3); pipe(west.map(([x, z, y]) => from([x, z], y)), 1.05);
  for (const line of [[[4107.6, -2586.5, 18.6], [4107.6, -2586.5, 20.6], [4116.7, -2591.7, 20.6], [4115, -2601.9, 20.6]], [[4116.7, -2591.7, 20.6], [4119.5, -2608, 20.6], [4119.5, -2608, 16]], [[4110, -2600.8, 14], [4094.6, -2593, 14], [4094.6, -2587, 14], [4099.8, -2577, 14], [4099.8, -2577, 0]]]) pipe(line.map(([x, z, y]) => from([x, z], y)), 0.95);

  // District heating: two pipes on a truss across the river
  const high = RIVER.map((at, i) => onGround(at, i === 0 ? -0.5 : 0)), level = Math.max(...high.map((q) => q[1])) + 3.2;
  for (const s of [-0.65, 0.65]) pipe(high.map(([x, y, z], i) => [x + s, i ? level : y, z + s * 0.4]), 0.45, RIB);
  const [n, m] = [2, 3].map((i) => [high[i][0], level - 0.7, high[i][2]]);
  for (const s of [-1.3, 1.3]) for (let i = 0; i < 12; i++) {
    const a = mix(n, m, i / 12), b = mix(n, m, (i + 1) / 12), lift = i % 2 ? [1.9, 0] : [0, 1.9];
    rod([a[0] + s, a[1], a[2]], [b[0] + s, b[1], b[2]], 0.09); rod([a[0] + s, a[1] + 1.9, a[2]], [b[0] + s, b[1] + 1.9, b[2]], 0.09); rod([a[0] + s, a[1] + lift[0], a[2]], [b[0] + s, b[1] + lift[1], b[2]], 0.07);
  }
  for (const at of [RIVER[2], RIVER[3], [3999, -2702.4]]) { const [x, y, z] = onGround(at, -0.4); for (const s of [-1.2, 1.2]) rod([x + s, y, z], [x + s, level - 0.6, z], 0.16); p.box(3.4, 0.25, 0.4, STEEL, x, level - 0.65, z); }

  // The yard of chips: a blue wall along the road, and the heaps
  for (const line of WALLS) for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.ceil(l / 12);
    for (let j = 0; j < k; j++) { const [q, r] = [j / k, (j + 1) / k].map((t) => { const at = mix(a, b, t); return onGround(at, HIGH / 2 - 0.4); }); gallery(q, r, 0.35, HIGH + 0.8, BLUE); }
  }
  for (const heap of HEAPS) pile(p, heap, onGround);
}

/** A long heap in humps, as the loader leaves it, on the ground as it is; `skin`: its two colours, in streaks down the side. */
function pile(p, { from: a, to: b, half, high, skin }, onGround) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], AROUND = 96, UP = 12;
  const wave = (x, k) => Math.sin(x * 0.9 + k * 0.5) + 0.6 * Math.sin(x * 2.3 - k * 0.8); // x: metres along the ridge and round the ends
  const pos = [], round = 2 * Math.PI * half * 0.5, length = 2 * l + round;
  for (let k = 0; k <= UP; k++) for (let i = 0; i < AROUND; i++) { // i round it, k from the foot (0) to the ridge (UP)
    const at = (i / AROUND) * length, end = at < l ? 0 : at < l + round / 2 ? (at - l) / (round / 2) : at < 2 * l + round / 2 ? 1 : 1 + (at - 2 * l - round / 2) / (round / 2);
    const s = at < l ? at : at < l + round / 2 ? l : at < 2 * l + round / 2 ? 2 * l + round / 2 - at : 0, t = end * Math.PI - Math.PI / 2; // place on the ridge, and the way down from it
    const along = s + Math.cos(t) * 4, up = k / UP, out = half * (1 - up) * (1 + 0.09 * wave(at, k * 0.3)), hump = 0.86 + 0.1 * Math.sin(s * 0.75) + 0.05 * Math.sin(s * 1.9);
    const spot = [a[0] + u[0] * (s + Math.cos(t) * out) - u[1] * Math.sin(t) * out, a[1] + u[1] * (s + Math.cos(t) * out) + u[0] * Math.sin(t) * out];
    pos.push(...onGround(spot, k ? high * up ** 0.9 * hump * (1 + 0.035 * wave(along * 1.7, k)) : -0.4));
  }
  const index = [], patches = skin.map(() => []);
  for (let k = 0; k < UP; k++) for (let i = 0; i < AROUND; i++) {
    const j = (i + 1) % AROUND, [q, r, s, t] = [[i, k], [j, k], [j, k + 1], [i, k + 1]].map(([n, m]) => m * AROUND + n), face = [q, s, r, q, t, s];
    index.push(...face);
    patches[wave(i * 1.3, 0) > 0.2 ? 1 : 0].push(...face);
  }
  const whole = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setIndex(index);
  whole.computeVertexNormals(); // round, not in facets, also from one patch to the next
  patches.forEach((faces, i) => { if (faces.length) p.add(whole.clone().setIndex(faces), skin[i]); });
}
