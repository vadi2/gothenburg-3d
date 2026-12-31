// The outdoor rooms of Avenyn's restaurants: a wooden deck one step up, with glass sides under a cloth roof that slopes
// to the street, or rows of square parasols behind low screens and plant boxes. They fill the pavement between the
// wall and the strip where people walk, and are solid for the bike and for people.
import { hash01 } from '../../core/geo.js';

// Streets where people eat outside: the share of the places with a terrace of their own, the share of those under a glass-sided
// roof (the rest have parasols or low screens), and how far they may come out from the wall. `whole`: where the street has no
// cars they take the footway along the houses too, and people walk down the middle. `dark`: black rails under green-black cloth.
const SOME = { share: 0.5, glass: 0.12, most: 3.2 }, FEW = { share: 0.3, glass: 0, most: 2.9 };
const STREETS = new Map([
  ['Kungsportsavenyen', { share: 0.85, glass: 0.55, most: 4.4 }],
  ['Tredje Långgatan', { share: 0.9, glass: 0.4, most: 3.8, whole: true, dark: true }],
  ...['Linnégatan', 'Vasagatan', 'Viktoriagatan', 'Södra Hamngatan', 'Norra Hamngatan', 'Magasinsgatan', 'Järntorget', 'Mariaplan'].map((n) => [n, SOME]),
  ...['Östra Hamngatan', 'Västra Hamngatan', 'Karl Johansgatan', 'Första Långgatan', 'Storgatan', 'Teatergatan', 'Rosenlundsgatan', 'Södra Vägen', 'Prinsgatan', 'Nordhemsgatan', 'Övre Husargatan', 'Nordenskiöldsgatan'].map((n) => [n, FEW]),
]);
const EATING = new Set(['restaurang', 'bar', 'kafe', 'snabbmat', 'hotell']);
const WALKED = new Set(['footway', 'path']);
const LEAST = 2.3;                               // metres out from the wall, at the very least
const WALKWAY = 1.7;                             // kept free on each side of the line people walk along
const PAVING = 0.21;                             // paving lies up to 0.18 above ctx.heightAt: the deck must clear it
const CLOTH = 1, WOOD = 2, METAL = 4; // surfaces, as in shops.js
export const GLASS = 0, SCREENS = 1, PARASOLS = 2;

const ROOFS = ['#d9d3c4', '#cfc8b8', '#b9b4a9', '#8f8d88', '#3a3c3f', '#5b2a2c'];
const METALS = ['#25282a', '#25282a', '#3b3f42', '#d6d4cd', '#2c3a33'];
const BOARDS = 0.14;                              // metres: how wide a board is, gap included
const PLANKS = [['#7d6b57', '#71604d'], ['#8a8378', '#7e776d'], ['#6a5442', '#5f4b3a']];
const DARK_ROOFS = ['#26302b', '#2b302e', '#34383a'], DARK_METALS = METALS.slice(0, 3);
const SHADES = ['#232426', '#232426', '#77777a', '#d5cfc1'];
const SEATS = ['#26282a', '#6b4a2e', '#a67c48', '#d8d2c4', '#54585a'];
const LEAVES = ['#4d6b36', '#5d7d40', '#3f5a2f', '#6b7f45'];      // as on the bushes in tubs, table-fields.js

/** Gives each place to eat on one of STREETS a `terrace`, where the pavement has room for it. `mapped`: trees.json, trees that are planted later. */
export function* planTerraces(ctx, shops, mapped) {
  const along = [];
  for (const s of shops) {
    const road = EATING.has(s.type) && s.w >= 4 && s.drop <= 0.7 && !s.dry && ctx.nearestRoad(s.x + s.nx * 8, s.z + s.nz * 8, 14, (g) => STREETS.has(g.name));
    if (road) along.push([s, STREETS.get(road.seg.name), WALKED.has(road.seg.cls)]);
    yield;
  }
  const near = new Set(), trees = new Map(), key = (x, z) => Math.floor(x / 10) + ',' + Math.floor(z / 10); // the trees round each of them
  for (const [s] of along) for (const i of [-10, 0, 10]) for (const j of [-10, 0, 10]) near.add(key(s.x + i, s.z + j));
  for (const p of Object.values(mapped || {})) {
    for (let i = 0; i < p.length; i += 2) {
      const x = p[i] / 10, z = -p[i + 1] / 10, k = key(x, z);
      if (near.has(k)) trees.has(k) ? trees.get(k).push([x, z]) : trees.set(k, [[x, z]]);
      if (i % 8000 === 7998) yield;
    }
  }
  yield;
  for (const [s, street, walked] of along) {
    plan(ctx, s, street, street.whole && walked, [-10, 0, 10].flatMap((i) => [-10, 0, 10].flatMap((j) => trees.get(key(s.x + i, s.z + j)) || [])));
    yield;
  }
}

function plan(ctx, s, street, whole, trees) {
  const h = (k) => hash01('terrace' + k + s.seed);
  if (h('any') > street.share) return;
  const hw = s.w / 2 - 0.05, at = (u, d) => [s.x + s.nz * u + s.nx * d, s.z - s.nx * u + s.nz * d];
  const free = (d) => [-hw, -hw / 2, 0, hw / 2, hw].every((u) => {
    const [x, z] = at(u, d);
    if (ctx.blockedAt(x, z) || ctx.roofAt(x, z)) return false;
    return !ctx.postAt?.(x, z, 0.4);
  });
  // On a footway the line people walk along is what counts, on a street its edge.
  const roomy = (d) => [-hw, 0, hw].every((u) => {
    const [x, z] = at(u, d), r = ctx.nearestRoad(x, z, 16, (g) => g.level >= 0 && !(whole && !g.name && WALKED.has(g.cls)));
    return !r || r.dist > (WALKED.has(r.seg.cls) ? WALKWAY : (r.seg.width || 4) / 2 + 2);
  });
  // The footway along the houses is taken whole or not at all, never half.
  const clear = (d) => !whole || [-hw, -hw / 2, 0, hw / 2, hw].every((u) => !ctx.nearestRoad(...at(u, d), 1.4, (g) => g.level >= 0));
  let depth = 0, most = street.most;
  for (const [x, z] of trees) {
    const u = (x - s.x) * s.nz - (z - s.z) * s.nx, d = (x - s.x) * s.nx + (z - s.z) * s.nz;
    if (Math.abs(u) < hw + 0.6 && d > -1) most = Math.min(most, d - 0.8);
  }
  for (let d = 0.6; d <= most; d += 0.4) { if (!free(d) || !roomy(d)) break; if (clear(d)) depth = d; }
  if (depth < LEAST) return;
  const ground = [];
  for (const u of [-hw, 0, hw]) for (const d of [0.4, depth / 2, depth]) ground.push(ctx.heightAt(...at(u, d)) - s.y);
  const high = Math.max(...ground), low = Math.min(...ground), edge = [ground[2], ground[5], ground[8]]; // edge: the ground along the street side
  if (high > 0.35 || high - low > 0.9) return;
  const ring = Float64Array.from([at(-hw, -0.1), at(hw, -0.1), at(hw, depth + 0.1), at(-hw, depth + 0.1)].flat());
  const p = ctx.player?.position;
  if (p && Math.abs((p.x - s.x) * s.nz - (p.z - s.z) * s.nx) < hw + 2 && Math.abs((p.x - s.x) * s.nx + (p.z - s.z) * s.nz) < depth + 2) return; // the rider stands there
  ctx.addCollider(ring, 'terrace', s);
  const k = h('kind');
  s.terrace = { depth, edge, dark: !!street.dark, floor: Math.max(0.1, high + PAVING), low, kind: k < (s.type === 'bar' ? 0 : street.glass) ? GLASS : k < 0.78 && s.type !== 'bar' || k > 0.55 && s.type === 'bar' ? SCREENS : PARASOLS };
}

const opening = (hw, door) => { const gate = Math.max(0.75 - hw, Math.min(hw - 0.75, door)); return [gate - 0.6, gate + 0.6]; };
/** Tables for two in rows on both sides of the way to the door: [{ u, d, id, seats: [[u, d] of the chair on either side] }]. */
export function terraceTables(s, door) {
  const { depth: D, kind } = s.terrace, hw = s.w / 2 - 0.05, [g0, g1] = opening(hw, door), nd = Math.max(1, Math.floor((D - 0.7) / 1.05)), rows = [], tables = [];
  for (const [a, b] of [[-hw + 0.1, g0 + 0.1], [g1 - 0.1, hw - 0.1]]) {
    const n = Math.floor((b - a) / 1.55);
    for (let i = 0; i < n; i++) rows.push(a + (b - a) * (i + 0.5) / n);
  }
  rows.forEach((u, i) => {
    for (let j = 0; j < nd; j++) {
      const id = `${i},${j}${s.seed}`, r = (k) => hash01(k + id) - 0.5, d = 0.8 + (D - (kind === GLASS ? 0.95 : 1.3)) * (j + 0.5) / nd;
      tables.push({ u, d, id, seats: [-1, 1].map((e) => [u + e * (0.55 + 0.12 * r('x' + e)), d + 0.14 * r('d' + e)]) });
    }
  });
  return tables;
}

/** Draws the terrace into `t`, its panes into `glass`, and what only shows close by (planks, rails, chairs, tables, leaves) into `inside`. `door`: where along the front the shop's door is. */
export function buildTerrace(t, glass, inside, s, { T, late, door }) {
  const { depth: D, floor: y, low, kind } = s.terrace, h = (k) => hash01('terrace' + k + s.seed), pick = (l, k) => l[Math.floor(h(k) * l.length) % l.length];
  const hw = s.w / 2 - 0.05, metal = pick(s.terrace.dark ? DARK_METALS : METALS, 'metal'), lit = 0.99 * late;
  const [g0, g1] = opening(hw, door);
  t.lit = inside.lit = 0.16 * late; // lamps hang over it

  // Deck: planks along the wall on a dark skirt, and a step at the opening.
  const planks = pick(PLANKS, 'planks'), rows = Math.round((D - 0.2) / BOARDS), step = (D - 0.2) / rows;
  const foot = low - 0.2, boards = Math.max(1, Math.round((y - low) / BOARDS));
  const tone = (i, l) => '#' + t.c.set(planks[i % 2]).multiplyScalar(l * (0.9 + 0.2 * hash01('p' + i + s.seed))).getHexString();
  for (let i = 0; i < boards; i++) { // boards one above the other, a dark gap between them
    const q = y - 0.012 - i * BOARDS;
    inside.board(-hw, hw, q - BOARDS + 0.008, q, 0.2, D, tone(i, 0.8), hash01('e' + i + s.seed));
  }
  t.coarse = true; // from afar only this block is left of the deck
  t.box(-hw + 0.02, hw - 0.02, foot, y - 0.012, 0.2, D - 0.02, '#' + t.c.set(planks[1]).multiplyScalar(0.3).getHexString());
  t.coarse = false;
  for (let i = 0; i < rows; i++) {
    const d = 0.2 + i * step;
    inside.board(-hw, hw, y, y, d, d + step - 0.007, tone(i, 1), hash01('b' + i + s.seed));
  }
  // The step is half as high as the deck where it stands: on a slope the ground may reach the deck at one end.
  const [e0, e1, e2] = s.terrace.edge, m = (g0 + g1) / 2 / hw, there = m < 0 ? e1 + (e0 - e1) * -m : e1 + (e2 - e1) * m;
  if (y - there > 0.16) for (const i of [0, 1]) inside.board(g0, g1, low - 0.2, (y + there) / 2, D + i * 0.16, D + i * 0.16 + 0.153, planks[i], h('s' + i));

  // Fields between posts, each side a list of [from, to] along the edge.
  const front = [...split(-hw, g0, 1.5), ...split(g1, hw, 1.5)], sides = split(0.3, D, 1.45);
  const roofed = kind !== PARASOLS, eave = y + 2.18, crown = Math.max(eave + 0.18, 2.72), roofAt = (d) => crown + (eave - crown) * (d - 0.28) / (D + 0.12 - 0.28);
  const pane = kind === GLASS ? eave - 0.12 : y + (kind === SCREENS ? 1.45 : 1.15);
  const post = (u, d, top) => { t.k = METAL; t.coarse = true; t.box(u - 0.028, u + 0.028, y, top, d - 0.028, d + 0.028, metal, true); t.coarse = false; };
  for (const [a, b] of front) {
    post(a, D - 0.04, roofed ? eave : pane); post(b, D - 0.04, roofed ? eave : pane);
    inside.k = METAL;
    for (const q of [y + 0.05, pane - 0.045, ...(kind === GLASS ? [y + 0.95] : [])]) inside.box(a, b, q, q + 0.045, D - 0.06, D - 0.02, metal, true);
    glass.quad([[a, y + 0.09, D - 0.04], [b, y + 0.09, D - 0.04], [b, pane, D - 0.04], [a, pane, D - 0.04]]);
  }
  for (const u of [-hw + 0.03, hw - 0.03]) for (const [a, b] of sides) {
    const top = (d) => (kind === GLASS ? roofAt(d) - 0.05 : pane);
    if (a > 0.5) post(u, a, roofed ? roofAt(a) : pane); else post(u, a, top(a));
    inside.k = METAL;
    for (const q of [y + 0.05, ...(kind === GLASS ? [y + 0.95] : [pane - 0.045])]) inside.box(u - 0.02, u + 0.02, q, q + 0.045, a, b, metal, true);
    glass.quad([[u, y + 0.09, b], [u, y + 0.09, a], [u, top(a), a], [u, top(b), b]]);
  }
  t.k = inside.k = 0;

  if (roofed) roof(); else parasols();

  function roof() {
    const cloth = pick(s.terrace.dark ? DARK_ROOFS : ROOFS, 'roof'), edge = h('edge') < 0.22 ? T.bg : cloth, out = D + 0.12, bays = Math.max(2, Math.round(s.w / 1.5));
    const under = '#' + t.c.set(cloth).lerp(t.c2.set('#ffd9a0'), 0.25).getHexString();
    t.k = METAL; t.box(-hw, hw, eave - 0.06, eave, D - 0.07, D - 0.01, metal, true); t.k = CLOTH;
    for (let i = 0; i < bays; i++) {
      const a = -hw - 0.04 + (2 * hw + 0.08) * i / bays, b = a + (2 * hw + 0.08) / bays, m = (a + b) / 2;
      // The cloth hangs a little between two rafters.
      for (const [p, q, sp, sq] of [[a, m, 0, 0.05], [m, b, 0.05, 0]]) {
        t.coarse = true;
        t.quad([[p, eave - sp, out], [q, eave - sq, out], [q, crown - sq, 0.28], [p, crown - sp, 0.28]], cloth, t.white, 0.2 * late);
        t.coarse = false;
        t.quad([[q, eave - sq - 0.012, out], [p, eave - sp - 0.012, out], [p, crown - sp - 0.012, 0.28], [q, crown - sq - 0.012, 0.28]], under, t.white, 0.75 * late);
      }
      if (i) { t.k = METAL; const r = 0.02; t.quad([[a + r, eave - 0.05, D], [a - r, eave - 0.05, D], [a - r, crown - 0.05, 0.28], [a + r, crown - 0.05, 0.28]], metal); t.k = CLOTH; }
    }
    // Hanging edge along the front and down both sides.
    const v = 0.25;
    t.coarse = true;
    t.quad([[-hw - 0.04, eave - v, out], [hw + 0.04, eave - v, out], [hw + 0.04, eave, out], [-hw - 0.04, eave, out]], edge, t.white, 0.28 * late);
    for (const e of [-1, 1]) {
      const u = e * (hw + 0.04), p = [[u, eave - v, out], [u, crown - v, 0.28], [u, crown, 0.28], [u, eave, out]];
      t.quad(e > 0 ? p : [p[1], p[0], p[3], p[2]], edge, t.white, 0.28 * late);
    }
    t.coarse = false;
    t.quad([[hw, eave - v, out - 0.012], [-hw, eave - v, out - 0.012], [-hw, eave, out - 0.012], [hw, eave, out - 0.012]], under, t.white, 0.3 * late);
    t.k = 0;
    // Bulbs on a wire under the front edge.
    const n = Math.floor(2 * hw / 0.55);
    for (let i = 0; i < n; i++) {
      const u = -hw + 0.3 + (2 * hw - 0.6) * i / (n - 1), q = eave - 0.17 - 0.05 * Math.sin(i * Math.PI / 2) ** 2;
      inside.box(u - 0.018, u + 0.018, q - 0.045, q, D - 0.22, D - 0.184, '#ffe2ab', true, lit);
    }
  }

  function parasols() {
    const n = Math.max(1, Math.round(s.w / 2.7)), r = Math.min(1.45, s.w / n / 2 - 0.05, D / 2 + 0.1), shade = pick(SHADES, 'shade'), rim = y + 2.2, tip = y + 2.72, d = D / 2 + 0.15;
    const under = '#' + t.c.set(shade).multiplyScalar(0.8).getHexString();
    for (let i = 0; i < n; i++) {
      const u = -hw + 2 * hw * (i + 0.5) / n, c = [[-r, r], [r, r], [r, -r], [-r, -r]];
      t.k = CLOTH;
      for (let k = 0; k < 4; k++) {
        const a = c[k], b = c[(k + 1) % 4], A = [u + a[0], rim, d + a[1]], B = [u + b[0], rim, d + b[1]], top = [u, tip, d], v = 0.16;
        const low = (p) => [p[0], p[1] - v, p[2]];
        t.coarse = true;
        t.quad([A, B, top, top], shade);
        t.quad([low(A), low(B), B, A], shade);
        t.coarse = false;
        t.quad([B, A, top, top].map(([x, q, z]) => [x, q - 0.012, z]), under, t.white, 0.3 * late);
        t.quad([low(B), low(A), A, B], under, t.white, 0.2 * late);
        inside.k = METAL; // ribs
        const e = [(b[0] - a[0]) * 0.008, (b[1] - a[1]) * 0.008];
        inside.quad([[A[0] + e[0], rim - 0.03, A[2] + e[1]], [A[0] - e[0], rim - 0.03, A[2] - e[1]], [u - e[0], tip - 0.05, d - e[1]], [u + e[0], tip - 0.05, d + e[1]]], metal);
        t.k = CLOTH;
      }
      t.k = METAL; t.box(u - 0.025, u + 0.025, y, tip, d - 0.025, d + 0.025, metal, true);
      inside.k = 0; inside.box(u - 0.3, u + 0.3, y, y + 0.07, d - 0.3, d + 0.3, '#3a3b3c', true);
    }
    t.k = 0;
  }

  const seat = pick(SEATS, 'seat'), top = pick(['#cbb893', '#4a3527', '#e4e1d8'], 'top');
  for (const { u, d, id, seats } of terraceTables(s, door)) {
    const r = (k) => hash01(k + id) - 0.5;
    inside.k = WOOD; inside.box(u - 0.33, u + 0.33, y + 0.71, y + 0.74, d - 0.33, d + 0.33, top, true);
    inside.k = METAL; inside.box(u - 0.025, u + 0.025, y, y + 0.71, d - 0.025, d + 0.025, '#2a2c2e', true); inside.box(u - 0.2, u + 0.2, y, y + 0.025, d - 0.2, d + 0.2, '#2a2c2e');
    inside.k = 0;
    if (r('l') > 0) inside.box(u - 0.03, u + 0.03, y + 0.74, y + 0.82, d - 0.03, d + 0.03, '#ffcf86', true, lit); // candle glass
    if (r('g') > -0.2) inside.box(u + 0.14, u + 0.2, y + 0.74, y + 0.87, d - 0.13, d - 0.07, '#c9cfcc', true);
    seats.forEach(([a, b], i) => chair(a, b, i ? 1 : -1));
  }
  function chair(u, d, e) {
    for (const a of [-1, 1]) for (const b of [-1, 1]) { // legs with three sides
      const x = u + a * 0.19, z = d + b * 0.19, q = y + (a === e ? 0.84 : 0.43), c = [[x - 0.014, z + 0.01], [x + 0.014, z + 0.01], [x, z - 0.016]];
      for (let k = 0; k < 3; k++) { const [f, g] = [c[k], c[(k + 1) % 3]]; inside.quad([[f[0], y, f[1]], [g[0], y, g[1]], [g[0], q, g[1]], [f[0], q, f[1]]], seat); }
    }
    inside.box(u - 0.21, u + 0.21, y + 0.43, y + 0.455, d - 0.21, d + 0.21, seat, true);
    inside.box(u + e * 0.19 - 0.01, u + e * 0.19 + 0.01, y + 0.6, y + 0.84, d - 0.19, d + 0.19, seat, true);
  }

  // Plant boxes in front of the low screens.
  if (kind !== GLASS) for (const [a, b] of front) {
    if (b - a < 0.6 || hash01('box' + a.toFixed(1) + s.seed) < 0.15) continue;
    const c = h('box') < 0.5 ? '#33312e' : '#5d4a39', d0 = D - 0.42, d1 = D - 0.1, p = a + 0.07, q = b - 0.07;
    for (let i = 0; i < 3; i++) t.board(p, q, y + 0.16 * i, y + 0.16 * i + 0.155, d0, d1, c, hash01('box' + i + a.toFixed(1) + s.seed), true);
    shrub(p, q, d0, d1, y + 0.46);
  }
  /** Pointed leaves all round a dark heart, lit as one bush: each shines the way it lies out from the middle. */
  function shrub(p, q, d0, d1, y0) {
    const n = Math.round((q - p) * 150), mid = (d0 + d1) / 2, deep = (d1 - d0) / 2;
    inside.box(p + 0.2, q - 0.2, y0, y0 + 0.12, mid - deep * 0.25, mid + deep * 0.25, '#1b2415', true);
    for (let i = 0; i < n; i++) {
      const r = (k) => hash01(k + i + ',' + p.toFixed(2) + s.seed), u = p + 0.04 + (q - p - 0.08) * r('u'), a = Math.PI * r('a'), high = 0.34 + 0.07 * Math.sin(u * 7);
      const out = Math.cos(a), up = Math.sin(a), k = 0.4 + 0.65 * Math.sqrt(r('k')), n0 = [0.5 * (r('n') - 0.5), 0.35 + 0.65 * up, 0.8 * out], lean = -0.8 * Math.sign(out) * up; // round the bush, from its back over the top to its front
      const c = [u, y0 + 0.02 + high * up * k, mid + deep * out * k], turn = 6.28 * r('t'), long = 0.045 + 0.03 * r('l'), wide = long * 0.5;
      const A = [Math.cos(turn), 0.55 * Math.sin(turn), lean * Math.sin(turn)], B = [-Math.sin(turn), 0.55 * Math.cos(turn), lean * Math.cos(turn)]; // along the leaf and across it
      const at = (x, y) => c.map((v, j) => v + x * long * A[j] + y * wide * B[j] + (1 - x) * 0.012 * n0[j]);
      const leaf = [at(-1, 0), at(0.1, -1), at(1, 0), at(0.1, 1)], shade = '#' + t.c.set(LEAVES[i % 4]).multiplyScalar(0.5 + 0.6 * up * k).getHexString();
      inside.soft = [n0, n0, n0, n0];
      inside.quad(leaf, shade); inside.quad(leaf.reverse(), shade);
      inside.soft = null;
    }
  }
  t.lit = 0;
}

/** Equal fields of about `size` metres between a and b; none if there is no room for one. */
function split(a, b, size) {
  const L = b - a, n = Math.max(1, Math.round(L / size));
  return L < 0.25 ? [] : Array.from({ length: n }, (_, i) => [a + L * i / n, a + L * (i + 1) / n]);
}

/** Clear glass: hardly there when looked at straight on, a mirror of the sky at a slant. */
export function terraceGlass(THREE, sky) {
  const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
  m.name = 'terrace-glass';
  m.onBeforeCompile = (sh) => {
    sh.uniforms.shopSky = sky;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRayTo;\nvarying vec3 vFace;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRayTo = position - cameraPosition; vFace = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 shopSky;\nvarying vec3 vRayTo;\nvarying vec3 vFace;')
      .replace('#include <color_fragment>', `vec3 ray = normalize(vRayTo);
float slant = 1.0 - abs(dot(ray, vFace));
float up = clamp(0.35 + 1.6 * ray.y + 0.25 * slant, 0.0, 1.0); // the ray goes on upwards after the mirror: sky above, houses below
diffuseColor = vec4(shopSky * mix(vec3(0.42, 0.40, 0.38), vec3(1.1), up), 0.05 + 0.62 * slant * slant * slant * slant);`);
  };
  return m;
}
