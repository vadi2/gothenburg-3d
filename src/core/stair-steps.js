// Where the steps of an outdoor stair go: flights of low granite steps with landings between them, as the slope asks for.
// Only numbers, no three.js: features/stairs.js builds the stones.
import { distSqToSegment, ringBounds } from './geo.js';

export const RISE = 0.15, TREAD = 0.35, LEAST = 0.25; // m up and along for each step as a rule, m of a tread where the hill is very steep
const EVERY = 0.05, LANDING = 1.2, TURN = 0.15;       // m between two looks at the ground, m that a level must last to be a landing, radians that make a corner
const WALK = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track']);
const KINK = 0.15;                                    // m between two points of the map that are one: a turn that short is a slip of the pen
const DIP = 0.35;                                     // m the way must go down again before the stair does too
const LOST = 3;                                       // m of a stair we would rather lay partly on a street than lose
const HAIRPIN = 2;                                    // radians: a line that turns back like this is two stairs
const FLIGHT = 2;                                     // m at least of a part of a stair that we lay by itself
const FEW = 4, DROP = 0.15, SHOWS = 0.2, PLINTH = 1.25; // levels of a small stair, m the ground beside its top must lie lower, m of stone seen beside any stair even on level ground, times its climb that the side may show
const STUB = { length: 2, drop: 0.12, plinth: 1.05 }; // m: a stair shorter than that is a box of stone sooner
const STEEP = [RISE / LEAST, 0.72, 0.9, 1.2];         // m up for each m along: what we try, one after the other
const SOUND = { rise: 0.32, bury: 0.15, side: 0.6, end: 0.45, lead: 1.5 }; // m at most: of a step, of ground above the middle and the edges of a tread, of the step on to the stair, above the ground

/** Line p ([x, z, x, z, ...]) by metres: { length, at(s) -> [x, z, nx, nz] with n to the right, as long as a mitre needs, corners: [{ s, turn }] }. */
export function wayOf(p) {
  const pts = [];
  for (let i = 0; i < p.length; i += 2) if (!pts.length || Math.hypot(p[i] - pts.at(-1)[0], p[i + 1] - pts.at(-1)[1]) > KINK) pts.push([p[i], p[i + 1]]);
  const n = pts.length - 1, from = [0], ux = [], uz = [];
  for (let i = 0; i < n; i++) {
    const dx = pts[i + 1][0] - pts[i][0], dz = pts[i + 1][1] - pts[i][1], l = Math.hypot(dx, dz);
    ux.push(dx / l); uz.push(dz / l); from.push(from[i] + l);
  }
  const corners = [];
  for (let i = 1; i < n; i++) corners.push({ s: from[i], turn: Math.acos(Math.max(-1, Math.min(1, ux[i - 1] * ux[i] + uz[i - 1] * uz[i]))) });
  return {
    length: from.at(-1), corners,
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
    /** Metres along and to the side of the point of the way nearest to x, z; to the side is Infinity before its start and past its end. */
    near(x, z) {
      let best = Infinity, s = 0, beyond = false;
      for (let i = 0; i < n; i++) {
        const dx = x - pts[i][0], dz = z - pts[i][1], along = dx * ux[i] + dz * uz[i], l = from[i + 1] - from[i], t = Math.max(0, Math.min(l, along)), d = Math.hypot(dx - ux[i] * t, dz - uz[i] * t);
        if (d < best) { best = d; s = from[i] + t; beyond = (!i && along < -1e-6) || (i === n - 1 && along > l + 1e-6); }
      }
      return [s, beyond ? Infinity : best];
    },
  };
}

/**
 * On the map a stair begins in the middle of the street it leads to, and may cross others: the parts of it that lie clear of the
 * asphalt. At their ends the edges do too, unless that costs more than LOST metres at that end: there it runs along a street. half: half its width.
 * Where a street ends at the stair, the stair begins right there: no asphalt lies past that end.
 */
export function offTheStreet(ctx, line, half) {
  const way = wayOf(line), n = Math.ceil(way.length / 0.25);
  if (!n) return [line];
  const [mx, mz] = way.at(way.length / 2), street = [], box = ringBounds(line);
  ctx.nearestRoad(mx, mz, way.length / 2 + 15, (s) => { // the filter hook visits every road around
    if (WALK.has(s.cls) || s.bridge || s.level) return false;
    const far = s.width / 2 + half + 0.3;
    for (const p of s.drawn) for (let k = 0; k + 3 < p.length; k += 2) {
      const [ax, az, bx, bz] = [p[k], p[k + 1], p[k + 2], p[k + 3]];
      if (Math.max(ax, bx) > box.minx - far && Math.min(ax, bx) < box.maxx + far && Math.max(az, bz) > box.minz - far && Math.min(az, bz) < box.maxz + far) street.push([ax, az, bx, bz, s.width / 2]);
    }
    return false;
  });
  if (!street.length && !way.corners.some((c) => c.turn > HAIRPIN)) return [line];
  for (const [x, z] of [line.slice(0, 2), line.slice(-2)]) {
    const there = street.filter(([ax, az, bx, bz]) => Math.hypot(ax - x, az - z) < KINK || Math.hypot(bx - x, bz - z) < KINK);
    if (there.length === 1) there[0].push([x, z]); // no other street goes on from there
  }
  const past = ([ax, az, bx, bz, , end], x, z) => end && (x - end[0]) * (2 * end[0] - ax - bx) + (z - end[1]) * (2 * end[1] - az - bz) > -1e-6;
  const clear = (x, z, gap) => !street.some((s) => distSqToSegment(x, z, ...s.slice(0, 4)) < (s[4] + gap) ** 2 && !past(s, x, z));
  const middle = (i) => clear(...way.at((i / n) * way.length).slice(0, 2), 0.3);
  const edges = (i) => { const [x, z, nx, nz] = way.at((i / n) * way.length); return clear(x + nx * half, z + nz * half, 0) && clear(x - nx * half, z - nz * half, 0); };
  const cuts = way.corners.filter((c) => c.turn > HAIRPIN).map((c) => c.s), parts = [];
  for (let i = 0; i <= n; i++) {
    if (!middle(i)) continue;
    const from = i;
    while (i < n && middle(i + 1)) i++;
    let a = from, b = i;
    while (a < b && !edges(a)) a++;
    while (b > a && !edges(b)) b--;
    const far = (k) => (k * way.length) / n > LOST, whole = b - a < 2;
    if (whole || far(a - from)) a = from;
    if (whole || far(i - b)) b = i;
    if (b - a >= 2 || (!a && b === n)) {
      const s0 = (a / n) * way.length, s1 = (b / n) * way.length, stops = [s0, ...between(cuts, s0, s1), s1];
      for (let i = 0; i + 1 < stops.length; i++) parts.push([stops[i], stops[i + 1]]);
    }
  }
  if (parts.length === 1 && !parts[0][0] && parts[0][1] === way.length) return [line];
  return parts.map(([s0, s1]) => part(way, s0, s1));
}

const between = (list, s0, s1) => list.filter((s) => s > s0 + 0.1 && s < s1 - 0.1);
/** The line of a way from s0 to s1. */
const part = (way, s0, s1) => Float64Array.from([s0, ...between(way.corners.map((c) => c.s), s0, s1), s1].flatMap((s) => way.at(s).slice(0, 2)));

/**
 * The parts of a stair on which steps fit, [{ way, levels }], with levels as levelsOf() gives them: as a rule all of it. A long one with a spot
 * where none do, such as a ledge of rock, is laid up to there and on from behind it. None where the ground is flat, or where it would be a plinth.
 */
export const flightsOf = (way, half, ground) => layAll(way, half, ground).filter((f) => !isPlinth(f, half, ground));

/** Two or three steps on ground that falls away beside them look like a plinth that leads nowhere: at the top their side is higher than they climb. */
function isPlinth({ way, levels }, half, ground) {
  if (levels.length > FEW) return false;
  const first = levels[0].y, last = levels.at(-1).y, [x, z, nx, nz] = way.at(first > last ? 0 : way.length);
  const beside = Math.min(ground(x + nx * half, z + nz * half), ground(x - nx * half, z - nz * half));
  const drop = Math.max(first, last) - beside;
  const [most, share] = way.length < STUB.length ? [STUB.drop, STUB.plinth] : [DROP, PLINTH];
  return drop > most && drop + SHOWS > share * Math.abs(last - first);
}

function layAll(way, half, ground) {
  const whole = levelsOf(way, half, ground);
  if (whole.length) return whole.length < 3 ? [] : [{ way, levels: whole }]; // the map says steps, the ground is flat
  const flights = [];
  let from = 0, last = null; // how high the flight ends that this one would go on from
  const lay = (to) => {
    const some = wayOf(part(way, from, to)), levels = levelsOf(some, half, ground);
    return levels.length && (last === null || Math.abs(levels[0].y - last) <= SOUND.rise) ? { way: some, levels } : null;
  };
  while (from <= way.length - FLIGHT) {
    let found = null, to = way.length;
    if (lay(from + FLIGHT)) while (!(found = lay(to)) && to > from + FLIGHT) to = Math.max(from + FLIGHT, to - Math.max(0.5, (to - from) * 0.1)); // where nothing short fits, something long rarely does: trying it all the same took a tenth of a second
    if (found?.levels.length >= 3) { flights.push(found); from = to; last = found.levels.at(-1).y; }
    else { from += 0.5; last = null; }
  }
  return flights;
}

/**
 * The levels of a stair, from its first point to its last: [{ s0, s1, y }]. half: half its width; ground(x, z): what it should lie above
 * (SOUND says how exactly). Empty where no stair fits: on a rock face, or where the slope across the way is too steep.
 */
export function levelsOf(way, half, ground) {
  const n = Math.max(1, Math.round(way.length / EVERY)), step = way.length / n, middle = new Float64Array(n + 1), high = new Float64Array(n + 1);
  for (let i = 0; i <= n; i++) {
    const [x, z, nx, nz] = way.at(i * step);
    middle[i] = ground(x, z);
    high[i] = Math.max(middle[i], ground(x + nx * half, z + nz * half), ground(x - nx * half, z - nz * half));
  }
  for (const steep of STEEP) {
    const levels = layOut(way, half, high.slice(), middle, step, steep);
    if (sound(levels, middle, high, step)) return levels;
  }
  return [];
}

function sound(levels, middle, high, step) {
  const n = middle.length - 1;
  if (Math.abs(levels[0].y - middle[0]) > SOUND.end || Math.abs(levels.at(-1).y - middle[n]) > SOUND.end) return false;
  return levels.every(({ s0, s1, y }, k) => {
    if (k && Math.abs(y - levels[k - 1].y) > SOUND.rise) return false;
    for (let i = Math.round(s0 / step); i <= Math.round(s1 / step); i++) if (middle[i] - y > SOUND.bury || high[i] - y > SOUND.side || y - middle[i] > SOUND.lead) return false;
    return true;
  });
}

function layOut(way, half, T, middle, step, steep) {
  const n = T.length - 1;
  // A corner is a landing: nobody lays wedges.
  for (const { s, turn } of way.corners) {
    if (turn < TURN) continue;
    const r = Math.min(4, half * Math.tan(Math.min(1.3, turn / 2)) + 0.1), a = Math.max(0, Math.floor((s - r) / step)), b = Math.min(n, Math.ceil((s + r) / step));
    T.fill(Math.max(...T.subarray(a, b + 1)), a, b + 1);
  }
  // Across a slope the ends lie level with the middle of the path there, or the first step would be as high as a table.
  for (let i = 0; i <= n; i++) T[i] = Math.min(T[i], middle[0] + steep * i * step, middle[n] + steep * (n - i) * step);
  // The steps to a landing begin early enough to reach it.
  for (let i = 1; i <= n; i++) T[i] = Math.max(T[i], T[i - 1] - steep * step);
  for (let i = n - 1; i >= 0; i--) T[i] = Math.max(T[i], T[i + 1] - steep * step);
  // Up and down again: every way between a low and a high point is a stair of its own.
  const ends = [0];
  let hi = 0, lo = 0, up = 0;
  for (let i = 1; i <= n; i++) {
    if (T[i] > T[hi]) hi = i;
    if (T[i] < T[lo]) lo = i;
    if (up >= 0 && T[hi] - T[i] > DIP) { if (hi) ends.push(hi); up = -1; lo = i; hi = i; }
    else if (up <= 0 && T[i] - T[lo] > DIP) { if (lo) ends.push(lo); up = 1; hi = i; lo = i; }
  }
  if (ends.at(-1) < n) ends.push(n);
  const out = [];
  for (let k = 0; k + 1 < ends.length; k++) {
    const a = ends[k], b = ends[k + 1];
    if (T[b] >= T[a]) for (const [i, j, y] of climb(T.subarray(a, b + 1), step)) out.push({ s0: (a + i) * step, s1: (a + j) * step, y });
    else for (const [i, j, y] of climb(T.slice(a, b + 1).reverse(), step).reverse()) out.push({ s0: (b - j) * step, s1: (b - i) * step, y });
  }
  // Where two of them meet, no sill of a finger's height and no tread too short for a foot.
  const sliver = (k) => k < out.length - 1 && out[k].s1 - out[k].s0 < 0.2;
  for (let k = out.length - 1; k > 0; k--) if (sliver(k) || Math.abs(out[k].y - out[k - 1].y) < 0.04) { out[k - 1].s1 = out[k].s1; out[k - 1].y = Math.max(out[k].y, out[k - 1].y); out.splice(k, 1); }
  return out;
}

/** T goes up on the whole. Never below it: [[from, to, level]] in steps of the array. */
function climb(T, step) {
  const end = T.length - 1, most = new Float64Array(T.length), tread = Math.round(TREAD / step), least = Math.round(LEAST / step), out = [];
  for (let i = end, m = -Infinity; i >= 0; i--) most[i] = m = Math.max(m, T[i]);
  let at = 0, y = Math.max(...T.subarray(0, least + 1));
  while (at < end) {
    let j = at; // the first place where the ground is above y
    while (j <= end && T[j] <= y + 1e-6) j++;
    if (j > end) break;
    const rest = j - at, to = !out.length || rest * step >= LANDING ? Math.max(j, Math.min(at + least, end)) : Math.min(end, at + Math.max(least, Math.min(tread, rest)));
    if (to >= end) break;
    out.push([at, to, y]);
    y = Math.max(...T.subarray(to, to + least + 1), Math.min(y + RISE, most[to]));
    at = to;
  }
  out.push([at, end, Math.max(y, T[end])]);
  return out;
}
