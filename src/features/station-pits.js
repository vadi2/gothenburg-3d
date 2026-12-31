// The railway tunnel's open building sites at Korsvägen, Hagakyrkan, Rosenlund, the music school and north of Liseberg (T42): pits with their walls, decks and struts, tower cranes, drills, cabins, tents and hoardings.
// The holes and what lines them are there from the start, as the ground is open; the rest comes when the game is playable. What stands where, and what is guessed: yards/station-pits.js.
// Containers come from terrain-yards.js, the ground round the pits from landuse.json (pipeline/seen_ground.py).
import { BufferGeometry, Color, Float32BufferAttribute, Mesh, MeshBasicMaterial, MeshLambertMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clearLamps } from '../bridges/stone.js';
import { crawlerCrane, excavator, kit, mixer, pileRig } from '../yards/machines.js';
import { CABINS, HOARDINGS, MACHINES, NO_LAMPS, PITS, ROOMS, STACKS, TENTS, TOWER_CRANES } from '../yards/station-pits.js';

const NEAR = 900, FAR = 3500; // m: from how far away small and tall things are drawn
const CONCRETE = '#a6a39b', PALE = '#c3c1b9', DARK = '#2b2d2e', FORM = '#d9b02a', CRANE = '#e0a91c', STEEL = '#8b9195', WHITE = '#e6e7e4', RED = '#b5352b', PLY = '#a98a5f';
const RUST = ['#7a5139', '#6d4733', '#845a40', '#744c37'], ROCK = ['#8f8c85', '#93908a', '#8a8781'], CRETE = ['#979490', '#9a9792', '#95928d'], GROUND = ['#726d65', '#77726a', '#6d6961'], CAST = ['#bbb9b1', '#c3c1b9', '#b5b3ab'];
const MURAL = ['#2f8f94', '#cf7836', '#66508c', '#c9708f', '#d8b24a', '#e4dfd2'];
const luck = (a, b = 0) => Math.abs(Math.sin(a * 12.9898 + b * 78.233) * 43758.5453) % 1;
const pick = (list, a, b) => list[Math.floor(luck(a, b) * list.length)];

/** Collects flat faces in one frame, turned by `turn` round (x, z): z ahead, as in yards/machines.js. */
function faces(x = 0, y = 0, z = 0, turn = 0) {
  const pos = [], nor = [], col = [], index = [], s = Math.sin(turn), c = Math.cos(turn), paints = new Map();
  const quad = (a, b, d, e, hex) => { // anticlockwise seen from its front
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1, i = pos.length / 3;
    if (!paints.has(hex)) paints.set(hex, new Color(hex).toArray());
    for (const p of [a, b, d, e]) { pos.push(x + p[0] * c + p[2] * s, y + p[1], z - p[0] * s + p[2] * c); nor.push((n[0] * c + n[2] * s) / l, n[1] / l, (n[2] * c - n[0] * s) / l); col.push(...paints.get(hex)); }
    index.push(i, i + 1, i + 2, i, i + 2, i + 3);
  };
  /** The same for four points that do not lie in one plane: two triangles, each in its own light. */
  const bent = (a, b, d, e, hex) => { quad(a, b, d, d, hex); quad(a, d, e, e, hex); };
  /** A straight piece from a to b, `w` wide and `h` high. */
  const bar = (a, b, w, hex, h = w) => {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), t = d.map((v) => v / l), flat = Math.hypot(t[0], t[2]);
    const r = flat > 1e-3 ? [-t[2] / flat, 0, t[0] / flat] : [1, 0, 0], q = [r[1] * t[2] - r[2] * t[1], r[2] * t[0] - r[0] * t[2], r[0] * t[1] - r[1] * t[0]];
    const at = (p, i, j) => [0, 1, 2].map((k) => p[k] + (r[k] * i * w + q[k] * j * h) / 2), round = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    round.forEach(([i, j], k) => { const [m, n] = round[(k + 1) % 4]; quad(at(a, i, j), at(b, i, j), at(b, m, n), at(a, m, n), hex); });
    quad(...round.map(([i, j]) => at(a, i, j)), hex);
    quad(...round.map(([i, j]) => at(b, i, j)).reverse(), hex);
  };
  const box = (w, h, l, px, py, pz, hex) => bar([px, py, pz - l / 2], [px, py, pz + l / 2], w, hex, h); // on its middle
  const geometry = () => {
    const g = new BufferGeometry();
    for (const [name, list] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(name, new Float32BufferAttribute(list, 3));
    return g.setIndex(index);
  };
  return { quad, bent, bar, box, geometry };
}

/** What a pit is asked for: a point in it by its shares of the width and the depth, and its four edges, the pit to the right of each. */
const UNDER = 0.12; // share of the width that one can look in under a deck
function plan({ quad: q, lid, floor }) {
  const at = (u, v) => [0, 1].map((i) => (q[i] * (1 - u) + q[2 + i] * u) * (1 - v) + (q[6 + i] * (1 - u) + q[4 + i] * u) * v);
  const edges = [(t) => [t, 0], (t) => [1, t], (t) => [1 - t, 1], (t) => [0, 1 - t]].map((share) => {
    const a = at(...share(0)), b = at(...share(1)), long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return { long, share, along: [(b[0] - a[0]) / long, (b[1] - a[1]) / long], point: (s, inward = 0) => [a[0] + ((b[0] - a[0]) * s - (b[1] - a[1]) * inward) / long, a[1] + ((b[1] - a[1]) * s + (b[0] - a[0]) * inward) / long] };
  });
  return { at, edges, bottom: (u) => (lid && u > lid.from + UNDER ? lid.y : floor) };
}

/** Walls, floor and deck: what must be there as soon as the ground is open. */
function shell(pit, heightAt) {
  const f = faces(), { at, edges, bottom } = plan(pit), { floor, lid, sides } = pit;
  edges.forEach(({ long, share, point }, side) => {
    const kind = sides[side], piles = kind === 'piles', rocky = kind === 'rock' || kind === 'shotcrete', step = piles ? 1.2 : kind === 'rock' ? 1.6 : 2.4, n = Math.round(long / step);
    const shape = piles ? [[0, 0], [0.3, 0], [0.5, 0.32], [0.8, 0.32], [1, 0]] : [[0, 0], [1, 0]];
    const rough = (i, y) => (y === 'rim' ? 0 : kind === 'rock' ? 0.15 + luck(i, y + side) * 0.9 : kind === 'shotcrete' ? luck(i, y + side) * 0.3 : 0); // m that it stands out
    const rows = rocky ? Math.round((heightAt(...point(long / 2)) - floor) / 1.7) : 1; // one number for the whole wall, so that its pieces meet
    const post = (s, inward, y) => { const [x, z] = point(s, inward); return [x, y, z]; };
    for (let i = 0; i < n; i++) {
      const low = Math.max(floor, bottom(share((i + 0.5) / n)[0]) - 0.3), s0 = (i * long) / n, wide = long / n;
      for (let k = 0; k + 1 < shape.length; k++) {
        const [a, b] = [shape[k], shape[k + 1]], sa = s0 + a[0] * wide, sb = s0 + b[0] * wide, ya = heightAt(...point(sa)) + 0.1, yb = heightAt(...point(sb)) + 0.1;
        for (let j = 0; j < rows; j++) {
          const y = (top, t) => low + ((top - low) * t) / rows, jb = j + 1 === rows ? 'rim' : j + 1; // straight at the top, to meet the beam
          const hex = piles ? pick(RUST, i, side) : pick(kind === 'rock' ? ROCK : kind === 'shotcrete' ? CRETE : CAST, i * 7 + j, side);
          (rocky ? f.bent : f.quad)(post(sa, a[1] + rough(i, jb), y(ya, j + 1)), post(sa, a[1] + rough(i, j), y(ya, j)), post(sb, b[1] + rough(i + 1, j), y(yb, j)), post(sb, b[1] + rough(i + 1, jb), y(yb, j + 1)), hex);
        }
      }
      const [ha, hb] = [s0, s0 + wide].map((s) => heightAt(...point(s)));
      f.bar(post(s0, -0.05, ha + 0.08), post(s0 + wide, -0.05, hb + 0.08), 0.7, piles ? CONCRETE : PALE, 0.5); // the beam on top, over the edge of the ground
    }
  });
  const flat = (u0, u1, y, hex, v0 = 0, v1 = 1) => f.quad(...[[u0, v0], [u0, v1], [u1, v1], [u1, v0]].map((p) => { const [x, z] = at(...p); return [x, y, z]; }), hex);
  const end = lid ? lid.from + UNDER : 1;
  if (pit.rough) { // blasted rock, not levelled yet
    const n = 20, m = 28, high = (i, j) => floor + 0.8 * luck(i, j) ** 2 + 0.7 * luck(i >> 2, j >> 2), corner = (i, j) => { const [x, z] = at((end * i) / n, j / m); return [x, high(i, j), z]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) f.bent(corner(i, j), corner(i, j + 1), corner(i + 1, j + 1), corner(i + 1, j), pick(GROUND, i, j));
  } else flat(0, end, floor, pit.paint ?? (pit.name.startsWith('korsvagen') ? '#98958c' : '#77736a'));
  if (lid) {
    const n = 12, cells = lid.kind === 'forms' ? 26 : 8;
    for (let i = 0; i < cells; i++) for (let j = 0; j < n; j++) { // the deck, plate by plate
      const u0 = lid.from + ((1 - lid.from) * i) / cells, u1 = lid.from + ((1 - lid.from) * (i + 1)) / cells, mesh = lid.kind === 'forms' && u0 > 0.79;
      flat(u0, u1, lid.y, mesh ? pick(['#4a4642', '#544d46', '#403d3b'], i, j) : lid.kind === 'forms' ? pick(['#d6ae2b', '#dcb737', '#c99f22', '#d9b02a'], i, j) : pick(['#a19f98', '#a3a19a', '#9e9c95'], i, j), j / n, (j + 1) / n);
    }
    const wall = (u, y0, y1, hex) => { const [a, b] = [at(u, 0), at(u, 1)]; f.quad([a[0], y1, a[1]], [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], hex); f.quad([b[0], y1, b[1]], [b[0], y0, b[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], hex); };
    wall(lid.from, lid.y - 0.7, lid.y, lid.kind === 'forms' ? PLY : CONCRETE); // its edge, and the dark under it
    wall(lid.from + UNDER - 0.01, floor, lid.y, DARK);
  }
  return f.geometry();
}

/** A sheet over the pits that only terrain-grass.js sees (layer 2), so that no blades grow in the air, as gotaplatsen.js has it. */
function noGrass(heightAt) {
  const f = faces(), n = 8;
  for (const pit of PITS) {
    const { at } = plan(pit), corner = (i, j) => { const [x, z] = at((i / n) * 1.04 - 0.02, (j / n) * 1.04 - 0.02); return [x, heightAt(x, z) + 0.4, z]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) f.quad(corner(i, j), corner(i, j + 1), corner(i + 1, j + 1), corner(i + 1, j), PALE);
  }
  const sheet = new Mesh(f.geometry(), new MeshBasicMaterial({ color: '#77736c' }));
  sheet.name = 'stone-over-holes';
  sheet.layers.set(2);
  sheet.renderOrder = 2.7; // over the parks
  sheet.frustumCulled = false;
  sheet.userData.noTile = true;
  return sheet;
}

const WAY = [-0.12, 1.2]; // from where to where a closed way runs, in shares of the pit it crosses
/** What stands in a pit and round its edge. bulbs: takes the places of the lamps that are lit in the evening. */
function fittings(pit, heightAt, bulbs) {
  const f = faces(), { at, edges } = plan(pit), { floor, lid, struts } = pit;
  const point = (u, v, y) => { const [x, z] = at(u, v); return [x, y, z]; };
  for (const { long, point: on } of edges) { // boards in red and white on posts
    const n = Math.round(long / 1.4), post = (i, y) => { const [x, z] = on((i * long) / n, -0.25); return [x, heightAt(x, z) + 0.3 + y, z]; };
    for (let i = 0; i <= n; i++) {
      if (i % 2 === 0) f.bar(post(i, 0), post(i, 1.15), 0.06, STEEL);
      if (i < n) for (const y of [0.5, 1]) f.bar(post(i, y), post(i + 1, y), 0.04, pit.rail === 'steel' ? STEEL : (i + (y === 1)) % 2 ? RED : WHITE, pit.rail === 'steel' ? 0.07 : 0.2);
      if (pit.bulbs && i % 2 === 0) bulbs.push(post(i, 1.32));
    }
  }
  if (struts) {
    const [north, south] = [struts.y].flat().length > 1 ? struts.y : [struts.y, struts.y], on = (u, v) => point(u, v, north + (south - north) * v); // where the street climbs, so do they
    const beam = (v) => f.bar(on(0.01, v), on(0.99, v), 0.7, RUST[1]);
    for (const share of struts.at) { const [a, b] = [share, share].flat(); f.bar(struts.along ? on(0.01, a) : on(a, 0.02), struts.along ? on(0.99, b ?? a) : on(b ?? a, 0.98), struts.thick, struts.paint); }
    if (!struts.along) { beam(0.06); beam(0.94); } else for (const u of [0.02, 0.98]) f.bar(on(u, 0.01), on(u, 0.99), 0.7, RUST[1]);
  }
  if (pit.raft) { // a raft for the divers, with a hut on it
    const [x, z] = at(...pit.raft);
    f.box(9, 0.7, 5.2, x, floor + 0.25, z, '#b9ab8e');
    f.box(4.4, 2.3, 2.4, x + 1.2, floor + 1.75, z - 0.6, '#3aa39c');
    f.box(2.2, 0.6, 3.4, x - 3, floor + 0.9, z, PLY);
    f.box(3.4, 0.5, 3.4, ...((p) => [p[0], floor + 0.2, p[1]])(at(0.56, 0.12)), '#b9ab8e'); // a second one, without
  }
  if (pit.roofed) { // the closed way across, on beams
    const [a, b] = pit.roofed, mid = (a + b) / 2, high = heightAt(...at(mid, 0)) + 1.5, wide = Math.hypot(at(b, 0)[0] - at(a, 0)[0], at(b, 0)[1] - at(a, 0)[1]);
    f.bar(point(mid, WAY[0], high), point(mid, WAY[1], high), wide, '#7d8388', 2.6);
    f.bar(point(mid, WAY[0], high - 0.4), point(mid, WAY[1], high - 0.4), wide + 0.1, '#2d5fa8', 1.1);
  }
  if (pit.rooms) {
    const HIGH = 3.5;
    for (const [u0, v0, u1, v1] of ROOMS.walls) f.bar(point(u0, v0, floor + HIGH / 2), point(u1, v1, floor + HIGH / 2), 0.3, CAST[1], HIGH);
    for (const [u0, v0, u1, v1, kind] of ROOMS.decks) {
      const y = floor + HIGH + 0.15, paint = kind === 'forms' ? FORM : PALE, ring = [[u0, v0], [u0, v1], [u1, v1], [u1, v0]];
      f.quad(...ring.map(([u, v]) => point(u, v, y)), paint);
      f.quad(...ring.map(([u, v]) => point(u, v, y - 0.3)).reverse(), kind === 'forms' ? PLY : CONCRETE);
      ring.forEach(([u, v], i) => {
        const [m, n] = ring[(i + 1) % 4];
        f.bar(point(u, v, y - 0.15), point(m, n, y - 0.15), 0.1, kind === 'forms' ? PLY : CONCRETE, 0.3);
        f.bar(point(u, v, y + 1.05), point(m, n, y + 1.05), 0.05, kind === 'forms' ? FORM : STEEL);
        for (const t of [0, 0.34, 0.67]) f.bar(point(u + (m - u) * t, v + (n - v) * t, y), point(u + (m - u) * t, v + (n - v) * t, y + 1.05), 0.05, STEEL);
      });
      if (kind === 'forms') for (let i = 0; i < 20; i++) { const [u, v] = [u0 + (u1 - u0) * ((i % 4) + 0.5) / 4, v0 + ((v1 - v0) * (Math.floor(i / 4) + 0.5)) / 5]; f.bar(point(u, v, floor), point(u, v, y - 0.3), 0.1, '#7f8c98'); }
    }
    for (const [u, v, w, h, l, paint] of ROOMS.things) f.box(w, h, l, ...((p) => [p[0], floor + h / 2, p[1]])(at(u, v)), paint);
    for (let i = 0; i < 9; i++) f.bar(point(0.06 + i * 0.04, 0.262, floor + HIGH), point(0.06 + i * 0.04, 0.33, floor), 0.06, STEEL); // props that hold a new wall
  }
  if (lid?.kind === 'forms') {
    for (let i = 0; i < 6; i++) for (let j = 0; j < 26; j++) f.bar(point(lid.from + 0.005 + i * 0.018, (j + 0.5) / 26, floor), point(lid.from + 0.005 + i * 0.018, (j + 0.5) / 26, lid.y - 0.6), 0.1, '#7f8c98'); // props under the deck
    for (let j = 0; j < 26; j++) f.bar(point(lid.from - 0.012, (j + 0.5) / 26, lid.y - 0.55), point(lid.from + 0.1, (j + 0.5) / 26, lid.y - 0.55), 0.14, FORM, 0.24);
    for (let j = 0; j <= 30; j++) f.bar(point(lid.from, j / 30, lid.y), point(lid.from, j / 30, lid.y + 1.1), 0.05, STEEL); // the rail along its edge
    for (const y of [0.55, 1.05]) f.bar(point(lid.from, 0, lid.y + y), point(lid.from, 1, lid.y + y), 0.04, FORM, 0.12);
    for (const u of [0.42, 0.55, 0.68, 0.79]) f.bar(point(u, 0.02, lid.y + 0.12), point(u, 0.98, lid.y + 0.12), 0.12, PLY, 0.24); // the edges of the pieces that are cast one after the other
    for (let i = 0; i < 34; i++) f.bar(point(0.8 + i * 0.0058, 0.03, lid.y + 0.16), point(0.8 + i * 0.0058, 0.97, lid.y + 0.16), 0.05, '#5e4c40'); // steel for the concrete
    for (let j = 0; j < 40; j++) f.bar(point(0.8, 0.03 + j * 0.024, lid.y + 0.2), point(0.995, 0.03 + j * 0.024, lid.y + 0.2), 0.05, '#66503f');
    for (let i = 0; i < 22; i++) { // stacks on the deck: boards, steel, crates
      const [x, z] = at(0.34 + luck(i, 3) * 0.42, 0.06 + luck(i, 9) * 0.88), across = luck(i, 5) > 0.5, high = 0.3 + luck(i, 6) * 0.7;
      f.box(across ? 2.6 : 1.2, high, across ? 1.2 : 2.6, x, lid.y + high / 2, z, pick([PLY, '#6b5344', STEEL, '#3f6fa3', FORM], i, 7));
    }
    for (let i = 0; i < 12; i++) { // and on the floor in the west
      const [x, z] = at(0.06 + luck(i, 13) * 0.2, 0.08 + luck(i, 17) * 0.84), high = 0.5 + luck(i, 6);
      f.box(1.3, high, 2.8, x, floor + high / 2, z, pick([FORM, FORM, PLY, STEEL], i, 7));
    }
    for (const [u, v] of [[0.1, 0.22], [0.16, 0.6], [0.2, 0.88]]) { const [x, z] = at(u, v); f.box(2.44, 2.6, 6.06, x, floor + 1.3, z, '#c8622b'); }
    const low = 1.4, high = 3.9, n = 20; // the girder along the eastern edge, below the street
    for (const y of [low, high]) for (const u of [0.972, 0.988]) f.bar(point(u, 0.02, y), point(u, 0.98, y), 0.35, RUST[0]);
    for (let i = 0; i < n; i++) for (const u of [0.972, 0.988]) f.bar(point(u, 0.02 + (0.96 * i) / n, i % 2 ? low : high), point(u, 0.02 + (0.96 * (i + 1)) / n, i % 2 ? high : low), 0.18, RUST[2]);
  } else if (lid) {
    for (let j = 0; j < 9; j++) f.bar(point(lid.from + 0.02, (j + 0.5) / 9, floor), point(lid.from + 0.02, (j + 0.5) / 9, lid.y - 0.5), 0.6, CONCRETE);
    for (let j = 0; j <= 22; j++) f.bar(point(lid.from + 0.004, j / 22, lid.y), point(lid.from + 0.004, j / 22, lid.y + 1.1), 0.05, STEEL);
    for (const y of [0.55, 1.05]) f.bar(point(lid.from + 0.004, 0, lid.y + y), point(lid.from + 0.004, 1, lid.y + y), 0.04, RED, 0.12);
    const [x, z] = at(lid.from - 0.045, 0.3), top = lid.y + 3.4; // the stairs down: a tower of scaffolding beside the lid
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) f.bar([x + i * 1.2, floor, z + j * 2], [x + i * 1.2, top, z + j * 2], 0.1, STEEL);
    for (let y = floor + 2.2, k = 0; y < top; y += 2.2, k++) {
      f.box(2.5, 0.08, 1, x, y, z + (k % 2 ? 1.6 : -1.6), PLY);
      f.bar([x + (k % 2 ? 0.6 : -0.6), y - 2.2, z + (k % 2 ? -1.4 : 1.4)], [x + (k % 2 ? 0.6 : -0.6), y, z + (k % 2 ? 1.4 : -1.4)], 0.9, STEEL, 0.1);
      for (const i of [-1, 1]) f.bar([x + i * 1.2, y + 1, z - 2], [x + i * 1.2, y + 1, z + 2], 0.06, STEEL);
    }
    const [px, pz] = at(0.93, 0.25); // the flagpole; the cloth is white, a guess
    f.bar([px, lid.y, pz], [px, lid.y + 9, pz], 0.1, WHITE);
    f.quad([px, lid.y + 8.9, pz], [px, lid.y + 7.7, pz], [px + 1.7, lid.y + 7.5, pz + 0.7], [px + 1.7, lid.y + 8.7, pz + 0.7], WHITE);
    f.quad([px + 1.7, lid.y + 8.7, pz + 0.7], [px + 1.7, lid.y + 7.5, pz + 0.7], [px, lid.y + 7.7, pz], [px, lid.y + 8.9, pz], WHITE);
  }
  return f.geometry();
}

/** A square lattice from a to b: four chords `wide` apart and the bars between them. */
function lattice(f, a, b, wide, thick, hex, step = wide * 1.15) {
  const d = [0, 1, 2].map((i) => b[i] - a[i]), long = Math.hypot(...d), t = d.map((v) => v / long), n = Math.max(2, Math.round(long / step));
  const r = [1, 0, 0], q = [0, t[2], -t[1]]; // in the plane x = 0 of its frame
  const corner = (k, s) => { const [i, j] = [[-1, -1], [1, -1], [1, 1], [-1, 1]][k % 4]; return [0, 1, 2].map((m) => a[m] + d[m] * s + ((r[m] * i + q[m] * j) * wide) / 2); };
  for (let k = 0; k < 4; k++) {
    f.bar(corner(k, 0), corner(k, 1), thick, hex);
    for (let i = 0; i < n; i++) f.bar(corner(k + (i % 2), i / n), corner(k + 1 - (i % 2), (i + 1) / n), thick * 0.55, hex);
  }
}

/** A tower crane on four splayed legs, its jib ahead. */
function towerCrane(ctx, [x, z, tx, tz, high, reach, back, foot = 4.4]) {
  const turn = Math.atan2(tx - x, tz - z), y = ctx.heightAt(x, z), f = faces(x, y, z, turn), k = kit(x, 0, z, turn);
  const FOOT = foot, KNEE = 9;
  for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    f.bar([i * FOOT, 0.6, j * FOOT], [i, KNEE, j], 0.35, CRANE);
    const drop = Math.min(0, ctx.heightAt(...k.world(i * FOOT, j * FOOT)) - y) - 0.1; // on a slope the block reaches down to the ground
    f.box(1.5, 1 - drop, 1.5, i * FOOT, (1 + drop) / 2, j * FOOT, PALE);
    f.bar([i * FOOT, 1.1, j * FOOT], [-j * FOOT, 1.1, i * FOOT], 0.35, CRANE);
    f.box(1.2, 1.6, 2.6, i * 2.4, 1.9, j * 2.6, PALE); // the weights on the frame
  }
  lattice(f, [0, 0.8, 0], [0, high, 0], 2, 0.24, CRANE);
  f.box(2.6, 0.7, 2.6, 0, high + 0.3, 0, DARK);
  f.box(1.4, 2.1, 1.7, 1.9, high + 0.5, 0.9, WHITE); // the cab
  f.box(1.44, 0.9, 1.74, 1.9, high + 0.85, 0.95, DARK);
  lattice(f, [0, high + 0.6, 0], [0, high + 7.5, 0], 1.3, 0.2, CRANE);
  lattice(f, [0, high + 1.7, 1], [0, high + 1.7, reach], 1.4, 0.18, CRANE, 2);
  f.box(1.5, 0.3, back, 0, high + 1.1, -back / 2, CRANE);
  for (const side of [-0.7, 0.7]) f.bar([side, high + 2.1, -back], [side, high + 2.1, 0], 0.07, CRANE);
  f.box(1.6, 2.6, 2.6, 0, high + 0.4, 1.6 - back, PALE);
  for (const at of [reach * 0.45, reach * 0.82, -back + 2]) f.bar([0, high + 7.5, 0], [0, high + (at < 0 ? 1.2 : 2.4), at], 0.1, DARK);
  const trolley = reach * 0.6, rope = high * 0.45;
  f.box(1.6, 0.4, 1.8, 0, high + 0.8, trolley, DARK);
  f.bar([0, high + 0.8, trolley], [0, high - rope, trolley], 0.05, DARK);
  f.box(0.5, 0.8, 0.4, 0, high - rope, trolley, CRANE);
  k.solid(ctx, FOOT + 0.8, -FOOT - 0.8, FOOT + 0.8);
  return f.geometry();
}

/** The tall crane on crawlers: a boom of lattice and in it a cage of steel bars for a wall in the ground. */
function latticeCrane(ctx, x, z, turn, hex) {
  const f = faces(x, ctx.heightAt(x, z), z, turn), up = 58, out = 17;
  for (const side of [-2.6, 2.6]) { f.box(1.1, 1.2, 8.4, side, 0.6, 0, DARK); f.box(1.2, 0.8, 7.6, side, 0.6, 0, '#4a4844'); }
  f.box(5, 0.7, 3, 0, 1.3, 0, DARK);
  f.box(3.2, 1.9, 7.6, 0, 2.7, -1.8, hex);
  f.box(4.6, 2.4, 1.4, 0, 2.7, -6.2, STEEL);
  f.box(1.2, 1.9, 2, -2, 2.8, 2.2, DARK);
  lattice(f, [0, 2.4, 1.8], [0, up, out], 1.9, 0.26, hex);
  lattice(f, [0, 3.4, -2], [0, 15, -7.5], 1.2, 0.18, hex);
  for (const side of [-0.6, 0.6]) { f.bar([side, 15, -7.5], [side, up, out], 0.09, DARK); f.bar([side, 15, -7.5], [side, 3.6, -6], 0.09, DARK); }
  f.bar([0, up, out + 0.8], [0, 34, out + 0.8], 0.09, DARK);
  lattice(f, [0, 6, out + 0.8], [0, 32, out + 0.8], 1.3, 0.12, '#6a4c3b', 1.3);
  kit(x, 0, z, turn).solid(ctx, 3.3, -6.9, 4.4);
  return f.geometry();
}

function tent(ctx, [x, z, turn, wide, long, y = ctx.heightAt(x, z)]) {
  const f = faces(x, y, z, turn), w = wide / 2, l = long / 2, wall = 2.5 + ctx.heightAt(x, z) - y, top = wall + wide * 0.28;
  f.box(wide, wall, long, 0, wall / 2, 0, WHITE);
  for (const s of [-1, 1]) {
    const slope = [[s * (w + 0.1), wall, l + 0.1], [s * (w + 0.1), wall, -l - 0.1], [0, top, -l - 0.1], [0, top, l + 0.1]];
    f.quad(...(s > 0 ? slope : slope.reverse()), '#eeefec');
    const gable = [[-w, wall, s * l], [w, wall, s * l], [0, top, s * l], [0, top, s * l]];
    f.quad(...(s > 0 ? gable : [gable[1], gable[0], gable[3], gable[2]]), WHITE);
  }
  f.box(1.3, 2.1, 0.06, 0, 1.05, l + 0.01, '#8c9296');
  return f.geometry();
}

/** Cabins on two floors with a gallery and stairs before the upper doors. */
function cabins(ctx, [x, z, turn, n, hex, lift]) {
  const f = faces(x, ctx.heightAt(x, z), z, turn), long = n * 2.5, deep = 6.2, front = deep / 2;
  if (lift) for (let i = 0; i <= n; i++) for (const at of [-front, 0, front + 1.1]) f.bar([i * 2.5 - long / 2, 0, at], [i * 2.5 - long / 2, lift, at], 0.12, STEEL);
  if (lift) f.box(long + 0.4, 0.2, deep + 1.4, 0, lift - 0.1, 0.5, STEEL);
  for (const y of [lift, lift + 2.8]) for (let i = 0; i < n; i++) {
    const at = (i + 0.5) * 2.5 - long / 2;
    f.box(2.44, 2.72, deep, at, y + 1.42, 0, hex);
    f.box(2.46, 0.1, deep + 0.04, at, y + 2.78, 0, STEEL);
    const door = i % 3 === 1;
    if (door) f.box(0.95, 2.05, 0.06, at, y + 1.1, front + 0.01, WHITE); else { f.box(1.35, 1.1, 0.05, at, y + 1.65, front + 0.01, WHITE); f.box(1.2, 0.95, 0.07, at, y + 1.65, front + 0.01, DARK); }
    f.box(1.35, 1.1, 0.05, at, y + 1.65, -front - 0.01, WHITE); f.box(1.2, 0.95, 0.07, at, y + 1.65, -front - 0.01, DARK);
  }
  const deck = lift + 2.8;
  f.box(long, 0.08, 1.1, 0, deck, front + 0.6, STEEL);
  for (const y of [0.55, 1.05]) f.bar([-long / 2, deck + y, front + 1.12], [long / 2, deck + y, front + 1.12], 0.05, FORM);
  for (let i = 0; i <= n; i++) f.bar([i * 2.5 - long / 2, 0, front + 1.12], [i * 2.5 - long / 2, deck + 1.1, front + 1.12], 0.07, STEEL);
  f.bar([long / 2, deck, front + 0.6], [long / 2 + deck * 0.95, 0.1, front + 0.6], 1, STEEL, 0.12);
  for (const side of [0.12, 1.1]) f.bar([long / 2, deck + 1, front + side], [long / 2 + deck * 0.95, 1.1, front + side], 0.05, FORM);
  const k = kit(x, 0, z, turn);
  k.block(ctx, -long / 2, -front, long / 2, front + 1.2);
  k.block(ctx, long / 2, front, long / 2 + deck * 0.95, front + 1.2);
  return f.geometry();
}

/** A hoarding of plates 2.4 m long, or a fence. The painted ones carry large plain shapes, made up. */
function hoarding(ctx, [kind, ...line]) {
  const out = [];
  for (let i = 0; i + 3 < line.length; i += 2) {
    const [ax, az, bx, bz] = line.slice(i, i + 4), long = Math.hypot(bx - ax, bz - az), n = Math.round(long / 2.4), wide = long / n, turn = Math.atan2(-(bz - az), bx - ax);
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, f = faces(x, ctx.heightAt(x, z), z, turn), w = wide / 2, seed = i * 31 + j;
      if (kind === 'fence') {
        f.box(wide - 0.12, 0.8, 0.5, 0, 0.35, 0, pick(CAST, seed));
        f.box(wide - 0.12, 0.3, 0.7, 0, 0.1, 0, pick(CAST, seed));
        for (const y of [0.95, 1.55, 2.2]) f.box(wide, 0.05, 0.05, 0, y, 0, STEEL);
        for (let q = 0; q < 8; q++) f.box(q ? 0.018 : 0.06, 1.4, q ? 0.018 : 0.06, -w + (q * wide) / 8, 1.5, 0, STEEL);
        out.push(f.geometry());
        continue;
      }
      if (kind === 'rail') { // the beam on the piles, with a red rail
        f.box(wide, 0.35, 0.7, 0, 0.1, 0, CONCRETE);
        f.box(0.06, 1.1, 0.06, -w, 0.8, 0, STEEL);
        for (const y of [0.75, 1.3]) f.box(wide, 0.16, 0.05, 0, y, 0, RED);
        out.push(f.geometry());
        continue;
      }
      if (kind === 'blocks') { f.box(wide - 0.05, 0.75, 0.5, 0, 0.35, 0, pick(CAST, seed)); out.push(f.geometry()); continue; }
      f.box(wide, 2.5, 0.08, 0, 1.25, 0, kind === 'plain' ? pick(['#5d625f', '#666b67', '#585d5a'], seed) : pick([PLY, '#b39668', '#9f8258'], seed));
      f.box(0.1, 2.2, 0.1, -w, 1.1, 0.09, kind === 'plain' ? STEEL : PLY); // the posts stand behind
      if (kind === 'painted') { // hills in long waves from plate to plate, and a disc on every third
        const face = (pts, hex, layer) => f.quad(...pts.map(([u, v]) => [u * w, v * 2.46 + 0.02, -0.05 - 0.006 * layer]).reverse(), hex);
        const part = Math.floor(seed / 8), hue = (n) => MURAL[(part + n) % 6];
        const hill = (n, i) => 0.62 - n * 0.24 + 0.17 * Math.sin(i * (0.5 + n * 0.21) + n * 2 + part);
        face([[-1, 0], [1, 0], [1, 1], [-1, 1]], hue(0), 0);
        if (seed % 3 === 1) for (let q = 0; q < 4; q++) {
          const rim = (n) => [Math.cos((n * Math.PI) / 4) * 0.62, 0.7 + (Math.sin((n * Math.PI) / 4) * 0.62 * w) / 2.46];
          face([[0, 0.7], rim(2 * q), rim(2 * q + 1), rim(2 * q + 2)], hue(4), 1);
        }
        for (const n of [0, 1, 2]) face([[-1, 0], [1, 0], [1, hill(n, j + 1)], [-1, hill(n, j)]], hue(n + 1), n + 2);
      }
      out.push(f.geometry());
    }
    kit((ax + bx) / 2, 0, (az + bz) / 2, turn).block(ctx, -long / 2, -0.15, long / 2, 0.15);
  }
  return out;
}

/** A stack of boards, steel or crates on two battens. */
function stack(ctx, [x, z, turn, wide, high, long, i]) {
  const f = faces(x, ctx.heightAt(x, z), z, turn), hex = pick([PLY, PLY, '#6b5344', STEEL, '#3f6fa3', FORM, RUST[1], PALE, '#4d5356'], i, 7);
  for (const at of [-0.3, 0.3]) f.box(wide, 0.12, 0.12, 0, 0.04, at * long, '#6b5344');
  f.box(wide, high, long, 0, 0.1 + high / 2, 0, hex);
  if (luck(i, 8) > 0.6) f.box(wide * 0.8, 0.25, long * 0.9, 0, 0.22 + high, 0, pick(['#2d5fa8', PLY, STEEL], i, 9)); // something on top, or a sheet
  kit(x, 0, z, turn).block(ctx, -wide / 2, -long / 2, wide / 2, long / 2);
  return f.geometry();
}

const MAKE = {
  rig: (ctx, k, hex, i) => pileRig(ctx, k, 22 + (i % 3) * 3, hex),
  crane: (ctx, k, hex, i) => crawlerCrane(ctx, k, { reach: 9 + (i % 3) * 2, up: 24 + (i % 2) * 6, rope: 14, colour: hex }),
  mixer: (ctx, k, hex) => mixer(ctx, k, hex),
  excavator: (ctx, k, hex) => excavator(ctx, k, hex),
};

export default {
  name: 'station-pits',
  order: 9.6, // before furniture and trees are set, and before terrain-trenches.js opens the ground
  async init(ctx) {
    if (!ctx.terrain) return;
    const { scene, camera } = ctx, heightAt = (x, z) => ctx.heightAt(x, z);
    const { points } = await ctx.load('furniture');
    clearLamps(points.street_lamp, NO_LAMPS.map(([x, z]) => ({ x, z })));
    for (const [x, z, turn, wide, long] of TENTS) kit(x, 0, z, turn).solid(ctx, wide / 2, -long / 2, long / 2); // before the pits: of two that overlap, blockedAt() gives the first, and the camera looks through a pit but not into a tent on its deck
    for (const pit of PITS) { // so do the camera and the rider at a house that is being built, and at a closed way, which stands out over the pit's edges
      const { at } = plan(pit);
      if (pit.rooms) ctx.addCollider(Float64Array.from(pit.quad), 'landmark');
      if (pit.roofed) { // as wide as it is drawn
        const [a, b] = pit.roofed, mid = (a + b) / 2, [from, to] = WAY.map((v) => at(mid, v)), [left, right] = [at(a, 0), at(b, 0)];
        const half = Math.hypot(right[0] - left[0], right[1] - left[1]) / 2, long = Math.hypot(to[0] - from[0], to[1] - from[1]);
        const [u, w] = [(-(to[1] - from[1]) / long) * half, ((to[0] - from[0]) / long) * half];
        ctx.addCollider(Float64Array.of(from[0] + u, from[1] + w, from[0] - u, from[1] - w, to[0] - u, to[1] - w, to[0] + u, to[1] + w), 'landmark');
      }
    }
    for (const { quad } of PITS) { (ctx.groundHoles ??= []).push(quad); ctx.addCollider(Float64Array.from(quad), 'pit', { h: 0 }); }
    const material = ctx.materials.cover(new MeshLambertMaterial({ vertexColors: true, name: 'station-pits' }), 'concrete');
    const walls = new Mesh(mergeGeometries(PITS.map((pit) => shell(pit, heightAt))), material);
    walls.name = 'station-pits';
    walls.castShadow = walls.receiveShadow = true;
    scene.add(walls, noGrass(heightAt));

    ctx.later('station-pits', async ({ add }) => {
      const paint = new MeshLambertMaterial({ vertexColors: true, name: 'station-sites' }), bulbs = [];
      const show = async (name, parts, seen) => {
        const mesh = new Mesh(mergeGeometries(parts), paint);
        mesh.name = name;
        mesh.castShadow = mesh.receiveShadow = true;
        mesh.geometry.computeBoundingSphere();
        const { center } = mesh.geometry.boundingSphere;
        await add(mesh);
        ctx.onUpdate(() => { mesh.visible = camera.position.distanceTo(center) < seen; }, 'station-pits');
      };
      const placeAt = (x) => (x < 400 ? 'haga' : x < 1010 ? 'school' : x < 1500 ? 'korsvagen' : 'liseberg'); // Haga with Rosenlund
      for (const place of ['korsvagen', 'haga', 'school', 'liseberg']) {
        const here = ([x]) => placeAt(x) === place;
        await show(place + '-pits', PITS.filter((p) => here(p.quad)).map((p) => fittings(p, heightAt, bulbs)), NEAR);
        await show(place + '-cabins', [...TENTS.filter(here).map((t) => tent(ctx, t)), ...CABINS.filter(here).map((c) => cabins(ctx, c)), ...HOARDINGS.filter((h) => here(h.slice(1))).flatMap((h) => hoarding(ctx, h))], NEAR);
        const tall = TOWER_CRANES.filter(here).map((c) => towerCrane(ctx, c)), low = [];
        for (const [i, [kind, x, z, turn, hex, y = ctx.heightAt(x, z)]] of MACHINES.entries()) {
          if (!here([x])) continue;
          if (kind === 'lattice') { tall.push(latticeCrane(ctx, x, z, turn, hex)); continue; }
          const k = kit(x, y, z, turn);
          MAKE[kind](ctx, k, hex, i);
          (kind === 'rig' || kind === 'crane' ? tall : low).push(...k.parts);
        }
        low.push(...STACKS.filter(here).map((s) => stack(ctx, s)));
        await show(place + '-machines', low, NEAR);
        await show(place + '-cranes', tall, FAR);
      }
      const [mx, my, mz] = bulbs[0], string = faces();
      for (const [x, y, z] of bulbs) string.box(0.16, 0.16, 0.16, x - mx, y - my, z - mz, '#ffffff');
      const glow = new MeshBasicMaterial({ color: '#000000' }), lamps = new Mesh(string.geometry(), glow);
      lamps.name = 'korsvagen-bulbs';
      lamps.position.set(mx, my, mz);
      await add(lamps);
      ctx.onUpdate(() => { lamps.visible = camera.position.distanceTo(lamps.position) < 2 * NEAR; }, 'station-pits');
      ctx.sky?.onChange?.(({ night }) => { glow.color.set('#fff1d6').multiplyScalar(0.25 + 1.5 * night); });
    }, { standard: true });
  },
};
