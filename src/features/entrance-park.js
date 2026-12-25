// What stands in the entrance park of Slottsskogsvallen (2021): the stage under its large mirror roof, mirrors, a small roof of the same kind in the labyrinth,
// a court of concrete with three ledges, table tennis, and the rim and round floor of the old basin. Places and heights after the city's survey (Baskarta) and
// aerial photo of 2023, what the roof is made of after the city's own words ("scen med stort speglande tak", October 2021). Not known, and usual: how high
// the roofs are, how many posts carry them. The ground: yards/entrance-ground.js. Walls and hedges are in the data (pipeline/small_parks.py).
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pointInRing } from '../core/geo.js';
import { bar, BASIN, COURT } from '../yards/entrance-ground.js';

const DEEP = 0.3;                         // m into the ground
const FLOOR = [[-1572.3, 3105.2], [-1562.5, 3110.3], [-1571.9, 3128.2], [-1575.1, 3129], [-1582.7, 3125.1]]; // of the stage; its last side but one and its last have a step
const ROOF = [[-1569.9, 3107.6], [-1559.9, 3112.9], [-1567.9, 3128.8], [-1577.9, 3123.5]], HIGH = 4.2;
const SHED = [[-1571.6, 3070], [-1567.8, 3071.9], [-1569.7, 3075.5], [-1573.4, 3073.6]], LOW = 2.3, SHEET = 1.6; // m above the floor; of a sheet of the mirrors
const MIRRORS = [[-1557.2, 3079.9, -1554.4, 3081.3], [-1556.6, 3092.9, -1552.1, 3095.1], [-1585.3, 3088.4, -1580, 3091.1], [-1568, 3072.5, -1569.3, 3075.3]], TALL = 1.9;
const LEDGES = [[-1591.4, 3101.9, -1585.5, 3104.8], [-1594, 3107.1, -1587, 3110.8], [-1595.4, 3113, -1589.7, 3116]];
const DECK = [[-1589.5, 3102.8], [-1585.4, 3104.9], [-1591.6, 3118.9], [-1596, 3116.8]]; // the higher half of the court
const TABLES = [[-1562, 3123], [-1552.3, 3126.6]], TURN = 0.46;                        // of the whole park
const RIM = 0.08, DISC = [-1625.2, 3091.9, 6.4], RINGS = [2.65, 3.8, 5.1];            // m above the lawn round it; x, z, radius; dark rings in it

export default {
  name: 'entrance-park',
  order: 46.5,
  async init(ctx) {
    const { THREE } = ctx;
    const highest = (ring) => Math.max(...ring.map(([x, z]) => ctx.heightAt(x, z))), lowest = (ring) => Math.min(...ring.map(([x, z]) => ctx.heightAt(x, z)));
    const mesh = (parts, material, name) => {
      const m = new THREE.Mesh(mergeGeometries(parts), material);
      m.name = name; m.castShadow = m.receiveShadow = true;
      ctx.scene.add(m);
    };
    /** A solid between two convex outlines with as many corners, clockwise from above like all outlines here. */
    const solid = (low, y0, high, y1) => {
      const a = low.map(([x, z]) => [x, y0, z]), b = high.map(([x, z]) => [x, y1, z]), g = new THREE.BufferGeometry();
      const faces = [[...b].reverse(), a, ...a.map((p, i) => { const j = (i + 1) % a.length; return [a[j], p, b[i], b[j]]; })]; // each seen from outside anticlockwise
      g.setAttribute('position', new THREE.Float32BufferAttribute(faces.flatMap((f) => f.slice(2).flatMap((_, i) => [f[0], f[i + 1], f[i + 2]]).flat()), 3));
      g.computeVertexNormals();
      return g;
    };
    const prism = (ring, y0, y1) => solid(ring, y0, ring, y1);
    /** Moves every side of an outline inwards by d. */
    const inset = (ring, d) => {
      const [mx, mz] = [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
      return ring.map(([x, z]) => { const l = Math.hypot(x - mx, z - mz); return [x + ((mx - x) / l) * d * Math.SQRT2, z + ((mz - z) / l) * d * Math.SQRT2]; });
    };
    const post = (x, z, y0, y1, r, sides = 10) => new THREE.CylinderGeometry(r, r, y1 - y0, sides).toNonIndexed().translate(x, (y0 + y1) / 2, z).deleteAttribute('uv');
    const concrete = [], mirror = [], steel = [], dark = [], blue = [], bars = [], decks = []; // decks: outlines and heights of what one can stand on; bars: what stops a bicycle, two ends and a radius

    // The stage: its floor lies level with the yard behind it, and a step runs along the two sides that face the park.
    const stage = highest(FLOOR.slice(1, 3)) + 0.04, foot = lowest(FLOOR) - DEEP, [corner, west, south] = [FLOOR[4], FLOOR[0], FLOOR[3]];
    const edge = [corner[0] - 1.3, corner[1] + 0.4], steps = [[[west[0] - 0.9, west[1] - 0.5], west, corner, edge], [corner, south, [south[0] - 0.45, south[1] + 0.9], edge]];
    for (const [ring, y] of [[FLOOR, stage], ...steps.map((ring) => [ring, stage - 0.17])]) { concrete.push(prism(ring, foot, y)); decks.push([ring, y]); }
    const canopy = (ring, y, up, slope, r, feet) => {
      mirror.push(solid(ring, y, inset(ring, slope), y + up));
      const [a, b, c, d] = ring, at = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; // the joints between its sheets, from below
      for (const [p, q, r, s] of [[a, b, d, c], [b, c, a, d]]) for (let n = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / SHEET), k = 1; k < n; k++) dark.push(prism(bar(...at(p, q, k / n), ...at(r, s, k / n), 0.02), y - 0.004, y + 0.01));
      for (const [x, z] of feet) { steel.push(post(x, z, ctx.heightAt(x, z) - DEEP, y + 0.05, r)); bars.push([x, z, x, z, r]); }
    };
    const legs = inset(ROOF, 1.4), half = (i, j) => [0, 1].map((k) => (legs[i][k] + legs[j][k]) / 2);
    canopy(ROOF, stage + HIGH, 0.55, 1.1, 0.08, [...legs, half(1, 2), half(3, 0)]);
    canopy(SHED, highest(SHED) + LOW, 0.5, 0.9, 0.04, inset(SHED, 0.25));

    for (const [ax, az, bx, bz] of MIRRORS) {
      const line = [[ax, az], [bx, bz]], y = highest(line);
      mirror.push(prism(bar(ax, az, bx, bz, 0.06), y + 0.05, y + TALL - 0.04));
      for (const t of [0, 0.5, 1]) { const x = ax + (bx - ax) * t, z = az + (bz - az) * t; steel.push(prism(bar(x - 0.05, z, x + 0.05, z, 0.1), lowest(line) - DEEP, y + TALL)); } // its frame
      steel.push(prism(bar(ax, az, bx, bz, 0.09), y + TALL - 0.05, y + TALL), prism(bar(ax, az, bx, bz, 0.09), y, y + 0.06));
      bars.push([ax, az, bx, bz, 0.06]);
    }

    concrete.push(prism(DECK, lowest(COURT) - DEEP, highest(DECK) + 0.04));
    decks.push([DECK, highest(DECK) + 0.04]);
    for (const [ax, az, bx, bz] of LEDGES) { // level: as high as the ground at one end, a seat at the other
      const line = [[ax, az], [bx, bz]];
      concrete.push(prism(bar(ax, az, bx, bz, 0.4), lowest(line) - DEEP, Math.max(highest(DECK) + 0.14, lowest(line) + 0.45)));
      bars.push([ax, az, bx, bz, 0.2]);
    }

    const wide = BASIN.map(([x, z]) => [DISC[0] + (x - DISC[0]) * 1.06, DISC[1] + (z - DISC[1]) * 1.06]), rim = highest(wide) + RIM;
    BASIN.forEach(([ax, az], i) => {
      const [bx, bz] = BASIN[(i + 1) % BASIN.length];
      concrete.push(prism(bar(ax, az, bx, bz, 0.35), ctx.heightAt(DISC[0], DISC[1]) - DEEP, rim));
    });
    const floor = ctx.heightAt(DISC[0], DISC[1]) + 0.18, flat = (g, y) => g.toNonIndexed().rotateX(-Math.PI / 2).translate(DISC[0], y, DISC[1]).deleteAttribute('uv');
    concrete.push(post(DISC[0], DISC[1], floor - 0.5, floor, DISC[2], 48));
    decks.push([Array.from({ length: 24 }, (_, i) => [DISC[0] + DISC[2] * Math.cos((i * Math.PI) / 12), DISC[1] + DISC[2] * Math.sin((i * Math.PI) / 12)]), floor]);
    RINGS.forEach((r, i) => { // the outer two are broken into arcs
      for (let k = 0; k < (i ? 4 : 1); k++) dark.push(flat(new THREE.RingGeometry(r - 0.07, r + 0.07, i ? 16 : 48, 1, k * (Math.PI / 2) + i * 0.4, i ? 1.15 : 2 * Math.PI), floor + 0.006));
    });

    for (const [x, z] of TABLES) {
      const y = ctx.heightAt(x, z), set = (w, h, d, ox, oy, oz) => new THREE.BoxGeometry(w, h, d).toNonIndexed().translate(ox, oy, oz).rotateY(TURN).translate(x, y, z).deleteAttribute('uv');
      blue.push(set(1.525, 0.05, 2.74, 0, 0.735, 0));
      steel.push(set(1.75, 0.15, 0.02, 0, 0.835, 0), set(0.9, 0.71 + DEEP, 0.12, 0, (0.71 - DEEP) / 2, 0.8), set(0.9, 0.71 + DEEP, 0.12, 0, (0.71 - DEEP) / 2, -0.8));
      const s = Math.sin(TURN) * 0.6, c = Math.cos(TURN) * 0.6;
      bars.push([x - s, z - c, x + s, z + c, 0.76]);
    }

    const Lambert = THREE.MeshLambertMaterial, glass = new THREE.MeshStandardMaterial({ name: 'mirror', color: '#cdd6da', metalness: 1, roughness: 0.06 });
    ctx.sky?.reflect?.(glass);
    mesh(concrete, ctx.materials.cover(new Lambert({ name: 'pale concrete', color: '#a09c90' }), 'concrete'), 'entrance-park-concrete');
    mesh(mirror, glass, 'entrance-park-mirrors');
    mesh(steel, new Lambert({ name: 'grey steel', color: '#8b9194' }), 'entrance-park-steel');
    mesh(blue, new Lambert({ name: 'table top', color: '#7d8a92' }), 'entrance-park-tables');
    mesh(dark, new Lambert({ name: 'dark stone', color: '#4a4a47' }), 'entrance-park-rings');
    // From the first frame on: the ground is laid by then, and stays under the concrete.
    ctx.onUpdate(function raise() {
      if (raise.done) return;
      raise.done = true;
      for (const [ring, y] of decks) {
        const flat = ring.flat(), xs = ring.map(([x]) => x), zs = ring.map(([, z]) => z);
        ctx.raiseGround((x, z, h) => (pointInRing(x, z, flat) ? Math.max(h, y) : h), { minx: Math.min(...xs), minz: Math.min(...zs), maxx: Math.max(...xs), maxz: Math.max(...zs) });
      }
    });
    ctx.posts?.push({ kind: 'railing', items: bars.map(([x, z, bx, bz, r]) => ({ x, z, rot: 0, part: [0, 0, bx - x, bz - z, r] })), parts: ({ part }) => [part] });
  },
};
