// The amusement park's tower, 116 m high: a slim steel shaft in the open middle of a round roof, an eight-sided crown that widens upwards, a mast. A ring
// of 36 seats is hoisted to the crown by a collar, falls, and is braked near the ground; the collar comes down to fetch it. Place and widths are read off
// the city's aerial photo, the shape off photos of 2011 and 2014, the heights, the ride of 100 s and the 110 km/h off the park's own encyclopedia.
// Guesses: how the 116 m divide into shaft, crown and mast, and the pauses.
import { paint } from '../../core/landmark-kit.js';
import { parkOpen } from './wheel-people.js';

const TOWER = { x: 1425.9, z: 1319.7, r: 1.55 };
const CROWN = { y0: 92.5, y1: 102, low: 2.9, high: 5.2 }, SHEET = 8; // m; the crown's sides
const HIGH = 86, LOW = 1.6, COLLAR = 2.6; // m: the seats at the top and at rest, and the collar above them
const LOAD = 25, RISE = 100, HOLD = 4, FALL = 30.6, SOFT = 2, BRAKED = 11, REST = 5, FETCH = 45; // s and m/s; BRAKED: m above the ground where the brakes let go
const G = 9.81, FREE = FALL / G, BRAKES = HIGH - FALL ** 2 / (2 * G), SLOW = (FALL ** 2 - SOFT ** 2) / (2 * (BRAKES - BRAKED)), STOP = (FALL - SOFT) / SLOW; // s, m, m/s², s
const CYCLE = LOAD + RISE + HOLD + REST + FETCH;

const flat = (hex) => paint(hex, 0), smooth = (hex) => paint(hex, 'smooth');
const SHAFT = flat('#d3d6d5'), SEAM = flat('#b9bdbc'), RAIL = flat('#33383a'), PANEL = flat('#c3cacd'), JOINT = flat('#aab2b6'), BAR = flat('#eef0ef'), EDGE = flat('#50575b'), BELLY = flat('#a5a8a3');
const DECK = flat('#8f9595'), MAST = flat('#dfe2e1'), IRON = flat('#262b2c'), FRAME = flat('#59656a'), YELLOW = flat('#d9a21c'), WARNING = paint('#8a2a20', 'glass'), SKIN = smooth('#c99b7c');
const SHIRTS = ['#26324a', '#8a423c', '#dcd8cf', '#3d5240', '#8b9dab', '#a08560'].map(smooth), TROUSERS = ['#2b3a55', '#3b3a38', '#6b6256'].map(smooth), HAIR = ['#33241b', '#6d4a2f', '#b58d57'].map(smooth);

/** How high the seats and the collar hang, `t` seconds into the ride. */
function rideAt(t) {
  t %= CYCLE;
  if (t < LOAD) return [LOW, LOW + COLLAR];
  const up = Math.min(1, (t - LOAD) / RISE), y = LOW + (HIGH - LOW) * up, f = t - LOAD - RISE - HOLD;
  if (f <= 0) return [y, y + COLLAR];
  const b = f - FREE, seats = b < 0 ? HIGH - G * f * f / 2 : b < STOP ? BRAKES - FALL * b + SLOW * b * b / 2 : Math.max(LOW, BRAKED - SOFT * (b - STOP));
  return [seats, COLLAR + HIGH + (LOW - HIGH) * Math.min(1, Math.max(0, f - REST) / FETCH)];
}

const around = (n, r, turn = 0) => Array.from({ length: n }, (_, i) => { const a = ((i + turn) / n) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r]; });
const ringOf = (p, points, y, r, hex, sides) => points.forEach(([x, z], i) => { const [u, w] = points[(i + 1) % points.length]; p.limb([x, y, z], [u, y, w], r, r, hex, sides); });

function buildTower(THREE, p, drop) {
  const { y0, y1, low, high } = CROWN, { r } = TOWER;
  p.cyl(r, r, y0 + drop + 1, 28, SHAFT, 0, (y0 - drop - 1) / 2, 0);
  for (let y = 7; y < y0; y += 7) p.cyl(r + 0.015, r + 0.015, 0.09, 28, SEAM, 0, y, 0);
  for (const [x, z] of around(3, 1)) { // toothed rails of the brakes
    const turn = new THREE.Matrix4().makeRotationY(-Math.atan2(z, x));
    p.add(new THREE.BoxGeometry(0.16, y0, 0.2), RAIL, turn.clone().setPosition(x * (r + 0.07), y0 / 2, z * (r + 0.07)));
    for (let y = 0.8; y < y0 - 1; y += 1.5) p.add(new THREE.BoxGeometry(0.16, 0.5, 0.34), RAIL, turn.clone().setPosition(x * (r + 0.19), y, z * (r + 0.19)));
  }
  const foot = around(SHEET, low, 0.5), top = around(SHEET, high, 0.5), at = (k, out = 1) => around(SHEET, (low + (high - low) * k) * out, 0.5), up = (k) => y0 + (y1 - y0) * k;
  p.walls(foot, y0, y1, PANEL, top);
  p.prism(foot, y0 - 0.12, y0, BELLY, BELLY);
  for (const k of [0.27, 0.52, 0.77]) ringOf(p, at(k, 1.002), up(k), 0.03, JOINT, 4);
  foot.forEach((a, i) => p.limb([a[0], y0, a[1]], [top[i][0], y1, top[i][1]], 0.17, 0.17, BAR, 6));
  ringOf(p, foot, y0, 0.1, BAR, 6); ringOf(p, top, y1, 0.13, EDGE, 6);
  // The top is an open frame over a sunken deck.
  p.prism(at(0.985, 0.99), y1, y1 + 0.02, DECK, DECK);
  for (const [x, z] of top) p.limb([x, y1 + 0.1, z], [x * 0.28, y1 + 0.75, z * 0.28], 0.08, 0.08, BAR, 5);
  ringOf(p, around(SHEET, high * 0.62, 0.5), y1 + 0.45, 0.06, BAR, 5);
  p.cyl(1.3, 1.45, 1.6, 20, MAST, 0, y1 + 0.8, 0);
  for (const [a, b, w] of [[1.6, 4, 0.52], [4, 8.8, 0.34], [8.8, 12.6, 0.2], [12.6, 14, 0.07]]) p.cyl(w * 0.92, w, b - a, 12, MAST, 0, y1 + (a + b) / 2, 0);
  for (const [x, z] of around(4, high * 0.96, 0.5)) p.box(0.4, 0.5, 0.4, WARNING, x, y1 + 0.3, z);
  p.box(0.5, 0.6, 0.5, WARNING, 0, y1 + 13.2, 0);
}

/** The ring of seats, y = 0 at the sitters' hips. */
function buildSeats(p, folk) {
  const outer = around(36, 4.2, 0.5), inner = around(18, 1.95);
  ringOf(p, outer, 0.1, 0.1, IRON, 6); ringOf(p, inner, 0.1, 0.1, IRON, 5); ringOf(p, inner, 1.5, 0.08, IRON, 5);
  inner.forEach(([x, z], i) => {
    const k = 4.2 / 1.95;
    p.limb([x, 1.5, z], [x * k, 0.1, z * k], 0.05, 0.05, IRON, 4); p.limb([x, 0.1, z], [x * k, 0.1, z * k], 0.05, 0.05, IRON, 4);
    if (i % 2) p.limb([x, 0.1, z], [x, 1.5, z], 0.07, 0.07, IRON, 4);
  });
  around(36, 1).forEach(([x, z], i) => {
    const turn = Math.atan2(x, z), put = (to, w, h, d, hex, r, y, side = 0) => to.turned(w, h, d, hex, x * r + z * side, y, z * r - x * side, turn);
    put(p, 0.46, 0.95, 0.14, IRON, 4.36, 0.42); put(p, 0.44, 0.1, 0.42, IRON, 4.6, -0.08);
    put(p, 0.3, 0.09, 0.1, YELLOW, 4.86, 0.2);
    for (const s of [-0.14, 0.14]) { put(p, 0.07, 0.5, 0.08, IRON, 4.74, 0.47, s); put(folk, 0.13, 0.14, 0.42, TROUSERS[i % 3], 4.7, 0.04, s * 0.7); put(folk, 0.12, 0.44, 0.13, TROUSERS[i % 3], 4.92, -0.24, s * 0.7); }
    put(folk, 0.36, 0.5, 0.2, SHIRTS[(i * 5 + (i >> 2)) % 6], 4.54, 0.34); put(folk, 0.17, 0.21, 0.19, SKIN, 4.55, 0.72); put(folk, 0.19, 0.12, 0.21, HAIR[(i * 7) % 3], 4.53, 0.8);
  });
}

/** The collar that hoists them: a round platform with a railing, and motors under it. */
function buildCollar(p) {
  const rim = around(12, 3), hub = around(12, 1.85);
  p.lathe([[1.75, 0], [3, 0], [3, 0.1], [1.75, 0.1], [1.75, 0]], 24, FRAME, 0, 0, 0);
  for (const y of [0.6, 1.1]) ringOf(p, rim, y, 0.03, FRAME, 4);
  rim.forEach(([x, z], i) => { p.limb([x, 0.1, z], [x, 1.1, z], 0.03, 0.03, FRAME, 4); p.limb([x, 0, z], [hub[i][0], -1.1, hub[i][1]], 0.05, 0.05, FRAME, 4); });
  around(6, 2.3, 0.25).forEach(([x, z]) => p.turned(0.6, 0.9, 0.5, IRON, x, -0.5, z, Math.atan2(x, z)));
  ringOf(p, hub, -1.1, 0.09, IRON, 5);
}

/** `sites`: what createSites() returned. */
export function addParkTower(ctx, { kit, mat, site, solid }) {
  const { THREE } = ctx, { x, z, r } = TOWER;
  const base = site('Park tower', x, z, 0, solid(x, z, r + 0.4, 12), (p, drop) => buildTower(THREE, p, drop));
  const parts = () => {
    const p = kit.parts();
    p.turned = (w, h, d, hex, px, py, pz, turn) => p.add(new THREE.BoxGeometry(w, h, d), hex, new THREE.Matrix4().makeRotationY(turn).setPosition(px, py, pz));
    return p;
  };
  const seats = parts(), folk = parts(), collar = parts();
  buildSeats(seats, folk); buildCollar(collar);
  const [ring, people, hoist] = [seats, folk, collar].map((p) => { const m = new THREE.Mesh(p.merge(), mat); m.castShadow = m.receiveShadow = true; return m; });
  ring.add(people); base.add(ring, hoist);
  let t = LOAD + 20, open = true;
  ctx.sky?.onChange((sky) => { open = parkOpen(sky); });
  const move = (dt) => {
    if (open || t % CYCLE > LOAD) t += dt; // after closing it ends its ride and stays down
    [ring.position.y, hoist.position.y] = rideAt(t);
    people.visible = open || t % CYCLE > LOAD;
  };
  move(0);
  ctx.onUpdate(move);
}
