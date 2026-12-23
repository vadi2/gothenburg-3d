// Skeppsbrohuset, Dicksonska palatset and Kristus Konungens katolska kyrka.
// Plans follow the map outlines, slightly simplified; brown walls and a grey-green roof (Skeppsbrohuset) and white walls
// (Dicksonska palatset) come from the map data. Everything else is an interpretation.
import { C, paint } from '../../core/landmark-kit.js';
import { edges, rect } from './facade.js';
import { buttress, corbels, feet, gableCorbels, lantern, niches } from './masonry.js';

const metal = (hex) => paint(hex, 'copper'), brick = (hex) => paint(hex, 'brick'), stone = (hex) => paint(hex, 'step'), plaster = (hex) => paint(hex, 'ochre');
const QUAY = brick('#80604c'), QUAY_TRIM = stone('#c6baa2'), QUAY_ROOF = metal('#9fadad'), QUAY_DARK = brick('#66503f'), QUAY_BASE = paint('#8d877d', 'granite');
const VILLA = plaster('#ebe7dc'), VILLA_TRIM = plaster('#f6f3ea'), VILLA_LOW = stone('#d8d1c1'), TIN = metal('#4c5254');
const CLINKER = brick('#b09a78'), CLINKER_TRIM = stone('#d6ccb6'), CLINKER_DARK = brick('#8f7c60'), VERDIGRIS = metal('#8ab09f');
const OAK = paint('#4a3424', 'wood'), OAK_BAR = paint('#694a31', 'wood'), LOUVRE = paint('#2c2a27', 'wood'), IRON = '#26282a', ROSE = paint('#c9a765', 'paneLit');

export default [
  { name: 'Skeppsbrohuset', at: [-517.1, 173.9], origin: [-490.9, 174.8], heading: -132.3, door: [17, 30], build: quay },
  { name: 'Dicksonska palatset', at: [434.6, 482.6], origin: [434.6, 482.6], heading: 39, door: [0, 15], build: villa },
  { name: 'Kristus Konungens katolska kyrka', at: [657.2, 322], origin: [657.2, 322], heading: -143.7, door: [-22, 0], hall: true, build: catholic },
];

const at = (e, t) => [e.a[0] + ((e.b[0] - e.a[0]) * t) / e.len, e.a[1] + ((e.b[1] - e.a[1]) * t) / e.len];
const span = (e, t0, t1) => ({ a: at(e, t0), b: at(e, t1), n: e.n, len: t1 - t0 });

/** Skeppsbrohuset: a big brick office block round a courtyard. The hill climbs ten metres round it, so storeys disappear into the street. */
function quay(p, f, drop) {
  const out = [[-5, -28.1], [39, -28.1], [41.8, -23], [41.7, 27.5], [-8, 28], [-28.5, 18.1], [-41.9, -8.1]];
  const yard = [[-4.8, -10.6], [25.6, -10.8], [26.3, -10.2], [26, 10.4], [-6, 10.2], [-13.5, 10.6], [-22.7, -1.8]];
  // Street height along each side, measured at both ends and in the middle (metres over the door).
  const street = [[7, 9.5, 6.9], [6.9, 6.3, 6], [6, 2, 0], [0, 0, -0.3], [-0.3, -0.4, -0.3], [-0.3, 0.6, 1.6], [1.6, 4.4, 7]];
  const LOW = 4.6, H = 3.4, EAVE = 21.8, w = { frame: C.trim, fw: 0.1, bars: [1, 1], sill: 0.16, lit: 0.45 };
  const g = (i, t) => { const [a, m, b] = street[i]; return t < 0.5 ? a + (m - a) * t * 2 : m + (b - m) * (t * 2 - 1); };
  f.walls(out, -drop, LOW - 0.3, QUAY_TRIM); f.band(out, -drop, 0.6, 0.14, C.granite); f.band(out, LOW - 0.3, LOW, 0.22, QUAY_TRIM);
  f.walls(out, LOW, EAVE, QUAY); f.band(out, EAVE - H - 0.55, EAVE - H - 0.3, 0.12, QUAY_TRIM); f.band(out, EAVE - 0.4, EAVE, 0.45, QUAY_TRIM);
  f.courtRoof(out, yard, EAVE, 25.6, QUAY_ROOF, 0.5); f.band(out, EAVE - 0.62, EAVE - 0.4, 0.22, QUAY_TRIM); f.band(out, 7.55, 7.75, 0.1, QUAY_TRIM);
  edges(out).forEach((e, i) => {
    const n = Math.max(1, Math.round(e.len / 3.3)), hid = (y) => (k) => y < g(i, (k + 0.5) / n) + 0.7, gate = i === 3 || i === 0 ? n >> 1 : -1;
    if (i !== 1) f.row(e, n, 1.1, 2.3, 2.7, { ...w, bars: [2, 1], frame: IRON, fw: 0.08, sill: 0, lit: 0.6, skip: (k) => hid(1.1)(k) || k === gate });
    if (i !== 1) f.row(e, n, 2.9, 1.7, 0.9, { ...w, bars: [1, 0], frame: IRON, fw: 0.08, sill: 0, skip: (k) => !hid(1.1)(k) || hid(2.7)(k) }); // half windows where the street climbs
    for (let s = 0; s < 5; s++) { const y = LOW + 0.95 + s * H; f.row(e, n, y, 1.7, s === 4 ? 1.6 : 1.95, { ...w, skip: (k) => hid(y)(k) || (i === 0 && k === gate && y < 13.6) }); }
    corbels(f, e, EAVE - 0.6, QUAY_DARK, { pitch: 0.9, w: 0.36, h: 0.4, d: 0.2 });
    for (let k = 0; k < n; k++) { // sunk brick panels between the storeys, and stone piers between the shop windows
      const c = at(e, (e.len * (k + 0.5)) / n);
      for (let s = 2; s < 4; s++) if (LOW + s * H > g(i, (k + 0.5) / n) + 1 && !(i === 0 && k === gate && s < 3)) for (const u of [-0.45, 0.45]) f.block(c[0] + e.n[1] * u, c[1] - e.n[0] * u, ...e.n, 0.62, LOW + s * H - 0.18, LOW + s * H + 0.5, 0.05, QUAY_DARK);
      if (k && i !== 1) { const q = at(e, (e.len * k) / n), y0 = g(i, k / n) - 0.6; if (y0 < 3 && Math.abs(k - gate - 0.5) > 1) { f.block(...q, ...e.n, 0.62, y0, LOW - 0.3, 0.13, QUAY_TRIM); f.block(...q, ...e.n, 0.78, y0, g(i, k / n) + 0.75, 0.2, QUAY_BASE); } }
    }
    // Brick piers between the bays, from the stone storey to the string course.
    for (let k = 1; k < n; k++) { const y0 = Math.max(LOW, g(i, k / n) - 0.5); f.block(...at(e, (e.len * k) / n), e.n[0], e.n[1], 0.55, y0, EAVE - H - 0.55, 0.14, QUAY); }
    for (const t of [0.35, e.len - 0.35]) if (e.len > 10) { const y0 = g(i, t / e.len) - 0.5, [x, z] = at(e, t); p.cyl(0.07, 0.07, EAVE - 0.4 - y0, 6, TIN, x + e.n[0] * 0.24, (EAVE - 0.4 + y0) / 2, z + e.n[1] * 0.24); }
    if (gate < 0) return;
    // Doorways: one at the quay, one on the hill side four storeys higher up.
    const [x, z] = at(e, (e.len * (gate + 0.5)) / n), y = i === 0 ? g(0, 0.5) - 0.25 : 0.15;
    const [nx, nz] = e.n, out = (u, d) => [x + nz * u + nx * d, z - nx * u + nz * d], hill = i === 0, half = hill ? 1.9 : 2.5, head = y + (hill ? 3.7 : 4.1), w2 = hill ? 1.8 : 2.6;
    f.block(x, z, nx, nz, half * 2, y - 1.5, head, 0.5, QUAY_TRIM); feet(f, x, z, nx, nz, w2 / 2 + 0.22, half + 0.1, y - 1.5, y + 0.6, 0.58, QUAY_BASE); f.block(x, z, nx, nz, half * 2 + 0.36, head, head + 0.24, 0.72, QUAY_TRIM);
    f.window(...out(0, 0.5), nx, nz, y, w2, 3, { glass: OAK, panes: true, fan: true, frame: QUAY_TRIM, fw: 0.2, out: 0.08, bars: [1, 2], bar: OAK_BAR, depth: 0.5 });
    if (!hill) { const [a, b] = out(0, 0.5); f.block(a, b, nx, nz, 4, y + 3.3, y + 3.52, 1.5, TIN); for (const u of [-1.7, 1.7]) p.limb([...out(u, 0.6)].toSpliced(1, 0, head - 0.05), [...out(u, 1.85)].toSpliced(1, 0, y + 3.5), 0.03, 0.03, TIN, 5); }
    for (const u of [-1, 1]) { const [a, b] = out(u * (half - 0.45), 0.5); lantern(p, a, y + 2.1, b, nx, nz); }
    p.steps(...out(0, 0.6), nx, nz, half * 2 - 0.2, y, 1);
  });
  f.walls(yard, -drop, EAVE, QUAY, true);
  for (const e of edges(yard)) if (e.len > 5) { const c = { ...e, n: [-e.n[0], -e.n[1]] }; for (let s = 1; s < 5; s++) f.row(c, Math.round(e.len / 3.6), LOW + 0.95 + s * H, 1.5, 1.7, { ...w, sill: 0 }); }
  for (const [x, z] of [[10, -19.5], [34, 0], [-22, 11], [8, 19]]) f.chimney(x, z, 24, 27.4, 1.9, 1.1, QUAY_DARK);
}

/** Dicksonska palatset, 1862: a white villa in renaissance style between the avenue and the park. */
function villa(p, f, drop) {
  const R = rect(-15.6, 15.6, -12.7, 12.7), B = 1.4, F1 = 5.6, EAVE = 12.6, w = { frame: VILLA_TRIM, fw: 0.2, out: 0.12, bars: [1, 2], sill: 0.2, lit: 0.6 };
  f.band(R, -drop, B, 0.2, C.granite); f.walls(R, B, F1, VILLA_LOW); f.band(R, F1 - 0.05, F1 + 0.35, 0.24, VILLA_TRIM);
  for (let y = B + 0.55; y < F1 - 0.4; y += 0.6) f.band(R, y, y + 0.05, 0.03, VILLA_TRIM);
  f.walls(R, F1 + 0.35, EAVE, VILLA); f.band(R, EAVE - 1, EAVE - 0.8, 0.12, VILLA_TRIM); f.band(R, EAVE - 0.4, EAVE, 0.65, VILLA_TRIM);
  f.hip(-15.6, 15.6, -12.7, 12.7, EAVE, 15.4, TIN, { over: 0.6, end: 11 });
  edges(R).forEach((e, i) => {
    const front = i === 0 || i === 2, n = front ? 9 : 7, mid = n >> 1, porch = i === 2 || i === 0;
    f.row(e, n, 2.2, 1.25, 2.3, { ...w, arch: true, margin: 0.8, skip: (k) => porch && k === mid });
    f.row(e, n, 6.9, 1.25, 2.7, { ...w, margin: 0.8, hood: 0.35, skip: (k) => porch && Math.abs(k - mid) < 2 });
    f.row(e, n, 10.55, 0.95, 0.75, { ...w, margin: 0.8, bars: [1, 0], sill: 0, lit: 0.3 });
    for (const t of [0.45, e.len - 0.45]) f.pilaster(e, t, F1 + 0.35, EAVE - 1, 0.8, 0.16, VILLA_TRIM);
    f.drains(e, 1.12, -drop, EAVE - 1, { out: 0.25 });
    for (let k = 1; k * 0.75 < e.len; k++) f.block(...at(e, k * 0.75), e.n[0], e.n[1], 0.22, EAVE - 0.66, EAVE - 0.4, 0.4, VILLA_TRIM);
    if (!porch) return;
    // Middle bays: tall arched windows over a balcony, half columns and a pediment.
    const [x, z] = at(e, e.len / 2), [nx, nz] = e.n, P = (u, d = 0) => [x + nz * u + nx * d, z - nx * u + nz * d];
    for (const u of [-3.2, 0, 3.2]) f.window(...P(u), nx, nz, 6.6, 1.5, 3.1, { ...w, arch: true, lit: 1, bars: [1, 3] });
    for (const u of [-4.8, -1.6, 1.6, 4.8]) { p.cyl(0.24, 0.28, 4.7, 12, VILLA_TRIM, ...((q) => [q[0], 8.5, q[1]])(P(u, 0.3))); f.block(...P(u), nx, nz, 0.8, 10.8, 11.1, 0.68, VILLA_TRIM); f.block(...P(u), nx, nz, 0.8, F1 + 0.35, 6.25, 0.68, VILLA_TRIM); }
    f.block(x, z, nx, nz, 10.6, 11.1, 11.7, 0.6, VILLA_TRIM); f.pediment(x, z, nx, nz, 10.4, EAVE, 2, 5, VILLA, VILLA_TRIM, TIN, 0.65);
    f.block(x, z, nx, nz, 10.4, F1 - 0.05, F1 + 0.3, 1.3, VILLA_TRIM); for (const u of [-4.8, -1.6, 1.6, 4.8]) f.block(...P(u), nx, nz, 0.4, F1 - 0.75, F1 - 0.05, 0.9, VILLA_TRIM);
    const y = F1 + 0.3; f.balustrade(P(-5.1, 1), P(5.1, 1), y, VILLA_TRIM); f.balustrade(P(-5.1, 0), P(-5.1, 1), y, VILLA_TRIM); f.balustrade(P(5.1, 1), P(5.1, 0), y, VILLA_TRIM);
    f.window(...P(0), nx, nz, B, 1.9, 3.1, { arch: true, glass: OAK, frame: VILLA_TRIM, fw: 0.3, out: 0.22, bars: [1, 2], bar: OAK_BAR }); p.steps(...P(0, 0.2), nx, nz, 3.4, B, 1.1);
  });
  for (const [x, z] of [[-8, -4], [8, -4], [-8, 4], [8, 4]]) f.chimney(x, z, 13.4, 16.8, 1.3, 0.9, VILLA);
}

/** Kristus Konungens katolska kyrka: plain light brick, narrow windows, a tower at the street corner and a parish house behind. */
function catholic(p, f, drop) {
  const nave = rect(-20, 7.6, -6.6, 6.6), tower = rect(-19, -11.3, -11.2, -6.4), neck = rect(7.4, 10.2, -4.6, 4.4), house = rect(9.4, 20, -11, 11.1), E = 9.8, T = 21.5;
  const w = { frame: CLINKER_TRIM, fw: 0.12, bars: [1, 2], sill: 0.14 }, slit = { ...w, arch: true, lit: 1, bars: [1, 6], hood: 0 };
  const dress = (r, eave, cap = 0.3) => { f.band(r, -drop, 0.7, 0.14, C.granite); f.walls(r, 0.7, eave, CLINKER); f.band(r, eave - 0.35, eave, cap, CLINKER_TRIM); };
  dress(nave, E); f.hip(-20, 7.6, -6.6, 6.6, E, 14.6, VERDIGRIS, { over: 0.4, end: 0, wall: CLINKER });
  const [north, , south, front] = edges(nave);
  for (const e of [south, north]) corbels(f, e, E - 0.35, CLINKER_DARK, { pitch: 0.75, h: 0.4, d: 0.2 });
  gableCorbels(f, -20, 0, -1, 0, 6.6, E + 0.1, 14.3, CLINKER_DARK, { pitch: 0.7 }); niches(f, -20, 0, -1, 0, 10.6, CLINKER_DARK, { n: 5, pitch: 1.1, w: 0.55, h: 1, rise: 0.75 });
  for (const y of [1.9, 8.9]) f.band(nave, y, y + 0.16, 0.05, CLINKER_DARK);
  for (const t of [0.45, front.len - 0.45]) { buttress(f, ...at(front, t), ...front.n, 0.9, -drop, [[8.2, 0.4]], CLINKER, CLINKER_TRIM); buttress(f, ...at(front, t), ...front.n, 1.08, -drop, [[0.7, 0.5]], C.granite, C.granite, 0.4); }
  f.row(span(south, 0.6, south.len - 0.6), 7, 2.8, 1, 5.4, slit); f.row(span(north, 9.4, north.len - 0.6), 5, 2.8, 1, 5.4, slit);
  for (const [e, a, n] of [[south, 0.6, 7], [north, 9.4, 5]]) for (let i = a > 1 ? 1 : 0; i <= n; i++) { const q = at(span(e, a, e.len - 0.6), ((e.len - 0.6 - a) * i) / n); buttress(f, ...q, ...e.n, 0.6, -drop, [[5.4, 0.62], [8.3, 0.34]], CLINKER, CLINKER_TRIM); buttress(f, ...q, ...e.n, 0.76, -drop, [[0.7, 0.72]], C.granite, C.granite, 0.4); }
  // Front: a deep stone doorway, a round window and a cross on the gable.
  f.block(-20, 0, -1, 0, 5.4, -drop, 5.5, 0.35, CLINKER_TRIM); f.block(-20.35, 0, -1, 0, 4.1, -drop, 5.1, 0.35, CLINKER_TRIM); f.block(-20, 0, -1, 0, 5.7, 5.5, 5.72, 0.5, CLINKER_TRIM); feet(f, -20, 0, -1, 0, 2.1, 2.78, -drop, 0.85, 0.42, C.granite);
  f.window(-20.7, 0, -1, 0, 0.45, 2.3, 4, { arch: true, glass: OAK, frame: CLINKER_TRIM, fw: 0.34, out: 0.12, bars: [1, 2], bar: OAK_BAR, depth: 0.7 }); p.steps(-20.75, 0, -1, 0, 4.4, 0.45, 1.2);
  for (const z of [-2.35, 2.35]) lantern(p, -20.35, 2.5, z, -1, 0);
  // Round window: eight petals round a small circle, in a stone ring.
  { const Y = 7.9, X = -20, N = [-1, 0, 0], T = (r, a, d) => [X - d, Y + Math.sin(a) * r, Math.cos(a) * r], ringOf = (r0, r1, d, hex, n = 28) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2; f.quad(hex, T(r0, a, d), T(r1, a, d), T(r1, b, d), T(r0, b, d), N); f.quad(hex, T(r1, a, 0), T(r1, b, 0), T(r1, b, d), T(r1, a, d), [0, Math.sin(a), Math.cos(a)]); f.quad(hex, T(r0, a, 0), T(r0, b, 0), T(r0, b, d), T(r0, a, d), [0, -Math.sin(a), -Math.cos(a)]); } };
    p.disc(1.4, ROSE, X, Y, 0, -1, 0, 0.07); ringOf(1.32, 1.72, 0.16, CLINKER_TRIM); ringOf(1.72, 1.98, 0.07, CLINKER_DARK); ringOf(0.3, 0.42, 0.12, CLINKER_TRIM, 14);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, u = 0.045; f.quad(CLINKER_TRIM, T(0.4, a - u * 2.4, 0.1), T(1.36, a - u, 0.1), T(1.36, a + u, 0.1), T(0.4, a + u * 2.4, 0.1), N); for (let k = 0; k < 4; k++) { const m = a + Math.PI / 8, q = (j) => { const c = (j / 4) * Math.PI - Math.PI / 2; return m + Math.sin(c) * 0.36; }, h = (j) => 0.98 + Math.cos((j / 4) * Math.PI - Math.PI / 2) * 0.24; f.quad(CLINKER_TRIM, T(h(k), q(k), 0.1), T(h(k + 1), q(k + 1), 0.1), T(1.36, q(k + 1), 0.1), T(1.36, q(k), 0.1), N); } } }
  f.row(span(front, 0.7, 3.6), 1, 2.8, 0.8, 4.4, slit); f.row(span(front, front.len - 3.6, front.len - 0.7), 1, 2.8, 0.8, 4.4, slit);
  p.box(0.14, 2, 0.14, C.gold, -20.3, 15.9, 0); p.box(0.14, 0.14, 1.1, C.gold, -20.3, 16.2, 0);
  // Tower.
  dress(tower, T, 0.25); f.band(tower, 15.6, 15.9, 0.26, CLINKER_TRIM); f.band(tower, 8.9, 9.06, 0.05, CLINKER_DARK); f.band(tower, 1.9, 2.06, 0.05, CLINKER_DARK);
  edges(tower).forEach((e, i) => { for (const t of [0.42, e.len - 0.42]) f.pilaster(e, t, 0.7, T - 0.35, 0.84, 0.16, CLINKER, false); const s = span(e, 0.9, e.len - 0.9); if (i !== 2) corbels(f, s, 15.6, CLINKER_DARK, { pitch: 0.6, h: 0.5, d: 0.18 }); corbels(f, s, T - 0.35, CLINKER_DARK, { pitch: 0.6, h: 0.4, d: 0.18 }); });
  gableCorbels(f, -19, -8.8, -1, 0, 2.4, T + 0.1, 24.1, CLINKER_DARK, { pitch: 0.6, w: 0.32, h: 0.32 }); gableCorbels(f, -11.3, -8.8, 1, 0, 2.4, T + 0.1, 24.1, CLINKER_DARK, { pitch: 0.6, w: 0.32, h: 0.32 }); f.hip(-19, -11.3, -11.2, -6.4, T, 24.4, VERDIGRIS, { over: 0.3, end: 0, wall: CLINKER });
  edges(tower).forEach((e, i) => { f.row(e, i % 2 ? 2 : 3, 16.7, 0.95, 3.4, { ...w, arch: true, glass: LOUVRE, bars: [0, 8], margin: 0.95, depth: 0.4 }); if (i !== 2) f.row(e, 1, 4, 0.6, 2.2, { ...slit, bars: [0, 2] }); if (i !== 2) f.row(e, 1, 9.6, 0.6, 2.2, { ...slit, bars: [0, 2] }); });
  p.cyl(0.05, 0.05, 1.2, 6, C.gold, -15.15, 25, -8.8); p.box(0.12, 1.9, 0.12, C.gold, -15.15, 26.2, -8.8); p.box(1.1, 0.12, 0.12, C.gold, -15.15, 26.5, -8.8);
  // Parish house, joined to the church by a lower link.
  dress(neck, 8); f.quad(VERDIGRIS, ...neck.map(([a, b]) => [a, 8, b]), [0, 1, 0]);
  dress(house, 11.4); for (const e of edges(house)) { corbels(f, e, 11.05, CLINKER_DARK, { pitch: 0.75, h: 0.3, d: 0.18 }); } f.band(house, 4.25, 4.41, 0.05, CLINKER_DARK); f.hip(9.4, 20, -11, 11.1, 11.4, 14.2, VERDIGRIS, { over: 0.4, end: 4.5 });
  edges(house).forEach((e, i) => { if (i === 1) return; const n = i === 3 ? 6 : 3; for (const y of [1.6, 4.9, 8.2]) f.row(e, n, y, 1.2, 1.7, { ...w, lit: 0.5, skip: (k) => (i === 3 && (k === 2 || k === 3)) || (i === 0 && k === 1 && y < 2) }); });
  { const [x, z] = at(edges(house)[0], 5.3); f.window(x, z, 0, -1, -0.5, 1.4, 2.6, { proud: 0.15, glass: OAK, frame: CLINKER_TRIM, fw: 0.2, out: 0.12, bars: [1, 1], bar: OAK_BAR, hood: 0.6 }); }
}
