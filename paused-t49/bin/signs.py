def sub(f,*prs):
    t=open(f).read()
    for a,b in prs:
        assert t.count(a)==1,(f,a,t.count(a)); t=t.replace(a,b)
    open(f,'w').write(t)
sub('src/core/bike-lanes.js',
("const STROKES = [...AXLES.flatMap(ring), ...FRAME];","""/** Strokes of a bike, [[x, y], [x, y]] in m: 1.2 wide and 0.8 high before it is stretched for the ground. */
export const BIKE = [...AXLES.flatMap(ring), ...FRAME];
/** Somebody walking, seen from the front, 0.6 wide and 1.6 long as painted. A third number: how thick, m. */
const WALKER = [[[0, 0.62], [0, 0.78], 0.18], [[0, -0.05], [0, 0.5], 0.27], [[-0.1, 0.45], [-0.24, 0.02], 0.08], [[0.1, 0.45], [0.24, 0.02], 0.08], [[-0.07, 0], [-0.13, -0.75], 0.11], [[0.07, 0], [0.15, -0.72], 0.11]];
const ARROW = [[[0, -0.7], [0, 0.45], 0.1], [[-0.22, 0.2], [0.02, 0.72], 0.1], [[0.22, 0.2], [-0.02, 0.72], 0.1]];"""),
("""/** Paints a bike at x,z for those who ride along ux,uz. y: above the ground. */
export function paintBike(ctx, wear, flat, x, z, ux, uz, y, w = 0.09) {
  const pt = (a, b) => { const px = x - uz * a + ux * b, pz = z + ux * a + uz * b; return [px, ctx.heightAt(px, pz) + y, pz]; };
  STROKES.forEach(([[a0, b0], [a1, b1]], i) => {""","""/** Paints strokes at x,z for those who come along ux,uz. up(x, z): m above the ground. */
function paintStrokes(ctx, wear, flat, strokes, x, z, ux, uz, up) {
  const pt = (a, b) => { const px = x - uz * a + ux * b, pz = z + ux * a + uz * b; return [px, ctx.heightAt(px, pz) + up(px, pz), pz]; };
  strokes.forEach(([[a0, b0], [a1, b1], w = 0.09], i) => {"""),
("      paintBike(ctx, wear, flat, x, z, p.ux * way, p.uz * way, y);\n    }\n  }\n}\n","""      paintStrokes(ctx, wear, flat, BIKE, x, z, p.ux * way, p.uz * way, () => y);
    }
  }
}

const IN = 5, LONG = 90; // m from where a path begins to its first symbols, and between those further on
/**
 * What is painted on piece p of a cycle path: bikes, and people walking beside them where a line divides it. The city's handbook wants them where
 * paths meet and begin. Paths that everybody shares have none, only a sign (features/street-path-signs.js). up(x, z): m above the ground.
 */
export function paintPathSymbols(ctx, streets, crossings, p, wear, flat, up) {
  const { parts, oneWay, run } = p.path, ride = parts?.ride ?? { off: 0, w: 2 * p.hw };
  const paint = (strokes, t, off, way) => {
    const mx = p.ax + p.ux * t, mz = p.az + p.uz * t, x = mx - p.uz * off, z = mz + p.ux * off;
    if (!crossings.near(mx, mz, 3, true) && !streets.unpainted(p, x, z)) paintStrokes(ctx, wear, flat, strokes, x, z, p.ux * way, p.uz * way, up);
  };
  const begins = (k) => { // or does it merely go on in the next part of the map?
    const i = k ? p.xz.length - 2 : 0, arms = streets.armsAt(p.xz[i], p.xz[i + 1]);
    return !(arms.length === 2 && arms.every((a) => a.p.path) && arms[0].ux * arms[1].ux + arms[0].uz * arms[1].uz < -0.8 && !arms[0].p.path.parts === !arms[1].p.path.parts);
  };
  const at = []; // [m along the whole path, direction]
  if (run.len > 2.5 * IN) { if (begins(0)) at.push([IN, 1]); if (!oneWay && begins(1)) at.push([run.len - IN, -1]); }
  for (let s = LONG / 2; s < run.len - LONG / 3; s += LONG) { at.push([s, 1]); if (!oneWay) at.push([s + 4, -1]); }
  for (const [s, way] of at) {
    const t = s - p.from;
    if (t < 0 || t >= p.len) continue;
    paint(BIKE, t, ride.off + (oneWay || ride.w < 2.1 ? 0 : (way * ride.w) / 4), way);
    if (oneWay) paint(ARROW, Math.min(p.len, t + 1.9), ride.off, 1);
    if (parts) paint(WALKER, t, parts.walk.off, way);
  }
}
"""))
sub('src/features/street-index.js',
("import { highwayLanes,","import { dividedPath, highwayLanes,"),
("      let from = 0; //","      const path = kind === CYCLE ? { parts: dividedPath(s), shared: s.f === 1, oneWay: !!s.ow, run: { len: 0 } } : undefined;\n      let from = 0; //"),
("        from += len;\n        const bikes","        from += len;\n        if (path) { p.path = path; path.run.len = from; }\n        const bikes"),
("        if (lines.length || p.bikes) marked.push(p);","        if (path) paths.push(p);\n        if (lines.length || p.bikes || (path && !path.shared)) marked.push(p);"),
("tracks = [];\n","tracks = [], paths = [];\n"),
("    kerbed, marked, worn, tracks,\n","    kerbed, marked, worn, tracks,\n    /** Pieces of cycle paths on the ground. Their `path`: { parts: see dividedPath, shared: by everybody, without a line, oneWay, run: { len } of the whole line }. */\n    paths,\n"),
)
sub('src/features/street-details.js',
("import { paintLaneBikes } from","import { paintLaneBikes, paintPathSymbols } from"),
("      if (p.bikes) paintLaneBikes(ctx, streets, crossings, p, wear, flat, ROAD_Y + LIFT);\n","""      if (p.bikes) paintLaneBikes(ctx, streets, crossings, p, wear, flat, ROAD_Y + LIFT);
      if (p.path && !p.path.shared) paintPathSymbols(ctx, streets, crossings, p, wear, flat, (x, z) => CYCLE_Y + LIFT + riseOn(ctx, p, x, z));
"""),
("  const rise = (x, z) => ctx.pathRise?.(x, z, p.ax, p.az, p.bx, p.bz, p.hw) ?? 0;\n","  const rise = (x, z) => riseOn(ctx, p, x, z);\n"),
("/** Swedish zebra: 0.5 m bars,","/** m that piece p of a cycle path lies higher at x,z, by a kerb. */\nconst riseOn = (ctx, p, x, z) => ctx.pathRise?.(x, z, p.ax, p.az, p.bx, p.bz, p.hw) ?? 0;\n\n/** Swedish zebra: 0.5 m bars,"),
("  kind(crossingSignGeo(THREE), lambert, signs, { near: fine.crossingSignFine });\n","""  kind(crossingSignGeo(THREE), lambert, signs, { near: fine.crossingSignFine });
  yield;
  const pathSigns = yield* placePathSigns(ctx, streets, (q) => free(q.x, q.z) && !streets.walkAt(q.x, q.z) && room.fits(q, post(0.05)));
  for (const [what, items] of Object.entries(pathSigns)) {
    for (const q of items) room.add(q, post(0.05));
    kind(pathSign(what)(THREE), lambert, items, { near: pathSignFine(what) });
  }
  const allPathSigns = Object.values(pathSigns).flat();
"""),
("['sign', signs, post(0.05)],","['sign', signs, post(0.05)], ['sign', allPathSigns, post(0.05)],"),
("crossingSigns: signs.length,","crossingSigns: signs.length, pathSigns: allPathSigns.length,"),
("import { parkBikes, placeHoops } from './street-bikes.js';","import { parkBikes, placeHoops } from './street-bikes.js';\nimport { pathSign, pathSignFine, placePathSigns } from './street-path-signs.js';"),
)
sub('src/features/street-walks.js',("function walkers(T, y, z)","export function walkers(T, y, z)"))
open('src/features/street-path-signs.js','w').write('''// The round blue signs where cycle paths begin at a street (Swedish signs D4, D6 and D7): for bikes, for everybody, or each on its own side.
// For street-details.js, which draws them. On the right for those who come in, 40 cm clear of the asphalt as the city's handbook asks.
import { Grid } from '../core/spatial.js';
import { BIKE } from '../core/bike-lanes.js';
import { along, CARS, M_ALL } from './street-index.js';
import { model, box, cyl } from './street-models.js';
import { pole, weathered } from './street-models-fine.js';
import { walkers } from './street-walks.js';

const CLEAR = 0.45, AGAIN = 40; // m from the path's edge to the pole, and to the next sign for those who ride the same way

/** Generator: { ride, shared, walkLeft, walkRight }, lists of { x, z, rot }. fits(q): is there room for a pole? */
export function* placePathSigns(ctx, streets, fits) {
  const out = { ride: [], shared: [], walkLeft: [], walkRight: [] }, taken = new Grid(AGAIN), lines = new Map();
  for (const p of streets.paths) { const l = lines.get(p.xz); if (l) l.push(p); else lines.set(p.xz, [p]); }
  let count = 0;
  for (const pieces of lines.values()) {
    if (++count % 40 === 0) yield;
    const { parts, shared, oneWay, run } = pieces[0].path;
    if (run.len < 15) continue;
    for (const dir of oneWay ? [1] : [1, -1]) {
      const first = dir > 0 ? pieces[0] : pieces.at(-1), ex = dir > 0 ? first.ax : first.bx, ez = dir > 0 ? first.az : first.bz;
      const street = streets.nearest(ex, ez, 12, CARS);
      if (!street) continue;
      const t = along(street, ex, ez);
      if (Math.hypot(street.ax + street.ux * t - ex, street.az + street.uz * t - ez) > street.hw + 3) continue;
      const q = place(pieces, dir);
      if (!q || [...taken.near(q.x, q.z, AGAIN)].some((o) => { const d = Math.hypot(o.x - q.x, o.z - q.z); return d < 4 || (d < AGAIN && o.ux * q.ux + o.uz * q.uz > 0.5); })) continue;
      taken.insert(q, q.x, q.z, q.x, q.z);
      out[parts ? (parts.walk.off * dir > 0 ? 'walkRight' : 'walkLeft') : shared ? 'shared' : 'ride'].push(q);
    }
  }
  return out;

  /** The first good place beside the path, from its end inwards. */
  function place(pieces, dir) {
    const { run, } = pieces[0].path;
    for (let s = 2; s < Math.min(14, run.len / 2); s += 1.5) {
      const d = dir > 0 ? s : run.len - s, p = pieces.find((o) => d >= o.from && d < o.from + o.len);
      if (!p) continue;
      const ux = p.ux * dir, uz = p.uz * dir, x = p.ax + p.ux * (d - p.from), z = p.az + p.uz * (d - p.from);
      if (streets.covering(x, z, CARS, -1)) continue; // still on the street
      for (const more of [0, 0.4]) {
        const off = p.hw + CLEAR + more, q = { x: x - uz * off, z: z + ux * off, rot: Math.atan2(-ux, -uz), ux, uz };
        if (!streets.covering(q.x, q.z, M_ALL, -0.35) && !ctx.nearestRoad(q.x, q.z, 0.8, (r) => r.cls !== 'steps' && r.level === 0 && r.width < 6 && r.cls !== 'cycleway') && fits(q)) return q;
      }
    }
    return null;
  }
}

// ---------- Models. Fronts face +z, origin on the ground.
const BLUE = '#00549a', WHITE = '#f1f2ef', Y = 2.45, R = 0.3;
const disc = (T, r, z, c, n) => [new T.CircleGeometry(r, n).translate(0, Y, z), c];
/** A bike as on the sign, riding to the left. */
function bike(T, x, y, z, size, w) {
  return BIKE.map(([[x0, y0], [x1, y1]]) => {
    const dx = x1 - x0, dy = (y1 - y0) / (Math.abs(y1 - y0) > 1 ? 1 : 1), l = Math.hypot(dx, dy) * size;
    return [new T.PlaneGeometry(l + w * 0.6, w).rotateZ(Math.atan2(dy, -dx)).translate(x - ((x0 + x1) / 2) * size, y + ((y0 + y1) / 2) * size, z), WHITE];
  });
}
const picture = (T, z, what) => {
  const people = (x, y, s) => walkers(T, 0, 0).map(([g, c]) => [g.scale(s, s, 1).translate(x, y, z), c]);
  if (what === 'ride') return bike(T, 0, Y, z, 0.36, 0.021);
  if (what === 'shared') return [...people(0, Y + 0.105, 0.52), ...bike(T, 0, Y - 0.12, z, 0.17, 0.012)];
  const side = what === 'walkLeft' ? 1 : -1;
  return [[new T.PlaneGeometry(0.016, 2 * R - 0.02).translate(0, Y, z), WHITE], ...people(-0.135 * side, Y, 0.52), ...bike(T, 0.145 * side, Y, z, 0.17, 0.012)];
};
export const pathSign = (what) => (T) => model(T, [
  [cyl(T, 0.03, 0.03, 2.75, 5, 0, 1.375, 0), '#8b9196'], [new T.CylinderGeometry(R, R, 0.02, 14).rotateX(Math.PI / 2).translate(0, Y, 0.035), '#8b9196'],
  disc(T, R, 0.047, WHITE, 14), disc(T, R - 0.018, 0.05, BLUE, 14), ...picture(T, 0.054, what),
]);
export const pathSignFine = (what) => (T) => weathered(model(T, [
  ...pole(T, 0.03, 0.03, 2.8, '#9aa1a6'),
  [new T.CylinderGeometry(R, R, 0.012, 40).rotateX(Math.PI / 2).translate(0, Y, 0.038), '#9aa1a6'],
  [box(T, 0.1, 0.03, 0.05, 0, Y + 0.16, 0.005), '#5d6368'], [box(T, 0.1, 0.03, 0.05, 0, Y - 0.16, 0.005), '#5d6368'],
  disc(T, R, 0.0455, WHITE, 40), disc(T, R - 0.014, 0.047, BLUE, 40), ...picture(T, 0.049, what),
]), 2.7);
''')
