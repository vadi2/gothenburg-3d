// The mouths of the tram tunnels beyond the old edge of the map (T10): below the hills of Kortedala and below Frölunda torg. The land out there has no cuttings, so each mouth stands
// free: a concrete front with an opening for both tracks, dark behind it. Where the hill rises behind, its slope goes on over the tunnel down to the front, else the tunnel is a low box.
// Where they are: the tracks of trams/beyond.js, "tunnels" in public/data/tram-lines.json. Trams vanish PORTAL m inside, see sample() in trams.js.
import { LAND } from './trams/beyond.js';
import { Soup, stoneMaterial } from './bridges.js';

const FRONT = 5, LONG = 13;       // m: the front stands before the end of the rails, which are the last thing seen in the dark; how far the tunnel is built beyond that
const SIDE = 2.4, WALL = 0.5;     // m from the middle of a track to the wall beside it, and how thick that is
const OPEN = 5.2, LINTEL = 1;     // m from the rails to the ceiling, and from there to the top of the front
const HILL = 2.2;                  // m that the ground must rise in the first UPHILL m for the slope to go on over the tunnel
const UPHILL = 28, FALLS = 0.75, REACH = 18; // m; m down for each metre to the side of the tunnel, and so far at most
const CELL = 1.5;                 // m between two corners of that slope
const PAIR = 9;                   // m between the two tracks of a tunnel at most
const GRASS = '#6a7744';          // as the land around it, see ringGeometry() in outskirts.js

export default {
  name: 'far-tunnels',
  order: 46, // after trams.js
  init(ctx) {
    if (!ctx.outskirtsBuilding || !ctx.trams) return;
    ctx.later('far-tunnels', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding && ctx.stats.beyondRails);
      const { THREE } = ctx, group = new THREE.Group(), soup = new Soup(THREE), mouths = findMouths(ctx.trams.network.edges, ctx.farRailAt), slopes = [], ground = ctx.terrain.drawnAt;
      group.name = 'far-tunnels';
      for (const m of mouths) {
        const hill = ground(...m.at(0, UPHILL)) - m.level > HILL, over = hill ? slopeOver(m, ground) : null;
        build(soup, m, over, ground);
        if (over) {
          slopes.push(slopeGeometry(THREE, m, over, ground));
          ctx.raiseGround((x, z, y) => { const [u, t] = m.local(x, z); return t < 0 ? y : Math.max(y, over(u, t)); }, m.box);
        }
        const ring = (corners) => Float64Array.from(corners.flatMap(([u, t]) => m.at(u, t)));
        const { from, to } = over ? spanOf(over, m, ground) : { from: -m.half - WALL, to: m.half + WALL };
        ctx.addCollider(ring(over ? [[from, 0], [to, 0], [to, WALL], [from, WALL]] : [[from, 0], [to, 0], [to, FRONT + LONG], [from, FRONT + LONG]]), 'cutting', { y: m.level - 3, top: m.level + OPEN - 1, above: true }); // over it one can ride
      }
      const walls = new THREE.Mesh(soup.geometry(), stoneMaterial(ctx, true));
      walls.castShadow = walls.receiveShadow = true;
      group.add(walls, darkness(THREE, mouths));
      const land = ctx.scene.getObjectByName('terrain').children[0].material; // the same as beyond the map
      for (const g of slopes) { const mesh = new THREE.Mesh(g, land); mesh.receiveShadow = true; group.add(mesh); }
      for (const mesh of group.children) mesh.matrixAutoUpdate = false;
      await add(group);
      ctx.stats.farTunnels = mouths.map(({ x, z, ux, uz, half, level }) => ({ x, z, ux, uz, half, level }));
    }, { standard: true });
  },
};

/** Every place where the two tracks of a tunnel begin side by side: the middle of its front, where it leads (ux, uz), half the width of the opening, the height of the track, and at(u, t): the place u m to the side and t m inwards. */
export function findMouths(edges, heightAt) {
  const ends = [], [west, south, east, north] = LAND;
  for (const { below, pts } of edges) if (below) for (const i of [0, 1]) {
    const k = i ? pts.length - 2 : 0, x = pts[k], z = pts[k + 1];
    if (!below[i] || Math.min(x - west, east - x, -z - south, north + z) < 2) continue; // there the land ends
    let j = k;
    do j += i ? -2 : 2; while (pts[j + (i ? -2 : 2)] !== undefined && Math.hypot(pts[j] - x, pts[j + 1] - z) < LONG);
    const l = Math.hypot(pts[j] - x, pts[j + 1] - z);
    ends.push({ x, z, dx: (pts[j] - x) / l, dz: (pts[j + 1] - z) / l });
  }
  const out = [];
  ends.forEach((a, i) => {
    const b = ends.slice(i + 1).find((o) => Math.hypot(o.x - a.x, o.z - a.z) < PAIR && o.dx * a.dx + o.dz * a.dz > 0.9);
    if (!b) return;
    const l = Math.hypot(a.dx + b.dx, a.dz + b.dz), ux = (a.dx + b.dx) / l, uz = (a.dz + b.dz) / l, half = Math.abs((b.x - a.x) * -uz + (b.z - a.z) * ux) / 2 + SIDE;
    const x = (a.x + b.x) / 2 - ux * FRONT, z = (a.z + b.z) / 2 - uz * FRONT, level = (heightAt(a.x, a.z) + heightAt(b.x, b.z)) / 2, wide = half + WALL + REACH, r = Math.hypot(wide, UPHILL * 1.5);
    out.push({ x, z, ux, uz, half, level, wide, box: { minx: x - r, minz: z - r, maxx: x + r, maxz: z + r },
      at: (u, t) => [x - uz * u + ux * t, z + ux * u + uz * t], local: (px, pz) => [(px - x) * -uz + (pz - z) * ux, (px - x) * ux + (pz - z) * uz] });
  });
  return out;
}

/** (u, t) => how high the slope over this tunnel is: level above it, down to both sides, and at its far end into the hill. */
function slopeOver({ level, half }) {
  const top = level + OPEN + LINTEL - 0.35;
  return (u, t) => top - Math.max(0, Math.abs(u) - half - WALL) * FALLS - Math.max(0, t - UPHILL) * FALLS;
}

/** From where to where the slope stands above the ground at the front, there the front must hold it. */
function spanOf(over, { half, wide, at }, ground) {
  const end = (side) => { let u = half + WALL; while (u < wide && over(side * u, 0) > ground(...at(side * u, 0))) u += CELL / 2; return side * u; };
  return { from: end(-1), to: end(1) };
}

function build(soup, m, over, ground) {
  const { half, level, at } = m, ceiling = level + OPEN, out = half + WALL, end = FRONT + LONG;
  const p = (u, y, t) => { const [x, z] = at(u, t); return [x, y, z]; }, foot = (u, t) => Math.min(ground(...at(u, t)), level) - 0.6;
  const { from, to } = over ? spanOf(over, m, ground) : { from: -out, to: out }, cuts = [from, to, -half, half];
  for (let u = Math.ceil(from / CELL) * CELL; u < to; u += CELL) if (cuts.every((c) => Math.abs(c - u) > 0.2)) cuts.push(u);
  cuts.sort((a, b) => a - b);
  const top = (u) => (over ? Math.max(over(u, 0), ground(...at(u, 0))) + 0.35 : ceiling + LINTEL);
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [a, b] = [cuts[i], cuts[i + 1]], open = (a + b) / 2 > -half && (a + b) / 2 < half, [ya, yb] = [top(a), top(b)];
    for (const t of [0, WALL]) {
      const [la, lb] = open ? [ceiling, ceiling] : [foot(a, t), foot(b, t)];
      soup.quad(...p(a, la, t), ...p(b, lb, t), ...p(b, yb, t), ...p(a, ya, t), 'concrete');
      soup.below(ya - la, yb - lb);
    }
    soup.quad(...p(a, ya, -0.08), ...p(b, yb, -0.08), ...p(b, yb, WALL + 0.08), ...p(a, ya, WALL + 0.08), 'concrete');
    for (const [y0, y1, t] of [[0, -0.22, -0.08]]) soup.quad(...p(a, ya + y1, t), ...p(b, yb + y1, t), ...p(b, yb + y0, t), ...p(a, ya + y0, t), 'concrete');
  }
  for (const u of [from, to]) soup.quad(...p(u, foot(u, 0), 0), ...p(u, foot(u, WALL), WALL), ...p(u, top(u), WALL), ...p(u, top(u), 0), 'concrete');
  if (over) return;
  // Low and free on flat ground: its walls and its roof.
  for (const u of [-out, out]) {
    soup.quad(...p(u, foot(u, 0), 0), ...p(u, foot(u, end), end), ...p(u, ceiling + LINTEL, end), ...p(u, ceiling + LINTEL, 0), 'concrete');
    soup.below(ceiling + LINTEL - foot(u, 0), ceiling + LINTEL - foot(u, end));
  }
  soup.quad(...p(-out, foot(-out, end), end), ...p(out, foot(out, end), end), ...p(out, ceiling + LINTEL, end), ...p(-out, ceiling + LINTEL, end), 'concrete');
  soup.quad(...p(-out, ceiling + LINTEL, WALL), ...p(out, ceiling + LINTEL, WALL), ...p(out, ceiling + LINTEL, end), ...p(-out, ceiling + LINTEL, end), 'slab');
}

/** The inside of all of them: grey at the front, black where the rails end. Trams drive through the black. */
function darkness(THREE, mouths) {
  const pos = [], col = [], quad = (corners, shades) => { for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(...corners[k]); col.push(shades[k], shades[k], shades[k]); } };
  const LIT = 0.16, steps = [0, 0.8, 2, 3.4, FRONT - 0.1], shade = (t) => LIT * (1 - t / steps.at(-1)) ** 2;
  for (const { half, level, at } of mouths) {
    const p = (u, y, t) => { const [x, z] = at(u, t); return [x, y, z]; }, low = level - 0.7, high = level + OPEN;
    for (let i = 0; i + 1 < steps.length; i++) {
      const [s, t] = [steps[i], steps[i + 1]], shades = [shade(s), shade(t), shade(t), shade(s)];
      for (const u of [-half, half]) quad([p(u, low, s), p(u, low, t), p(u, high, t), p(u, high, s)], shades);
      quad([p(-half, high, s), p(-half, high, t), p(half, high, t), p(half, high, s)], shades);
    }
    quad([p(-half, low, FRONT - 0.1), p(half, low, FRONT - 0.1), p(half, high, FRONT - 0.1), p(-half, high, FRONT - 0.1)], [0, 0, 0, 0]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, name: 'far-tunnels-dark' }));
}

/** The slope over a tunnel as ground, where it stands above the hill. */
function slopeGeometry(THREE, { at, wide }, over, ground) {
  const pos = [], idx = [], cols = Math.ceil(2 * wide / CELL), rows = Math.ceil((UPHILL * 1.5 - WALL) / CELL), low = new THREE.Color(GRASS).toArray(), above = [];
  for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
    const u = -wide + 2 * wide * c / cols, t = WALL + CELL * r, [x, z] = at(u, t), y = over(u, t), h = ground(x, z);
    pos.push(x, y, z); above.push(y > h);
  }
  const w = cols + 1;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * w + c, four = [i, i + 1, i + w, i + w + 1];
    if (four.some((k) => above[k])) idx.push(i, i + 1, i + w, i + 1, i + w + 1, i + w);
  }
  const g = new THREE.BufferGeometry(), n = pos.length / 3;
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => low).flat(), 3));
  g.setAttribute('paved', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  if (g.attributes.normal.getY(idx[0]) < 0) { for (let k = 0; k < idx.length; k += 3) [idx[k], idx[k + 1]] = [idx[k + 1], idx[k]]; g.setIndex(idx); g.computeVertexNormals(); }
  return g;
}
