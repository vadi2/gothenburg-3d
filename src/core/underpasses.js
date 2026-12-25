// Underpasses for bikes and walkers: a short tunnel of the roads layer whose floor has been measured (`fl`: its height at the first and the last point, dm,
// from pipeline/underpasses.py). Here it gets its roof below the road and its ways up. trenches.js takes the result as it takes the highways' tunnels.
import { flatToXZArray } from './geo.js';
import { roadWidth } from './road-width.js';
import { Grid } from './spatial.js';

export const HEADROOM = 2.4;  // m from the floor to the ceiling
const ROOF = 0.45; // m from the ceiling up to the road above: the sheet of the ground lies up to 0.37 below a street, and must not show inside
const SLOPES = [0.06, 0.08, 0.1, 0.12, 0.15]; // of the way up: the gentlest that comes up before the next street, and within REACH
const REACH = 60, STEP = 0.5; // m
const NEAR = 1000; // dm round a tunnel where paths are looked at
const BESIDE = 1.5; // m between the end of a path and the middle of the one it joins
const DRIVEN = new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street', 'service']);
const ON_FOOT = new Set(['cycleway', 'path', 'footway', 'pedestrian']);
const key = (p, i) => `${p[i]},${p[i + 1]}`;

/** The point m metres along the line p (dm, y north) as [x, z] in metres. */
function along(p, m) {
  for (let i = 0; i + 3 < p.length; i += 2) {
    const l = Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]) / 10;
    if (m > l && i + 5 < p.length) { m -= l; continue; }
    const t = l ? Math.min(1, m / l) : 0;
    return [(p[i] + (p[i + 2] - p[i]) * t) / 10, -(p[i + 1] + (p[i + 3] - p[i + 1]) * t) / 10];
  }
  return [p[0] / 10, -p[1] / 10];
}

/** Metres along p, an array, where streets and tracks on the ground cross it. */
function crossed(segments, lines) {
  const boxes = lines.map((p) => {
    const xs = p.filter((_, i) => i % 2 === 0), ys = p.filter((_, i) => i % 2);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  });
  const out = lines.map(() => []);
  for (const s of segments) {
    if (s.tu || s.sunk || s.br || !(s.t === 'rail' || DRIVEN.has(s.c))) continue;
    for (let i = 0; i + 3 < s.p.length; i += 2) {
      const [ax, ay, bx, by] = [s.p[i], s.p[i + 1], s.p[i + 2], s.p[i + 3]];
      boxes.forEach((b, n) => {
        if (Math.max(ax, bx) < b[0] || Math.min(ax, bx) > b[2] || Math.max(ay, by) < b[1] || Math.min(ay, by) > b[3]) return;
        const p = lines[n];
        for (let k = 0, m = 0; k + 3 < p.length; k += 2) {
          const dx = p[k + 2] - p[k], dy = p[k + 3] - p[k + 1], ex = bx - ax, ey = by - ay, det = dx * ey - dy * ex, l = Math.hypot(dx, dy) / 10;
          if (det) {
            const t = ((ax - p[k]) * ey - (ay - p[k + 1]) * ex) / det, u = ((ax - p[k]) * dy - (ay - p[k + 1]) * dx) / det;
            if (t >= 0 && t <= 1 && u >= 0 && u <= 1) out[n].push(m + t * l);
          }
          m += l;
        }
      });
    }
  }
  return out;
}

/**
 * Cuts the underpasses and the ways up from them in place, like findTrenches(), and returns { runs, skipped }.
 * tools: ground(x, z), and from trenches.js length(s), cut(segments, s, spans, len) and sample(s, at).
 */
export function digUnderpasses(segments, { ground, length, cut, sample }) {
  const runs = [], tunnels = segments.filter((s) => s.fl && s.tu);
  let skipped = 0;
  if (!tunnels.length) return { runs, skipped };
  const nodes = new Map(), cells = new Set(), cell = (x, y) => Math.floor(x / NEAR) * 4096 + Math.floor(y / NEAR);
  for (const { p } of tunnels) for (const i of [-NEAR, 0, NEAR]) for (const k of [-NEAR, 0, NEAR]) cells.add(cell(p[0] + i, p[1] + k));
  const near = (x, y) => cells.has(cell(x, y));
  const local = segments.filter(({ p }) => {
    for (let i = 0; i < p.length; i += 2) if (near(p[i], p[i + 1]) || (i && Math.abs(p[i] - p[i - 2]) + Math.abs(p[i + 1] - p[i - 1]) > NEAR)) return true;
    return false;
  });
  const paths = local.filter((s) => s.t === 'road' && ON_FOOT.has(s.c) && !s.tu && !s.br);
  // Where a path ends on another one, that one is cut there. Not every such place is a corner of it: the end may lie a little beside it.
  const pieces = new Grid(20), marks = new Map(paths.map((s) => [s, []]));
  for (const s of paths) {
    const p = flatToXZArray(s.p);
    for (let i = 0, m = 0; i + 3 < p.length; i += 2) {
      const [ax, az, bx, bz] = p.slice(i, i + 4), l = Math.hypot(bx - ax, bz - az);
      if (near(s.p[i], s.p[i + 1]) || near(s.p[i + 2], s.p[i + 3])) pieces.insert({ s, ax, az, bx, bz, l, m }, Math.min(ax, bx) - BESIDE, Math.min(az, bz) - BESIDE, Math.max(ax, bx) + BESIDE, Math.max(az, bz) + BESIDE);
      m += l;
    }
  }
  for (const [k, [x, z]] of new Map([...paths, ...tunnels].flatMap((s) => [0, s.p.length - 2].map((i) => [key(s.p, i), [s.p[i] / 10, -s.p[i + 1] / 10]])))) for (const { s, ax, az, bx, bz, l, m } of pieces.at(x, z)) {
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / (l * l || 1))), off = Math.hypot(ax + (bx - ax) * t - x, az + (bz - az) * t - z);
    if (off < BESIDE && k !== key(s.p, 0) && k !== key(s.p, s.p.length - 2)) marks.get(s).push({ k, m: m + t * l, off });
  }
  for (const s of paths) {
    const ends = [key(s.p, 0), key(s.p, s.p.length - 2)], len = length(s);
    const at = [{ k: ends[0], m: 0 }];
    for (const q of marks.get(s).sort((a, b) => a.off - b.off)) if (q.m > 1 && q.m < len - 1 && !at.some((o) => Math.abs(o.m - q.m) < 1)) at.push(q);
    at.sort((a, b) => a.m - b.m).push({ k: ends[1], m: len });
    cut(segments, s, at.slice(1).map((q, i) => [at[i].m, q.m]), len).forEach((part, i) => {
      for (const [here, there, first] of [[at[i].k, at[i + 1].k, true], [at[i + 1].k, at[i].k, false]]) nodes.set(here, [...(nodes.get(here) ?? []), { s: part, first, here, there }]);
    });
  }
  const above = crossed(local, tunnels.map((s) => s.p)), plans = [];
  tunnels.forEach((s, n) => {
    const len = length(s), [a, b] = s.fl, hits = above[n], half = roadWidth(s) / 2;
    const at = (m) => { // the lowest ground across the path there
      const [x, z] = along(s.p, m), [ax, az] = along(s.p, Math.max(0, m - 1)), [bx, bz] = along(s.p, Math.min(len, m + 1)), l = Math.hypot(bx - ax, bz - az) || 1;
      const nx = (bz - az) / l * half, nz = -(bx - ax) / l * half;
      return Math.min(ground(x, z), ground(x + nx, z + nz), ground(x - nx, z - nz));
    };
    if (!hits.length) { skipped++; return; }
    const measured = (m) => (a + (b - a) * m / len) / 10;
    const lower = Math.max(0, ...hits.map((m) => measured(m) + HEADROOM + ROOF - at(m))); // our ground is not everywhere as high as the road is
    const floor = (m) => measured(m) - lower, covered = (m) => at(m) >= floor(m) + HEADROOM + ROOF - 0.01;
    let from = Math.min(...hits), to = Math.max(...hits);
    while (from > 0 && covered(from - STEP)) from = Math.max(0, from - STEP);
    while (to < len && covered(to + STEP)) to = Math.min(len, to + STEP);
    plans.push({ s, len, from, to, floor, ups: [[0, from], [s.p.length - 2, len - to]].map(([i, gone], e) => ({ ways: ways(key(s.p, i), gone), gone, y: floor(e ? to : from) })) });
  });
  /** Every path that leads away from a mouth, with its distance from there. */
  function ways(k, from) {
    const out = [], seen = new Set(), todo = [[k, from]];
    while (todo.length) {
      const [at, d] = todo.shift();
      for (const e of d < REACH ? nodes.get(at) ?? [] : []) {
        if (seen.has(e.s)) continue;
        seen.add(e.s);
        const len = length(e.s);
        out.push({ ...e, d, len });
        todo.push([e.there, d + len]);
      }
    }
    return out;
  }
  const used = [...new Set(plans.flatMap((p) => p.ups.flatMap((u) => u.ways.map((w) => w.s))))], streets = crossed(local, used.map((s) => s.p));
  const met = new Map(used.map((s, i) => [s, streets[i]]));
  /** How far each way has to be sunk if it climbs that steeply, [[way, m]], or null if a street is in the way. */
  const climb = ({ ways: list, y }, slope) => {
    const out = [], open = new Set();
    for (const w of list) {
      if (w !== list[0] && w.d > list[0].d && !open.has(w.here)) continue; // that one begins where the ground has been reached
      let m = 0;
      while (m < w.len && ground(...along(w.s.p, w.first ? m : w.len - m)) > y + slope * (w.d + m) + 0.02) m += STEP;
      if (w.d + m > REACH || met.get(w.s).some((x) => (w.first ? x : w.len - x) < m)) return null;
      if (m >= w.len) {
        if (!list.some((o) => o !== w && o.here === w.there && o.s !== w.s)) return null; // it ends down there
        open.add(w.there);
      }
      if (m > 0) out.push([w, Math.min(m, w.len)]);
    }
    return out;
  };
  for (const { s, len, from, to, floor, ups } of plans) {
    const climbs = ups.map((u) => { for (const slope of SLOPES) { const list = climb(u, slope); if (list) return { slope, list }; } return null; });
    if (!climbs.every(Boolean) || climbs.some(({ list }) => list.some(([w]) => w.s.sunk))) { skipped++; continue; }
    const lay = (part, d, y) => {
      const run = sample(part, () => ({ d: 1, depth: 0 }));
      let m = 0;
      run.pts.forEach((q, i) => {
        if (i) m += Math.hypot(q.x - run.pts[i - 1].x, q.z - run.pts[i - 1].z);
        // Lengths differ by a few cm after the cut, as corners are kept in dm: nothing of a way up may count as covered.
        q.d = part.tube ? Math.min(0, d(m)) : Math.max(0, d(m)); q.y = Math.min(q.base, y(m, q.d)); q.depth = q.base - q.y;
      });
      runs.push(Object.assign(run, { path: true }));
    };
    const spans = [[0, from], [from, to], [to, len]].filter(([p, q]) => q - p > 0.05), opened = { br: 1, sunk: 1 };
    const parts = cut(segments, s, spans, len);
    spans.forEach(([p, q], i) => {
      const part = parts[i];
      delete part.fl;
      if (p === from) { Object.assign(part, { sunk: 1, tube: 1 }); lay(part, (m) => -Math.min(m, q - p - m), (m) => floor(p + m)); return; }
      delete part.tu; delete part.lv;
      const e = p ? 1 : 0;
      lay(Object.assign(part, opened), (m) => (e ? m : q - m), (m, d) => ups[e].y + climbs[e].slope * d);
    });
    climbs.forEach(({ slope, list }, e) => {
      for (const [w, m] of list) {
        const whole = m > w.len - 0.5, cuts = whole ? [[0, w.len]] : w.first ? [[0, m], [m, w.len]] : [[0, w.len - m], [w.len - m, w.len]];
        const bits = cut(segments, w.s, cuts, w.len), part = bits[whole || w.first ? 0 : 1], l = whole ? w.len : m;
        delete part.lv;
        lay(Object.assign(part, opened), (k) => w.d + (w.first ? k : l - k), (k, d) => ups[e].y + slope * d);
      }
    });
  }
  return { runs, skipped };
}
