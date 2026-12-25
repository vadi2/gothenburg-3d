// Places the words on the map: which street, district and landmark names fit at a zoom level, and where.
// Runs in the map worker. The answer covers the whole city, so names never jump about while the map moves.
import { KINDS } from './kinds.js';
import { EXTENT } from './kinds.js';
import { DISTRICTS } from './districts.js';
import { PLACES } from './places.js';

export const FONT = { street: '600 11px system-ui, sans-serif', place: '700 12px system-ui, sans-serif', district: '700 13px system-ui, sans-serif' };
export const ICON_R = 10;    // px
const BEND = 5, MINI_BEND = 14; // metres a street may stray from its label's straight line; the small map is less picky
const REPEAT = 260;          // px between two labels of the same street
const MIN_RUN = 30;          // metres

/** measure(text, font) -> px */
export function createLabeller(city, measure) {
  const { xz, ringAt, shapeAt, kind, names, nameOf } = city;
  const runs = [], miniRuns = []; // straight stretches: { name, x, z, dx, dz, len, rank }
  const byName = new Map();
  for (let s = 0; s < kind.length; s++) if (nameOf[s]) byName.get(nameOf[s])?.push(s) ?? byName.set(nameOf[s], [s]);

  for (const [id, shapes] of byName) {
    // Join the pieces between crossings into long lines, then cut those into straight runs.
    const ends = new Map();
    const at = (x, z) => `${Math.round(x)},${Math.round(z)}`;
    const lines = shapes.map((s) => {
      const p = xz.subarray(ringAt[shapeAt[s]], ringAt[shapeAt[s] + 1]);
      const line = { s, pts: Array.from({ length: p.length / 2 }, (_, i) => [p[2 * i], p[2 * i + 1]]), used: false };
      for (const e of [line.pts[0], line.pts.at(-1)]) { const k = at(...e); ends.get(k)?.push(line) ?? ends.set(k, [line]); }
      return line;
    });
    const grow = (pts) => {
      for (;;) {
        const [x, z] = pts.at(-1), [px, pz] = pts.at(-2), l = Math.hypot(x - px, z - pz) || 1;
        let best = null, bestCos = 0.8;
        for (const o of ends.get(at(x, z)) ?? []) {
          if (o.used) continue;
          const q = at(...o.pts[0]) === at(x, z) ? o.pts : o.pts.toReversed();
          const ax = q[1][0] - q[0][0], az = q[1][1] - q[0][1], c = (ax * (x - px) + az * (z - pz)) / (l * (Math.hypot(ax, az) || 1));
          if (c > bestCos) { bestCos = c; best = [o, q]; }
        }
        if (!best) return pts;
        best[0].used = true;
        pts.push(...best[1].slice(1));
      }
    };
    for (const line of lines) {
      if (line.used || line.pts.length < 2) continue;
      line.used = true;
      const pts = grow(grow([...line.pts]).reverse());
      const k = KINDS[kind[line.s]], rank = k === 'main' ? 0 : k === 'road' ? 1 : 2;
      for (const [into, bend] of [[runs, BEND], [miniRuns, MINI_BEND]]) for (let a = 0; a < pts.length - 1;) {
        let b = a + 1;
        while (b + 1 < pts.length && straight(pts, a, b + 1, bend)) b++;
        const dx = pts[b][0] - pts[a][0], dz = pts[b][1] - pts[a][1], len = Math.hypot(dx, dz);
        if (len >= MIN_RUN) into.push({ name: names[id], x: pts[a][0], z: pts[a][1], dx: dx / len, dz: dz / len, len, rank });
        a = b;
      }
    }
  }
  for (const list of [runs, miniRuns]) list.sort((a, b) => a.rank - b.rank || b.len - a.len);
  const districts = DISTRICTS.map(([name, ring]) => ({ name, ...centre(ring) }))
    .filter((d) => d.x > EXTENT.minx + 420 && d.x < EXTENT.maxx - 420 && d.z > EXTENT.minz + 80 && d.z < EXTENT.maxz - 80).sort((a, b) => b.area - a.area);

  /**
   * px: CSS px per metre. mini: the round map, which turns: landmarks are bare icons there and districts are left out.
   * last: the name of a path on the round map zoomed out, for a view without the name of a street.
   * Returns [{ kind, text, x, z, angle?, w?, back?, ahead?, last?, icon?, named? }] in world metres.
   */
  return function layout(px, mini) {
    const out = [], taken = new Map(), CELL = 40; // everything below is in px
    const free = (x, y, r) => {
      const i = Math.floor(x / CELL), j = Math.floor(y / CELL);
      for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++)
        for (const c of taken.get(`${a},${b}`) ?? []) if ((c[0] - x) ** 2 + (c[1] - y) ** 2 < (c[2] + r) ** 2) return false;
      return true;
    };
    /** Reserve a text box as a row of circles; false if something is there already. */
    const claim = (x, y, ux, uy, w, r) => {
      const n = Math.max(1, Math.ceil(w / (r * 1.6))), dots = [];
      for (let i = 0; i < n; i++) { const t = n === 1 ? 0 : (i / (n - 1) - 0.5) * (w - r); dots.push([x + ux * t, y + uy * t, r]); }
      if (!dots.every((d) => free(...d))) return false;
      for (const d of dots) { const k = `${Math.floor(d[0] / CELL)},${Math.floor(d[1] / CELL)}`; taken.get(k)?.push(d) ?? taken.set(k, [d]); }
      return true;
    };

    if (px >= 0.06) for (const [text, x, z, icon] of PLACES) {
      if (!claim(x * px, z * px, 1, 0, 1, ICON_R + 1)) continue;
      const w = mini ? 0 : measure(text, FONT.place), named = !mini && claim(x * px, z * px + ICON_R + 9, 1, 0, w, 7);
      out.push({ kind: 'place', text, x, z, icon, named, w });
    }
    if (!mini && px < 0.7) for (const { name, x, z } of districts) {
      const w = measure(name.toUpperCase(), FONT.district) * 1.12;
      if (claim(x * px, z * px, 1, 0, w, 9)) out.push({ kind: 'district', text: name, x, z, w });
    }
    if (px >= 0.12) {
      const placed = new Map(); // name -> [[x, y], ...]
      for (const { name, x, z, dx, dz, len, rank } of mini ? miniRuns : runs) {
        const w = measure(name, FONT.street) + 6, room = len * px;
        if (mini) {
          // Slides along the whole stretch, so which names collide depends on the view: draw-labels.js sorts that out.
          if (room < w * 0.75) continue;
          const slide = Math.max(0, len / 2 - w / 2 / px);
          out.push({ kind: 'street', text: name, x: x + (dx * len) / 2, z: z + (dz * len) / 2, angle: Math.atan2(dz, dx), w, back: slide, ahead: slide, last: rank === 2 && px < 0.8 });
          continue;
        }
        if (room < w * 0.9 || (rank === 2 && px < 0.8)) continue;
        const n = Math.max(1, Math.floor(room / REPEAT));
        const same = placed.get(name) ?? placed.set(name, []).get(name);
        for (let i = 0; i < n; i++) for (const nudge of [0, -0.2, 0.2]) {
          const slack = Math.max(0, room / n - w), t = ((i + 0.5) * room) / n + nudge * Math.min(slack, REPEAT), sx = x * px + dx * t, sy = z * px + dz * t;
          if (same.some((p) => Math.hypot(p[0] - sx, p[1] - sy) < REPEAT * 0.7) || !claim(sx, sy, dx, dz, w, 7)) continue;
          same.push([sx, sy]);
          out.push({ kind: 'street', text: name, x: sx / px, z: sy / px, angle: Math.atan2(dz, dx),
            w, back: Math.max(0, t - w / 2) / px, ahead: Math.max(0, room - t - w / 2) / px }); // metres it may slide along the street
          break;
        }
      }
    }
    return out;
  };
}

function straight(pts, a, b, bend) {
  const [ax, az] = pts[a], dx = pts[b][0] - ax, dz = pts[b][1] - az, l = Math.hypot(dx, dz) || 1;
  for (let i = a + 1; i < b; i++) if (Math.abs((pts[i][0] - ax) * dz - (pts[i][1] - az) * dx) / l > bend) return false;
  return true;
}

function centre(r) {
  let area = 0, x = 0, z = 0;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    const c = r[j] * r[i + 1] - r[i] * r[j + 1];
    area += c; x += (r[j] + r[i]) * c; z += (r[j + 1] + r[i + 1]) * c;
  }
  return { x: x / (3 * area), z: z / (3 * area), area: Math.abs(area / 2) };
}
