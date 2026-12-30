// The old slipway at Lindholmen and the shore below it: a field of worn concrete strips between flat rusty rails, a heavy concrete beam along its
// western side, loose boulders down to the water and the stumps of a pier. Outlines, stumps and stretches of stone are read off the city's aerial
// photo of 2025 (0.05 m a pixel), the rest off a photo (docs/reference/lindholmen-dock-slipway.md); the height of the beam is the city's survey's.
// How far apart the rails lie, how high the stumps stand and the size of the stones are guesses.
import { pointInRing } from '../core/geo.js';
import { atSlopeTop, noBerthHere, oldSlopeFloor, onOldSlope } from './eriksberg-slipway.js';

const TOP = 0.05, ROW = 1.2, RAIL = 0.11, PIECE = 4.2;           // m: above the ground; from rail to rail; a rail's width; pieces small enough to follow the ground
const BEAM = { wide: 1.2, high: 0.7, under: 0.2, block: 3.2 };   // it rests on blocks so far apart, and one sees under it
const KERB = 0.3;                                                // m, height of the low edges on the other sides
const REACH = 2.7;                                               // m the stones reach out into the water
const SPREAD = 0.62;                                             // m between two stones
const BAY = -1887;                                               // x of the pier between the two shores

/** Corners as [x, z], from [east, north]. */
const at = (...p) => p.map(([e, n]) => [e, -n]);
const [NW, SW, NE, SE] = at([-1915.7, -388.5], [-1914.1, -421.2], [-1896.3, -387.4], [-1893.3, -419.5]);
const NORTH = at([-1903.2, -379.5], [-1903.2, -387.8], [-1897.2, -379.5], [-1896.3, -387.4]); // the strip beside the fenced yard: west side, east side
const BEAM_LINE = at([-1916.5, -388.4], [-1914.8, -421.1]);
const KERBS = [at([-1914, -421.5], [-1905.7, -420.7]), at([-1903.6, -420.5], [-1893.2, -419.8]), at([-1892.9, -419.6], [-1895.3, -391.8]), at([-1895.3, -391.8], [-1896.1, -385.4]), at([-1896.1, -385.4], [-1896.9, -378.8])];
/** The stumps of the pier, 1.3 m wide. */
const STUMPS = at([-1938.6, -450.4], [-1934, -448], [-1950.8, -459], [-1943.3, -456.8], [-1939, -456.4], [-1933.2, -456.1], [-1949, -465.4], [-1942.8, -464.8], [-1938.2, -464.5], [-1932.6, -464], [-1948.3, -473.5], [-1942.1, -473], [-1937.7, -470.5], [-1932, -470.1]);
/** Where loose stones lie: from and to, x. Between them stand short walls. */
const STONES = [[-1976.5, -1958], [-1950.1, -1922.5], [-1915.9, -1893.3], [-1881.8, -1777]];
const AROUND = at([-1918.7, -387.2], [-1904.2, -386.4], [-1904.2, -378.6], [-1896.2, -378.6], [-1891.7, -420.8], [-1914.6, -422.4], [-1915.2, -421.2]).flat();

/** Is this spot on a slipway, here or at Eriksberg? No invented beds, trees or grass there, and the walls round it are drawn here. */
export const onSlipway = (x, z) => (x > -1919 && x < -1891 && z > 378 && z < 423 && pointInRing(x, z, AROUND)) || onOldSlope(x, z) || atSlopeTop(x, z);
const FIELD = [[NW, SW, SE, NE].flat(), [NORTH[0], NORTH[1], NORTH[3], NORTH[2]].flat()];
/** How far the concrete of a slipway lies above ctx.heightAt here, or 0. */
export const slipwayFloor = (x, z) => (x > -1919 && x < -1891 && z > 378 && z < 423 && FIELD.some((r) => pointInRing(x, z, r)) ? TOP : oldSlopeFloor(x, z));
/** Do loose stones lie on the shore here (the middle of a piece of it)? */
export const stonesAt = (x, z) => z > 426 && z < 484 && STONES.some(([a, b]) => x > a && x < b);
/** Nobody moors by the stones or among the stumps. */
export const noBerth = (x, z) => (x > -1990 && x < -1770 && z > 420 && z < 500) || noBerthHere(x, z);
/** What the bike cannot ride through: the beam. */
export const BEAM_RING = (() => {
  const [[ax, az], [bx, bz]] = BEAM_LINE, l = Math.hypot(bx - ax, bz - az), p = ((bz - az) / l) * BEAM.wide / 2, q = (-(bx - ax) / l) * BEAM.wide / 2;
  return [ax + p, az + q, bx + p, bz + q, bx - p, bz - q, ax - p, az - q];
})();

/** The low edges, for ctx.posts: they stop a wheel, not the camera. half: from the middle to an end. */
export const KERB_ITEMS = KERBS.map(([[ax, az], [bx, bz]]) => ({ x: (ax + bx) / 2, z: (az + bz) / 2, rot: 0, half: [(bx - ax) / 2, (bz - az) / 2] }));

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** A long box from a to b, w wide, between two heights above the ground. */
export function bar(structure, ground, a, b, w, low, high, colour) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / PIECE)), p = ((b[1] - a[1]) / l) * w / 2, q = (-(b[0] - a[0]) / l) * w / 2;
  const row = (i) => { const [x, z] = mix(a, b, i / n), g = ground(x, z); return [[x + p, g + low, z + q], [x + p, g + high, z + q], [x - p, g + high, z - q], [x - p, g + low, z - q]]; };
  const quad = (...c) => structure.quad(...c.flat(), colour);
  let last = row(0);
  quad(...last);
  for (let i = 1; i <= n; i++) {
    const next = row(i);
    for (let k = 0; k < (low > 0 ? 4 : 3); k++) quad(last[k], next[k], next[(k + 1) % 4], last[(k + 1) % 4]);
    last = next;
  }
  quad(...last);
}

/** ground(x, z): height of the ground; water: that of the river; foot: how deep the stumps go. */
export function drawSlipway(structure, ground, water, foot) {
  const flat = (a, b, c, d, up, colour) => { structure.quad(...[a, b, c, d].flatMap(([x, z]) => [x, ground(x, z) + TOP + up, z]), colour); };
  for (const [w0, w1, e0, e1] of [[NW, SW, NE, SE], NORTH]) {
    const rows = Math.round(Math.hypot(w1[0] - w0[0], w1[1] - w0[1]) / ROW), n = Math.max(1, Math.round(Math.hypot(e0[0] - w0[0], e0[1] - w0[1]) / PIECE));
    const spot = (s, t) => mix(mix(w0, w1, s), mix(e0, e1, s), t);
    for (let r = 0; r < rows; r++) {
      const share = RAIL / ROW, [s0, s1, s2] = [r / rows, (r + 1 - share) / rows, (r + 1) / rows];
      for (let i = 0; i < n; i++) {
        const [t0, t1] = [i / n, (i + 1) / n], luck = hash(r, i, 1), moss = luck < 0.45 ? (0.05 + 0.2 * luck) / ROW / rows : 0; // in the joint beside the rail
        flat(spot(s0, t0), spot(s0, t1), spot(s1 - moss, t1), spot(s1 - moss, t0), 0, hash(r, i, 2) < 0.3 ? 'worn' : 'slip');
        if (moss) flat(spot(s1 - moss, t0), spot(s1 - moss, t1), spot(s1, t1), spot(s1, t0), 0.005, 'moss');
        flat(spot(s1, t0), spot(s1, t1), spot(s2, t1), spot(s2, t0), 0.012, 'old-rust');
      }
    }
  }
  // The beam on its blocks, with a rail of pipes on top.
  const [a, b] = BEAM_LINE, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / BEAM.block), high = (p, h) => [p[0], ground(...p) + h, p[1]];
  bar(structure, ground, a, b, BEAM.wide, BEAM.under, BEAM.high, 'slip');
  for (let i = 0; i <= n; i++) {
    const p = mix(a, b, (i + 0.1) / (n + 0.2)), q = mix(a, b, (i + 0.1 + 0.55 / BEAM.block) / (n + 0.2));
    bar(structure, ground, p, q, BEAM.wide - 0.2, 0, BEAM.under + 0.02, 'slip');
    structure.beam(high(p, BEAM.high), high(p, BEAM.high + 1), 0.024, 0.024, 'iron');
    if (i < n) for (const h of [0.5, 1]) structure.beam(high(p, BEAM.high + h), high(mix(a, b, (i + 1.1) / (n + 0.2)), BEAM.high + h), 0.024, 0.024, 'iron');
  }
  for (const [c, d] of KERBS) bar(structure, ground, c, d, 0.3, 0, KERB, 'slip');
  for (const [i, [x, z]] of STUMPS.entries()) {
    const r = 0.65, y = water + 0.95 + 0.3 * hash(i, 1, 3), c = [[-r, -r], [r, -r], [r, r], [-r, r]].map(([u, v]) => [x + u, z + v]);
    for (let k = 0; k < 4; k++) { const [p, q] = [c[k], c[(k + 1) % 4]]; structure.quad(p[0], foot, p[1], q[0], foot, q[1], q[0], y, q[1], p[0], y, p[1], 'pier'); }
    structure.quad(...c.flatMap(([u, v]) => [u, y, v]), 'pier');
  }
}

/**
 * One piece of shore from a to b ([x, z]) with loose stones. p, q: away from the water at both ends, as long as a mitre asks for. walls: whether a wall
 * begins at a and at b; coping: [how far it reaches out over the water, how far in, its height]. stones: the list they go into, as [x, y, z, size, luck].
 */
export function drawStones(structure, stones, a, b, p, q, ground, foot, walls, coping) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 2.5)), low = foot + 0.05;
  // o: m out from the edge; the inner end goes in under the walk
  const down = (t, o) => { const [x, z] = mix(a, b, t), [u, v] = mix(p, q, t), g = ground(x + u * 0.4, z + v * 0.4) + (o < 0 ? -0.12 : 0.03); return [x - u * o, g + (low - g) * Math.max(0, o / REACH) ** 0.85, z - v * o]; };
  const outs = [-0.5, 0, 0.9, 1.8, REACH];
  for (let i = 0; i < n; i++) for (let k = 1; k < outs.length; k++) structure.quad(...down(i / n, outs[k]), ...down((i + 1) / n, outs[k]), ...down((i + 1) / n, outs[k - 1]), ...down(i / n, outs[k - 1]), 'riprap');
  for (const [on, c, v, t] of [[walls[0], a, p, 0], [walls[1], b, q, 1]]) if (on) { // the end of the slope, and of the wall beside it
    for (let k = 1; k < outs.length; k++) { const e = down(t, outs[k]), f = down(t, outs[k - 1]); structure.quad(e[0], foot, e[2], f[0], foot, f[2], ...f, ...e, 'riprap'); }
    const [o, i, y] = coping, P = (d, h) => [c[0] - v[0] * d, h, c[1] - v[1] * d];
    structure.quad(...P(o, foot), ...P(-i, foot), ...P(-i, y), ...P(o, y), 'granite');
  }
  const many = Math.max(1, Math.round(l / SPREAD)), rows = Math.round((REACH + 0.2) / SPREAD);
  for (let i = 0; i < many; i++) for (let k = 0; k < rows; k++) {
    const h = (j) => hash(a[0] + i, a[1] + k * 7, j), t = (i + 0.15 + 0.7 * h(4)) / many, o = -0.3 + (k + 0.8 * h(5)) * SPREAD;
    if (h(6) < 0.12) continue;
    const [x, y, z] = down(t, Math.max(0, o)), size = 0.2 + 0.26 * h(7) ** 1.6 + (h(8) > 0.95 ? 0.2 : 0);
    stones.push([x, y + size * 0.12, z, size, h(9)]);
  }
}

/** A stone with broken faces, about 1 m in half its length. kind: what stoneMaterial() is told it is made of. */
function boulder(THREE, kind) {
  const round = new THREE.DodecahedronGeometry(1, 0).attributes.position, corners = new Map(), p = new THREE.Vector3(), pos = new Float32Array(round.count * 3), col = new Float32Array(round.count * 4);
  for (let i = 0; i < round.count; i++) {
    const key = p.fromBufferAttribute(round, i).toArray().map((v) => Math.round(v * 4)).join(); // a corner belongs to several faces and moves with all of them
    if (!corners.has(key)) {
      const n = corners.size, most = Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)), r = (0.85 + 0.2 * hash(n, 1, 11)) * (0.72 / most) ** 0.45; // squarer than a ball: a block
      corners.set(key, [p.x * r, p.y * r * 0.74, p.z * r * 0.84]);
    }
    pos.set(corners.get(key), 3 * i);
    col.set([0.235, 0.25, 0.26, kind], 4 * i);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 4));
  g.computeVertexNormals();
  return g;
}

/** The loose stones of drawStones() and of frihamnen-shore.js, in one mesh for each side of the bay, one each for Eriksberg, Frihamnen and Sannegårdshamnen. The last number of a stone: how pale. */
export function boulders(THREE, stones, material, kind) {
  const shape = boulder(THREE, kind), m = new THREE.Matrix4(), turn = new THREE.Quaternion(), way = new THREE.Euler(), pos = new THREE.Vector3(), size = new THREE.Vector3(), tint = new THREE.Color();
  const place = (s) => (s[0] < -3000 ? 0 : s[2] < -900 ? 1 : s[0] < -2200 ? 4 : s[0] < BAY ? 2 : 3);
  return [0, 1, 2, 3, 4].map((k) => stones.filter((s) => place(s) === k)).map((list) => {
    const mesh = new THREE.InstancedMesh(shape, material, list.length);
    list.forEach(([x, y, z, s, luck, pale = 1], i) => {
      way.set(0.5 * (hash(i, 1, 21) - 0.5), 6.283 * hash(i, 2, 21), 0.5 * (hash(i, 3, 21) - 0.5));
      mesh.setMatrixAt(i, m.compose(pos.set(x, y, z), turn.setFromEuler(way), size.set(s, s * (0.8 + 0.4 * hash(i, 4, 21)), s)));
      const k = (0.6 + 0.6 * luck) * pale;
      mesh.setColorAt(i, tint.setRGB(k * (1 + 0.08 * hash(i, 5, 21)), k, k * 0.98));
    });
    mesh.name = 'shore-stones'; mesh.receiveShadow = true; mesh.userData.maxDist = 260;
    return mesh;
  });
}
