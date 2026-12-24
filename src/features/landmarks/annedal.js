// Annedalskyrkan: a brick church on a steep hillside, with a tower towards the street and transepts under their own roofs.
// The plan follows the map outline. Heights, windows, doorways, brickwork and colours are interpretations.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';
import { buttress, corbels, cross, feet, gableCorbels, lantern, niches, steppedBase } from './masonry.js';

const brick = (hex) => paint(hex, 'brick');
const RED = brick('#8a6050'), RED_DARK = brick('#6a493e'), TILE = paint('#64737c', 'slate'), COPPER = paint('#86b3a0', 'copper');
const ROCK = paint('#8f897f', 'granite'), STONE = paint('#b3aa9a', 'step'), OAK = paint('#4a3324', 'wood'), OAK_BAR = paint('#6a4c35', 'wood'), LOUVRE = paint('#2b2d2c', 'wood'), LEAD = paint('#5d6262', 0);

export function annedal(p, f, drop) {
  const w = { arch: true, frame: RED_DARK, fw: 0.28, bars: [1, 5], bar: LEAD, lit: 1, depth: 0.42 }, G = p.ground;
  const mid = (e, t = 0.5) => [e.a[0] + (e.b[0] - e.a[0]) * t, e.a[1] + (e.b[1] - e.a[1]) * t];
  /** Arched window whose sill stays clear of the hillside; left out where too little of it would show. */
  const pane = (x, z, n, y, top, wide, o = {}) => { const s = Math.max(y, G(x + n[0], z + n[1]) + 1.3); if (top - s > wide * 1.3) f.window(x, z, ...n, s, wide, top - s, { ...w, sill: 0.2, ...o }); };
  const block = (r, eave, ridge, base) => {
    const all = edges(r);
    f.walls(r, -drop, eave, RED); steppedBase(p, f, base.map((i) => all[i]), drop, ROCK);
    f.band(r, eave - 0.75, eave - 0.6, 0.1, RED_DARK); f.band(r, eave - 0.3, eave, 0.3, RED_DARK);
    f.hip(r[0][0], r[1][0], r[0][1], r[2][1], eave, ridge, TILE, { over: 0.45, end: 0, wall: RED });
    return all;
  };
  const gable = (x, z, nz, half, eave, ridge) => { gableCorbels(f, x, z, 0, nz, half, eave + 0.1, ridge - 0.35, RED_DARK); cross(p, x, ridge - 0.1, z + nz * 0.1, 'x', 0.7); };

  // Nave: tall windows between buttresses.
  const nave = block(rect(-12.8, 13.9, -13.1, 13.1), 13.4, 24.4, [0, 2]);
  for (const e of [nave[0], nave[2]]) {
    corbels(f, e, 13.1, RED_DARK);
    for (let i = 0; i < 5; i++) pane(...mid(e, (i + 0.5) / 5), e.n, 3.2, 11, 2.2, { bars: [2, 7] });
    for (let i = 0; i <= 5; i++) { const [x, z] = mid(e, Math.min(Math.max(i / 5, 0.03), 0.97)), g = G(x, z + e.n[1]); buttress(f, x, z, ...e.n, 1.1, -drop, [[Math.min(g + 4.6, 9), 1.15], [11.4, 0.6]], RED, STONE); buttress(f, x, z, ...e.n, 1.3, -drop, [[g + 0.8, 1.32]], ROCK, ROCK, 0.6); }
  }

  // Transepts. The northern one stands three storeys further up the hill.
  const south = block(rect(-22.3, -12.7, -3, 17.7), 11.4, 18.4, [0, 2, 3]), north = block(rect(13.8, 23.4, -8.8, 16.4), 13, 20, [0, 1, 2]);
  for (const [r, s, eave, ridge] of [[south, -1, 11.4, 18.4], [north, 1, 13, 20]]) {
    const x = s < 0 ? -22.3 : 23.4, cx = s < 0 ? -17.5 : 18.6;
    for (const e of [r[0], r[2]]) {
      if (s < 0 && e === r[0]) { gable(cx, e.a[1], -1, 4.8, eave, ridge); continue; } // the lower wing leans against this one
      gable(cx, e.a[1], e.n[1], 4.8, eave, ridge); niches(f, cx, e.a[1], 0, e.n[1], eave + 0.7, RED_DARK, { h: 1.2, rise: 1.1 });
      for (const u of [-1.75, 1.75]) pane(cx + u, e.a[1], e.n, 3.4, eave - 1.6, 1.5);
      for (const t of [0.06, 0.94]) buttress(f, ...mid(e, t), ...e.n, 0.95, -drop, [[eave - 3, 0.5]], RED, STONE);
    }
    const side = s < 0 ? r[3] : r[1];
    corbels(f, side, eave - 0.3, RED_DARK);
    pane(x, s < 0 ? 14.6 : 12.4, [s, 0], 4.6, eave - 1.7, 1.6); if (s > 0) pane(x, -4.8, [s, 0], 3.4, eave - 1.7, 1.6);
    // Half-round chapel.
    const top = s < 0 ? 8 : 10.4, ap = f.apse(x, 3.6, s, 0, 4.3, -drop, top, top + 3.4, RED, COPPER, 9, STONE), facets = edges(ap).slice(0, 9);
    steppedBase(p, f, facets, drop, ROCK, { seg: 3 }); f.band(ap, top - 0.62, top - 0.35, 0.12, RED_DARK);
    facets.forEach((e, i) => { corbels(f, e, top - 0.62, RED_DARK, { pitch: 0.7, w: 0.26, h: 0.24, d: 0.12 }); if (i % 2 === 0) pane(...mid(e), e.n, 2.6, top - 1.3, 0.9, { bars: [1, 3], fw: 0.16, depth: 0.25 }); });
  }

  // South doorway: a gabled stone surround a few steps above the hillside.
  portal(p, f, -22.3, 10.7, -1, 0, Math.max(...[9.3, 10.7, 12].map((z) => G(-23, z))) + 0.2, 2, 3.1, drop);

  block(rect(-20.3, -12.7, -8, -2.5), 7.5, 10.6, [3]); pane(-20.3, -5.2, [-1, 0], 2.2, 5.6, 1.1);

  // Tower.
  const cx = -17, cz = -11.4, h = 4.4, sq = (k) => rect(cx - k, cx + k, cz - k, cz + k), TOP = 34, all = edges(sq(h));
  f.walls(sq(h), -drop, TOP, RED); steppedBase(p, f, all, drop, ROCK, { out: 0.42, above: 1.6 });
  for (const y of [13, 23.4, TOP - 0.6]) { f.band(sq(h), y, y + 0.35, 0.42, STONE); f.band(sq(h), y - 0.25, y, 0.34, RED_DARK); }
  for (const e of all) {
    const [x, z] = mid(e);
    for (const t of [0.7, e.len - 0.7]) f.pilaster(e, t, -drop, TOP - 0.7, 1.4, 0.3, RED, false);
    const field = { ...e, a: mid(e, 1.45 / e.len), b: mid(e, 1 - 1.45 / e.len), len: e.len - 2.9 };
    for (const y of [12.75, 23.15, TOP - 0.85]) corbels(f, field, y, RED_DARK, { pitch: 0.65, w: 0.34, h: 0.5, d: 0.26 });
    f.row(e, 3, 25.2, 1.25, 5.8, { arch: true, glass: LOUVRE, frame: RED_DARK, fw: 0.2, bars: [0, 9], margin: 1.35, depth: 0.5, sill: 0.3 });
    f.row(e, 2, 15.2, 1, 4.4, { ...w, bars: [1, 4], margin: 1.8, sill: 0.2 }); f.window(x, z, ...e.n, 20.6, 0.9, 0.9, { arch: 0.45, frame: STONE, fw: 0.18, bars: [0, 0], glass: LOUVRE, depth: 0.3 });
    f.window(x, z, ...e.n, 7.6, 1.2, 3.6, { ...w, sill: 0.2 });
    f.tri(RED, [x - e.n[1] * 3.2, TOP, z + e.n[0] * 3.2], [x + e.n[1] * 3.2, TOP, z - e.n[0] * 3.2], [x, TOP + 5, z], [e.n[0], 0, e.n[1]]); // gable with the clock
    for (const s of [-1, 1]) f.quad(COPPER, [x + s * e.n[1] * 3.5 + e.n[0] * 0.2, TOP - 0.1, z - s * e.n[0] * 3.5 + e.n[1] * 0.2], [x + e.n[0] * 0.2, TOP + 5.3, z + e.n[1] * 0.2], [cx, TOP + 5.3, cz], [cx + s * e.n[1] * 3.5, TOP - 0.1, cz - s * e.n[0] * 3.5], [0, 1, 0]);
    f.clock(x, z, ...e.n, TOP + 1.9, 1.15);
  }
  p.roof(p.grow(sq(h), 0.3), TOP, TOP + 5, COPPER, 0.62); p.cyl(0.08, 3.6, 19, 8, COPPER, cx, TOP + 13.2, cz);
  p.ball(0.3, C.gold, cx, TOP + 22.8, cz); cross(p, cx, TOP + 22.9, cz, 'z', 1.2);
  portal(p, f, cx + 0.5, cz - h, 0, -1, G(cx, cz - h - 1) + 0.65, 2.3, 3.7, drop, 0.45);

  // Round stair turret on the corner of the tower.
  { const X = -21.9, Z = -16.3, T = 17, ring = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return [X + Math.cos(a) * 1.75, Z + Math.sin(a) * 1.75]; }), foot = G(X, Z - 1.8);
    f.walls(ring, -drop, T, RED); f.band(ring, -drop, foot + 2.2, 0.2, ROCK); f.band(ring, foot + 2.2, foot + 2.4, 0.12, STONE);
    for (const y of [5.6, 13]) f.band(ring, y, y + 0.25, 0.12, y > 9 ? STONE : RED_DARK); f.band(ring, T - 0.9, T - 0.65, 0.1, RED_DARK); f.band(ring, T - 0.3, T, 0.28, STONE);
    edges(ring).forEach((e, i) => { if (e.n[0] > 0.3 || e.n[1] > 0.3 || i % 2) return; f.window(...mid(e), ...e.n, 1.6 + ((i * 1.1) % 4.4), 0.32, 1.3, { arch: true, frame: STONE, fw: 0.09, bars: [0, 0], lit: 1, depth: 0.16 }); f.window(...mid(e), ...e.n, 14.2, 0.32, 1.3, { arch: true, frame: STONE, fw: 0.09, bars: [0, 0], lit: 1, depth: 0.16 }); });
    p.lathe([[1.7, -0.02], [2.15, 0], [1.75, 0.7], [0.9, 2.7], [0.06, 5]], 16, COPPER, X, T, Z); p.ball(0.14, C.gold, X, T + 5.05, Z); }
}

/** Doorway in a stone surround under a small gable, with lanterns and steps down to the ground. `wall` = how far the plinth stands out. */
function portal(p, f, x, z, nx, nz, y, w, h, drop, wall = 0.25) {
  const d = wall + 0.4, [a, b] = [x + nx * d, z + nz * d], half = w / 2 + 0.95, head = y + h + 0.55;
  f.block(x, z, nx, nz, half * 2, -drop, head, d, STONE); feet(f, x, z, nx, nz, w / 2 + 0.32, half + 0.12, -drop, y + 0.35, d + 0.1, ROCK);
  f.window(a, b, nx, nz, y, w, h, { arch: true, glass: OAK, frame: STONE, fw: 0.3, out: 0.12, bars: [1, 2], bar: OAK_BAR, depth: 0.5 });
  f.pediment(a, b, nx, nz, half * 2, head, half * 0.8, d, RED, STONE, COPPER, 0.2);
  for (const s of [-1, 1]) lantern(p, a + nz * s * (w / 2 + 0.65), y + 2.2, b - nx * s * (w / 2 + 0.65), nx, nz);
  p.steps(x + nx * (d + 0.02), z + nz * (d + 0.02), nx, nz, half * 2 - 0.1, y, 1);
}
