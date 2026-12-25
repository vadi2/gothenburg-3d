// Skeppsbrohuset, two houses in one block at Stenpiren: a hotel of the 1930s in grey stone that rounds the corner towards the square, windows in unbroken bands,
// and beside it on the quay an office block of the 1960s, dressed in copper-coloured sheet in 2015. Both had their set-back top floors then.
// Walls, bays and colours are read off the architects' photos and a view from the river, heights off the city's base map, roofs off its aerial photo of 2025:
// docs/reference/river-front.md. The fronts on Stora Badhusgatan and towards the south are assumed to go on in the same way. No hotel name.
import { paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { edges } from './facade.js';

const STONE = paint('#a39f98', 'step'), BROWN = paint('#5b3a31', 0), PLUM = paint('#57403f', 0), TAUPE = paint('#77706c', 0), FASCIA = paint('#69564f', 0), SOFFIT = paint('#4b2f22', 'wood'), WOOD = paint('#5c3b29', 'wood');
const COPPER = paint('#a26c53', 'smooth'), SEAM = paint('#5f3d2e', 0), LEDGE = paint('#ab7a60', 0), DARK = paint('#2b2d2f', 0), PALE = paint('#c9cac6', 0), GREY = paint('#8b8b87', 0), EDGE = paint('#b4b6b4', 0);
const FELT = paint('#6e7376', 0), SLATE = paint('#5f6568', 0), SOLAR = paint('#20252c', 0), WHITE = paint('#d3d4d1', 0), CLAD = paint('#54463f', 0), CLOTH = paint('#d8cdb6', 0), BRASS = paint('#a5814a', 0), RAIL = paint('#8d9395', 0);
const PANE = [paint('#3b4a53', 'pane'), paint('#3c4a52', 'paneRoom')], BLUE = [paint('#34505c', 'pane'), paint('#38515b', 'paneRoom')], SHOP = [paint('#2a3337', 'pane'), paint('#303a3e', 'paneLit')];

const ORIGIN = [-490.9, 174.8], HEADING = -132.3, DOOR = [17, 30], C = Math.cos(HEADING * Math.PI / 180), S = Math.sin(HEADING * Math.PI / 180);
const local = ([x, z]) => [(x - ORIGIN[0]) * C - (z - ORIGIN[1]) * S, (x - ORIGIN[0]) * S + (z - ORIGIN[1]) * C]; // from world metres
// Corners in world metres, off the map: where the two houses meet on the quay and in the south-east, and the yard.
const QUAY = [-506.5, 150.2], SOUTH = [-466.8, 190], YARD = { nw: [-491, 158], sw: [-516.1, 187], se: [-500.7, 201.5], e: [-480, 178.2], ne: [[-474.3, 159.2], [-477.9, 158.2], [-478.8, 161.1]] };
/** The round corner: the map gives four points of it, a smooth curve goes through them. */
const BEND = 9, CURVE = (() => {
  const q = [[-539.2, 187.2], QUAY, [-500.6, 144.2], [-493, 141.3], [-485.1, 141.5], [-456.7, 149.3]], unit = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const t = [unit(q[0], q[1]), unit(q[1], q[3]), unit(q[2], q[4]), unit(q[4], q[5])], out = [];
  for (let k = 0; k < 3; k++) for (let i = 0; i < 3; i++) {
    const s = i / 3, a = q[k + 1], b = q[k + 2], l = Math.hypot(b[0] - a[0], b[1] - a[1]), h = [2 * s ** 3 - 3 * s * s + 1, s ** 3 - 2 * s * s + s, 3 * s * s - 2 * s ** 3, s ** 3 - s * s];
    out.push([0, 1].map((c) => h[0] * a[c] + h[1] * l * t[k][c] + h[2] * b[c] + h[3] * l * t[k + 1][c]));
  }
  return out;
})();
const HOTEL = [...CURVE, [-485.1, 141.5], [-456.7, 149.3], SOUTH, YARD.e, ...YARD.ne, YARD.nw].map(local);
const OFFICE = [QUAY, [-539.2, 187.2], [-502.1, 221.3], [-501, 220], [-496.3, 222.4], SOUTH, YARD.e, YARD.se, YARD.sw, YARD.nw].map(local);
/** What each wall of a ring is: 'round', 'square', 'street' or 'quay' outside, 'party' where the houses meet, 'white' or 'yard' in the courtyard. */
const HOTEL_SIDES = [...Array(BEND).fill('round'), 'square', 'street', 'party', 'yard', 'white', 'white', 'white', 'party'];
const OFFICE_SIDES = ['quay', 'quay', 'quay', 'quay', 'quay', 'party', 'yard', 'yard', 'white', 'party'];

const LINE = 19.7, TOP = 22.7, HIGH = 25.5; // the walls' upper edge, the roofs, the hotel's highest storey: metres over the quay

/** The ring with every wall moved `by(side)` metres inwards. */
function inset(ring, sides, by) {
  const e = edges(ring).map((w, i) => ({ ...w, d: by(sides[i]) }));
  return ring.map((v, i) => {
    const p = e[(i + ring.length - 1) % ring.length], q = e[i], det = p.n[0] * q.n[1] - p.n[1] * q.n[0];
    if (Math.abs(det) < 0.03) return [v[0] - (p.n[0] * p.d + q.n[0] * q.d) / 2, v[1] - (p.n[1] * p.d + q.n[1] * q.d) / 2];
    return [v[0] - (p.d * q.n[1] - q.d * p.n[1]) / det, v[1] - (q.d * p.n[0] - p.d * q.n[0]) / det];
  });
}
const outside = (s) => s === 'round' || s === 'square' || s === 'street' || s === 'quay';

function skeppsbrohuset(p, f, drop, ground) {
  const g = f.fine ?? f, N = (e, s = 1) => [e.n[0] * s, 0, e.n[1] * s];
  const on = (e, t, d = 0) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len + e.n[0] * d, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len + e.n[1] * d];
  /** Flat piece of a wall from t0 to t1, d metres out. */
  const panel = (e, t0, t1, y0, y1, hex, d = 0, k = f) => { const a = on(e, t0, d), b = on(e, t1, d); k.quad(hex, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], N(e)); };
  const post = (e, t, y0, y1, w, d, hex, k = f) => k.block(...on(e, t), ...e.n, w, y0, y1, d, hex);
  const glass = (e, t0, t1, y0, y1, kinds, lit, d = 0) => panel(e, t0, t1, y0, y1, kinds[hash01(e.len * 31 + t0 * 7.3 + y0 * 17 + e.a[0]) < lit ? 1 : 0], d);
  /** A band that stands out from the inner ring to the outer one, with its top and its underside. */
  const belt = (inner, outer, i, y0, y1, hex) => {
    const j = (i + 1) % outer.length, a = outer[i], b = outer[j], c = inner[j], d = inner[i], n = edges(outer)[i].n;
    f.quad(hex, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [n[0], 0, n[1]]);
    for (const [y, up] of [[y0, -1], [y1, 1]]) f.quad(hex, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]], [0, up, 0]);
  };
  const rail = (e, y, h, step) => { const n = Math.max(1, Math.round(e.len / step)); panel(e, 0, e.len, y + h - 0.05, y + h, RAIL, 0.02, g); panel({ ...e, n: [-e.n[0], -e.n[1]] }, 0, e.len, y + h - 0.05, y + h, RAIL, 0.02, g); for (let i = 0; i < n; i++) post(e, (e.len * i) / n, y, y + h, 0.05, 0.05, RAIL, g); };
  const slab = (e, t0, t1, d0, d1, y0, y1, hex) => p.prism([on(e, t0, d0), on(e, t1, d0), on(e, t1, d1), on(e, t0, d1)], y0, y1, hex, hex);
  const DEEP = 0.22, foot = (e) => Math.min(ground(...on(e, 0, 0.5)), ground(...on(e, e.len, 0.5)));
  /** The courtyard's walls: pale bands and dark windows between them. */
  const yard = (inner, ring, i, side, first, pitch, rows) => {
    const e = edges(inner)[i], hex = side === 'white' ? WHITE : GREY, n = Math.max(1, Math.round(e.len / 2.6));
    belt(inner, ring, i, -drop, first, hex);
    for (let k = 0; k < rows; k++) {
      const y = first + k * pitch, top = y + pitch * 0.52;
      for (let j = 0; j < n; j++) glass(e, (e.len * j) / n, (e.len * (j + 1)) / n, y, top, PANE, 0.35);
      for (let j = 0; j <= n; j++) post(e, (e.len * j) / n, y, top, 0.3, 0.1, TAUPE);
      belt(inner, ring, i, top, k === rows - 1 ? LINE : y + pitch, hex);
    }
  };

  // ---- the hotel
  {
    const ring = HOTEL, sides = HOTEL_SIDES, core = inset(ring, sides, (s) => (s === 'party' ? 0 : DEEP)), E = edges(core), FIRST = 4.45, H = 3.05, WIN = 1.55, HEAD = 3.3;
    sides.forEach((side, i) => {
      const e = E[i];
      if (side === 'party') return;
      if (!outside(side)) { yard(core, ring, i, side, FIRST, H, 5); return; }
      const base = (side === 'round' && i < BEND - 1 ? Math.min(foot(e), foot(E[i % 2 ? i - 1 : i + 1])) : foot(e)) + 0.3, m0 = side === 'street' ? 1.1 : 0, m1 = side === 'square' || side === 'street' ? 1.1 : 0, n = Math.round((e.len - m0 - m1) / 1.33), w = (e.len - m0 - m1) / n;
      // Ground floor: wide panes between piers of the same stone.
      belt(core, ring, i, -drop, base, STONE); belt(core, ring, i, HEAD, FIRST, STONE);
      const bays = side === 'round' ? 1 : Math.round(e.len / 4.7), bw = e.len / bays;
      for (let k = 0; k < bays; k++) { glass(e, k * bw, (k + 1) * bw, base, HEAD, SHOP, 0.9); panel(e, k * bw, (k + 1) * bw, HEAD - 0.12, HEAD, DARK, 0.04, g); if (side !== 'round') post(e, (k + 0.5) * bw, base, HEAD, 0.06, 0.06, DARK, g); }
      for (let k = 0; k <= bays; k++) if (side !== 'round' || (i + k) % 2 === 0) post(e, Math.min(e.len - 0.45, Math.max(0.45, k * bw)), base, HEAD, 0.9, DEEP + 0.004, STONE);
      if (side === 'square') post(e, e.len, base, HEAD, 2 * DEEP, DEEP, STONE);
      if (side !== 'street') for (let k = 0; k < bays; k++) if (side === 'round' ? i !== 5 : k < bays - 4) post(e, (k + 0.5) * bw, HEAD - 0.05, HEAD + 0.14, side === 'round' ? bw : bw - 1, 0.62, RAIL, g); // rolled-up awnings
      // Five bands of windows; between the panes plum-coloured sheet, grey-brown in the two upper ones.
      for (let k = 0; k < 5; k++) {
        const y = FIRST + k * H, top = y + WIN, pier = k < 3 ? PLUM : TAUPE, wide = k === 0 && side === 'round' && i < 6;
        if (m0) post(e, m0 / 2, y, top, m0, DEEP, STONE);
        if (m1) { const past = side === 'square' ? DEEP : 0; post(e, e.len - (m1 - past) / 2, y, top, m1 + past, DEEP, STONE); }
        if (wide) { glass(e, 0, e.len, y, top, PANE, 0.5); post(e, e.len, y, top, 0.12, 0.1, BROWN, g); } else for (let j = 0; j < n; j++) {
          glass(e, m0 + j * w, m0 + (j + 1) * w, y, top, PANE, 0.4);
          panel(e, m0 + j * w - 0.2, m0 + j * w + 0.2, y, top, pier, 0.08);
          for (const s of [-1, 1]) panel(e, m0 + j * w + s * 0.24 - 0.04, m0 + j * w + s * 0.24 + 0.04, y, top, BROWN, 0.1, g);
        }
        for (const [a, b] of [[y, y + 0.08], [top - 0.08, top]]) panel(e, m0, e.len - m1, a, b, BROWN, 0.12, g);
        belt(core, ring, i, top, k === 4 ? LINE : y + H, STONE);
        for (const v of [0.5, 1]) panel(e, 0, e.len, top + v - 0.012, top + v + 0.012, TAUPE, DEEP + 0.008, g); // the courses of the stone
      }
      belt(core, inset(ring, sides, () => -0.04), i, LINE, LINE + 0.07, BROWN);
    });
    // The top floor stands back behind a terrace, under a roof as wide as the house.
    const back = inset(ring, sides, (s) => (outside(s) ? 2.6 : 0.1)), front = edges(inset(ring, sides, (s) => (outside(s) ? 0.2 : 0))), stand = edges(inset(ring, sides, (s) => (outside(s) ? 0.6 : 0)));
    p.prism(core, LINE - 0.1, LINE, STONE, SLATE);
    edges(back).forEach((e, i) => {
      if (!outside(sides[i])) { panel(e, 0, e.len, LINE, TOP - 0.9, sides[i] === 'white' ? WHITE : GREY); return; }
      panel(e, 0, e.len, LINE, TOP - 0.9, WOOD);
      const n = Math.max(1, Math.round(e.len / 2.2)), w = e.len / n;
      for (let k = 0; k < n; k++) if ((i + k) % 3) glass(e, k * w + 0.25, (k + 1) * w - 0.25, LINE + 0.1, LINE + 2, PANE, 0.5, 0.03);
      rail(front[i], LINE, 1, 1.35);
      const q = stand[i], c = Math.max(1, Math.round(q.len / 4.6));
      for (let k = 0; k < c; k++) if (sides[i] !== 'round' || i % 2 === 0) {
        const [x, z] = on(q, (q.len * (k + 0.5)) / c); p.cyl(0.05, 0.05, TOP - 0.9 - LINE, 6, BROWN, x, (TOP - 0.9 + LINE) / 2, z);
        if ((i + k) % 2 === 0) slab(q, (q.len * (k + 0.5)) / c + 0.9, (q.len * (k + 0.5)) / c + 0.95, -2, -0.1, LINE, LINE + 1.5, PALE); // screens between the rooms' terraces
      }
    });
    p.prism(inset(ring, sides, () => 0.02), TOP - 0.9, TOP, FASCIA, SLATE);
    { const under = inset(ring, sides, (s) => (outside(s) ? 0.25 : 0.15)); p.prism(under, TOP - 0.98, TOP - 0.9, SOFFIT, SOFFIT); }
    // The highest storey: glass towards the river under a cream sunshade, dark sheet with small windows along Stora Badhusgatan.
    const high = inset(ring, sides, (s) => (s === 'round' || s === 'square' ? 3.2 : s === 'street' ? 6 : 0.1)), U = edges(high);
    sides.forEach((side, i) => {
      const e = U[i];
      if (side === 'round') { glass(e, 0, e.len, TOP, HIGH - 0.35, SHOP, 0.8); post(e, 0, TOP, HIGH - 0.35, 0.1, 0.08, DARK, g); } else panel(e, 0, e.len, TOP, HIGH - 0.35, side === 'party' || side === 'white' ? WHITE : side === 'yard' ? GREY : CLAD);
      if (side === 'street') for (let t = 3; t < e.len - 2; t += 4.2) { panel(e, t, t + 1.5, TOP + 0.35, TOP + 1, BROWN, 0.03, g); glass(e, t + 0.08, t + 1.42, TOP + 0.43, TOP + 0.92, PANE, 0.4, 0.05); }
      if (side === 'square') { const n = Math.round(e.len / 2.4); for (let k = 0; k < n; k += 1) glass(e, (e.len * k) / n + 0.15, (e.len * (k + 1)) / n - 0.15, TOP + 0.1, HIGH - 0.6, SHOP, 0.7, 0.03); }
      if (side === 'round') { // sunshades of cloth, sloping outwards, a gap between them
        const o = front[i], a = on(e, 0.12, 0.05), b = on(e, e.len - 0.12, 0.05), c = on(o, o.len - 0.15, -0.35), d = on(o, 0.15, -0.35), q = [[a[0], HIGH - 0.45, a[1]], [b[0], HIGH - 0.45, b[1]], [c[0], HIGH - 1, c[1]], [d[0], HIGH - 1, d[1]]];
        f.quad(CLOTH, ...q, [0, 1, 0]); f.quad(CLOTH, ...q.map(([x, y, z]) => [x, y - 0.02, z]), [0, -1, 0]);
        p.cyl(0.04, 0.04, HIGH - 1 - TOP, 6, DARK, d[0], (HIGH - 1 + TOP) / 2, d[1]);
      }
      if (outside(side)) rail(front[i], TOP, 1, 1.8);
    });
    p.prism(inset(ring, sides, (s) => (s === 'round' || s === 'square' ? 3 : s === 'street' ? 5.8 : 0.02)), HIGH - 0.35, HIGH, CLAD, FELT);
    for (let k = 0; k < 5; k++) slab(U[BEND], 2 + k * 3, 4.4 + k * 3, -6.6, -2.2, HIGH, HIGH + 0.22, SOLAR);
    for (let k = 0; k < 9; k++) slab(U[BEND + 1], 3 + k * 3.4, 5.9 + k * 3.4, -4, -1.4, HIGH, HIGH + 0.22, SOLAR);

    // The way in from the square: a wide roof of copper-coloured sheet on tie rods, lit from below; a smaller one over the restaurant's door.
    const e = edges(ring)[BEND], mid = e.len - 12, y0 = HEAD + 0.25;
    post(e, mid, y0, y0 + 0.55, 15, 3.4, SEAM); panel(e, mid - 7.5, mid + 7.5, y0, y0 + 0.08, BRASS, 3.41, g);
    for (const u of [-6, -2, 2, 6]) { const [a, b] = on(e, mid + u, 0.05), [c, d] = on(e, mid + u, 3.1); p.limb([a, y0 + 2.6, b], [c, y0 + 0.5, d], 0.035, 0.035, BROWN, 5); }
    const way = (q, t, w) => { const sill = ground(...on(q, t, 0.6)) + 0.04; post(q, t, sill - 1, HEAD - 0.05, w + 0.5, DEEP + 0.12, STONE); panel(q, t - w / 2, t + w / 2, sill, HEAD - 0.25, BRASS, DEEP + 0.14); const n = w > 1.5 ? 4 : 1; for (let k = 0; k < n; k++) panel(q, t - w / 2 + (w * k) / n + 0.09, t - w / 2 + (w * (k + 1)) / n - 0.09, sill + 0.12, HEAD - 0.35, SHOP[1], DEEP + 0.16); };
    way(E[BEND], mid + 0.6, 3.4);
    way(E[5], E[5].len / 2, 1.1); post(E[5], E[5].len / 2, HEAD + 0.02, HEAD + 0.47, 3, 1.3, SEAM);
  }

  // ---- the office
  {
    const ring = OFFICE, sides = OFFICE_SIDES, core = inset(ring, sides, (s) => (s === 'party' ? 0 : DEEP)), E = edges(core), FIRST = 4.2, H = 2.6, WIN = 1.7;
    // Which part of a bay is glass in the two lowest rows; the rest is closed with sheet.
    const LOW = [{ 3: [0.5, 1], 4: [0, 0.5], 6: [0.5, 1], 7: [0, 0.8] }, { 3: [0.22, 1], 4: [0, 0.7], 6: [0.28, 1], 7: [0, 0.75] }];
    sides.forEach((side, i) => {
      const e = E[i];
      if (side === 'party') return;
      if (side !== 'quay') { yard(core, ring, i, side, FIRST, H, 6); return; }
      const n = Math.max(1, Math.round(e.len / 4.95)), w = e.len / n, base = foot(e) + 0.25;
      belt(core, ring, i, -drop, base, GREY); belt(core, inset(ring, sides, () => -0.45), i, 3, 3.32, LEDGE); belt(core, ring, i, 3.32, FIRST, COPPER);
      const halves = e.len > 6 ? 2 : 1;
      for (let j = 0; j < n * halves; j++) { glass(e, (j * w) / halves, ((j + 1) * w) / halves, base, 3, SHOP, 0.7); post(e, (j * w) / halves, base, 3, j % 2 ? 0.08 : 0.3, 0.12, j % 2 ? DARK : COPPER); }
      const corner = i === 0 || i === 1 || i === 3, round = (y0, y1) => { if (corner) post(e, e.len, y0, y1, 2 * DEEP, DEEP - 0.02, COPPER); }; // closes the corner past the recessed panes
      round(base, 3);
      for (let k = 0; k < 6; k++) {
        const y = FIRST + k * H, top = y + WIN;
        for (let j = 0; j < n; j++) {
          const [a, b] = (n > 3 && LOW[k]?.[j]) || [0, 1], t = j * w;
          if (a > 0) panel(e, t, t + a * w, y, top, COPPER, DEEP - 0.03);
          if (b < 1) panel(e, t + b * w, t + w, y, top, COPPER, DEEP - 0.03);
          const m = b - a > 0.6 ? [a, 0.5, b] : [a, b];
          for (let q = 1; q < m.length; q++) glass(e, t + m[q - 1] * w, t + m[q] * w, y, top, BLUE, 0.45, 0.1);
          if (m.length > 2) panel(e, t + w / 2 - 0.03, t + w / 2 + 0.03, y, top, DARK, 0.12, g);
          if (b - a < 1) for (const u of [a, b]) if (u % 1) post(e, t + u * w, y, top, 0.05, DEEP - 0.02, DARK, g);
        }
        for (let j = 0; j <= n; j++) post(e, Math.min(e.len - 0.13, Math.max(0.13, j * w)), y, top, 0.26, DEEP - 0.02, COPPER);
        belt(core, ring, i, top, k === 5 ? LINE : y + H, COPPER);
        round(y, top);
        const s1 = k === 5 ? LINE : y + H;
        for (let j = 1; j < n; j++) panel(e, j * w - 0.012, j * w + 0.012, top, s1, SEAM, DEEP + 0.012, g); // joints between the sheets
      }
    });
    // Where the two houses meet, a strip of brown sheet from the ground up.
    for (const [q, i] of [[E[0], 0], [E[4], 1]]) post(q, i ? q.len : 0, -drop, LINE + 0.1, 0.5, DEEP + 0.06, SEAM);
    post(E[8], E[8].len, -drop, LINE, 0.5, DEEP + 0.03, WHITE); // and in the courtyard
    p.prism(core, LINE - 0.1, LINE, COPPER, SLATE);
    const back = edges(inset(ring, sides, (s) => (s === 'quay' ? 1.7 : s === 'party' ? 0 : 0.1))), front = edges(inset(ring, sides, (s) => (s === 'quay' ? 0.15 : 0)));
    back.forEach((e, i) => {
      if (sides[i] !== 'quay') { panel(e, 0, e.len, LINE, TOP - 0.4, sides[i] === 'white' ? WHITE : GREY); return; }
      const n = Math.max(1, Math.round(e.len / 2.45)), w = e.len / n;
      for (let j = 0; j < n; j++) { glass(e, j * w, (j + 1) * w, LINE, TOP - 0.4, PANE, 0.45); post(e, j * w, LINE, TOP - 0.4, j % 2 ? 0.1 : 0.7, 0.06, j % 2 ? DARK : TAUPE); }
      rail(front[i], LINE, 0.75, 2.45);
    });
    const brim = inset(ring, sides, (s) => (s === 'quay' ? 0.35 : s === 'party' ? 0 : 0.02));
    p.prism(brim, TOP - 0.4, TOP, EDGE, FELT);
    // On the roof: solar panels along the edges, ducts and a glazed hatch.
    const R = edges(brim);
    for (let k = 0; k < 9; k++) if (k !== 4) slab(R[0], 5 + k * 4.4, 9 + k * 4.4, -5, -2.4, TOP, TOP + 0.22, SOLAR);
    for (let k = 0; k < 15; k++) slab(R[1], 5 + k * 2.6, 7.3 + k * 2.6, -5.2, -2.2, TOP, TOP + 0.22, SOLAR);
    for (let k = 0; k < 6; k++) for (const d of [2.6, 7.4]) slab(R[4], 6 + k * 5, 10.4 + k * 5, -d - 3.2, -d, TOP, TOP + 0.22, SOLAR);
    slab(R[0], 15, 18.5, -9.6, -7.4, TOP, TOP + 1.7, GREY); slab(R[0], 24, 30, -10.6, -8.6, TOP, TOP + 1.6, WHITE); slab(R[0], 18.5, 24, -9.1, -8.4, TOP + 0.5, TOP + 1.2, WHITE); slab(R[0], 5, 9.5, -9, -6.6, TOP, TOP + 1.2, GREY);
    slab(R[0], 38, 43, -11.5, -7, TOP, TOP + 1.9, PALE); slab(R[0], 38.3, 42.7, -11.2, -7.3, TOP + 1.9, TOP + 2, BLUE[0]);
  }
}

export default [{ name: 'Skeppsbrohuset', at: [-517.1, 173.9], origin: ORIGIN, heading: HEADING, door: DOOR, fine: true, build: skeppsbrohuset }];
