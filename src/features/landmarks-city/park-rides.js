// The rides of the amusement park that turn on the spot: the chair swing under its striped roof, the tower that lifts twelve little aeroplanes, two with cars in
// clusters on long arms, a small one for children, and the flowers under the pavilion on the hill. Where they stand, how wide they are and how many arms they have is
// read off the city's aerial photo of 2025; how high the tower's arms hung then, off the city's survey. Guesses: heights, colours, speeds and the shapes of the cars. No real names, no logos.
import { paint } from '../../core/landmark-kit.js';
import { parkOpen } from './wheel-people.js';

const flat = (hex) => paint(hex, 0);
const DECK = flat('#a39c92'), WALL = flat('#8d8b84'), STEEL = flat('#9aa1a2'), WHITE = flat('#eceae2'), DARK = flat('#24282b'), RED = flat('#b8382f'), BLUE = flat('#5f93b8'), PALE = flat('#b9d2e0');
const CREAM = flat('#efe6cb'), GOLD = flat('#c9a045'), GREEN = flat('#2f6b52'), LEAF = flat('#5b7a55'), BARE = flat('#fdfdfd'), BULB = paint('#f4efdf', 42); // 42: small bulbs that glow at night
const SKIN = ['#efc8ad', '#d5a27c', '#a8744f'].map(flat), HAIR = ['#33241b', '#6d4a2f', '#b58d57'].map(flat), SHIRTS = ['#b9423a', '#dcd8cf', '#2f5f8f', '#d9a441', '#3d5240', '#574e62'].map(flat), TROUSERS = flat('#2b3a55');
const SEE = 600, SEE_FOLK = 260; // m: further off they stand still, and nobody sits in them

/** `deck`: radius, sides, what it is raised above the highest ground; `arms`: how many, how long to their ends, how high they start; `per`, `ring`: cars at the end of each, and how far from it; `bob`: m the ends
 * rise and sink; `lift`: m the whole goes up; `roll`: it turns over as it flies; `hang`: m of chain; `spin`, `twist`: turns a minute of the whole and of a cluster; `sit`: where the riders of a car sit, and
 * how large they are; `paints`: of the cars, by turns, over what is white in them. */
const PAIR = [[-0.25, 0.2, 0.18], [0.25, 0.2, 0.18]];
const RIDES = [
  { name: 'Park chair swing', x: 1590.5, z: 1568.7, house: [1588, 1568], deck: [8.8, 24, 0.12], arms: [24, 4.7, 6.1], hang: 4.4, spin: 11, base: swingBase, turning: canopy, seat: chair, sit: [[0, -4.34, 0]], paints: ['#ffffff'] },
  { name: 'Park aeroplanes', x: 1536.5, z: 1506.7, deck: [11.2, 8, 0], arms: [12, 7.4, 3.2], lift: 14, roll: 1, spin: 9, base: towerBase, turning: collar, arm: planeArm, seat: plane, sit: [[0, -0.25, 0.2]], paints: ['#ffffff'] },
  { name: 'Park clusters on the hill', x: 1500.3, z: 1529, house: [1500, 1529], deck: [9.3, 32, 0.2], arms: [4, 3.7, 0.85], per: 4, ring: 1.9, spin: 9, twist: 16, base: roundBase, turning: disc, seat: pod, sit: PAIR, paints: ['#a8322a', '#6d2322', '#c2503a'] },
  { name: 'Park clusters by the canal', x: 1634, z: 1492, deck: [9.6, 32, 0.1], arms: [5, 5.4, 2.2], per: 4, ring: 1.75, bob: 1.3, spin: 8, twist: 14, base: roundBase, turning: hub, arm: beam, cross: star, seat: pod, sit: PAIR, paints: ['#b03a30', '#2c5a4a', '#d8d6cf', '#33475e'] },
  { name: 'Park small arms', x: 1649.2, z: 1425.4, deck: [6.9, 24, 0.12], arms: [16, 4.9, 1.6], bob: 0.6, spin: 6, base: roundBase, turning: blueHub, arm: thinBeam, seat: tub, sit: [[0, 0.15, 0.12, 0.8]], paints: ['#b98a4a', '#8f5f35', '#a5402f', '#4a6f7d'] },
  { name: 'Park flowers', x: 1494.6, z: 1484, arms: [9, 3.2, 0.62], spin: 5, turning: bed, seat: flower, sit: [[0, 0.1, 0.05, 0.8]], paints: ['#ffffff', '#f3d2c8', '#f2e2a8'] },
];
const LOAD = 22, RUN = 70, SOFT = 9, CYCLE = LOAD + RUN; // s: standing, going round, and of that getting faster and slower

const circle = (r, n, y = 0) => Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * Math.PI * 2; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
const hoop = (p, points, r, hex, sides = 5, open = () => false) => points.forEach((a, i) => { if (!open(i)) p.limb(a, points[(i + 1) % points.length], r, r, hex, sides); });
function rider(p, x, y, z, k, small = 1) {
  const s = 0.9 * small;
  p.limb([x, y + 0.05 * s, z], [x, y + 0.52 * s, z + 0.04], 0.16 * s, 0.18 * s, SHIRTS[k % SHIRTS.length], 6);
  p.ball(0.12 * s, SKIN[k % SKIN.length], x, y + 0.78 * s, z); p.ball(0.125 * s, HAIR[(k * 2 + 1) % HAIR.length], x, y + 0.82 * s, z + 0.04);
  for (const o of [-0.09, 0.09]) { p.limb([x + o * s, y + 0.08 * s, z], [x + o * s, y + 0.1 * s, z - 0.4 * s], 0.08 * s, 0.065 * s, TROUSERS, 5); p.limb([x + o * s, y + 0.1 * s, z - 0.4 * s], [x + o * s, y - 0.32 * s, z - 0.46 * s], 0.06 * s, 0.05 * s, TROUSERS, 5); }
}

/** A floor on a low wall, with a fence round it and a gap to go in by. */
function roundBase(p, drop, { deck: [r, sides] }) {
  p.cyl(r, r, drop + 0.6, sides, WALL, 0, -(drop + 0.6) / 2 - 0.02, 0); p.cyl(r - 0.12, r - 0.12, 0.04, sides, DECK, 0, 0, 0);
  const posts = circle(r - 0.2, sides), gap = (i) => i >= sides - Math.max(1, sides >> 4);
  for (const y of [0.55, 1.05]) hoop(p, posts.map(([x, , z]) => [x, y, z]), 0.028, STEEL, 4, gap);
  for (const [x, , z] of posts) p.limb([x, 0, z], [x, 1.08, z], 0.032, 0.032, STEEL, 4);
}
function swingBase(p, drop, ride) {
  roundBase(p, drop, ride);
  p.cyl(1.5, 1.6, 0.5, 16, RED, 0, 0.25, 0); p.cyl(0.95, 1.25, 1.9, 16, CREAM, 0, 1.45, 0); p.cyl(1.2, 1.2, 0.12, 16, GOLD, 0, 2.45, 0); p.cyl(0.42, 0.5, 4.2, 14, WHITE, 0, 4.5, 0);
  for (const [x, y, z] of circle(1.22, 16, 2.55)) p.box(0.09, 0.09, 0.09, BULB, x, y, z);
}
function towerBase(p, drop, ride) {
  roundBase(p, drop, ride);
  const HIGH = 21, w = 0.75, corners = [[-w, -w], [w, -w], [w, w], [-w, w]];
  p.cyl(2, 2.2, 0.5, 8, STEEL, 0, 0.25, 0); p.block(-0.45, 0.45, 0, HIGH, -0.45, 0.45, PALE);
  corners.forEach(([x, z], i) => {
    const [u, v] = corners[(i + 1) % 4];
    p.limb([x, 0, z], [x, HIGH, z], 0.13, 0.13, WHITE, 6);
    for (let y = 1; y < HIGH - 1; y += 2) { p.limb([x, y, z], [u, y + 2, v], 0.05, 0.05, WHITE, 4); p.limb([x, y, z], [u, y, v], 0.05, 0.05, WHITE, 4); }
    for (let y = 1.5; y < HIGH; y += 1.25) p.box(0.1, 0.1, 0.1, BULB, x * 1.2, y, z * 1.2);
  });
  p.block(-1.05, 1.05, HIGH, HIGH + 0.7, -1.05, 1.05, WHITE); p.cyl(0.05, 0.06, 2.2, 6, STEEL, 0, HIGH + 1.8, 0);
}

// What turns about the middle, y = 0 at the floor (at the arms, where the ride goes up).
/** Sixteen folds of cloth, white and pale by turns, over a rim with bulbs. */
function canopy(p) {
  const n = 32, r = 5.5, low = 6.35, top = 8.1, rim = circle(r, n).map(([x, , z], i) => [x, low + (i % 2 ? 0 : 0.28), z]), peak = [0, top, 0];
  rim.forEach((a, i) => {
    const b = rim[(i + 1) % n], hex = (i >> 1) % 2 ? CREAM : WHITE, down = (v) => [v[0], v[1] - 0.45, v[2]];
    p.tris([...peak, ...b, ...a], hex); p.tris([...peak.map((v, k) => (k === 1 ? v - 0.05 : v)), ...a, ...b], CREAM);
    p.tris([...a, ...b, ...down(b), ...a, ...down(b), ...down(a)], hex); p.tris([...a, ...down(b), ...b, ...a, ...down(a), ...down(b)], hex);
    p.box(0.1, 0.1, 0.1, BULB, a[0] * 1.012, a[1] - 0.45, a[2] * 1.012);
  });
  for (const [x, , z] of circle(1, 12)) p.limb([x * 0.45, 5.9, z * 0.45], [x * 5.3, 6.15, z * 5.3], 0.06, 0.05, STEEL, 4);
  p.cyl(1.1, 0.7, 1.5, 16, RED, 0, 5.6, 0); p.ball(0.3, GOLD, 0, top + 0.15, 0);
}
function collar(p) { p.cyl(1.7, 1.7, 0.9, 12, BLUE, 0, 0, 0); p.cyl(1.85, 1.85, 0.16, 12, WHITE, 0, 0.45, 0); for (const [x, y, z] of circle(1.88, 24, 0.45)) p.box(0.09, 0.09, 0.09, BULB, x, y, z); }
function disc(p) { p.cyl(6.1, 6.2, 0.3, 32, DARK, 0, 0.35, 0); p.cyl(0.9, 1.1, 1.5, 12, RED, 0, 1.1, 0); p.cyl(1.15, 1.15, 0.2, 12, GOLD, 0, 1.9, 0); for (const [x, y, z] of circle(6.16, 40, 0.5)) p.box(0.1, 0.08, 0.1, BULB, x, y, z); }
function hub(p) { p.cyl(0.8, 1.2, 1.8, 12, DARK, 0, 0.9, 0); p.cyl(1.1, 1.1, 0.8, 12, RED, 0, 2.2, 0); p.cyl(0.7, 1, 0.5, 12, WHITE, 0, 2.85, 0); for (const [x, y, z] of circle(1.12, 14, 2.6)) p.box(0.1, 0.1, 0.1, BULB, x, y, z); }
function blueHub(p) { p.cyl(1, 1.3, 1.5, 12, BLUE, 0, 0.75, 0); p.cyl(0.35, 0.5, 2.6, 10, WHITE, 0, 2.7, 0); p.cyl(0.05, 0.75, 0.8, 12, RED, 0, 4.4, 0); for (const [x, y, z] of circle(0.8, 12, 4)) p.box(0.09, 0.09, 0.09, BULB, x, y, z); }
function bed(p) { p.cyl(4, 4, 0.22, 28, LEAF, 0, 0.3, 0); p.cyl(0.3, 0.45, 2.2, 10, CREAM, 0, 1.4, 0); for (const [x, y, z] of circle(3.98, 28, 0.42)) p.box(0.08, 0.08, 0.08, BULB, x, y, z); }

// An arm lies along +x and starts at 0.
function planeArm(p, [, long]) { for (const s of [-1, 1]) p.limb([1.5, 0.15, s * 0.35], [long, 0, s * 0.12], 0.09, 0.07, WHITE, 6); p.limb([1.5, -0.35, 0], [long * 0.6, 0, 0], 0.07, 0.06, WHITE, 5); }
function beam(p, [, long]) { p.limb([0.6, 0, 0], [long, 0, 0], 0.2, 0.13, DARK, 8); for (let x = 1.6; x < long; x += 0.8) p.box(0.09, 0.09, 0.09, BULB, x, 0.21, 0); }
function thinBeam(p, [, long]) { p.limb([0.8, 0, 0], [long, 0, 0], 0.075, 0.06, BLUE, 6); p.limb([0.35, 1.9, 0], [long - 0.6, 0, 0], 0.03, 0.03, PALE, 4); }
/** What carries a cluster. */
function star(p, { per, ring }) { p.cyl(0.3, 0.3, 0.5, 10, RED, 0, -0.15, 0); for (let i = 0; i < per; i++) { const a = (i / per) * Math.PI * 2; p.limb([0, -0.3, 0], [Math.cos(a) * ring, -0.35, Math.sin(a) * ring], 0.08, 0.07, DARK, 5); } }

// A seat; riders look towards -z.
function chair(p, { hang }) {
  for (const x of [-0.22, 0.22]) for (const z of [-0.16, 0.16]) p.limb([x * 0.5, 0, z * 0.5], [x, -hang + 0.45, z], 0.012, 0.012, STEEL, 3);
  p.block(-0.24, 0.24, -hang, -hang + 0.05, -0.22, 0.2, RED); p.block(-0.24, 0.24, -hang, -hang + 0.45, 0.16, 0.21, RED); p.box(0.48, 0.04, 0.04, GOLD, 0, -hang + 0.35, -0.2);
}
/** A small aeroplane whose wings lie along the arm, with a round hole in either. */
function plane(p) {
  p.limb([0, -0.35, -1.1], [0, -0.35, 0.9], 0.2, 0.34, WHITE, 8); p.block(-0.32, 0.32, -0.45, 0.35, 0.42, 0.52, BLUE);
  for (const s of [-1, 1]) {
    const out = circle(0.62, 14).map(([x, , z]) => [x + s * 1.55, -0.3, z]);
    hoop(p, out, 0.1, PALE, 5); p.block(s > 0 ? 0.25 : -1, s > 0 ? 1 : -0.25, -0.34, -0.26, -0.28, 0.3, WHITE); p.block(s > 0 ? 2.1 : -2.45, s > 0 ? 2.45 : -2.1, -0.36, -0.1, -0.35, 0.35, WHITE);
  }
}
/** A round car for two. */
function pod(p) {
  p.cyl(0.72, 0.5, 0.42, 12, DARK, 0, -0.1, 0); p.lathe([[0.74, 0.1], [0.8, 0.45], [0.7, 0.45], [0.64, 0.1], [0.74, 0.1]], 12, BARE, 0, 0, 0);
  p.block(-0.5, 0.5, 0.3, 0.95, 0.38, 0.5, BARE); p.block(-0.52, 0.52, 0.93, 1, 0.36, 0.52, GOLD);
}
function tub(p) { p.limb([0, -0.05, -0.75], [0, -0.05, 0.6], 0.3, 0.42, BARE, 10); p.block(-0.34, 0.34, 0.1, 0.7, 0.32, 0.42, BARE); p.limb([0, 0.2, -0.62], [0, 0.6, -0.5], 0.05, 0.05, GREEN, 5); }
/** Petals round a seat. */
function flower(p) {
  p.cyl(0.5, 0.3, 0.3, 12, GREEN, 0, -0.05, 0);
  circle(0.62, 8).forEach(([x, , z], i) => p.tris([...petal(x, z, 1), ...petal(x, z, -1)], i % 2 ? CREAM : BARE));
}
const petal = (x, z, face) => { const a = [x * 0.6 - z * 0.3, 0.05, z * 0.6 + x * 0.3], b = [x * 0.6 + z * 0.3, 0.05, z * 0.6 - x * 0.3], tip = [x * 1.25, 0.62, z * 1.25]; return face > 0 ? [...a, ...b, ...tip] : [...a, ...tip, ...b]; };

/** How fast it goes, 0 to 1, `t` seconds into its cycle. */
export const paceAt = (t) => { const s = t - LOAD, up = Math.min(1, Math.max(0, Math.min(s, RUN - s) / SOFT)); return up * up * (3 - 2 * up); };

/** `sites`: what createSites() returned. */
export function addParkRides(ctx, { kit, mat, site, solid, replace }) {
  const { THREE } = ctx, m = new THREE.Matrix4(), step = new THREE.Matrix4(), color = new THREE.Color();
  const mesh = (build, count) => { const p = kit.parts(); build(p); const it = count ? new THREE.InstancedMesh(p.merge(), mat, count) : new THREE.Mesh(p.merge(), mat); it.castShadow = true; it.receiveShadow = !count; if (count) it.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 9, 0), 23); return it; }; // a ball that every ride fits in
  let open = true;
  ctx.sky?.onChange((sky) => { open = parkOpen(sky); });
  return RIDES.map((ride, k) => {
    const { name, x, z, deck, arms: [n, long, high], per = 1, ring = 0, bob = 0, lift = 0, roll = 0, hang = 0, spin, twist = 0 } = ride, [reach] = deck ?? [4.2];
    if (ride.house) replace(...ride.house, { solid: false });
    (ctx.treeWalls ??= []).push({ r: [circle(reach + 0.8, 16).flatMap(([a, , b]) => [(x + a) * 10, -(z + b) * 10])], h: 90 });
    const base = site(name, x, z, 0, solid(x, z, reach, deck?.[1] ?? 20), (p, drop) => (ride.base ? ride.base(p, drop, ride) : p.cyl(0.5, 0.5, 0.3 + drop, 10, STEEL, 0, 0.1 - drop / 2, 0)), (mean, max) => max + (deck?.[2] ?? 0));
    const turning = mesh(ride.turning), seats = mesh((p) => ride.seat(p, ride), n * per);
    const arms = ride.arm && mesh((p) => ride.arm(p, ride.arms), n), crosses = ride.cross && mesh((p) => ride.cross(p, ride), n);
    ride.paints.forEach((hex, c) => { for (let i = c; i < seats.count; i += ride.paints.length) seats.setColorAt(i, color.set(hex)); });
    const folk = [0, 1, 2, 3].map((v) => mesh((p) => ride.sit.forEach(([a, b, c, small], j) => rider(p, a, b, c, v * 5 + j * 2 + k, small)), Math.ceil((seats.count - v) / 4))); // four sorts of riders, by turns
    base.add(...[turning, seats, arms, crosses, ...folk].filter(Boolean));
    const seat = (i, at) => { seats.setMatrixAt(i, at); folk[i % 4].setMatrixAt(i >> 2, at); };
    let t = open ? (k * 31) % CYCLE : 0, angle = k, own = 0, over = 0;
    const move = (dt) => {
      if (open || t > LOAD) t = (t + dt) % CYCLE; // after closing it ends its ride
      const pace = paceAt(t), up = high + lift * pace, lean = hang ? Math.atan(((pace * spin * Math.PI) / 30) ** 2 * (long + hang * 0.4) / 9.81) : 0;
      angle += dt * pace * spin * (Math.PI / 30); own += dt * pace * twist * (Math.PI / 30); over += dt * pace * roll * 1.7;
      turning.rotation.y = angle; turning.position.y = lift && up;
      for (let i = 0; i < n; i++) {
        const a = angle + (i / n) * Math.PI * 2, tilt = bob ? Math.asin((bob * pace * Math.sin(angle * 2 + i * 2.4)) / long) : 0;
        m.makeRotationY(a).setPosition(0, up, 0);
        if (tilt) m.multiply(step.makeRotationZ(tilt));
        arms?.setMatrixAt(i, m);
        m.multiply(step.makeTranslation(long, 0, 0));
        if (tilt) m.multiply(step.makeRotationZ(-tilt));
        if (lean) m.multiply(step.makeRotationZ(lean));
        if (roll) m.multiply(step.makeRotationX(Math.sin(over + i * 1.3) * Math.PI * 0.9 * pace));
        if (per === 1) { seat(i, m); continue; }
        m.multiply(step.makeRotationY(own * (i % 2 ? 1 : -1) + i));
        crosses?.setMatrixAt(i, m);
        for (let j = 0; j < per; j++) { const b = (j / per) * Math.PI * 2; seat(i * per + j, step.makeRotationY(b).setPosition(Math.cos(b) * ring, 0, -Math.sin(b) * ring).premultiply(m)); }
      }
      for (const it of [seats, arms, crosses, ...folk]) if (it) it.instanceMatrix.needsUpdate = true;
    };
    move(0);
    ctx.onUpdate((dt) => {
      const far = ctx.camera.position.distanceTo(base.position);
      for (const it of folk) it.visible = far < SEE_FOLK && (open || t > LOAD); // at night nobody sits in them
      if (far < SEE) move(dt); else if (!open && t) { t = 0; move(0); } // closed while nobody was near
    });
    return { name, x, z, reach, base, seats };
  });
}
