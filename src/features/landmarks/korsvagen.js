// Around Korsvägen: the three Gothia towers, Scandinavium, Universeum and Världskulturmuseet.
// Plans and tower heights follow the map data. Facades, roof shapes, the arena's height and all colours are interpretations.
import { C, paint } from '../../core/landmark-kit.js';
import { hash01 } from '../../core/geo.js';
import { edges, rect, lid, wall, curtain, posts, beam, LIT, ROOM, UNLIT } from './facade.js';
import { posterCase, revolvingDoor, slidingDoors } from './glass-doors.js';

const CONCRETE = paint('#b9b6ae', 'ochre'), CONCRETE_DARK = paint('#8b887f', 'ochre'), TIMBER = paint('#a9825a', 'wood'), TIMBER_DARK = paint('#7f5f42', 'wood');
const MEMBRANE = paint('#aeb2b0', 'copper'), FELT = paint('#6f7272', 0), ALU = paint('#c3c9cb', 0), DARK = paint('#3b4043', 0), PANEL = paint('#9a5f45', 'copper'), SOLAR = paint('#243247', 'pane');
const CLEAR = paint('#40565a', 'pane'), CLEAR_LIT = paint('#4c6466', 'paneRoom');

const W1 = [[-14.4, -14.8], [14.5, -14.8], [14.4, -8.3], [21, -1.7], [5.7, 13.6], [3.5, 11.4], [0, 14.8], [-3.3, 11], [-5.8, 13.6], [-21, -1.7], [-14.5, -8.3]];
const W2 = [[-14.3, -14.6], [14.2, -14.6], [14.5, -8.4], [20.7, -2.5], [5.8, 13.2], [3.5, 11.3], [0.2, 14.6], [-3.2, 11.2], [-5, 12.9], [-20.7, -1.6], [-14.4, -8.4]];
const W3 = [[-16.1, -13.6], [15, -13.6], [15.3, -7.9], [21.5, -2.3], [6.2, 13.2], [3.6, 11.1], [1.3, 13.6], [-1.1, 13.6], [-3.6, 11.1], [-5.8, 13.5], [-21.5, -2.2], [-16, -8]];
const tone = (dark, lit, frame, band) => ({ glass: [paint(dark, 'pane'), paint(lit, 'paneRoom')], frame: paint(frame, 0), band: paint(band, 'pane') });

export default [
  { name: 'Hotelltorn väst', at: [1294, 1086.2], origin: [1294, 1086.2], heading: 7.6, door: [0, 15], build: (p, f, d) => tower(p, f, d, W1, 77, 11, tone('#2f4d4c', '#38585a', '#6f8583', '#243c3c'), [0.667, 0.27]) },
  { name: 'Hotelltorn mitt', at: [1347.3, 1079.7], origin: [1347.3, 1079.7], heading: 7.2, door: [0, 15], build: (p, f, d) => tower(p, f, d, W2, 82, 12, tone('#34516a', '#3e5c74', '#8596a0', '#274054'), [0.667, 0.34]) },
  { name: 'Hotelltorn öst', at: [1401.1, 1072.9], origin: [1401.1, 1072.9], heading: 7, door: [0, 14], build: (p, f, d) => tower(p, f, d, W3, 100, 14, tone('#456880', '#4f738a', '#a3b1b9', '#35566c'), [0.5, 0.34]) },
  { name: 'Scandinavium', at: [1240.4, 882.1], origin: [1240.4, 882.1], heading: 92.1, door: [66, 20], build: arena },
  { name: 'Universeum', at: [1339.7, 1300.7], origin: [1339.7, 1300.7], heading: 163.4, door: [52, -6], build: scienceCentre },
  { name: 'Världskulturmuseet', at: [1354.3, 1395.2], origin: [1354.3, 1395.2], heading: 29.4, door: [-30, 8], build: museum },
];

/** Mirror-glass hotel tower with an arrow-shaped plan; the top is cut on a slope that falls towards the point. */
function tower(p, f, drop, ring, H, slope, { glass, frame, band }, [T1, T2]) {
  const cut = H - slope - 2, top = (x, z) => cut + 1.5 + ((15 - z) / 29.8) * (slope + 0.5), LOBBY = 5.6;
  f.band(ring, -drop, 0.35, 0.12, C.graniteDark);
  edges(ring).forEach((e, i) => {
    curtain(f, e, 0.35, LOBBY - 0.9, 4.4, 2.2, [CLEAR, CLEAR_LIT], DARK, { lit: 1, solid: 0 }); f.grid(e, 0.35, LOBBY - 0.9, 2.2, 2, frame, 0.09);
    curtain(f, e, LOBBY, cut, 3.15, 1.5, glass, band, { lit: 0.33, seed: H + i });
    posts(f, e, LOBBY, cut, 3, 0.13, 0.14, frame);
    wall(f, e, cut, top, glass[1]); // screen round the plant rooms and the top-floor restaurant
    const n = Math.max(1, Math.round(e.len / 3));
    for (let k = 0; k <= n; k++) { const t = k / n, x = e.a[0] + (e.b[0] - e.a[0]) * t, z = e.a[1] + (e.b[1] - e.a[1]) * t; f.block(x, z, ...e.n, 0.13, cut, top(x, z), 0.14, frame); }
  });
  f.band(ring, LOBBY - 0.9, LOBBY, 0.7, frame); f.band(ring, cut - 0.25, cut + 0.1, 0.22, frame);
  lid(f, ring, [0, 0], top, band);
  const rim = p.grow(ring, 0.25), up = (v) => [v[0], top(...v) + 0.25, v[1]];
  ring.forEach((a, i) => { const j = (i + 1) % ring.length; f.quad(frame, up(a), up(ring[j]), up(rim[j]), up(rim[i]), [0, 1, 0]); const o = edges([a, ring[j], [0, 0]])[0].n; const low = (v) => { const q = up(v); q[1] -= 0.7; return q; }; f.quad(frame, up(rim[i]), up(rim[j]), low(rim[j]), low(rim[i]), [o[0], 0, o[1]]); });
  for (let z = -11; z <= 8; z += 3.2) { const w = z < -8 ? 13.5 : z < -2 ? 15 : Math.max(2, 16 - (z + 2) * 1.25); f.quad(frame, [-w, top(0, z) + 0.06, z], [w, top(0, z) + 0.06, z], [w, top(0, z + 0.16) + 0.06, z + 0.16], [-w, top(0, z + 0.16) + 0.06, z + 0.16], [0, 1, 0]); }
  p.cyl(0.05, 0.12, 9, 6, ALU, -4, H + 3, -11); // mast
  // Entrances in the two slanting sides: a revolving door between sliding ones, and a smaller one on the other side.
  // T1, T2: how far along the wall they sit, clear of the lower wings built against the towers.
  const [main, side] = [1, -1].map((s) => edges(ring).filter((e) => e.n[0] * s > 0.5 && e.n[1] > 0.5).sort((a, b) => b.len - a.len)[0]);
  const on = (e, t) => [e.a[0] + (e.b[0] - e.a[0]) * t, e.a[1] + (e.b[1] - e.a[1]) * t], [mx, mz] = on(main, T1);
  p.steps(mx + main.n[0] * 0.35, mz + main.n[1] * 0.35, ...main.n, 10.9, 0.02, 2.4); revolvingDoor(f, p, mx, mz, ...main.n, { metal: frame }); for (const s of [-1, 1]) slidingDoors(f, p, ...on(main, T1 + (s * 3.9) / main.len), ...main.n, { metal: frame, canopy: 0, landing: 0 });
  f.block(mx, mz, ...main.n, 13, 3.75, 4.05, 3.4, frame); f.block(mx, mz, ...main.n, 12.6, 3.7, 3.75, 3.2, TIMBER);
  slidingDoors(f, p, ...on(side, T2), ...side.n, { metal: frame, canopy: 2 });
}

/** Scandinavium, 1971: a round arena under a saddle roof hung in a concrete ring that rises and falls round the hall. */
function arena(p, f, drop) {
  const A = 64.5, B = 54, N = 72, at = (i, k = 1) => { const t = (i / N) * Math.PI * 2; return [Math.cos(t) * A * k, Math.sin(t) * B * k]; };
  const rim = (x, z) => 17 + 4.2 * ((z / B) ** 2 - (x / A) ** 2);
  // Ground floor on the true outline: foyers with glass between concrete piers, and the entrance blocks that stick out.
  const outline = [[59.3, -30.6], [62.6, -20.9], [64.4, -12.3], [65.2, -3.9], [64.6, 9.2], [63.1, 16.8], [65.7, 18.2], [66.5, 20.9], [64.3, 24.3], [61.1, 24.6], [60.3, 26.9], [58.2, 26.3], [54, 35.4], [52.8, 35.9], [50.5, 35.3], [50.2, 33.6], [42.4, 30], [36.8, 33.3], [32.4, 36], [22.4, 44.7], [11.5, 51.4], [-1.8, 55.6], [-18.2, 55.1], [-30.9, 50.2], [-37.2, 47], [-45.7, 41.6], [-53.6, 35.7], [-59.3, 27.8], [-63.1, 19.4], [-66.3, 5.1], [-66.5, -8.1], [-63.3, -21.2], [-59, -29.2], [-53, -35.5], [-46.5, -41.5], [-39.3, -47], [-32.9, -50.5], [-19.7, -55.6], [-3.2, -55.6], [11.2, -51.5], [24.6, -43.9], [32.2, -37.9], [44.5, -44.8], [47, -47.5], [52.6, -39.9], [53.9, -40.6]];
  const LOW = 5.4;
  f.band(outline, -drop, 0.4, 0.1, CONCRETE_DARK);
  for (const e of edges(outline)) {
    if (e.len < 4.5) { wall(f, e, 0.4, LOW, CONCRETE); continue; }
    curtain(f, e, 0.4, 4.1, 3.7, 2.2, [CLEAR, CLEAR_LIT], DARK, { lit: 0.85, solid: 0 }); f.grid(e, 0.4, 4.1, 2.2, 1, DARK, 0.1);
    wall(f, e, 4.1, LOW, CONCRETE); posts(f, e, 0.4, 4.2, 6, 0.6, 0.35, CONCRETE);
  }
  f.band(outline, 4.2, LOW, 0.8, CONCRETE); lid(f, outline, [0, 0], LOW, FELT);
  // The drum: ribbed panels leaning outwards between piers, under the ring beam.
  const R0 = 0.93, y0 = LOW - 0.1;
  const ring3 = (k, h) => Array.from({ length: N }, (_, i) => { const [x, z] = at(i, k); return [x, h(...at(i)), z]; });
  const belt = (lo, hi, hex, out = 1) => lo.forEach((a, i) => { const j = (i + 1) % N, [nx, nz] = at(i + 0.5); f.quad(hex, a, lo[j], hi[j], hi[i], out ? [nx * out, 0, nz * out] : [0, 1, 0]); });
  const K = (t) => R0 + (0.985 - R0) * t, H = (t) => (x, z) => y0 + (rim(x, z) - 1.6 - y0) * t;
  belt(ring3(K(0), H(0)), ring3(K(0.12), H(0.12)), CONCRETE_DARK);
  const g0 = ring3(K(0.12), H(0.12)), g1 = ring3(K(0.42), H(0.42));
  g0.forEach((a, i) => { const j = (i + 1) % N; f.quad(hash01(i * 7.3) < 0.8 ? CLEAR_LIT : CLEAR, a, g0[j], g1[j], g1[i], [a[0], 0, a[2]]); });
  belt(g1, ring3(K(1), H(1)), PANEL);
  for (let i = 0; i < N; i++) { // piers, every third one heavy
    const a = ring3(K(0), H(0))[i], b = ring3(K(1), H(1))[i], big = i % 3 === 0;
    beam(p, [a[0], a[1], a[2]], [b[0], b[1], b[2]], big ? 0.9 : 0.28, CONCRETE);
  }
  belt(ring3(0.985, H(1)), ring3(1.02, (x, z) => rim(x, z) - 1.5), CONCRETE); belt(ring3(1.02, (x, z) => rim(x, z) - 1.5), ring3(1.02, (x, z) => rim(x, z) + 0.35), CONCRETE);
  belt(ring3(1.02, (x, z) => rim(x, z) + 0.35), ring3(0.97, (x, z) => rim(x, z) + 0.35), CONCRETE, 0); belt(ring3(0.97, (x, z) => rim(x, z) + 0.35), ring3(0.97, (x, z) => rim(x, z) - 0.6), CONCRETE_DARK, -1);
  // Saddle roof on its cable net.
  const sag = (k) => ring3(k, () => 0).map(([x, , z]) => [x, rim(x, z) - 0.5, z]);
  const ks = [0, 0.18, 0.36, 0.54, 0.7, 0.84, 0.972];
  for (let r = 0; r + 1 < ks.length; r++) { const a = sag(ks[r]), b = sag(ks[r + 1]); a.forEach((v, i) => { const j = (i + 1) % N; if (r) f.quad(MEMBRANE, v, a[j], b[j], b[i], [0, 1, 0]); else f.tri(MEMBRANE, v, b[j], b[i], [0, 1, 0]); }); }
  for (const [x, z] of [[-18, -14], [-18, 14], [18, -14], [18, 14], [0, 0]]) p.box(4, 1.4, 3, ALU, x, rim(x, z) + 0.2, z); // ventilation
  // Doors: a long row under the canopy, pairs in the other glass bays. The closed blocks show the joints of their formwork, and posters.
  edges(outline).forEach((e, i) => {
    const [x, z] = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2], front = x > 63.5 && z > -9 && z < 8;
    if (e.len >= 4.5) { if (front) slidingDoors(f, p, x, z, ...e.n, { sets: Math.floor((e.len - 1.6) / 2.9), metal: DARK, canopy: 0, out: 0.42, y: 0.05 }); else if (i % 2) slidingDoors(f, p, x, z, ...e.n, { metal: DARK, canopy: 0, out: 0.42, y: 0.05 }); return; }
    for (const y of [1.65, 2.9]) f.block(x, z, ...e.n, e.len, y, y + 0.03, 0.012, CONCRETE_DARK);
    if (e.len > 1.9) posterCase(f, x, z, ...e.n, { metal: DARK, seed: i });
  });
  // Main entrance: canopy on slim columns towards the avenue.
  const c = [66.2, 3];
  p.box(9, 0.5, 26, CONCRETE, c[0] + 2.5, 4.6, c[1]); for (const z of [-8, -1, 6, 13]) p.cyl(0.16, 0.16, 4.6, 8, ALU, c[0] + 6, 2.1, z);
}

/** Universeum, 2001: a timber house climbing the hillside, with the rainforest under a tall sloping glass roof in the middle. */
function scienceCentre(p, f, drop) {
  const low = [[28.1, -28.4], [74.7, 18.1], [50, 18.6], [28.1, 23.5]], hall = [[-14, -28.4], [28.1, -28.4], [28.1, 23.5], [6.1, 28.4], [6.2, 24.1], [-14, 24.4]];
  const high = [[-74.7, -28.4], [-14, -28.4], [-14, 24.4], [-27.3, 24.6], [-28.9, 26], [-52.4, -2], [-59, -2], [-65.7, -6.8], [-68.4, -15.1], [-67.1, -19.4]];
  const TOP = 12.5, UP = 25.5, slope = (x) => 17 + ((28.1 - x) / 42.1) * 13;
  const timber = (ring, eave, floor) => {
    f.band(ring, -drop, 0.5, 0.15, CONCRETE_DARK);
    for (const e of edges(ring)) {
      wall(f, e, 0.5, floor, CONCRETE);
      if (e.len < 4) { wall(f, e, floor, eave, TIMBER); continue; }
      wall(f, e, floor, floor + 0.7, TIMBER_DARK); curtain(f, e, floor + 0.7, eave - 1, 3.6, 1.8, [UNLIT, ROOM], TIMBER, { lit: 0.6, solid: 0.24 }); wall(f, e, eave - 1, eave, TIMBER);
      posts(f, e, floor, eave - 0.1, 1.8, 0.14, 0.42, TIMBER); // upright fins in front of the glass
    }
    f.band(ring, eave - 0.1, eave + 0.55, 1.1, TIMBER_DARK);
  };
  timber(low, TOP, 0.6); lid(f, low, [45, 5], TOP + 0.55, FELT);
  timber(high, UP, 14); lid(f, high, [-35, -20], UP + 0.55, FELT);
  // Entrance along the slanting front.
  const front = edges(low)[0], mid = [(front.a[0] + front.b[0]) / 2, (front.a[1] + front.b[1]) / 2];
  f.block(...mid, ...front.n, 20, 3.9, 4.3, 3.2, TIMBER_DARK); f.block(...mid, ...front.n, 12, 0.1, 3.8, 0.5, CLEAR_LIT); f.grid({ a: [mid[0] + front.n[1] * 6 + front.n[0] * 0.5, mid[1] - front.n[0] * 6 + front.n[1] * 0.5], b: [mid[0] - front.n[1] * 6 + front.n[0] * 0.5, mid[1] + front.n[0] * 6 + front.n[1] * 0.5], n: front.n, len: 12 }, 0.1, 3.8, 1.5, 1, DARK, 0.1);
  slidingDoors(f, p, mid[0] + front.n[0] * 0.5, mid[1] + front.n[1] * 0.5, ...front.n, { sets: 3, metal: DARK, canopy: 0, out: 0.2, y: 0.06 });
  for (const s of [-1, 1]) beam(p, [mid[0] + front.n[1] * 9 * s + front.n[0] * 2.8, 0, mid[1] - front.n[0] * 9 * s + front.n[1] * 2.8], [mid[0] + front.n[1] * 9 * s + front.n[0] * 2.8, 4, mid[1] - front.n[0] * 9 * s + front.n[1] * 2.8], 0.3, TIMBER);
  // Glass hall.
  const hz = (x) => slope(x);
  f.band(hall, -drop, 0.5, 0.15, CONCRETE_DARK);
  edges(hall).forEach((e) => {
    wall(f, e, 0.5, 5, CONCRETE); wall(f, e, 5, hz, LIT);
    const n = Math.max(1, Math.round(e.len / 2.1));
    for (let i = 0; i <= n; i++) { const t = i / n, x = e.a[0] + (e.b[0] - e.a[0]) * t, z = e.a[1] + (e.b[1] - e.a[1]) * t; f.block(x, z, ...e.n, i % 4 ? 0.12 : 0.34, 4.6, hz(x), i % 4 ? 0.12 : 0.4, i % 4 ? ALU : TIMBER); }
    for (let y = 7; y < 30; y += 2.4) { // rails, stopping where the roof comes down
      const X = 28.1 - ((y - 17) / 13) * 42.1, sp = e.b[0] - e.a[0];
      if (Math.abs(sp) < 0.5) { if (y < hz(e.a[0])) f.block((e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2, ...e.n, e.len, y, y + 0.09, 0.08, ALU); continue; }
      const cl = (x) => Math.min(x, X), a = cl(e.a[0]), b = cl(e.b[0]), pt = (x) => [x, e.a[1] + ((e.b[1] - e.a[1]) * (x - e.a[0])) / sp];
      if (Math.abs(a - b) > 0.3) { const A = pt(a), Bq = pt(b); f.block((A[0] + Bq[0]) / 2, (A[1] + Bq[1]) / 2, ...e.n, Math.hypot(Bq[0] - A[0], Bq[1] - A[1]), y, y + 0.09, 0.08, ALU); }
    }
  });
  lid(f, hall, [2, 0], hz, LIT);
  const deep = (x) => (x > 6.1 ? 28.4 - ((x - 6.1) / 22) * 4.9 : 24.3);
  for (let i = 0; i <= 20; i++) { const x = -14 + (42.1 * i) / 20, big = i % 4 === 0; f.quad(big ? TIMBER : ALU, [x - (big ? 0.25 : 0.07), hz(x) + 0.1, -28.8], [x + (big ? 0.25 : 0.07), hz(x) + 0.1, -28.8], [x + (big ? 0.25 : 0.07), hz(x) + 0.1, deep(x)], [x - (big ? 0.25 : 0.07), hz(x) + 0.1, deep(x)], [0, 1, 0]); }
  for (let z = -28.4; z < 24; z += 3.3) f.quad(ALU, [-14, hz(-14) + 0.08, z], [28.1, hz(28.1) + 0.08, z], [28.1, hz(28.1) + 0.08, z + 0.12], [-14, hz(-14) + 0.08, z + 0.12], [0, 1, 0]);
  // Rows of solar panels on the flat roofs, tilted to the south (-z here).
  const row = (x0, x1, z, y) => { f.quad(SOLAR, [x0, y + 0.2, z - 0.9], [x1, y + 0.2, z - 0.9], [x1, y + 1.2, z + 0.7], [x0, y + 1.2, z + 0.7], [0, 1, -0.6]); f.quad(DARK, [x0, y + 0.2, z + 0.7], [x1, y + 0.2, z + 0.7], [x1, y + 1.2, z + 0.7], [x0, y + 1.2, z + 0.7], [0, 0, 1]); };
  for (let z = -24; z < -4; z += 3.4) row(z < -18 ? -62 : -60, -18, z, UP + 0.55);
  for (let z = 0; z < 17; z += 3.4) row(33, 47 + z * 0.9, z, TOP + 0.55);
  for (const [x, z] of [[-30, 6], [-40, 0]]) p.box(5, 2.2, 3.5, ALU, x, UP + 1.6, z);
}

/** Världskulturmuseet, 2004: a long box of concrete and glass dug into the hill, with a glazed gallery hanging over the pavement. */
function museum(p, f, drop) {
  const ring = [[3.6, -23.1], [29.8, -23.1], [29.8, 23.1], [-29.9, 23.1], [-29.8, -19.7], [3.6, -19.7]], TOP = 18.2, F1 = 4.6;
  f.band(ring, -drop, 0.3, 0.06, CONCRETE_DARK);
  const es = edges(ring), street = es.find((e) => e.n[0] < -0.9 && e.len > 20), south = es.find((e) => e.n[1] > 0.9), north = es.filter((e) => e.n[1] < -0.9);
  for (const e of es) {
    if (e === street) continue;
    if (e === south || north.includes(e)) {
      wall(f, e, 0.3, 6, CONCRETE); wall(f, e, 14.6, TOP, CONCRETE);
      curtain(f, e, 6, 14.6, 4.3, 1.9, [CLEAR, CLEAR_LIT], CONCRETE, { lit: 0.75, solid: 0.12 }); posts(f, e, 6, 14.6, 1.9, 0.1, 0.18, DARK);
    } else { wall(f, e, 0.3, TOP, CONCRETE); if (e.len > 20) { curtain(f, { ...e, a: [e.a[0] + e.n[0] * 0.04, -12], b: [e.b[0] + e.n[0] * 0.04, 12], len: 24 }, 13.2, 16.4, 3.2, 2, [CLEAR, CLEAR_LIT], DARK, { solid: 0, lit: 0.6 }); posts(f, { ...e, a: [e.a[0], -12], b: [e.b[0], 12], len: 24 }, 13.2, 16.4, 2, 0.1, 0.16, DARK); } }
  }
  // Street front: open glazed ground floor, concrete above with one long window, and the hanging gallery.
  const X = -29.9, span = (z0, z1) => ({ a: [X, z0], b: [X, z1], len: z1 - z0, n: [-1, 0] });
  wall(f, span(-19.7, 23.1), F1, TOP, CONCRETE);
  curtain(f, span(-19.7, 23.1), 0.3, F1, 4.3, 2.14, [CLEAR, CLEAR_LIT], DARK, { solid: 0, lit: 0.95 }); f.grid(span(-19.7, 23.1), 0.3, F1, 2.14, 1, DARK, 0.1); posts(f, span(-19.7, 23.1), 0, F1, 8.56, 0.7, 0.3, CONCRETE);
  f.block(X, 1.7, -1, 0, 42.8, F1, F1 + 0.5, 0.25, CONCRETE_DARK);
  slidingDoors(f, p, X, 5.4, -1, 0, { sets: 2, metal: DARK, canopy: 1.9 }); for (const z of [-15, 17.2]) posterCase(f, X - 0.05, z, -1, 0, { metal: ALU, seed: z + 40 });
  const z0 = -11, z1 = 15, D = 2.6, y0 = 6.6, y1 = 14.8, box = [[X - D, z0], [X, z0], [X, z1], [X - D, z1]];
  for (const e of edges(box)) {
    if (e.n[0] > 0.5) continue;
    wall(f, e, y0, y0 + 0.7, ALU); wall(f, e, y1 - 0.7, y1, ALU); curtain(f, e, y0 + 0.7, y1 - 0.7, 6.8, 2.17, [CLEAR, CLEAR_LIT], DARK, { solid: 0, lit: 1 }); posts(f, e, y0 + 0.7, y1 - 0.7, 2.17, 0.12, 0.16, ALU); f.grid(e, y0 + 0.7, y1 - 0.7, 2.17, 2, ALU, 0.08);
  }
  f.quad(ALU, [X - D, y1, z0], [X, y1, z0], [X, y1, z1], [X - D, y1, z1], [0, 1, 0]); f.quad(TIMBER, [X - D, y0, z0], [X, y0, z0], [X, y0, z1], [X - D, y0, z1], [0, -1, 0]);
  f.window(X, 19.2, -1, 0, 7.2, 4.6, 6.4, { frame: ALU, fw: 0.14, bars: [2, 2], lit: 1 }); f.window(X, -15.6, -1, 0, 7.2, 4.6, 6.4, { frame: ALU, fw: 0.14, bars: [2, 2], lit: 0 });
  for (const e of [span(-19.7, z0 - 0.05), span(z1 + 0.05, 23.1)]) f.grid(e, 14.9, TOP - 0.4, 2.2, 1, CONCRETE_DARK, 0.03, 0.02); // pour joints
  f.band(ring, TOP - 0.3, TOP + 0.5, 0.12, ALU); lid(f, ring, [10, 0], TOP + 0.2, FELT);
  // Roof lights over the galleries and the stair hall, and the plant room.
  for (const x of [-22, -12, -2]) { const r = rect(x - 3, x + 3, -12, 12); f.walls(r, TOP, TOP + 1.1, ALU); f.quad(CLEAR_LIT, ...r.map(([a, b]) => [a, TOP + 1.1, b]), [0, 1, 0]); }
  const plant = rect(8, 24, -14, 4); f.walls(plant, TOP, TOP + 2.8, ALU); f.quad(FELT, ...plant.map(([a, b]) => [a, TOP + 2.8, b]), [0, 1, 0]);
}
