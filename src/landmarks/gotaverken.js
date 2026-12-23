// The sheds, halls and the yellow office of the old Götaverken yard, behind the cranes: the far shore as seen from Stenpiren.
// Outlines from the map data. Colours, roofs and which house is which: the aerial photo on p. 30 of the crane report (docs/reference/shipyard-cranes.md)
// and photos from the south bank (docs/reference/harbour.md).
// Heights the data only guesses, doors and windows are interpreted. Company names on the walls are left out.
// Drawn with the sculptor of landmarks-river.js: u runs along each house, v across it to its left.

const RED = '#643537', RIB = '#552c2e', BRIGHT = '#98453d', BRIGHT_RIB = '#883c35', BRICK = '#9d6c50', PIER = '#865a43', YELLOW = '#e3ab33', FRAME = '#c79028';
const ROOF = '#4b4a4d', SEAM = '#3f3e41', PALE_ROOF = '#8b8784', WHITE = '#dcd9d0', WHITE_RIB = '#cbc8bf', DOOR = '#4d5356', STEEL = '#777a7b', SKY = { hex: '#b9c2c4', g: 0.12, lit: 0 };
const PANE = { hex: '#3d4a52', g: 0.9, lit: 0.12 }, OFFICE = { hex: '#3a4a56', g: 1, lit: 0.35 };
const FOOT = -1.2; // walls start below the lowest ground

/** Half of a polygon where fn(p) >= 0. */
function clip(p, fn) {
  const out = [];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], x = fn(a), y = fn(b);
    if (x >= 0) out.push(a);
    if ((x >= 0) !== (y >= 0)) { const t = x / (x - y); out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); }
  });
  return out;
}

/** Places the frame at (e, n), turned by `deg`, and gives the outline in it. */
function local(s, ring, e, n, deg) {
  const A = (deg * Math.PI) / 180, c = Math.cos(A), d = Math.sin(A);
  s.at(e, n, A);
  return ring.map(([x, y]) => [(x - e) * c + (y - n) * d, (y - n) * c - (x - e) * d]);
}

/**
 * Walls and roof over an outline. The roof is made of strips [from, height, to, height] along axis 0 (u) or 1 (v).
 * `ribs`: colour of the corrugation; `band`: [below the eaves, thickness, colour]. Returns the walls for doors and windows; `at(along, height, out)` is a point on one.
 */
export function hall(s, p, axis, strips, { wall, ribs, step = 0.9, roof = ROOF, band, stripes = [] }) {
  const high = (x) => { const q = strips.find(([a, , b]) => x >= a - 0.01 && x <= b + 0.01) ?? strips[x < strips[0][0] ? 0 : strips.length - 1]; return q[1] + ((x - q[0]) / (q[2] - q[0])) * (q[3] - q[1]); };
  const walls = [];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.05) return;
    const du = (b[0] - a[0]) / l, dv = (b[1] - a[1]) / l, slope = axis ? dv : du, start = a[axis];
    const at = (t, y, out = 0) => [a[0] + du * t + dv * out, a[1] + dv * t - du * out, y];
    // Where this wall passes from one strip of the roof to the next. Just inside the end of a strip its own height counts.
    const cuts = [0, l];
    if (Math.abs(slope) > 0.01) for (const [x0, , x1] of strips) for (const x of [x0, x1]) { const t = (x - start) / slope; if (t > 0.02 && t < l - 0.02) cuts.push(t); }
    cuts.sort((x, y) => x - y);
    const inside = (axis ? du : -dv) * 0.05; // a step inwards, for walls that run along a strip's edge
    const top = (t, towards) => high(start + slope * (t + (towards - t) * 0.001) + inside);
    for (let k = 1; k < cuts.length; k++) {
      const t0 = cuts[k - 1], t1 = cuts[k]; if (t1 - t0 < 0.02) continue;
      const y0 = top(t0, t1), y1 = top(t1, t0), y = (t) => y0 + ((t - t0) / (t1 - t0)) * (y1 - y0);
      s.quad(at(t0, FOOT), at(t1, FOOT), at(t1, y1), at(t0, y0), wall);
      if (ribs) for (let n = Math.round((t1 - t0) / step), j = 0; j < n; j++) { const t = t0 + ((j + 0.5) * (t1 - t0)) / n; s.quad(at(t - 0.1, FOOT, 0.04), at(t + 0.1, FOOT, 0.04), at(t + 0.1, y(t + 0.1), 0.04), at(t - 0.1, y(t - 0.1), 0.04), ribs); }
      if (band) s.quad(at(t0, y0 - band[0] - band[1], 0.07), at(t1, y1 - band[0] - band[1], 0.07), at(t1, y1 - band[0], 0.07), at(t0, y0 - band[0], 0.07), band[2]);
      s.quad(at(t0, y0 - 0.3, 0.16), at(t1, y1 - 0.3, 0.16), at(t1, y1 + 0.06, 0.16), at(t0, y0 + 0.06, 0.16), SEAM); // edge of the roof
      s.quad(at(t0, y0 + 0.06, 0.16), at(t1, y1 + 0.06, 0.16), at(t1, y1 + 0.06, -0.3), at(t0, y0 + 0.06, -0.3), SEAM);
      for (const [low, thick, k2] of stripes) s.quad(at(t0, low, 0.06), at(t1, low, 0.06), at(t1, low + thick, 0.06), at(t0, low + thick, 0.06), k2);
    }
    walls.push({ l, at, face: (t0, t1, y0, y1, k, out = 0.09) => s.quad(at(t0, y0, out), at(t1, y0, out), at(t1, y1, out), at(t0, y1, out), k), top: (t) => top(t, l / 2) });
  });
  strips.forEach(([x0, h0, x1, h1], i) => {
    const piece = clip(clip(p, (q) => q[axis] - x0), (q) => x1 - q[axis]);
    if (piece.length > 2) s.cap(piece, (q) => h0 + ((q[axis] - x0) / (x1 - x0)) * (h1 - h0), roof);
    const next = strips[i + 1];
    if (!next || Math.abs(next[1] - h1) < 0.05) return;
    const edge = piece.filter((q) => Math.abs(q[axis] - x1) < 0.02).map((q) => q[1 - axis]), a = Math.min(...edge), b = Math.max(...edge);
    if (edge.length) { const P = (x, y) => (axis ? [x, x1, y] : [x1, x, y]); s.quad(P(a, h1), P(b, h1), P(b, next[1]), P(a, next[1]), wall, true); }
  });
  return walls;
}

/** Long strip of roof light, or a seam, lying on a roof between two points at the same height. */
const strip = (s, u0, u1, v, wide, y, k) => s.box(u0, u1, v - wide / 2, v + wide / 2, y - 0.5, y, k);

/** Sliding doors on a rail, evenly along a wall. */
function doors(w, n, wide, high, k = DOOR) {
  for (let i = 0; i < n; i++) {
    const t = ((i + 0.5) * w.l) / n, a = t - wide / 2, b = t + wide / 2;
    w.face(a, t - 0.05, 0, high, k, 0.12); w.face(t + 0.05, b, 0, high, k, 0.12);
    for (const y of [0.34, 0.67]) w.face(a, b, high * y, high * y + 0.07, STEEL, 0.14);
    w.face(a - 0.3, b + wide * 0.45, high + 0.05, high + 0.25, STEEL, 0.17);
  }
}
/** A row of windows along a wall. */
export function row(w, y0, y1, step, gap, k = PANE, from = 0.8, to = w.l - 0.8, frame = null) {
  const n = Math.max(1, Math.round((to - from) / step)), d = (to - from) / n;
  for (let i = 0; i < n; i++) { const a = from + i * d + gap / 2, b = a + d - gap; if (frame) w.face(a - 0.12, b + 0.12, y0 - 0.12, y1 + 0.12, frame, 0.09); w.face(a, b, y0, y1, k, 0.13); }
}
const paint = (s) => { s.finish([RED, RIB, BRIGHT, BRIGHT_RIB, WHITE, WHITE_RIB, DOOR, YELLOW, FRAME], 0.72); s.finish([ROOF, SEAM, PALE_ROOF], 0.85); s.photo([BRICK, PIER], 'brick-red'); s.finish([STEEL], 0.5, true); };

/** Shed nearest to the river: dark red sheet, a white line below the eaves, a shelf roof along the quay side. */
function longShed(s, ring) {
  if (!ring) return; paint(s);
  const p = local(s, ring, -879.8, 180.1, -22.3), w = hall(s, p, 1, [[-13.3, 7.8, 0, 9.8], [0, 9.8, 13.3, 7.8]], { wall: RED, ribs: RIB, band: [0.55, 0.45, WHITE] });
  for (const q of w) if (q.l > 50) doors(q, 5, 6, 5); else doors(q, 1, 9, 5.6);
  s.box(-39, 39, -16, -13.2, 5.75, 5.95, ROOF);
  for (let u = -39; u <= 39; u += 7.8) s.beam([u, -13.2, 7], [u, -15.8, 5.95], 0.06, 0.06, STEEL, 4);
  return [ring];
}

/** Workshop with red and white stripes round it. */
function stripedShed(s, ring) {
  if (!ring) return; paint(s);
  const p = local(s, ring, -906.3, 113.5, -19.3);
  const w = hall(s, p, 1, [[-39.9, 9, -23, 10.6], [-23, 10.6, -6, 9.2], [-6, 9.2, 11, 10.6], [11, 10.6, 28.1, 9]], { wall: BRIGHT, ribs: BRIGHT_RIB, stripes: [[3.6, 0.9, WHITE], [6.4, 0.9, WHITE]] });
  for (const q of w) if (q.l > 20) { doors(q, Math.round(q.l / 22), 5.4, 5); row(q, 7.55, 8.3, 3, 0.6); }
  strip(s, -38, 26, -23, 2.2, 10.75, SKY); strip(s, -38, 10, 11, 2.2, 10.75, SKY);
  for (const [u, v] of [[-20, -10], [4, -8], [14, -30], [-28, 4]]) s.box(u - 1.3, u + 1.3, v - 1, v + 1, 9, 11.4, STEEL);
}

/** White store with a grey roof. */
function whiteShed(s, ring) {
  if (!ring) return; paint(s);
  const p = local(s, ring, -987.1, 113.8, 69), w = hall(s, p, 1, [[-14.2, 7, 0, 8.7], [0, 8.7, 14.2, 7]], { wall: WHITE, ribs: WHITE_RIB });
  for (const q of w) doors(q, q.l > 40 ? 3 : 1, 5, 4.6);
}

/** The large machine hall by the river: brick with rows of windows, a roof in low bays. */
function machineHall(s, ring) {
  if (!ring) return; paint(s);
  const p = local(s, ring, -1131.2, 168.6, -21.1), bays = [];
  for (let i = 0, d = 14.58; i < 10; i++) { const a = -39.1 + i * d; bays.push([a, 15.2, a + d / 2, 16.5], [a + d / 2, 16.5, a + d, 15.2]); }
  const w = hall(s, p, 0, bays, { wall: BRICK });
  for (const q of w) {
    if (q.l < 20) continue;
    const n = Math.round(q.l / 7.29), d = q.l / n;
    for (let i = 0; i <= n; i++) q.face(Math.max(0, i * d - 0.4), Math.min(q.l, i * d + 0.4), FOOT, 14.6, PIER, 0.2);
    for (let i = 0; i < n; i++) {
      for (const [y0, y1] of [[5.6, 8.4], [9.4, 12.2]]) row(q, y0, y1, 1.2, 0.14, PANE, i * d + 0.9, (i + 1) * d - 0.9);
      if (i % 4 === 1) { q.face(i * d + 1, (i + 1) * d - 1, 0, 4.6, DOOR, 0.12); q.face(i * d + 0.8, (i + 1) * d - 0.8, 4.65, 4.85, STEEL, 0.17); } else row(q, 1.6, 4.4, 1.2, 0.14, PANE, i * d + 0.9, (i + 1) * d - 0.9);
    }
  }
  for (let i = 0; i < 10; i++) for (const v of [-28, -4]) s.box(-32.5 + i * 14.58, -31 + i * 14.58, v - 0.8, v + 0.8, 16, 17.4, STEEL);
}

/** The higher nave behind it, with its row of vents, and the dark extension further in. */
function nave(s, ring, _, [more, low]) {
  if (!ring) return; paint(s);
  const p = local(s, ring, -1078.7, 176.5, -21.2), w = hall(s, p, 1, [[-13, 18, 0, 18.8], [0, 18.8, 13, 18]], { wall: RED, ribs: RIB, roof: PALE_ROOF });
  for (const q of w) if (q.l < 30) { doors(q, 1, 11, 9); row(q, 12.4, 15.6, 1.5, 0.16, PANE, 3, q.l - 3); }
  for (let u = -54; u < 60; u += 12) s.beam([u, 0, 18.6], [u, 0, 20], 0.7, 0.9, STEEL, 8, true);
  for (const [b, e, n, deg, y] of [[more, -1043, 202, -21, 14.6], [low, -1078, 203, 69, 10.3]]) {
    if (!b) continue;
    const q = local(s, b.ring, e, n, deg), v = q.map((x) => x[1]), v0 = Math.min(...v) - 0.1, v1 = Math.max(...v) + 0.1, m = (v0 + v1) / 2;
    for (const x of hall(s, q, 1, [[v0, y, m, y + 1.1], [m, y + 1.1, v1, y]], { wall: RED, ribs: RIB })) if (x.l > 30) { doors(x, 2, 7, 6); row(x, 8.5, 11, 1.5, 0.16, PANE, 3, x.l - 3); }
  }
  return [ring, more?.ring, low?.ring].filter(Boolean);
}

/** Three naves side by side under dark roofs with long roof lights. */
const naves = (e, n, deg, u0, u1, ridges, y) => (s, ring, _, [lean]) => {
  if (!ring) return; paint(s);
  const strips = ridges.flatMap(([a, b, up = 0]) => { const m = (a + b) / 2, h = y + up; return [[a, h, m, h + 2.3], [m, h + 2.3, b, h]]; });
  const w = hall(s, local(s, ring, e, n, deg), 1, strips, { wall: RED, ribs: RIB });
  for (const q of w) if (q.l > 25) { const k = Math.max(1, Math.round(q.l / 34)); doors(q, k, 6, 5.2); }
  for (const [a, b, up = 0] of ridges) strip(s, u0, u1, (a + b) / 2, 2.6, y + up + 2.45, SKY);
  if (!lean) return;
  // A lean-to along its side, which the map has as a house of its own.
  const q = local(s, lean.ring, e, n, deg), v = q.map((x) => x[1]);
  for (const x of hall(s, q, 1, [[Math.min(...v) - 0.1, 4, Math.max(...v) + 0.1, 5.2]], { wall: BRIGHT, ribs: BRIGHT_RIB })) if (x.l > 12) doors(x, 2, 4, 3.2);
  return [ring, lean.ring];
};

/** The yellow office: two long low floors round a planted court, and a part of six floors on the side of the halls. */
function yellowOffice(s, ring, ground, [bridge]) {
  if (!ring) return; paint(s);
  const p = local(s, ring, -1085.7, 52.4, -21.1), low = 7.6, w = hall(s, p, 1, [[-43.6, low, 18.3, low]], { wall: YELLOW });
  for (const q of w) if (q.l > 6) for (const y of [1.2, 4.7]) { row(q, y, y + 1.7, 3.2, 0.5, OFFICE, 0.8, q.l - 0.8, FRAME); }
  // The high part, with its deep yellow grid.
  const u0 = -24, u1 = 30, v0 = 4.6, v1 = 17.9, top = 21.6, tower = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
  s.prism(tower, low - 0.1, top, YELLOW, ROOF);
  for (let f = 0; f < 4; f++) {
    const y = low + 0.35 + f * 3.45;
    s.windows(tower, y + 0.7, y + 2.6, OFFICE, { step: 2.7, gap: 0.7, out: 0.05 });
    s.windows(tower, y + 3, y + 3.25, FRAME, { step: 99, gap: 0, out: 0.35 });
  }
  s.windows(tower, low, top - 0.4, FRAME, { step: 2.7, gap: 2.45, out: 0.35 });
  s.box(u0 + 8, u0 + 20, v0 + 3, v1 - 3, top, top + 2.8, ROOF); s.box(u1 - 12, u1 - 5, v0 + 3, v1 - 4, top, top + 2.2, ROOF);
  const court = [[-14, -13], [12, -13], [12, -2], [-14, -2]]; // drawn as a planted bed on the roof
  s.prism(court, low, low + 0.5, STEEL, '#55633a');
  for (let i = 0; i < 16; i++) { const u = -12 + ((i * 7.3) % 23), v = -11.5 + ((i * 4.7) % 8.5); s.pyramid(u, v, 1.1, low + 0.5, low + 2 + (i % 3) * 0.4, i % 2 ? '#4c5b33' : '#5f6d3e'); }
  if (!bridge) return;
  // The footbridge to the machine hall, up on posts so that lorries and bikes pass below.
  const q = local(s, bridge.ring, -1079.8, 90.2, -65), foot = [];
  s.prism(q, 4.4, 4.9, STEEL, ROOF, STEEL); s.prism(q, 4.9, 7.4, OFFICE, ROOF); s.prism(q, 7.4, 7.7, STEEL, ROOF, STEEL);
  s.windows(q, 4.9, 5.9, YELLOW, { step: 99, gap: 0, out: 0.04 }); s.windows(q, 5.9, 7.4, STEEL, { step: 2.4, gap: 2.28, out: 0.05 });
  for (const u of [-20, -5, 10, 22]) { const y = ground(...world(u, 0)); s.box(u - 0.25, u + 0.25, -0.25, 0.25, y - 0.5, 4.4, STEEL); foot.push([[-0.3, -0.3], [0.3, -0.3], [0.3, 0.3], [-0.3, 0.3]].map(([a, b]) => world(u + a, b))); }
  return [ring, ...foot];
}
const TURN = (-65 * Math.PI) / 180, world = (u, v) => [-1079.8 + u * Math.cos(TURN) - v * Math.sin(TURN), 90.2 + u * Math.sin(TURN) + v * Math.cos(TURN)];

/** Small white house by the root of the pier. */
const smallHouse = (e, n, deg, y) => (s, ring) => {
  if (!ring) return; paint(s);
  const p = local(s, ring, e, n, deg), v = p.map((q) => q[1]);
  for (const q of hall(s, p, 1, [[Math.min(...v) - 0.1, y, Math.max(...v) + 0.1, y]], { wall: WHITE })) if (q.l > 4) for (let f = 0.9; f + 1.9 < y; f += 3.1) row(q, f, f + 1.3, 3, 1.5);
};

/** Containers and site huts where the map has little houses. */
const BOX = ['#2f5475', '#7d3a30', '#8a8d8c', '#33584a', '#a8763a'];
function boxes(s, first, ground, more) {
  s.finish(BOX, 0.65); s.finish([SEAM], 0.85);
  const solids = [];
  [first, ...more.map((m) => m.ring)].forEach((ring, n) => {
    if (!ring || n > HUTS.length) return;
    const deg = [-20.6, ...HUTS.map((q) => q[2])][n], c = ring.reduce((a, [x, y]) => [a[0] + x / ring.length, a[1] + y / ring.length], [0, 0]);
    const p = local(s, ring, ...c, deg), u = p.map((q) => q[0]), v = p.map((q) => q[1]), u0 = Math.min(...u), L = Math.max(...u) - u0, v0 = Math.min(...v), W = Math.max(...v) - v0;
    const cols = Math.max(1, Math.floor(L / 6.1)), rows = Math.max(1, Math.floor(W / 2.5)), A = (deg * Math.PI) / 180, floor = ground(...c);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const seed = i * 3 + j * 5 + n, a = u0 + ((i + 0.5) * L) / cols - 3.03, b = v0 + ((j + 0.5) * W) / rows - 1.22, q = [[a, b], [a + 6.06, b], [a + 6.06, b + 2.44], [a, b + 2.44]];
      for (let h = 0; h < (seed % 4 === 0 && rows > 1 ? 2 : 1); h++) {
        const k = BOX[(seed + h * 2) % BOX.length], y = floor + h * 2.62;
        s.prism(q, y + 0.05, y + 2.6, k, k); s.windows(q, y + 0.25, y + 2.42, SEAM, { step: 0.5, gap: 0.45, out: 0.02 });
      }
      solids.push(q.map(([x, y]) => [c[0] + x * Math.cos(A) - y * Math.sin(A), c[1] + x * Math.sin(A) + y * Math.cos(A)]));
    }
  });
  return solids;
}
/** [east, north, angle] of the small houses that become containers. */
const HUTS = [[-866, 63, -18.4], [-958, 55, 70.3], [-986, 156, 69], [-965, 155, -20], [-967, 144, -20], [-926, 188, -20], [-1090, 88, 69], [-1155, 111, -60]];
/** Not houses but parts of crane 10 and its shed, long gone: taken out of the data together with the shed next to them. */
const GONE = [[-826, 166], [-824, 146], [-826, 138], [-814, 154]];

export const YARD_HOUSES = [
  { name: 'Yard, long shed', e: -879.8, n: 180.1, build: longShed, extra: GONE },
  { name: 'Yard, striped shed', e: -906.3, n: 113.5, build: stripedShed },
  { name: 'Yard, white shed', e: -987.1, n: 113.8, build: whiteShed },
  { name: 'Yard, machine hall', e: -1131.2, n: 150, build: machineHall },
  { name: 'Yard, nave', e: -1078.7, n: 176.5, build: nave, extra: [[-1035, 203], [-1078, 203]] },
  { name: 'Yard, red hall', e: -1160, n: 60, build: naves(-1157.3, 46.4, -60.1, -70, 55, [[-46.6, -21], [-21, 4.85], [4.85, 15.7, -3.4]], 10.6), extra: [[-1189, -3]] },
  { name: 'Yard, north halls', e: -1130, n: 260, build: naves(-1117, 243, 30, -88, 132, [[-28.6, -7.6], [-7.6, 19], [19, 45.6]], 8) },
  { name: 'Yard, yellow office', e: -1085.7, n: 52.4, build: yellowOffice, extra: [[-1080, 90]] },
  { name: 'Yard, white house', e: -1018, n: 63, build: smallHouse(-1015.8, 61.2, 68.9, 7.2) },
  { name: 'Yard, gatehouse', e: -993, n: 77.5, build: smallHouse(-996.5, 75.6, 73, 3.8) },
  { name: 'Yard, containers', e: -899, n: 44.8, build: boxes, extra: HUTS },
];
