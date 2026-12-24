// Where the steps of an outdoor stair go: flights of low granite steps with landings between them, as the slope asks for.
// Only numbers, no three.js: features/stairs.js builds the stones.
import { distSqToSegment } from './geo.js';

export const RISE = 0.15, TREAD = 0.35, LEAST = 0.25; // m up and along for each step, m of a tread where the hill is very steep
const EVERY = 0.05, LANDING = 1.2, TURN = 0.15;       // m between two looks at the ground, m that a level must last to be a landing, radians that make a corner
const WALK = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track']);
const DIP = 0.35;                                     // m the way must go down again before the stair does too

/** Line p ([x, z, x, z, ...]) by metres: { length, at(s) -> [x, z, nx, nz] with n to the right, as long as a mitre needs, corners: [{ s, turn }] }. */
export function wayOf(p) {
  const pts = [];
  for (let i = 0; i < p.length; i += 2) if (!pts.length || Math.hypot(p[i] - pts.at(-1)[0], p[i + 1] - pts.at(-1)[1]) > 0.05) pts.push([p[i], p[i + 1]]);
  const n = pts.length - 1, from = [0], ux = [], uz = [];
  for (let i = 0; i < n; i++) {
    const dx = pts[i + 1][0] - pts[i][0], dz = pts[i + 1][1] - pts[i][1], l = Math.hypot(dx, dz);
    ux.push(dx / l); uz.push(dz / l); from.push(from[i] + l);
  }
  const corners = [];
  for (let i = 1; i < n; i++) corners.push({ s: from[i], i, turn: Math.acos(Math.max(-1, Math.min(1, ux[i - 1] * ux[i] + uz[i - 1] * uz[i]))) });
  return {
    length: from[n] ?? 0, corners,
    at(s) {
      let i = 0;
      while (i < n - 1 && s > from[i + 1]) i++;
      const t = s - from[i], x = pts[i][0] + ux[i] * t, z = pts[i][1] + uz[i] * t;
      for (const j of [i, i + 1]) if (j > 0 && j < n && Math.abs(s - from[j]) < 1e-6) {
        const mx = -uz[j - 1] - uz[j], mz = ux[j - 1] + ux[j], k = 2 / Math.max(0.5, mx * mx + mz * mz);
        return [x, z, mx * k, mz * k];
      }
      return [x, z, -uz[i], ux[i]];
    },
    /** Metres along and to the side of the point of the way nearest to x, z. */
    near(x, z) {
      let best = Infinity, s = 0;
      for (let i = 0; i < n; i++) {
        const dx = x - pts[i][0], dz = z - pts[i][1], t = Math.max(0, Math.min(from[i + 1] - from[i], dx * ux[i] + dz * uz[i])), d = Math.hypot(dx - ux[i] * t, dz - uz[i] * t);
        if (d < best) { best = d; s = from[i] + t; }
      }
      return [s, best];
    },
  };
}

/** On the map a stair begins in the middle of the street it leads to: the part of it that lies clear of the asphalt, or null. */
export function offTheStreet(ctx, line) {
  const way = wayOf(line), n = Math.ceil(way.length / 0.25), free = (i) => {
    const [x, z] = way.at((i / n) * way.length);
    let on = false;
    ctx.nearestRoad(x, z, 15, (s) => { if (!on && !WALK.has(s.cls) && !s.bridge && !s.level) for (const p of s.drawn) for (let k = 0; k + 3 < p.length; k += 2) if (distSqToSegment(x, z, p[k], p[k + 1], p[k + 2], p[k + 3]) < (s.width / 2 + 0.3) ** 2) on = true; return false; });
    return !on;
  };
  if (!n) return line;
  let a = 0, b = n;
  while (a < b && !free(a)) a++;
  while (b > a && !free(b)) b--;
  if (!a && b === n) return line;
  if (b - a < 2) return null;
  const s0 = (a / n) * way.length, s1 = (b / n) * way.length, out = [...way.at(s0).slice(0, 2)];
  for (const { s } of way.corners) if (s > s0 + 0.1 && s < s1 - 0.1) out.push(...way.at(s).slice(0, 2));
  return Float64Array.from([...out, ...way.at(s1).slice(0, 2)]);
}

/** The levels of a stair, from its first point to its last: [{ s0, s1, y }]. half: half its width; ground(x, z): what it must lie above. */
export function levelsOf(way, half, ground) {
  const n = Math.max(1, Math.round(way.length / EVERY)), step = way.length / n, T = new Float64Array(n + 1);
  for (let i = 0; i <= n; i++) {
    const [x, z, nx, nz] = way.at(i * step);
    T[i] = Math.max(ground(x, z), ground(x + nx * half, z + nz * half), ground(x - nx * half, z - nz * half));
  }
  const m = Math.min(n, Math.round(1 / step));
  let steep = RISE / LEAST;
  for (let i = m; i <= n; i++) steep = Math.max(steep, (1.1 * Math.abs(T[i] - T[i - m])) / (m * step));
  // A corner is a landing: nobody lays wedges.
  for (const { s, turn } of way.corners) {
    if (turn < TURN) continue;
    const r = Math.min(2, half * Math.tan(Math.min(1.3, turn / 2)) + 0.1), a = Math.max(0, Math.floor((s - r) / step)), b = Math.min(n, Math.ceil((s + r) / step));
    T.fill(Math.max(...T.subarray(a, b + 1)), a, b + 1);
  }
  // Across a slope the ends lie level with the middle of the path there, or the first step would be as high as a table.
  const first = ground(...way.at(0)), last = ground(...way.at(way.length));
  for (let i = 0; i <= n; i++) T[i] = Math.min(T[i], first + steep * i * step, last + steep * (n - i) * step);
  // The steps to a landing begin early enough to reach it.
  for (let i = 1; i <= n; i++) T[i] = Math.max(T[i], T[i - 1] - steep * step);
  for (let i = n - 1; i >= 0; i--) T[i] = Math.max(T[i], T[i + 1] - steep * step);
  // Up and down again: every way between a low and a high point is a stair of its own.
  const ends = [0];
  let hi = 0, lo = 0, up = 0;
  for (let i = 1; i <= n; i++) {
    if (T[i] > T[hi]) hi = i;
    if (T[i] < T[lo]) lo = i;
    if (up >= 0 && T[hi] - T[i] > DIP) { if (up > 0 || hi > 0) ends.push(hi); up = -1; lo = i; hi = i; }
    else if (up <= 0 && T[i] - T[lo] > DIP) { if (up < 0 || lo > 0) ends.push(lo); up = 1; hi = i; lo = i; }
  }
  if (ends.at(-1) < n) ends.push(n);
  const out = [];
  for (let k = 0; k + 1 < ends.length; k++) {
    const a = ends[k], b = ends[k + 1];
    if (T[b] >= T[a]) for (const [i, j, y] of climb(T.subarray(a, b + 1), step)) out.push({ s0: (a + i) * step, s1: (a + j) * step, y });
    else for (const [i, j, y] of climb(T.slice(a, b + 1).reverse(), step).reverse()) out.push({ s0: (b - j) * step, s1: (b - i) * step, y });
  }
  // Where two of them meet, no sill of a finger's height.
  for (let k = out.length - 1; k > 0; k--) if (Math.abs(out[k].y - out[k - 1].y) < 0.04) { out[k - 1].s1 = out[k].s1; out[k - 1].y = Math.max(out[k].y, out[k - 1].y); out.splice(k, 1); }
  return out;
}

/** T goes up on the whole. Never below it: [[from, to, level]] in steps of the array. */
function climb(T, step) {
  const end = T.length - 1, most = new Float64Array(T.length), tread = Math.round(TREAD / step), least = Math.round(LEAST / step), out = [];
  for (let i = end, m = -Infinity; i >= 0; i--) most[i] = m = Math.max(m, T[i]);
  const holds = (i, y) => { while (i <= end && T[i] <= y + 1e-6) i++; return i; }; // the first place where the ground is above y
  let at = 0, y = Math.max(...T.subarray(0, least + 1));
  while (at < end) {
    const j = holds(at, y);
    if (j > end) break;
    const rest = j - at, to = !out.length || rest * step >= LANDING ? Math.max(j, Math.min(at + least, end)) : Math.min(end, at + Math.max(least, Math.min(tread, rest)));
    if (to >= end) break;
    out.push([at, to, y]);
    let need = -Infinity;
    for (let i = to; i <= Math.min(end, to + least); i++) need = Math.max(need, T[i]);
    y = Math.max(need, Math.min(y + RISE, most[to]));
    at = to;
  }
  out.push([at, end, Math.max(y, T[end])]);
  return out;
}
