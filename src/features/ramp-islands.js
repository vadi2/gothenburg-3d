// The kerbed island between the two halves of a street that leads to the ramps of a highway, where only a metre or so is left between them:
// for example on the bridge at Leråkersmotet and under the railway at Cassiopejagatan. pipeline/road_widths.py (beside_ramps) leaves the room for it.
import { distSqToSegment, flatToXZArray } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { isRamp, roadWidth } from '../core/road-width.js';
import { streetY } from '../core/street-height.js';
import { ROAD_Y } from './roads.js';

const STREETS = new Set(['tertiary', 'unclassified']); // as in beside_ramps
const GREEN = new Set(['Majnabbegatan', 'Taubegatan']); // on the ground these have a strip of grass (aerial photo of 2025), as the game shows without this
const STEP = 1, SHORTEST = 8; // m
const NARROW = 0.4, WIDE = 2.2; // m between the two halves: with less there is no room, with more it is a verge
const UNEVEN = 0.15;     // m that the asphalt of the two halves may differ in height, or that it may step
const TOP = 0.09;        // m above the asphalt: a little lower than the kerbs that street-details.js lays along both halves on the ground
const INTO = 0.6;        // m that its tips may reach into a road, as in tests/ramp-islands.mjs
const NOSE = 1.5;        // m over which it narrows at its ends
const EASE = 5;          // STEPs
const REACH = 450;       // m

export default {
  name: 'ramp-islands',
  order: 47,
  async init(ctx) {
    const { segments } = await ctx.load('roads'), runs = plan(segments, (q, last) => {
      const y = asphalt(ctx, q.s, q.x, q.z);
      return Math.abs(y - asphalt(ctx, q.other, q.x, q.z)) < UNEVEN && (!last || Math.abs(y - asphalt(ctx, last.s, last.x, last.z)) < UNEVEN);
    });
    ctx.stats.rampIslands = runs.map((r) => ({ x: r[r.length >> 1].x, z: r[r.length >> 1].z, length: (r.length - 1) * STEP }));
    if (!runs.length) return;
    const photo = ctx.materials.use(['granite-slabs']), group = new ctx.THREE.Group(), mat = stone(ctx.THREE, photo);
    group.name = 'ramp-islands';
    for (const run of runs) {
      const m = new ctx.THREE.Mesh(island(ctx, run), mat);
      m.receiveShadow = true; m.matrixAutoUpdate = false; m.userData.maxDist = REACH;
      group.add(m);
    }
    ctx.scene.add(group);
    const tops = new Grid(10);
    for (const run of runs) for (const q of run) tops.insert(q, q.x - 1.3, q.z - 1.3, q.x + 1.3, q.z + 1.3);
    /** How far the top of the island at x,z lies above ctx.heightAt, or 0. y: the height of who asks. */
    ctx.islandAt = (x, z, y = Infinity) => {
      const q = tops.at(x, z).find((q) => Math.abs((x - q.x) * q.nx + (z - q.z) * q.nz) < q.w / 2 && Math.abs((x - q.x) * q.nz - (z - q.z) * q.nx) <= STEP / 2);
      if (!q) return 0;
      const [mine, its] = [q.s, q.other].map((s) => asphalt(ctx, s, x, z)), share = 0.5 + ((x - q.x) * q.nx + (z - q.z) * q.nz) / q.w, top = mine + (its - mine) * share + TOP;
      return y < Infinity && Math.abs(y - top) > 2 ? 0 : Math.max(0, top - ctx.heightAt(x, z, y));
    };
  },
};

const ends = ({ p }) => [`${p[0]},${p[1]}`, `${p[p.length - 2]},${p[p.length - 1]}`];
const level = (s) => s.lv ?? 0;

/** How high the asphalt of street s is drawn at x,z, also where it lies on a deck or on the bank that leads up to one. */
const asphalt = (ctx, s, x, z) => ctx.bridges?.heightOn(s, x, z, STEP) ?? (level(s) > 0 ? ctx.heightAt(x, z, Infinity) : streetY(ctx, x, z) + ROAD_Y);

/** Where islands lie: lists of { s, other: the two halves, x, z, nx, nz (to the left), w }, STEP apart. fits(q, last): may it go on from `last`, if any, to q? */
export function plan(segments, fits = () => true) {
  const cars = segments.filter((s) => s.t === 'road' && !s.tu), ramps = new Set(cars.filter(isRamp).flatMap(ends));
  const halves = cars.filter((s) => s.ow && s.n && STREETS.has(s.c) && !isRamp(s)), touch = new Set();
  for (const s of halves) if (ends(s).some((e) => ramps.has(e))) for (const e of ends(s)) touch.add(`${s.n} ${e}`);
  const chosen = new Set(halves.filter((s) => ends(s).some((e) => touch.has(`${s.n} ${e}`))));
  const near = new Grid(40), asked = new Grid(40), runs = [];
  const pieces = (s) => {
    const xz = flatToXZArray(s.p), hw = roadWidth(s) / 2, out = [];
    for (let i = 0; i + 3 < xz.length; i += 2) {
      const len = Math.hypot(xz[i + 2] - xz[i], xz[i + 3] - xz[i + 1]);
      if (len > 0.01) out.push({ s, hw, len, ax: xz[i], az: xz[i + 1], ux: (xz[i + 2] - xz[i]) / len, uz: (xz[i + 3] - xz[i + 1]) / len });
    }
    return out;
  };
  const box = (p) => {
    const bx = p.ax + p.ux * p.len, bz = p.az + p.uz * p.len;
    return [Math.min(p.ax, bx) - 12, Math.min(p.az, bz) - 12, Math.max(p.ax, bx) + 12, Math.max(p.az, bz) + 12];
  };
  for (const s of chosen) for (const p of pieces(s)) asked.insert(p, ...box(p));
  for (const s of segments) {
    if (s.tu || (s.t !== 'road' && s.t !== 'rail')) continue;
    for (const p of pieces(s)) {
      const around = box(p), [x0, z0, x1, z1] = around.map((v) => Math.floor(v / near.cell));
      let close = false;
      for (let i = x0; i <= x1 && !close; i++) for (let j = z0; j <= z1 && !close; j++) close = asked.map.has(near.key(i, j));
      if (close) near.insert(p, ...around); // only what runs near the chosen ones
    }
  }
  /** How far x,z lies to the left of the middle of o (less than 0: to the right), or Infinity past its ends. */
  const off = (o, x, z) => {
    const t = (x - o.ax) * o.ux + (z - o.az) * o.uz;
    return t < -0.1 || t > o.len + 0.1 ? Infinity : (x - o.ax) * o.uz - (z - o.az) * o.ux;
  };
  const at = (p, t) => {
    const x = p.ax + p.ux * t, z = p.az + p.uz * t, nx = p.uz, nz = -p.ux; // to the left: people drive on the right
    let other = null, apart = Infinity;
    for (const o of near.at(x, z)) {
      if (!chosen.has(o.s) || o.s === p.s || o.s.n !== p.s.n || Math.abs(level(o.s) - level(p.s)) > 1 || o.ux * p.ux + o.uz * p.uz > -0.9) continue;
      const d = off(o, x, z); // they run against each other: each has the other on its left
      if (d > 0 && d < apart) { apart = d; other = o; }
    }
    const gap = other ? apart - p.hw - other.hw : 0;
    if (gap < NARROW || gap > WIDE || (GREEN.has(p.s.n) && !level(p.s))) return null;
    const m = p.hw + gap / 2, q = { s: p.s, other: other.s, x: x + nx * m, z: z + nz * m, nx, nz, w: gap };
    // Whatever crosses or joins here needs the asphalt
    for (const o of near.at(q.x, q.z)) if (o.s !== p.s && o.s !== other.s && level(o.s) === level(p.s) && Math.abs(off(o, q.x, q.z)) < o.hw + (Math.abs(o.ux * p.ux + o.uz * p.uz) > 0.9 ? -0.5 : 0.5)) return null;
    return q;
  };
  /** Does it reach into another piece of road there, such as a wider one that begins where its two halves end? */
  const reachesIn = (q) => near.at(q.x, q.z).some((o) => level(o.s) === level(q.s) && o.hw + q.w / 2 - Math.sqrt(distSqToSegment(q.x, q.z, o.ax, o.az, o.ax + o.ux * o.len, o.az + o.uz * o.len)) > INTO);
  /** The island of a run, with tips that keep out of the road. */
  const finished = (run) => {
    let of = run, done = smooth(of);
    while (of.length > 3 && (reachesIn(done[0]) || reachesIn(done.at(-1)))) { of = reachesIn(done[0]) ? of.slice(1) : of.slice(0, -1); done = smooth(of); }
    return done;
  };
  const lines = joined([...chosen]);
  const seen = new Set();
  for (const line of lines) {
    let run = [], from = 0;
    const end = () => {
      if ((run.length - 1) * STEP >= SHORTEST) {
        runs.push(finished(run));
        for (const q of run) seen.add(`${Math.round(q.x / 2)},${Math.round(q.z / 2)}`); // the other half of the street would lay it again
      }
      run = [];
    };
    for (const p of line.flatMap(pieces)) {
      for (; from < p.len; from += STEP) {
        const q = at(p, from), last = run[run.length - 1];
        const twice = q && [-1, 0, 1].some((i) => [-1, 0, 1].some((j) => seen.has(`${Math.round(q.x / 2) + i},${Math.round(q.z / 2) + j}`)));
        if (!q || twice || (last && (Math.hypot(q.x - last.x, q.z - last.z) > STEP * 1.6 || !fits(q, last)))) end();
        if (q && !twice && fits(q)) run.push(q);
      }
      from -= p.len;
    }
    end();
  }
  return runs;
}

/** Where the asphalt gets wider or narrower all at once, the island does so over EASE steps on either side. Its ends are round. */
function smooth(run) {
  const last = run.length - 1;
  return run.map((q, i) => {
    const n = Math.min(EASE, i, last - i), of = run.slice(i - n, i + n + 1), end = Math.min(1, (Math.min(i, last - i) * STEP) / NOSE), mean = (k) => of.reduce((sum, o) => sum + o[k], 0) / of.length;
    return { ...q, x: mean('x'), z: mean('z'), w: mean('w') * (0.25 + 0.75 * Math.sqrt(end * (2 - end))) };
  });
}

/** Streets of one name that go on from each other, in the order of driving. */
function joined(some) {
  const starts = new Map(some.map((s) => [`${s.n} ${ends(s)[0]}`, s])), follows = new Set(some.map((s) => starts.get(`${s.n} ${ends(s)[1]}`)));
  const lines = [], used = new Set();
  for (const first of [...some.filter((s) => !follows.has(s)), ...some]) {
    const line = [];
    for (let s = first; s && !used.has(s); s = starts.get(`${s.n} ${ends(s)[1]}`)) { used.add(s); line.push(s); }
    if (line.length) lines.push(line);
  }
  return lines;
}

/** Both faces, the top and the two ends. `lay`: m across, m along, 1 on the faces, m wide. */
function island(ctx, run) {
  const pos = [], nor = [], lay = [], index = [], last = run.length - 1;
  run.forEach((q, i) => {
    const half = q.w / 2;
    const put = (side, up, nx, ny, face) => {
      const x = q.x + q.nx * half * side, z = q.z + q.nz * half * side;
      const y = asphalt(ctx, side < 0 ? q.s : q.other, x, z); // each side stands on its own half
      pos.push(x, y + (up ? TOP : -0.1), z); nor.push(q.nx * nx, ny, q.nz * nx); lay.push(face ? (up ? 0.1 : 0) : half * (1 + side), i * STEP, face, q.w);
    };
    put(-1, 0, -1, 0, 1); put(-1, 1, -1, 0, 1); put(-1, 1, 0, 1, 0); put(1, 1, 0, 1, 0); put(1, 1, 1, 0, 1); put(1, 0, 1, 0, 1);
    if (i) for (const k of [0, 2, 4]) { const b = i * 6 + k, a = b - 6; index.push(a, b, a + 1, a + 1, b, b + 1); }
  });
  for (const a of [0, last * 6]) index.push(a, a + 1, a + 4, a, a + 4, a + 5);
  const g = new ctx.THREE.BufferGeometry();
  g.setAttribute('position', new ctx.THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new ctx.THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('lay', new ctx.THREE.Float32BufferAttribute(lay, 4));
  g.setIndex(index);
  return g;
}

/** Granite kerb stones, a metre each, and asphalt between them. */
function stone(THREE, photo) {
  const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  m.name = 'ramp-island';
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, photo.uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 lay; varying vec4 vLay;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLay = lay;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vLay;\n${photo.glsl}`).replace('#include <color_fragment>', `#include <color_fragment>
{
  vec2 dx = dFdx(vLay.xy), dy = dFdy(vLay.xy); float px = max(length(fwidth(vLay.xy)), 1e-4);
  vec3 c = vec3(0.34, 0.33, 0.315);
  if (photoOn > 0.0) c *= mix(vec3(1.0), photoPick(0, vLay.xy, dx, dy).tint, photoOn);
  float e = 0.5 - abs(fract(vLay.y) - 0.5);
  c *= 1.0 - 0.5 * (1.0 - smoothstep(0.006, 0.01 + px, e)) * clamp(1.3 - px / 0.05, 0.0, 1.0);
  float inside = vLay.z > 0.5 ? 0.0 : smoothstep(0.15 - px, 0.15 + px, min(vLay.x, vLay.w - vLay.x));
  diffuseColor.rgb = mix(c * (vLay.z > 0.5 ? 0.8 : 1.0), vec3(0.115, 0.112, 0.108), inside);
}`);
  };
  return m;
}
