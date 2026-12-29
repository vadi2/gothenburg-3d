// The old house of physics on the campus: three wings of red-brown brick round a court, four storeys under a hipped roof of slate with green copper along the eaves and small copper turrets
// on the ridge. Before its western opening stands Soliden: brown brick, large square panes, a band of concrete, and the top storey a strip of glass between white panels.
// Outlines and heights: the city's survey. The walls round the inner corner: a photo of the owner's. Roofs and turrets: the aerial photo of 2025.
// Guesses: the walls away from the court, and the door in the southern wing (the survey has its steps). See docs/reference/johanneberg.md.
import { paint } from '../../core/landmark-kit.js';
import { UNLIT, at, edges } from './facade.js';

const BRICK = paint('#7d5446', 'brick'), DEEP = paint('#664238', 'brick'), BROWN = paint('#80584a', 'brick'), SLATE = paint('#5c6264', 'slate'), COPPER = paint('#8dbba6', 0), CORNICE = paint('#a9a294', 'step'), STONE = paint('#a5a197', 'step');
const WHITE = paint('#e9e8e3', 0), SHEET = paint('#6d777e', 'roofing'), CONCRETE = paint('#b5b3ac', 'concrete'), DARK = paint('#33302d', 0), PIPE = paint('#4a2f27', 0), OAK = paint('#7d5233', 'wood'), GREY = paint('#8b9195', 0), DUCT = paint('#a9adad', 0);

const FOOT = [520, 1885, 66.5]; // a spot in the court and its height in metres above the sea, like the eaves
const WINGS = { name: 'Origo, physics', at: [540.6, 1878], eave: 83, ring: [[510.9, 1915.6], [543.2, 1902.5], [526.5, 1857.5], [491.9, 1867.5], [488, 1853.4], [532.2, 1839.7], [560.4, 1913.2], [516.6, 1930.1]] };
const SOLID = { name: 'Soliden', at: [486, 1883], eave: 82, ring: [[468.1, 1870.3], [481.2, 1905.1], [504.4, 1896], [491.3, 1861.2]] };
const from = (h, [x, z]) => [x - h.at[0], z - h.at[1]];
/** At the door in the corner: the stone platform with its stair, and the canopy above it. */
const PLATFORM = [[493, 1867.2], [496.9, 1866], [498.2, 1867.5], [501.3, 1870.6], [500, 1873.2], [496.3, 1874.6]].map((v) => from(WINGS, v)), HOOD = [[493, 1867.2], [496.8, 1866.1], [497.6, 1867.6], [497.4, 1869.5], [496.4, 1871], [495, 1871.9]].map((v) => from(WINGS, v));
/** The low stair at Soliden's southern end. */
const BAY = [[3.6, -0.1], [3.6, 2.2], [9.3, 2.2], [9.3, -0.1]].map(([t, d]) => at(edges(SOLID.ring.map((v) => from(SOLID, v)))[1], t, d));

export default [
  { name: WINGS.name, at: WINGS.at, gone: [[495.3, 1868.3]], origin: WINGS.at, heading: 0, door: from(WINGS, [500, 1871]), solids: [PLATFORM], build: wings }, // the map's shed in the corner is the canopy over the door
  { name: SOLID.name, at: SOLID.at, origin: SOLID.at, heading: 0, door: from(SOLID, [505, 1880]), solids: [BAY], build: soliden },
];

const eaves = (p, h) => p.ground(...from(h, FOOT)) - FOOT[2] + h.eave;
/** Ground along a wall round `t`: the highest point `w` metres wide. */
const sill = (p, e, t, w) => Math.max(...[-0.5, 0, 0.5].map((s) => p.ground(...at(e, Math.max(0, Math.min(e.len, t + s * w)), 0.4))));

function wings(p, f, drop) {
  const ring = WINGS.ring.map((v) => from(WINGS, v)), all = edges(ring), top = eaves(p, WINGS), foot = -drop - 0.5, floor = top - 13.7;
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], toward = (a, b, d) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + ((b[0] - a[0]) * d) / l, a[1] + ((b[1] - a[1]) * d) / l]; };
  const B = mid(ring[1], ring[6]), C = mid(ring[2], ring[5]), A = toward(mid(ring[0], ring[7]), B, 7), D = toward(mid(ring[3], ring[4]), C, 7), ridge = top + 4.7;
  p.bare(...ring); f.walls(ring, foot, top, BRICK);
  f.band(ring, top - 0.7, top - 0.25, 0.3, CORNICE); f.band(ring, top - 0.25, top + 0.1, 0.65, COPPER); f.slope(p.grow(ring, 0.65), [A, B, C, D, D, C, B, A], top + 0.1, ridge, SLATE);
  for (const [a, b, first, step] of [[D, C, 0.5, 10.1], [C, B, 6, 12.7], [B, A, 6, 10]]) { // turrets, louvred on two sides, under caps that stand out
    const e = edges([a, b, [b[0] + 1, b[1] + 1]])[0], n = [(b[1] - a[1]) / e.len, -(b[0] - a[0]) / e.len], u = [-n[1], n[0]], long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let t = first; t < long - 1; t += step) {
      const [x, z] = toward(a, b, t), box = (r, y) => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([i, j]) => [x + u[0] * i + n[0] * j, y, z + u[1] * i + n[1] * j]), flat = (r) => box(r, 0).map(([i, , j]) => [i, j]);
      f.walls(flat(0.72), ridge - 0.9, ridge + 1.75, COPPER); f.band(flat(0.72), ridge + 1.75, ridge + 1.95, 0.25, COPPER);
      const cap = box(0.97, ridge + 1.95); for (let i = 0; i < 4; i++) f.tri(COPPER, cap[i], cap[(i + 1) % 4], [x, ridge + 2.25, z], [0, 1, 0]);
      for (const s of [-1, 1]) f.window(x + n[0] * 0.72 * s, z + n[1] * 0.72 * s, n[0] * s, n[1] * s, ridge + 0.45, 0.6, 1, { frame: COPPER, fw: 0.07, bars: [0, 5], arch: true, glass: DARK, door: false });
    }
  }
  const pane = { frame: WHITE, fw: 0.09, bars: [1, 3], thick: 0.045 }, clear = (e, t, y, w) => y > sill(p, e, t, w) + 0.35;
  /** The windows over each other at `t` along a wall; `k` counts them, for what every other one has. */
  const column = (e, t, k, low = true) => {
    const put = (y, h, o) => clear(e, t, y, 1.5) && f.window(...at(e, t), ...e.n, y, 1.45, h, { ...pane, ...o });
    if (put(top - 3.1, 1.8) !== false && k % 2) f.block(...at(e, t), ...e.n, 1.95, top - 3.42, top - 3.2, 0.26, STONE);
    if (put(top - 7, 1.95) !== false && k % 2 === 0) { for (const s of [-1, 1]) f.block(...at(e, t + s * 1), ...e.n, 0.16, top - 7.35, top - 4.75, 0.06, DEEP); for (const y of [top - 7.35, top - 4.85]) f.block(...at(e, t), ...e.n, 2.3, y - 0.05, y + 0.12, 0.08, DEEP); }
    if (!low) return;
    put(top - 11, 1.95);
    { const y = Math.max(top - 14.8, sill(p, e, t, 1.7) + 0.25), h = top - 12.75 - y; if (h > 0.8) f.window(...at(e, t), ...e.n, y, 1.7, h, { ...pane, bars: [2, 2], arch: true }); }
    for (let y = top - 18.9; y > foot; y -= 3.9) put(y, 1.95); // where the hill falls away there are storeys below the court
  };
  all.forEach((e, i) => {
    const corner = i === 2, high = i === 3 || i === 5; // the inner corner of the photo; walls with only the upper storeys free, the rest behind their neighbours
    const gap = corner ? 2.95 : e.len / Math.round(e.len / 3), n = corner ? 10 : Math.round(e.len / 3);
    for (let k = 0; k < n; k++) {
      const t = corner ? e.len - 6.2 - k * gap : (k + 0.5) * gap;
      if (i === 0 && k === 1) { door(e, t, false); column(e, t, k, false); } else column(e, t, k, !high);
    }
    if (!high) for (const t of corner ? [e.len - 13.6, 4.75] : e.len > 20 ? [gap * 3, e.len - gap * 3] : []) f.drain(e, t, sill(p, e, t, 0.3), top - 0.25, { out: 0.12, hex: PIPE });
  });
  { // the door in the corner, its stair above it, and the white canopy on two columns
    const e = all[2], t = e.len - 3, put = (y, h, o) => f.window(...at(e, t), ...e.n, y, 1.15, h, { ...pane, ...o });
    door(e, t, true); put(top - 9.2, 1.7, {}); f.block(...at(e, t), ...e.n, 1.8, top - 7.4, top - 7.15, 0.3, COPPER); put(top - 5.4, 1.85, {}); put(top - 2.45, 0.65, { arch: true, bars: [2, 0] });
    const hood = HOOD, under = floor + 3.3;
    f.walls(hood, under, under + 0.85, WHITE); f.band(hood, under + 0.85, under + 1, 0.12, GREY);
    for (let i = 1; i + 1 < hood.length; i++) for (const [y, s] of [[under, -1], [under + 0.98, 1]]) f.tri(WHITE, ...[hood[0], hood[i], hood[i + 1]].map(([x, z]) => [x, y, z]), [0, s, 0]);
    for (const v of [[496.9, 1869.1], [496, 1870.6]]) { const [x, z] = from(WINGS, v); p.cyl(0.2, 0.2, 3.35, 12, GREY, x, floor + 1.65, z); }
    p.prism(PLATFORM, foot, floor, STONE, STONE); const way = edges(PLATFORM)[3]; p.steps(...at(way, way.len / 2), ...way.n, way.len, floor, 0.3);
  }
  function door(e, t, arch) {
    f.window(...at(e, t), ...e.n, floor, arch ? 1.5 : 1.7, arch ? 2.85 : 2.6, { frame: arch ? OAK : STONE, fw: 0.12, bars: [1, 1], glass: OAK, door: true, panes: true, arch });
    if (!arch) { p.steps(...at(e, t), ...e.n, 2.4, floor, 1.4); f.block(...at(e, t), ...e.n, 2.4, floor + 2.75, floor + 2.95, 0.7, COPPER); }
  }
}

function soliden(p, f, drop) {
  const ring = SOLID.ring.map((v) => from(SOLID, v)), all = edges(ring), top = eaves(p, SOLID), foot = -drop - 0.5, lip = p.grow(ring, 0.45);
  p.bare(...ring); f.walls(ring, foot, top, BROWN); f.band(ring, top, top + 0.16, 0.45, DARK);
  const mid = (a, b, d) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], c = [(ring[0][0] + ring[2][0]) / 2, (ring[0][1] + ring[2][1]) / 2], l = Math.hypot(c[0] - m[0], c[1] - m[1]); return [m[0] + ((c[0] - m[0]) * d) / l, m[1] + ((c[1] - m[1]) * d) / l]; };
  const S = mid(ring[1], ring[2], 10), N = mid(ring[0], ring[3], 10); f.slope(lip, [N, S, S, N], top + 0.16, top + 1.9, SHEET);
  all.forEach((e, i) => {
    f.block(...at(e, e.len / 2), ...e.n, e.len + 0.1, top - 4, top - 3, 0.05, CONCRETE); f.block(...at(e, e.len / 2), ...e.n, e.len + 0.12, top - 2.75, top - 0.02, 0.06, WHITE);
    const n = Math.round(e.len / 3), gap = e.len / n;
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) * gap; if ((i === 3 && !k) || (i === 2 && e.len - t < 7.4)) continue; // the old house stands there
      const under = i === 2 && e.len - t < 12.6, wide = { frame: WHITE, fw: 0.1, bars: [0, 0], thick: 0.05 };
      f.window(...at(e, t, 0.06), ...e.n, top - 2.5, 1.45, 1.9, { ...wide, glass: UNLIT });
      for (const s of [-1.15, 1.15, 1.5]) f.block(...at(e, t + s, 0.06), ...e.n, 0.05, top - 2.7, top - 0.1, 0.04, WHITE); // ribs of the panels
      for (let y = top - 6.8; y > foot; y -= 4.1) if (!(under && y < top - 7) && y > sill(p, e, t, 1.8) + 0.35) f.window(...at(e, t), ...e.n, y, 1.7, 1.85, wide);
    }
    for (const t of [gap * 3, e.len - gap * 5]) if (i % 2 === 0) f.drain(e, t, sill(p, e, t, 0.3), top, { out: 0.1, hex: PIPE });
  });
  { // a low stair at the southern end
    p.prism(BAY, foot, top - 7.8, BROWN, SHEET); f.band(BAY, top - 7.95, top - 7.75, 0.12, DARK);
  }
  for (const [x, z, w, d, h] of [[479.5, 1876.5, 1.6, 1.8, 1.1], [485.4, 1872, 1.2, 1.4, 1], [489, 1879.5, 1.4, 1.2, 0.9], [484, 1889.5, 1.2, 1.2, 0.8], [489, 1893, 1, 1.2, 0.9]]) { const [a, b] = from(SOLID, [x, z]), n = all[0].n, box = [[a, b, n], [a, b, [-n[0], -n[1]]]]; for (const [i, j, m] of box) f.block(i, j, ...m, d, top + 0.3, top + 1.4 + h, w / 2, DUCT); }
}
