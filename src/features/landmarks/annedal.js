// Annedalskyrkan, 1910, by Theodor Wåhlin: grey-brown brick striped with granite, on a shelf in the hillside. A steep nave from north to south,
// three cross gables on each side, a lower chancel with a round apse to the south, and a tower with an eight-sided hood of pale copper.
// Places and most heights of the roofs are measured (city base map and aerial photos); brickwork, colours and the south and east sides follow
// photographs. The windows of the north and west sides are interpretations. Of the doors, three stand where footpaths of the map end: the eastern
// one in the north front, the north-east wing's and the tower's. What is measured and what is a guess: docs/reference/annedalskyrkan.md.
import { C, paint } from '../../core/landmark-kit.js';
import { at, edges, rect } from './facade.js';
import { corbels, lantern, steppedBase } from './masonry.js';

const BRICK = paint('#7d6d5d', 'brick'), DARK = paint('#625446', 'brick'), STONE = paint('#b5a78f', 'step'), ROCK = paint('#8f897f', 'granite');
const SHEET = paint('#626b71', 'copper'), HOOD = paint('#8b9792', 'copper'), PATINA = paint('#75857f', 'copper'), TRIM = paint('#4e4039', 0);
const OAK = paint('#4a3324', 'wood'), LOUVRE = paint('#2b2b2a', 'wood'), LEAD = paint('#4d4f4e', 0);
const GLASS = { arch: true, frame: DARK, fw: 0.16, out: 0.05, bars: [1, 6], bar: LEAD, lit: 1, depth: 0.42 };

const NAVE = { x: [-14.5, 23.4], z: [-3.5, 13.1], eave: 16.5, ridge: 29.5 };
const LEVEL = 0.75; // metres from one granite stripe to the next
const SURROUND = 0.55; // width of the granite on each side of a door

/** Granite flush with the bricks: only its face, 4 cm out of the wall, since its edges would be too thin to see. `w` wide round the wall point (x, z). */
const inlay = (f, x, z, nx, nz, w, y0, y1) => {
  const P = (u, y) => [x + nz * u + nx * 0.04, y, z - nx * u + nz * 0.04], h = w / 2;
  f.quad(STONE, P(-h, y0), P(h, y0), P(h, y1), P(-h, y1), [nx, 0, nz]);
};
/** A row of upright strips along a wall, their tops at `y`. */
const frieze = (f, e, y, pitch, w, h) => { const n = Math.max(1, Math.round(e.len / pitch)); for (let i = 0; i < n; i++) inlay(f, ...at(e, (e.len * (i + 0.5)) / n), ...e.n, w, y - h, y); };

/** Granite foot that follows the hillside. It stops on both sides of a `door` [x, z, width]: its sloping top would cross the opening. */
function base(p, f, walls, drop, { door, out = 0.22, ...o } = {}) {
  const parts = walls.flatMap((e) => {
    if (!door) return [e];
    const [ux, uz] = [(e.b[0] - e.a[0]) / e.len, (e.b[1] - e.a[1]) / e.len], dx = door[0] - e.a[0], dz = door[1] - e.a[1], t = dx * ux + dz * uz, half = door[2] / 2 + SURROUND + out;
    if (Math.abs(dx * uz - dz * ux) > 0.1 || t < 0 || t > e.len) return [e]; // the door is in another wall
    return [[0, t - half], [t + half, e.len]].filter(([a, b]) => b - a > 0.2).map(([a, b]) => ({ ...e, a: at(e, a), b: at(e, b), len: b - a }));
  });
  steppedBase(p, f, parts, drop, ROCK, { above: 0.4, least: -99, out, ...o });
}

export function annedal(p, f, drop) {
  const G = p.ground, FOOT = -drop;

  /** Arched window that stays clear of the hillside, on a granite sill. */
  const pane = (x, z, n, y, top, wide, o = {}) => {
    const s = Math.max(y, G(x + n[0], z + n[1]) + 1.2);
    if (top - s < wide * 1.3) return;
    f.window(x, z, ...n, s, wide, top - s, { ...GLASS, ...o });
    f.block(x, z, ...n, wide + 0.5, s - 0.45, s - 0.12, 0.16, STONE);
  };
  /** Granite stripes: round the walls `all` up to `low`, and above that only `wide` metres at each corner. */
  const stripes = (ring, low, top, wide, all = edges(ring)) => {
    for (let y = Math.ceil(FOOT / LEVEL) * LEVEL; y < top - 0.4; y += LEVEL) for (const e of all) {
      if (y < low) inlay(f, ...at(e, e.len / 2), ...e.n, e.len, y, y + 0.26);
      else for (const t of [wide / 2, e.len - wide / 2]) inlay(f, ...at(e, t), ...e.n, wide, y, y + 0.26);
    }
  };
  /** Pale strips under the slopes of a gable. Their feet step down in groups of three, with a small ledge under every third. (x, z) = its middle. */
  const strips = (x, z, [nx, nz], half, eave, ridge) => {
    const pitch = 0.62, pt = (u) => [x + nz * u, z - nx * u], slope = (ridge - eave) / half, n = Math.floor((half - 0.7) / pitch);
    for (let i = -n; i <= n; i++) {
      const u = i * pitch, top = ridge - (Math.abs(u) + 0.12) * slope - 0.75, step = Math.ceil(Math.abs(i) / 3) * 3 * pitch, foot = Math.max(ridge - step * slope - 2.3, eave - 0.6);
      if (top - foot <= 0.4) continue;
      inlay(f, ...pt(u), nx, nz, 0.26, foot, top);
      if (i % 3 === 0) f.block(...pt(u), nx, nz, pitch * 1.9, foot - 0.16, foot, 0.08, STONE);
    }
  };
  /**
   * Pitched roof over a rectangle, ridge along 'x' or 'z'. `ends` = [low end, high end], true where a gable wall stands: it rises over the
   * roof under a coping, with a capped shoulder at each foot. A roof that runs into a higher one has no end there.
   */
  const pitched = (along, [u0, u1], [v0, v1], eave, ridge, ends) => {
    const X = along === 'x', P = (u, y, v) => (X ? [u, y, v] : [v, y, u]), m = (v0 + v1) / 2, half = m - v0, slope = (ridge - eave) / half, over = 0.3, low = eave - over * slope;
    for (const s of [-1, 1]) {
      const v = m + s * (half + over), side = X ? [0, 0, s] : [s, 0, 0];
      f.quad(SHEET, P(u0, low, v), P(u1, low, v), P(u1, ridge, m), P(u0, ridge, m), [0, 1, 0]);
      f.quad(TRIM, P(u0, low - 0.24, v), P(u1, low - 0.24, v), P(u1, low, v), P(u0, low, v), side); // gutter
      f.quad(TRIM, P(u0, low - 0.24, v), P(u1, low - 0.24, v), P(u1, low - 0.24, m + s * half), P(u0, low - 0.24, m + s * half), [0, -1, 0]);
    }
    [[u0, -1], [u1, 1]].forEach(([u, d], i) => {
      if (!ends[i]) return;
      const N = X ? [d, 0, 0] : [0, 0, d], thick = 0.45, up = 0.32, b = u - d * thick;
      f.tri(BRICK, P(u, eave, v0), P(u, eave, v1), P(u, ridge + up, m), N);
      for (const s of [-1, 1]) {
        const v = m + s * half, q = (w, y) => [[w, y, v], [w, ridge + up, m]];
        const [A, B] = q(u + d * 0.12, eave + up), [D, E] = q(b, eave + up);
        f.quad(TRIM, P(...A), P(...B), P(...E), P(...D), [0, 1, 0]);
        f.quad(TRIM, P(...A), P(...B), P(B[0], B[1] - 0.4, B[2]), P(A[0], A[1] - 0.4, A[2]), N);
        f.quad(BRICK, P(...D), P(...E), P(E[0], E[1] - 0.7, E[2]), P(D[0], D[1] - 0.7, D[2]), N.map((k) => -k));
        const [sx, , sz] = P(u - d * 0.4, 0, v - s * 0.3);
        p.box(0.95, 1.5, 0.95, BRICK, sx, eave - 0.1, sz); p.box(1.1, 0.2, 1.1, TRIM, sx, eave + 0.7, sz); p.cyl(0.05, 0.72, 0.4, 4, TRIM, sx, eave + 1, sz);
      }
      const [x, , z] = P(u, 0, m);
      strips(x, z, [N[0], N[2]], half, eave, ridge);
    });
  };
  /** Low wing or bay with its gable to the east (s = 1) or the west (-1); its roof runs back into the nave's. */
  const bay = ([x0, x1], z, s, eave, ridge, low, door) => {
    const [a, b] = s > 0 ? [NAVE.z[1] - 1, z] : [z, NAVE.z[0] + 1], ring = rect(x0, x1, a, b), all = edges(ring), front = all[s > 0 ? 2 : 0];
    const depth = Math.max(0, (ridge - NAVE.eave) / ((NAVE.ridge - NAVE.eave) / 8.3)) + 1.2; // how far its ridge reaches into the roof of the nave, and 1.2 m more
    f.walls(ring, FOOT, eave, BRICK);
    pitched('z', s > 0 ? [NAVE.z[1] - depth, z] : [z, NAVE.z[0] + depth], [x0, x1], eave, ridge, [s < 0, s > 0]);
    stripes(ring, low, eave, 0.7, [front]);
    base(p, f, [front], drop, { door });
    return { ring, all, mid: (x0 + x1) / 2, n: front.n };
  };

  // Nave.
  const nave = rect(NAVE.x[0], NAVE.x[1], NAVE.z[0], NAVE.z[1]), [west, north, east] = edges(nave), CZ = (NAVE.z[0] + NAVE.z[1]) / 2;
  f.walls(nave, FOOT, NAVE.eave, BRICK); stripes(nave, 0, NAVE.eave, 0.9);
  pitched('x', NAVE.x, NAVE.z, NAVE.eave, NAVE.ridge, [true, true]);
  for (const e of [east, west]) frieze(f, e, NAVE.eave - 0.35, 0.7, 0.42, 0.4);
  for (const [x, s] of [[NAVE.x[0] + 0.3, -1], [NAVE.x[1] - 0.3, 1]]) { // sheet-clad block on each gable, with a cross on its face
    p.box(1.3, 2.4, 1.5, TRIM, x, NAVE.ridge + 0.6, CZ); p.box(1.5, 0.18, 1.75, HOOD, x, NAVE.ridge + 1.85, CZ);
    p.box(0.14, 1.5, 0.28, HOOD, x + s * 0.7, NAVE.ridge + 0.7, CZ); p.box(0.14, 0.28, 0.95, HOOD, x + s * 0.7, NAVE.ridge + 1, CZ);
  }

  // East: three shallow bays with slender windows. West: the aisle under three deeper gables.
  for (let i = 0; i < 3; i++) {
    const e = 13.4 - i * 8.67, b = bay([e - 8.67, e], 14, 1, 13.4, 19, 1.4);
    for (const u of [-2.3, 0, 2.3]) pane(b.mid + u, 14, b.n, 3.2, u ? 10.4 : 11.6, 0.95);
    const w = 14.1 - i * 8.87, c = bay([w - 8.87, w], -13, -1, 15.3, 21.5, -1.6);
    if (i === 2) { pane(c.mid + 1.6, -13, c.n, 3, 11, 1.15); continue; } // a guess: beside the tower, which hides it from the south
    for (const u of [-2.4, 0, 2.4]) {
      pane(c.mid + u, -13, c.n, 3, u ? 11 : 12.4, 1.15);
      f.window(c.mid + u, -13, ...c.n, -0.6, 0.6, 1.3, { ...GLASS, bars: [0, 1], depth: 0.3 });
    }
  }

  // North front: the round chapel between two doors, tall windows above, and a wing at each side with its gable to the side.
  const NX = NAVE.x[1], ne = bay([13.4, 23.3], 16.7, 1, 9.7, 14.6, 1.4, [15.7, 16.7, 1.3]), nw = bay([14.1, 23.3], -8.5, -1, 9.7, 14.6, 0);
  for (const b of [ne, nw]) { stripes(b.ring, 0.8, 9.7, 0.7, [b.all[1]]); for (const u of [-0.9, 0.9]) pane(b.mid + u + 2, b === ne ? 16.7 : -8.5, b.n, 4.6, 8.4, 0.75, { bars: [1, 3] }); }
  round(f, p, NX, CZ, 1, 3.8, FOOT, 7.2, 10.6, pane, stripes, drop, [0.8, 5.4]);
  for (const u of [-2.4, 0, 2.4]) pane(NX, CZ + u, north.n, 12.2, u ? 17.6 : 19.4, 1.15);
  for (const z of [10, -0.4]) portal(p, f, NX, z, 1, 0, Math.max(G(NX + 1, z), G(NX + 2, z)) + 0.35, 1.5, 2.9, FOOT, false);
  portal(p, f, 15.7, 16.7, 0, 1, G(15.7, 17.9) + 0.3, 1.3, 2.6, FOOT, true);

  // Chancel and apse.
  const cz = 4.7, chancel = rect(-22.3, NAVE.x[0] + 0.5, -1.3, 10.7), walls = edges(chancel);
  f.walls(chancel, FOOT, 15, BRICK); stripes(chancel, -0.6, 15, 0.8, [walls[0], walls[2], walls[3]]);
  pitched('x', [-22.3, NAVE.x[0]], [-1.3, 10.7], 15, 23.3, [true, false]);
  for (const e of [walls[0], walls[2]]) frieze(f, e, 14.45, 0.75, 0.5, 0.42);
  round(f, p, -22.3, cz, -1, 4.5, FOOT, 13, 18.6, pane, stripes, drop, [2.6, 9.4]);

  // Vestry in the corner between nave and chancel: its gable looks east, five slits south.
  const v = rect(-22.4, -12.7, 9.7, 17.4), vs = edges(v);
  f.walls(v, FOOT, 7.6, BRICK); stripes(v, 1.6, 7.6, 0.7, vs.slice(1)); base(p, f, vs.slice(1), drop, { door: [-17.55, 17.4, 1.2] });
  pitched('z', [9.7, 17.4], [-22.4, -12.7], 7.6, 14.1, [false, true]);
  frieze(f, vs[3], 7.1, 0.75, 0.5, 0.3);
  for (let i = 0; i < 5; i++) pane(-22.4, 11.6 + i * 1.15, [-1, 0], 3.2, 5.6, 0.42, { bars: [0, 2], depth: 0.26 });
  for (const u of [-1, 0, 1]) pane(-17.55 + u, 17.4, [0, 1], 7, 9.3, 0.6, { bars: [0, 2] });
  for (const u of [-2.6, 2.6]) pane(-17.55 + u, 17.4, [0, 1], 3, 4.8, 0.7, { bars: [1, 1] });
  portal(p, f, -17.55, 17.4, 0, 1, G(-17.55, 18.6) + 0.3, 1.2, 2.4, FOOT, true);

  // Low link between tower, chancel and the last western bay, under a lean-to roof.
  const end = -12.4, link = rect(-20.3, end, -8.4, -1.2);
  f.walls(link, FOOT, 8.6, BRICK); stripes(link, 0, 8.6, 0.6, [edges(link)[3]]); base(p, f, [edges(link)[3]], drop);
  f.quad(SHEET, [-20.6, 8.5, -8.4], [-20.6, 8.5, -1.2], [end, 12, -1.2], [end, 12, -8.4], [0, 1, 0]);
  for (const z of [-1.3, -8.3]) f.tri(BRICK, [-20.3, 8.6, z], [end, 8.6, z], [end, 11.9, z], [0, 0, z > -5 ? 1 : -1]);
  for (const z of [-6.4, -4.4]) pane(-20.3, z, [-1, 0], 3.4, 6.4, 0.8, { bars: [1, 2] });

  tower(p, f, pane, stripes, drop);
}

/** Half-round building on a wall across x, bulging towards s: striped foot, tall windows, a frieze of granite strips, a half-cone of greenish copper. */
function round(f, p, x, z, s, r, foot, eave, top, pane, stripes, drop, [sill, head]) {
  const ring = f.apse(x, z, s, 0, r, foot, eave, top, BRICK, PATINA, 14, TRIM), facets = edges(ring).slice(0, 14);
  stripes(ring, 0.8, 1.2, 0.4, facets); base(p, f, facets, drop, { seg: 3 });
  for (const e of facets) frieze(f, e, eave - 0.75, 0.36, 0.17, 0.75);
  f.band(ring, eave - 1.7, eave - 1.52, 0.07, STONE);
  for (const i of [2, 7, 11]) { // on a facet, or on the edge between the two middle ones
    const a = Math.PI * ((i + (i === 7 ? 0 : 0.5)) / 14 - 0.5), n = [s * Math.cos(a), s * Math.sin(a)], k = r * Math.cos(Math.PI / 28) + (i === 7 ? 0.03 : 0);
    pane(x + n[0] * k, z + n[1] * k, n, sill, head, 0.95, { bars: [1, 5] });
  }
}

/** Tower: striped brick with paired louvres, then copper gone pale grey-green: a clock stage between four small turrets, an eight-sided hood, a lantern. */
function tower(p, f, pane, stripes, drop) {
  const cx = -16.4, cz = -12.15, h = 3.87, TOP = 37.8, sq = (k) => rect(cx - k, cx + k, cz - k, cz + k), ring = sq(h), all = edges(ring), G = p.ground;
  f.walls(ring, -drop, TOP, BRICK); base(p, f, all, drop, { out: 0.35, above: 1, door: [cx + h, -14.6, 1.1] });
  stripes(ring, 1.4, 22, 0.6); // the corners of the lower part, then richer ones round the bells
  for (const e of all) {
    const [x, z] = at(e, e.len / 2);
    for (const y of [24.6, 26.4, 28.2, 30.6, 32.2, 32.9, 34.6]) for (const t of [0.95, e.len - 0.95]) inlay(f, ...at(e, t), ...e.n, 1.9, y, y + 0.32);
    f.block(x, z, ...e.n, e.len, 26, 26.3, 0.16, STONE); // sill under the louvres
    for (const u of [-1.05, 1.05]) f.window(...at(e, e.len / 2 + u), ...e.n, 26.4, 1.25, 7.5, { arch: true, glass: LOUVRE, frame: DARK, fw: 0.16, out: 0.06, bars: [0, 9], bar: TRIM, thick: 0.13, depth: 0.55 });
    for (const y of [28.2, 30.6, 32.2]) f.block(x, z, ...e.n, 0.72, y, y + 0.32, 0.08, STONE);
    frieze(f, e, 36.6, 0.55, 0.24, 1.35);
    corbels(f, e, 37.25, STONE, { pitch: 0.4, w: 0.2, h: 0.24, d: 0.2 });
    for (const y of [10.5, 17]) pane(x, z, e.n, y, y + 2.6, 0.7, { bars: [0, 3] });
    f.window(x, z, ...e.n, 21.5, 0.5, 1.6, { ...GLASS, bars: [0, 1] });
  }
  f.band(ring, 37.25, 37.6, 0.32, STONE); f.band(ring, 37.6, TOP, 0.42, TRIM);
  // Sloping skirt up to the eight-sided clock stage.
  const oct = (r) => Array.from({ length: 8 }, (_, i) => { const a = ((i + 0.5) * Math.PI) / 4; return [cx + (Math.cos(a) * r) / Math.cos(Math.PI / 8), cz + (Math.sin(a) * r) / Math.cos(Math.PI / 8)]; });
  p.walls(sq(h + 0.35), TOP, 39.6, HOOD, sq(2.9));
  const stage = oct(3.05);
  f.walls(stage, 38.6, 43.4, TRIM);
  for (const y of [39.6, 40.1]) f.band(stage, y, y + 0.22, 0.2, HOOD);
  f.band(stage, 43.1, 43.5, 0.42, TRIM);
  for (const e of edges(stage)) if (Math.abs(e.n[0]) > 0.9 || Math.abs(e.n[1]) > 0.9) f.clock(...at(e, e.len / 2, 0.04), ...e.n, 41.75, 0.98);
  // Hood: a flared foot, then steep sides bending inwards to the lantern.
  const rings = [[3.5, 43.5], [3.25, 44.1], [2.95, 45.6], [2.35, 47.4], [1.65, 49.2], [1.15, 50.5]].map(([r, y]) => [oct(r), y]);
  rings.slice(1).forEach(([up, y1], i) => f.slope(rings[i][0], up, rings[i][1], y1, HOOD));
  const light = oct(1);
  f.band(light, 50.4, 50.65, 0.22, TRIM); f.walls(light, 50.4, 52, TRIM);
  for (const e of edges(light)) f.window(...at(e, e.len / 2), ...e.n, 50.85, 0.42, 0.85, { glass: LOUVRE, frame: HOOD, fw: 0.06, out: 0.03, bars: [0, 0], depth: 0.12 });
  f.band(light, 51.9, 52.15, 0.32, TRIM);
  p.lathe([[1.4, 0], [1.25, 0.35], [0.95, 0.75], [0.42, 1.1], [0.16, 1.5], [0.08, 2]], 8, HOOD, cx, 52.12, cz);
  p.ball(0.2, TRIM, cx, 54.1, cz); p.limb([cx, 54, cz], [cx, 56, cz], 0.05, 0.03, C.dark, 5); p.box(0.05, 0.5, 0.75, TRIM, cx, 55.7, cz + 0.1); // weathercock
  // Corner turrets: granite and brick in turns under a bell of copper.
  for (const [a, b] of sq(h - 0.55)) {
    for (let k = 0; k < 5; k++) p.cyl(k > 3 ? 0.62 : 0.78, k > 3 ? 0.78 : 0.8, 0.62, 8, k % 2 ? BRICK : STONE, a, TOP + 0.3 + k * 0.6, b);
    p.lathe([[0.6, -0.02], [1, 0], [0.95, 0.25], [0.66, 0.6], [0.5, 0.95], [0.54, 1.05], [0.4, 1.4], [0.12, 1.8], [0.04, 2.3]], 8, HOOD, a, TOP + 2.95, b);
  }
  portal(p, f, cx + h, -14.6, 1, 0, G(cx + h + 0.8, -14.6) + 0.4, 1.1, 2.4, -drop, false, 0.45); // where the path along the west side ends; clear of the wide granite foot

  // Round stair turret on the corner.
  const X = cx - h, Z = cz - h, T = 11, stair = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return [X + Math.cos(a) * 1.8, Z + Math.sin(a) * 1.8]; }), sides = edges(stair).filter((e) => e.n[0] < 0.25 && e.n[1] < 0.25);
  f.walls(stair, -drop, T, BRICK); base(p, f, sides, drop, { seg: 3, above: 0.8 });
  for (let y = Math.ceil(-drop / LEVEL) * LEVEL; y < 1.4; y += LEVEL) f.band(stair, y, y + 0.26, 0.03, STONE);
  for (const e of sides) frieze(f, e, T - 0.35, 0.36, 0.17, 0.75);
  sides.forEach((e, i) => { if (i % 2) f.window(...at(e, e.len / 2), ...e.n, 1.2 + i * 0.9, 0.3, 1.3, { ...GLASS, bars: [0, 0], fw: 0.08, depth: 0.16 }); });
  p.lathe([[1.75, -0.02], [2.1, 0], [1.95, 0.35], [1.2, 1.7], [0.45, 2.7], [0.05, 3.5]], 16, HOOD, X, T, Z);
}

/** Arched door in a granite surround, with steps down to the ground; the surround goes down to `foot` and stands `d` out. `lamp` = a lantern beside it. */
function portal(p, f, x, z, nx, nz, y, w, h, foot, lamp, d = 0.18) {
  const half = w / 2 + SURROUND;
  f.block(x, z, nx, nz, half * 2, foot, y + h + 0.5, d, STONE);
  f.window(x + nx * d, z + nz * d, nx, nz, y, w, h, { arch: true, glass: OAK, frame: ROCK, fw: 0.2, out: 0.08, bars: [1, 2], depth: 0.45 });
  if (lamp) lantern(p, x + nz * (half + 0.4), y + 2.3, z - nx * (half + 0.4), nx, nz);
  p.steps(x + nx * d, z + nz * d, nx, nz, half * 2, y, 1);
}
