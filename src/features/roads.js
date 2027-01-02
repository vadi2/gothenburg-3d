// Streets, footways, cycleways and tram/rail tracks as flat ribbons.
import { offTheStreet } from '../core/stair-steps.js';
import { flatToXZArray, pooled, buildRibbons, distSqToSegment, pointInRing, ringBounds, squareBlue, streetBlue, footpathColor } from '../core/geo.js';
import { isSlab } from '../bridges/park-brook-plan.js';
import { CYCLE_PAINT } from '../core/asphalt-look.js';
import { miter, packRibbons } from '../core/ribbons.js';
import { pathJoints, slopedPath } from '../core/path-joints.js';
import { pathRise } from '../core/path-rise.js';
import { COLORS } from '../core/landuse-mesh.js';
import { KERBED, ROAD_WIDTH, dividedPath, isHighway, isRamp, roadWidth } from '../core/road-width.js';
import { cornersOf } from '../core/street-corners.js';
import { halfAt, roadTapers, tapered } from '../core/road-taper.js';
import { carriagewayRed, settStreet, squareRed, STONE_RED, walkingArea, walkingOnly } from '../core/street-stone.js';
import { Grid } from '../core/spatial.js';
import { EDGING, gardenPath, inGarden, openWalk, seminaryPath } from '../core/garden.js';
import { RAIL_COLOURS, railStrips } from '../core/rail-look.js';
import { outsideTunnel } from '../core/tram-tunnels.js';
import { carParks } from '../traffic/car-park-ground.js';
import { onKungstorget } from '../traffic/kungstorget.js';
import { onSkanstorget } from '../traffic/skanstorget.js';
import { laidAt, offFloors } from '../yards/laid-ground.js';
import { waterPlayFloor } from './landmarks-city/water-play.js';
import { slipwayFloor } from '../bridges/slipway.js';
import { shoreFloor } from '../bridges/frihamnen-shore.js';
import { onFriesSlabs } from '../yards/doktor-fries-torg.js';

// Height above the ground. Cycleways lie lower than streets: many are mapped inside one, where two
// surfaces at the same height would flicker through each other.
export const ROAD_Y = 0.14, CYCLE_Y = 0.08, PATH_Y = 0.1, SLAB_Y = 0.09; // SLAB_Y: a path of slabs or gravel for bikes, not level with those of asphalt that it meets
// Driveways end in the middle of streets, so they lie a little lower: their worn edges must not show there.
const DRIVE_Y = 0.13, DRIVEWAYS = new Set(['service', 'track', 'unknown']);
const STRAIGHT = -0.7; // two streets that leave a corner this much against each other (a cosine) go on in one line
const UNDER_BIKES = 0.03, UNDER_ALONG = 0.06; // m that a footpath goes down under a cycle path, and where it runs along inside one: there each follows the ground by itself, and they may differ by a few cm
const WELL_ON = 0.2, TOUCH = 0.5, ALONG = 4; // m inside the edge of a cycle path, from where a footpath counts as lying on it; m of its end that may do so before that end is cut off as a piece of its own; TOUCH: m outside that, where nearly half its slabs still lie on the asphalt
const LOW = 0.045, LOWEST = 0.1; // how far a street goes down under one of another kind (layCut), and under one for walking, which itself lies at PATH_Y
const PATHS = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track']);

export default {
  name: 'roads',
  order: 20,
  async init(ctx) {
    const { THREE } = ctx;
    const [{ segments }, { landuse }] = await Promise.all([ctx.load('roads'), ctx.load('landuse')]);
    const squares = indexSquares(landuse, new THREE.Color('#b9b0a0'));
    const parks = await carParks(landuse).catch((e) => console.warn('car-parks.json, for the edges of the lanes:', e.message));
    hard = parks ? (x, z) => parks.on(x, z) > 0 : indexSquares(landuse, new THREE.Color(), ['asphalt']); // without the file, the fields of asphalt alone
    ctx.onMedian = (x, z) => parks?.onMedian(x, z) ?? false; // the asphalt between the carriageways of main roads
    ctx.inChink = (x, z) => parks?.inChink(x, z) ?? false; // a small hole between streets that meet: street-details.js lays no kerb there
    ctx.onYard = hard; // (x, z): on a car park or another field of asphalt beside the streets
    ctx.progress('Paving the streets');
    const roads = [], paths = [], rails = [];
    const asphalt = new THREE.Color('#4b4e53'),
      cycle = new THREE.Color(CYCLE_PAINT), plaza = new THREE.Color('#b9b0a0'), tramRail = new THREE.Color().setRGB(0.2, 0.19, 0.18), lowRail = new THREE.Color().setRGB(0.21, 0.2, 0.19); // lowRail: street-surfaces.js never hides it
    const iron = Object.fromEntries(Object.entries(RAIL_COLOURS).map(([name, c]) => [name, new THREE.Color(c)]));
    const bridges = [], ends = [], cycleEnds = [], later = []; // footpaths, once all streets are known

    const acrossBikes = bikeCrossings(segments), onWalk = walkingArea(segments), tapers = roadTapers(segments, ctx.bridges?.owns), rise = pathRise(segments, ctx.bridges?.owns, ctx.bridges?.onGround, ctx.inChink);
    ctx.laidAt = (x, z) => laidAt(x, z) || slipwayFloor(x, z) || shoreFloor(x, z) || waterPlayFloor(x, z) || onStrip(x, z); // or bike and people sink in as deep as bare ground is drawn
    const strips = new Grid(10), joints = pathJoints(segments); // between a kerb and a cycle path, and where one widens
    const wedgesOf = (s, line) => {
      const wedges = joints.has(s) ? slopedPath(s, line, joints.get(s)).wedges : [];
      return wedges.map((wedge) => {
        const { xz, halves, slants } = wedge, lifts = halves.flatMap((h, k) => {
          const [nx, nz] = miter(xz, k), i = 2 * Math.min(k, halves.length - 2);
          return [h, -h].map((o) => { const x = xz[2 * k] + (nx + nz * slants[k]) * o, z = xz[2 * k + 1] + (nz - nx * slants[k]) * o; return rise.at(x, z, xz[i], xz[i + 1], xz[i + 2], xz[i + 3], h); });
        });
        return { ...wedge, lifts };
      });
    };
    const onStrip = (x, z) => {
      for (const { ax, az, bx, bz, half, y, up } of strips.at(x, z)) if (distSqToSegment(x, z, ax, az, bx, bz) < half * half) {
        const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (l * l))), o = 0.5 + ((z - az) * dx - (x - ax) * dz) / (2 * half * l); // o: 1 at the edge that lifts has first
        return y + (up[0] + (up[2] - up[0]) * k) * o + (up[1] + (up[3] - up[1]) * k) * (1 - o);
      }
      return 0;
    };
    ctx.pathRise = rise.at; // how much higher a cycle path lies by a kerb

    const onGravel = (x, z) => squares(x, z)?.r > 0.75; // a yard of gravel: a lane through it is of the same
    const onSquare = (x, z) => { const on = squares(x, z); return on?.r > 0.7 ? null : on; }; // not in a yard of gravel

    for (const s of segments) {
      if (s.tu) continue; // tunnels are underground (Götatunneln etc.)
      const drive = s.t === 'road' && s.e && !s.br && DRIVEWAYS.has(s.c), xz = flatToXZArray(s.p);
      // What crosses water is drawn by bridges.js, but only as far as its deck reaches.
      const deck = ctx.bridges?.owns(s), lines = deck ? ctx.bridges.onGround(s) : s.onTracks ? [] : [drive ? toTheDoor(ctx, xz.slice(), s.e) : xz]; // riders stop before the wall, the drive is drawn up to it
      const y = s.br && !deck && (s.t !== 'rail' || s.c === 'tram') && s.c !== 'cycleway' ? 0.25 : 0; // bridges: slight lift, but no step for bikes
      if (s.t === 'road') {
        const taper = tapers.has(s) ? tapered(s, xz, tapers.get(s)) : null; // never a deck: lines is just [xz]
        const w = roadWidth(s), setts = settStreet(s), rows = setts ? 0 : carriagewayRed(s); // of a carriageway: 0 for asphalt
        const isPath = PATHS.has(s.c) || (setts && walkingOnly(s)); // ends where the asphalt of another street begins
        const climbs = !s.br && (s.c === 'cycleway' || (s.c === 'path' && !!s.w)); // a path of known width (for bikes, or measured in a park): by a kerb it lies ctx.pathRise higher
        const top = climbs && isPath ? SLAB_Y : isPath ? PATH_Y : (s.c === 'cycleway' ? CYCLE_Y : ROAD_Y) + y; // a path on a deck must not cover the streets there
        const color = s.c === 'cycleway' ? cycle : s.c === 'pedestrian' ? plaza : asphalt;
        for (const line of lines) {
          if ((s.c === 'footway' || s.c === 'path') && !s.br) {
            // Across a square, a footpath is paved like the square instead of drawing a stripe over it.
            line.pieces = offFloors(s, line); // the rest of it lies on the floor of a playground
            const runs = line.pieces.flatMap((l) => upToYard(splitRuns(cutAtEdges(l, squares), squares), squares)), inYard = (run) => run.on?.r > 0.75;
            if (runs.some(inYard)) line.pieces = runs.filter((run) => !inYard(run)).map((run) => run.xz); // there one stands on the gravel itself
            for (const run of runs) {
              if (s.s === 8) continue; // over a yard of the same asphalt: BLACK in pipeline/seen_streets.py
              if (run.on?.r === STONE_RED.pier || inYard(run) || (run.on && onFriesSlabs(run.xz))) continue; // the pier's bands would break at the ribbon, which lies higher; in a gravel yard nobody sees a path
              if (run.on) paths.push({ xz: run.xz, width: w, y: top, color: run.on });
              else for (const { xz } of splitRuns(cutAtEdges(run.xz, onWalk, 1), onWalk).filter((r) => !r.on)) // a street for walking is of one stone from wall to wall
                for (const { xz: part, on: under } of climbs ? [{ xz }] : acrossBikes(xz)) later.push(() => {
                  const clear = climbs ? part : under ? null : cutBack(ctx, s, part, 0, isCycleway); // no slabs over a cycle path: that one runs on
                  const p = footpath(ctx, clear ?? part, w, clear ? top : top - (under ? UNDER_ALONG : UNDER_BIKES), null, s, climbs && rise, null, part === xz ? null : xz);
                  paths.push(p); seg.made = p.kind;
                  if (clear && clear !== part) paths.push(footpath(ctx, part, w, top - UNDER_BIKES, p.kind, s)); // the corners beside it, where the two meet at a slant
                  if (clear && p.kind === 6 && !openWalk(s)) paths.push(bed(p));
                });
            }
          } else if (s.c === 'cycleway') { // along a street for walking, bikes share the stones
            for (const run of splitRuns(line, onWalk)) if (!run.on) {
              const climb = s.br ? null : rise.shape(run.xz, w), parts = s.s && dividedPath(s), kind = s.s === 7 ? 8 : 1; // of slabs or reddish asphalt beside the asphalt for bikes: pipeline/walk_sides.py
              roads.push({ xz: run.xz, ...climb, width: w, y: parts ? top - UNDER_BIKES : top, color, tips: s.e }); // below the two parts for the worn edge of the reddish one, and sharp corners
              if (parts) {
                const { xz, lifts, slants } = climb ?? run, beside = partOf(xz, lifts, slants, w, parts.walk);
                roads.push({ ...partOf(xz, lifts, slants, w, parts.ride), y: top, color });
                paths.push({ ...beside, y: top, colors: pieces(beside, kind) });
              }
              if (climbs) for (const strip of [...rise.strips(run.xz, w), ...(run.xz.length === line.length ? wedgesOf(s, line) : [])]) {
                const y = top - 0.004, p = strip.xz;
                const walked = parts && strip.side === Math.sign(parts.walk.off);
                roads.push({ ...strip, y: walked ? y - UNDER_BIKES : y, color });
                if (walked) paths.push({ ...strip, y, colors: pieces(strip, kind) });
                for (let i = 0; i + 3 < p.length; i += 2) {
                  const [ax, az, bx, bz] = p.subarray(i, i + 4), half = Math.max(strip.halves[i / 2], strip.halves[i / 2 + 1]);
                  strips.insert({ ax, az, bx, bz, half, y, up: strip.lifts.slice(i, i + 4) }, Math.min(ax, bx) - half, Math.min(az, bz) - half, Math.max(ax, bx) + half, Math.max(az, bz) + half);
                }
              }
            }
          } else if (setts) {
            const lay = (xz, low = 0) => paths.push({ xz, width: w, y: (isPath ? top : top - 0.004) - low, colors: laid(xz, squares, plaza, STONE_RED[setts]) }); // where it meets asphalt, that lies on top
            if (isPath || s.br || deck) lay(line);
            else later.push(() => layCut(ctx, s, line, w, lay, isAsphalt));
          }
          else if (rows && !DRIVEWAYS.has(s.c)) {
            const lay = (xz, low = 0) => paths.push({ xz, halves: taper?.halves, width: w, y: top - 0.004 - low, colors: laid(xz, nowhere, plaza, rows), tips: s.e });
            if (taper || s.br || deck) lay(taper?.xz ?? line);
            else later.push(() => layCut(ctx, s, line, w, lay, isAsphalt));
          }
          else if (s.c === 'pedestrian') paths.push({ xz: line, width: w, y: top, colors: laid(line, squares, plaza) });
          else if (isPath && s.br && squares((line[0] + line[line.length - 2]) / 2, (line[1] + line[line.length - 1]) / 2)?.r === STONE_RED.kuggen) continue; // Kuggen's closed footbridges (landmarks/kuggen.js) leave no path on the ground
          else if (isPath && s.br && isSlab(s)) continue; // park-brook.js
          else if (s.c === 'steps' && !s.br) later.push(() => { // features/stairs.js puts the stones on it
            const parts = offTheStreet(ctx, line, w / 2);
            seg.drawn = seg.drawn.flatMap((l) => (l === line ? parts : [l]));
            for (const part of parts) paths.push(footpath(ctx, part, w, top, 2, s));
          });
          else if (isPath) later.push(() => paths.push(footpath(ctx, line, w, top, s.c === 'steps' ? 2 : null, s)));
          else if (DRIVEWAYS.has(s.c) && (onKungstorget(line[2], line[3]) || (s.sc === 'parking_aisle' && onSkanstorget(line[2], line[3])))) line.bare = true; // paved all over: traffic/skanstorget.js, kungstorget.js
          else if (DRIVEWAYS.has(s.c) && !s.br) {
            if (drive && s.sc !== 'parking_aisle') for (const end of [1, 2]) if (s.e & end && !onSquare(...(end === 1 ? line.subarray(0, 2) : line.subarray(-2)))) trodden(ctx, line, end, w, paths);
            if (rows) { // at heights that asphalt drives don't have
              later.push(() => {
                const clear = cutBack(ctx, s, line, w, isAsphalt);
                if (!clear) return;
                const round = rounded(clear);
                paths.push({ xz: round, width: w, y: DRIVE_Y - 0.0025 - 0.005 * (paths.length % 3), colors: laid(round, rows === STONE_RED.rows ? nowhere : onSquare, plaza, rows), tips: s.e });
              });
            } else later.push(() => { // once all streets are known
              const clear = cutBack(ctx, s, line, w, isStone);
              if (!clear) return;
              const runs = splitRuns(cutAtEdges(clear, onGravel), onGravel);
              if (runs.some((run) => run.on)) seg.drawn = seg.drawn.flatMap((l) => (l === line ? runs.filter((run) => !run.on).map((run) => run.xz) : [l])); // there one stands on the gravel itself
              runs.forEach(({ xz: run, on }, i) => { // only the map's own ends are worn, not a cut
                if (!on) roads.push({ ...footpath(ctx, run, w, DRIVE_Y - 0.005 * (roads.length % 3), null, null, null, onSquare), tips: s.e & ((i ? 0 : 1) | (i < runs.length - 1 ? 0 : 2)) });
              });
            });
          }
          else {
            const lay = (xz, low = 0) => roads.push({ ...(taper && xz === line ? { xz: taper.xz, halves: taper.halves } : { xz }), width: w, y: top - low, color, tips: s.e });
            if ((taper && (isHighway(s) || isRamp(s))) || s.br || deck) lay(line);
            else later.push(() => layCut(ctx, s, line, w, lay, isStoneStreet));
            if ((isHighway(s) || (isRamp(s) && s.w)) && !s.br) verge(ctx, taper?.xz ?? line, w, taper?.halves, paths);
          }
        }
        if (top === ROAD_Y && color === asphalt && !isPath && !DRIVEWAYS.has(s.c)) for (const l of lines) ends.push([l, w, rows, setts]); // no wedge on the ground below a deck
        if (s.c === 'cycleway' && !y && !deck) cycleEnds.push([xz, w]);
        // no: closed to cars, see pipeline/street_access.py. way: the street as loaded, by which bridges.js knows it. top: how far above the ground it is drawn. drawn: only along these lines, the rest being a deck of bridges.js.
        // made: once known, what a footpath is made of (kind in core/ribbons.js).
        const seg = { xz, cls: s.c, name: s.n || null, bridge: !!s.br, width: w, level: s.lv || 0, no: s.no, way: s, top, drawn: lines.flatMap((l) => (l.bare ? [] : l.pieces ?? [l])), climbs };
        if (s.s === 8) seg.made = 3;
        if (taper) seg.halfAt = (x, z) => halfAt(taper, x, z); // where its width changes (road-taper.js); width is the usual one
        ctx.addRoad(seg);
        if (s.br) bridges.push(seg);
      } else if (s.t === 'rail') {
        // Two rails, standard gauge (Gothenburg trams are standard gauge too).
        for (const line of lines) {
          if (s.c === 'tram') for (const part of outsideTunnel(line)) for (const off of [-0.72, 0.72]) rails.push({ xz: offset(part, off), width: 0.12, y: 0.18 + y, color: s.lv < 0 ? lowRail : tramRail }); // below the street nothing finer is laid
          else railStrips((off, half, up, colour) => rails.push({ xz: offset(line, off), width: 2 * half, y: 0.18 + y + up, color: iron[colour] }), s.c === 'unknown');
        }
        if (s.br) bridges.push({ xz, width: 4 });
      }
    }

    for (const add of later) add();
    for (const { stone, ...b } of bends(ends)) { // just under the streets that meet there
      if (stone) paths.push({ ...b, y: ROAD_Y - 0.008, colors: laid(b.xz, nowhere, plaza, stone) });
      else roads.push({ ...b, y: ROAD_Y - 0.008, color: asphalt });
    }
    for (const c of cornersOf(ctx, segments)) roads.push({ xz: Float64Array.of(c.x, c.z, c.x + c.ux * c.deep, c.z + c.uz * c.deep), halves: [0.05, c.chord / 2], width: c.chord, y: ROAD_Y - 0.008, color: asphalt }); // out to where the kerb goes round
    for (const b of bends(cycleEnds)) if (!onWalk(b.xz[2], b.xz[3])) roads.push({ ...b, ...rise.shape(b.xz, b.width), y: CYCLE_Y - 0.004, color: cycle });

    const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const others = { roads: { under: packRibbons(paths) }, paths: { over: packRibbons(roads) } }; // no two that touch at one height
    for (const [name, items] of [['roads', roads], ['paths', paths], ['rails', rails]]) {
      // On hills, terrain-drape.js makes the triangles, in a worker: here they would only be thrown away again.
      const g = ctx.terrain ? new THREE.BufferGeometry() : buildRibbons(items, ctx.heightAt, others[name]);
      if (ctx.terrain) g.userData.ribbons = { ...packRibbons(items), ...others[name] };
      const m = new THREE.Mesh(g, mat);
      m.receiveShadow = true;
      m.name = name;
      ctx.scene.add(m);
      items.length = 0; // or the functions of the streets above keep them all
    }

    // Bridges let the bike cross water (bridges.js has its own, exact rule).
    const bgrid = new Grid(40);
    for (const b of bridges) {
      let minx = Infinity, minz = Infinity, maxx = -Infinity, maxz = -Infinity;
      for (let i = 0; i < b.xz.length; i += 2) { minx = Math.min(minx, b.xz[i]); maxx = Math.max(maxx, b.xz[i]); minz = Math.min(minz, b.xz[i + 1]); maxz = Math.max(maxz, b.xz[i + 1]); }
      bgrid.insert(b, minx - 10, minz - 10, maxx + 10, maxz + 10);
    }
    if (!ctx.bridges) ctx.addPassRule((x, z, c) => {
      if (c.kind !== 'water') return false;
      for (const b of bgrid.at(x, z)) {
        const r = b.width / 2 + 1.5, p = b.xz;
        for (let i = 0; i < p.length - 2; i += 2) if (distSqToSegment(x, z, p[i], p[i + 1], p[i + 2], p[i + 3]) < r * r) return true;
      }
      return false;
    });
    ctx.stats.roadSegments = segments.length;
    ctx.stats.bridges = bridges.length;
  },
};

const WEDGE = 0.1; // m, turn x width of the street: at its edge the wedge is half of that wide, and 5 cm nobody sees
/**
 * The map cuts streets into parts, and each is drawn with square ends. Where the next part goes on at an angle that leaves
 * a wedge without asphalt on the outside of the bend: short ribbons [{ xz, width, stone: between two streets of setts }] around such corners.
 */
function bends(streets) { // each [line, width, stone, whole]. whole: paved from wall to wall, it needs no wedge and covers those of others
  const nodes = new Map(), out = [];
  for (const [p, width, stone, whole] of streets) for (const [a, b] of [[0, 2], [p.length - 2, p.length - 4]]) {
    const l = Math.hypot(p[b] - p[a], p[b + 1] - p[a + 1]);
    if (!l) continue;
    const key = Math.round(p[a] * 10) * 1e6 + Math.round(p[a + 1] * 10), arm = { x: p[a], z: p[a + 1], ux: (p[b] - p[a]) / l, uz: (p[b + 1] - p[a + 1]) / l, width, stone, whole };
    if (nodes.has(key)) nodes.get(key).push(arm); else nodes.set(key, [arm]);
  }
  for (const arms of nodes.values()) for (let i = 1; i < arms.length; i++) for (let j = 0; j < i; j++) {
    const a = arms[i], b = arms[j], cos = a.ux * b.ux + a.uz * b.uz, turn = Math.PI - Math.acos(Math.max(-1, Math.min(1, cos)));
    if (a.whole || b.whole || turn * Math.min(a.width, b.width) < WEDGE || turn > 1.8) continue;
    const ox = -(a.ux + b.ux), oz = -(a.uz + b.uz); // outwards; another street that leaves that way covers the wedge, but not a paved one that ends at their edge (see goesOn)
    const on = cos < STRAIGHT && !a.stone && !b.stone;
    if (arms.some((c) => c !== a && c !== b && !(on && (c.whole || c.stone)) && c.ux * ox + c.uz * oz > 0.3 * Math.hypot(ox, oz))) continue;
    const width = Math.min(a.width, b.width), l = width / 2 * Math.tan(turn / 2) + 0.3, s = 0.05 / Math.hypot(b.ux - a.ux, b.uz - a.uz);
    const mx = (b.ux - a.ux) * s, mz = (b.uz - a.uz) * s; // two half turns instead of one sharp corner
    out.push({ xz: Float64Array.of(a.x + a.ux * l, a.z + a.uz * l, a.x - mx, a.z - mz, a.x + mx, a.z + mz, a.x + b.ux * l, a.z + b.uz * l), width, stone: b.stone && a.stone });
  }
  return out;
}

const isCycleway = (seg) => seg.cls === 'cycleway';
const isStone = (seg) => !!(settStreet(seg.way) || carriagewayRed(seg.way)), isStoneStreet = (seg) => isStone(seg) && !DRIVEWAYS.has(seg.cls), isAsphalt = (seg) => KERBED.has(seg.cls) && !isStone(seg);
/** Street s without the ends that lie on a street of another kind, of setts or pavers or of asphalt, where they would show: they begin in its middle. Only as far as
 * this width of it lies there, and not at an end x, z where stays([x, z]) says so. round: a gap in the bend
 * between two of the other streets, within reach of both their ends, is theirs too. Null if nothing is left. */
function cutBack(ctx, s, line, w, other, stays = () => false, round = false) {
  const on = (x, z) => { // the filter hook visits every road around
    let hit = false, ends = 0;
    ctx.nearestRoad(x, z, 12, (seg) => {
      if (hit || seg.way === s || seg.bridge || PATHS.has(seg.cls) || !other(seg)) return false;
      hit = beside(seg.xz, seg.width / 2 - 0.05, x, z);
      if (round && !hit && beside(seg.xz, seg.width / 2 - 0.05, x, z, true)) ends++;
      return false;
    });
    return hit || ends > 1;
  };
  for (const end of [1, 2]) {
    if (s.e & end || stays(end === 1 ? line : line.slice(-2))) continue; // loose: it leads to no street
    const p = end === 1 ? line.slice() : backwards(line);
    let i = 0, from = 0, to = 0; // it leaves that street on piece i, between these shares of it
    const at = (k) => {
      const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], out = Math.max(0, w / 2 - 0.1) / Math.hypot(dx, dz);
      return (out ? [0, -out, out] : [0]).every((o) => on(p[i] + dx * k - dz * o, p[i + 1] + dz * k + dx * o));
    };
    for (; i + 3 < p.length; i += 2, from = 0) {
      const step = Math.min(1, 0.25 / Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]));
      for (to = step / 2; to < 1 && at(to); to += step) from = to;
      if (to < 1) break;
    }
    if (i + 3 >= p.length) return null;
    if (!i && !from) continue; // that street ends where it begins
    for (let k = 0; k < 5; k++) { const half = (from + to) / 2; if (at(half)) from = half; else to = half; }
    p[i] += (p[i + 2] - p[i]) * from; p[i + 1] += (p[i + 3] - p[i + 1]) * from;
    line = end === 1 ? p.slice(i) : backwards(p.slice(i));
  }
  return line;
}
/** Lays street s, w wide, only as far as its middle is not on a street of another kind (see cutBack), and once more whole, a little lower, for the corners that
 * the other one leaves open. One much narrower than s does not cut it: too much of s would lie beside it. */
function layCut(ctx, s, line, w, lay, other) {
  const paved = other === isAsphalt, clear = cutBack(ctx, s, line, 0, (seg) => other(seg) && seg.width > 0.7 * w, (at) => paved !== goesOn(ctx, at), paved);
  if (clear) lay(clear);
  if (clear === line) return;
  let walk = false;
  for (const [x, z] of [line, line.slice(-2)]) ctx.nearestRoad(x, z, 1, ({ xz, width, way }) => { walk ||= !!settStreet(way) && walkingOnly(way) && beside(xz, width / 2, x, z, true); return false; });
  lay(line, walk ? LOWEST : LOW);
}
/** Do two streets of asphalt meet at x, z more or less in one line? Then a paved one only joins them from the side, and ends at their edge. */
function goesOn(ctx, [x, z]) {
  const ways = [];
  ctx.nearestRoad(x, z, 1, ({ xz, way, cls }) => {
    if (isAsphalt({ way, cls })) for (const [i, j] of [[0, 2], [xz.length - 2, xz.length - 4]]) if (Math.hypot(xz[i] - x, xz[i + 1] - z) < 0.2) {
      const dx = xz[j] - xz[i], dz = xz[j + 1] - xz[i + 1], len = Math.hypot(dx, dz) || 1;
      ways.push([dx / len, dz / len]);
    }
    return false;
  });
  return ways.some(([ux, uz], k) => ways.slice(k + 1).some(([vx, vz]) => ux * vx + uz * vz < STRAIGHT));
}
/** Is x,z within r metres of the line, and not beyond its ends (but round them, if so asked)? Ribbons end square there. */
function beside(xz, r, x, z, round = false) {
  for (let i = 0; i + 3 < xz.length; i += 2) {
    const dx = xz[i + 2] - xz[i], dz = xz[i + 3] - xz[i + 1], u = (x - xz[i]) * dx + (z - xz[i + 1]) * dz;
    if ((round || ((i || u >= 0) && (i + 5 < xz.length || u <= dx * dx + dz * dz))) && distSqToSegment(x, z, xz[i], xz[i + 1], xz[i + 2], xz[i + 3]) < r * r) return true;
  }
  return false;
}
const backwards = (xz) => { const out = xz.slice(); for (let i = 0, j = xz.length - 2; j >= 0; i += 2, j -= 2) { out[i] = xz[j]; out[i + 1] = xz[j + 1]; } return out; };

const nowhere = () => null; // no square: a carriageway keeps its own stones across one
/** A colour for every piece of a pedestrian street: its setts follow the street, or the square it crosses. */
function laid(xz, squares, color, red = color.r) {
  return Array.from({ length: xz.length / 2 - 1 }, (_, k) => {
    const [ax, az, bx, bz] = xz.subarray(2 * k, 2 * k + 4), on = squares((ax + bx) / 2, (az + bz) / 2);
    if (on) return on;
    const c = color.clone();
    c.b = streetBlue(bx - ax, bz - az); c.r = red;
    return c;
  });
}

/**
 * A footpath: of what the map says (s.s, see pipeline/path_surfaces.py; 7 by eye, pipeline/seen_streets.py). Where it says nothing: slabs between houses, treads on steps,
 * and over grass asphalt if people have laid it, gravel if they have only walked it. Or a driveway, over a yard or over grass.
 * whole: the footpath that `line` is cut from, so that all of its parts are of the same.
 */
function footpath(ctx, line, width, y, kind = null, s = null, rise = null, onStone = null, whole = null) { // onStone(x, z): for a drive, where no soil lies beside it
  if (s && kind === null && gardenPath(s)) { kind = 4; line = curved(line); }
  if (s && kind === null && seminaryPath(s)) { kind = 6; line = curved(line); }
  if (s && kind === null && openWalk(s)) kind = 6;
  const even = (x, z) => (s ? pavedAt(ctx, x, z) > 0.5 : !!hard?.(x, z)); // no grass grows at its sides there
  const evenHere = (x, z, i) => { // or just beside it on both sides, where it fills the gap between two such grounds
    const dx = xz[i + 2] - xz[i], dz = xz[i + 3] - xz[i + 1], o = (width / 2 + 0.5) / (Math.hypot(dx, dz) || 1);
    return even(x, z) || (even(x - dz * o, z + dx * o) && even(x + dz * o, z - dx * o));
  };
  let smooth = kind === 2 ? line : rounded(line);
  const shaped = () => (rise && rise.shape(smooth, width)) || { xz: smooth };
  let { xz, lifts, slants } = shaped();
  const all = whole ?? xz, m = 2 * ((all.length / 2 - 1) >> 1);
  if (s?.s > 1) kind ??= { 2: 1, 7: 8 }[s.s] ?? 0; // 7: reddish asphalt, REDDISH in pipeline/seen_streets.py
  kind ??= pavedAt(ctx, (all[m] + all[m + 2]) / 2, (all[m + 1] + all[m + 3]) / 2) > 0.5 || (width < 4 && besideStreet(ctx, whole ?? line)) ? 1 : s && (s.s === 1 || s.c === 'footway') ? 3 : 0;
  if (!s || kind === 3) { smooth = cutAtEdges(smooth, even, 2); ({ xz, lifts, slants } = shaped()); } // its sides change there
  const n = xz.length / 2 - 1, colors = [];
  for (let i = 0; i < 2 * n; i += 2) {
    const x = (xz[i] + xz[i + 2]) / 2, z = (xz[i + 1] + xz[i + 3]) / 2, made = (!s || kind === 3) && evenHere(x, z, i) ? 9 : onStone?.(x, z) ? 1 : kind;
    colors.push(footpathColor(xz[i], xz[i + 1], xz[i + 2], xz[i + 3], width, made));
  }
  return { xz, ...(lifts && { lifts }), ...(slants && { slants }), width, y, colors, kind };
}

/** Cuts a footpath in two wherever a cycle path runs on across it, at the point of the map that they share there. Where they share none, or it runs along inside one, a piece of its own: [{ xz, on: does it lie on a cycle path? }]. */
function bikeCrossings(segments) {
  const grid = new Grid(10), near = (x, z, r) => grid.near(x, z, r).length > 0;
  const onBikes = (x, z, more = 0) => grid.at(x, z).some(([ax, az, bx, bz, half]) => distSqToSegment(x, z, ax, az, bx, bz) < (half + more) ** 2);
  const touches = ({ xz }) => xz.every((x, i) => i % 2 || onBikes(x, xz[i + 1], TOUCH));
  const ways = new Map(), key = (x, z) => `${Math.round(x * 10)},${Math.round(z * 10)}`; // how many ways a bike can go from there
  for (const s of segments) if (s.c === 'cycleway' && !s.br && !s.tu) for (let i = 0, { p } = s, half = roadWidth(s) / 2 - WELL_ON; i < p.length; i += 2) {
    const k = `${p[i]},${-p[i + 1]}`, [ax, az, bx, bz] = [p[i] / 10, -p[i + 1] / 10, p[i + 2] / 10, -p[i + 3] / 10];
    ways.set(k, (ways.get(k) ?? 0) + (i && i + 2 < p.length ? 2 : 1));
    if (i + 3 < p.length) grid.insert([ax, az, bx, bz, half], Math.min(ax, bx) - half - TOUCH, Math.min(az, bz) - half - TOUCH, Math.max(ax, bx) + half + TOUCH, Math.max(az, bz) + half + TOUCH);
  }
  return (xz) => {
    const out = [];
    let from = 0;
    for (let i = 2; i + 3 < xz.length; i += 2) if (ways.get(key(xz[i], xz[i + 1])) > 1) { out.push(xz.slice(from, i + 2)); from = i; }
    return (from ? [...out, xz.slice(from)] : [xz]).flatMap((part) => {
      const runs = splitRuns(finer(part, near), onBikes);
      for (let i = 1; i + 1 < runs.length; i++) runs[i].on ||= touches(runs[i]); // between two that lie on it: it only swings out to the edge
      return runs.some(({ xz: run, on }, i) => on && ((i && i < runs.length - 1) || lengthOf(run) > ALONG)) ? runs : [{ xz: part, on: false }]; // a mere end on one is for cutBack()
    });
  };
}

const lengthOf = (xz) => { let m = 0; for (let i = 0; i + 3 < xz.length; i += 2) m += Math.hypot(xz[i + 2] - xz[i], xz[i + 3] - xz[i + 1]); return m; };
/** Line xz with a point every half metre on the pieces that come near something. */
function finer(xz, near) {
  const out = [];
  for (let i = 0; i + 3 < xz.length; i += 2) {
    const dx = xz[i + 2] - xz[i], dz = xz[i + 3] - xz[i + 1], len = Math.hypot(dx, dz), n = near(xz[i] + dx / 2, xz[i + 1] + dz / 2, len / 2) ? Math.ceil(len / 0.5) || 1 : 1;
    for (let k = 0; k < n; k++) out.push(xz[i] + (dx * k) / n, xz[i + 1] + (dz * k) / n);
  }
  return out.length > xz.length - 2 ? Float64Array.from([...out, xz[xz.length - 2], xz[xz.length - 1]]) : xz;
}

const pieces = ({ xz, width }, kind) => Array.from({ length: xz.length / 2 - 1 }, (_, k) => footpathColor(...xz.subarray(2 * k, 2 * k + 4), width, kind));
/** One side of a divided path along xz, `width` m wide in all: off, w as in dividedPath(). Its edges and heights are those of the whole path there. */
function partOf(xz, lifts, slants, width, { off, w }) {
  const line = pooled(xz.length), across = (k, o) => lifts[2 * k + 1] + (lifts[2 * k] - lifts[2 * k + 1]) * (0.5 + o / width); // lifts: on the right, on the left
  for (let k = 0; 2 * k < xz.length; k++) { const [nx, nz] = miter(xz, k); const on = (slants?.[k] ?? 0) * off; line[2 * k] = xz[2 * k] + nx * off + nz * on; line[2 * k + 1] = xz[2 * k + 1] + nz * off - nx * on; }
  return { xz: line, width: w, ...(slants && { slants }), ...(lifts && { lifts: Array.from(lifts, (_, i) => across(i >> 1, off + (i % 2 ? -w : w) / 2)) }) };
}

/** The granite edging of a path, as a wider ribbon just below it: where paths meet, the gravel of one covers the stones of the other. */
function bed({ xz, width, y }) {
  const wide = width + 2 * EDGING, colors = [];
  for (let i = 0; i + 3 < xz.length; i += 2) colors.push(footpathColor(xz[i], xz[i + 1], xz[i + 2], xz[i + 3], wide, 5));
  return { xz, width: wide, y: y - 0.012, colors };
}

/**
 * Between the asphalt of a highway and the grass lies a strip of gravel, as far as the guard rail: on either side a ribbon of it
 * that begins under the edge of the road, where the ground beside is not paved. halves: half the width of the road at every point.
 */
function verge(ctx, line, width, halves, paths) {
  if (!ctx.terrain) return;
  const n = line.length / 2;
  for (const side of [-1, 1]) {
    const xz = offset(line, (k) => side * ((halves?.[k] ?? width / 2) + VERGE - VERGE_W / 2)), out = side * (VERGE_W / 2 + 0.4);
    const grass = (k) => {
      const x = xz[2 * k], z = xz[2 * k + 1], dx = xz[2 * k + 2] - x, dz = xz[2 * k + 3] - z, l = Math.hypot(dx, dz) || 1;
      const px = x + dx / 2 - (dz / l) * out, pz = z + dz / 2 + (dx / l) * out;
      return pavedAt(ctx, px, pz) < 0.5 && !hard(px, pz);
    };
    for (let k = 0; k + 1 < n; k++) {
      if (!grass(k)) continue;
      const from = k, colors = [];
      do colors.push(footpathColor(xz[2 * k], xz[2 * k + 1], xz[2 * k + 2], xz[2 * k + 3], VERGE_W, 7)); while (++k + 1 < n && grass(k));
      paths.push({ xz: xz.subarray(2 * from, 2 * k + 2), width: VERGE_W, y: VERGE_Y, colors });
    }
  }
}
const VERGE = 0.8, VERGE_W = 1.5, VERGE_Y = 0.07; // m beyond the asphalt, m in all, m up: lower than cycleways and paths

/** A drive that stops just short of a house goes on to its wall. ends: the loose ones, 1 the first, 2 the last, 3 both. */
function toTheDoor(ctx, p, ends) {
  for (const end of [1, 2]) {
    if (!(ends & end)) continue;
    const i = end === 1 ? 0 : p.length - 2, j = end === 1 ? 2 : i - 2, l = Math.hypot(p[i] - p[j], p[i + 1] - p[j + 1]);
    if (l < 0.5) continue;
    const ux = (p[i] - p[j]) / l, uz = (p[i + 1] - p[j + 1]) / l;
    for (let d = 0.5; d <= DOOR; d += 0.5) {
      const hit = ctx.blockedAt(p[i] + ux * d, p[i + 1] + uz * d);
      if (!hit) continue;
      if (hit.kind === 'building') { p[i] += ux * (d + 0.7); p[i + 1] += uz * (d + 0.7); } // a little inside: walls are seldom square to it
      break;
    }
  }
  return p;
}
const DOOR = 8; // m

const FLAT = 0.02; // m that the ground at the end of a drive may lie above or below the middle between two points up to 2 m away
/** Where a drive ends on grass, cars that turn have worn a rim of gravel around the end. */
function trodden(ctx, p, end, width, paths) {
  const i = end === 1 ? 0 : p.length - 2, j = end === 1 ? 2 : i - 2, x = p[i], z = p[i + 1], l = Math.hypot(x - p[j], z - p[j + 1]);
  if (l < 3 || ctx.blockedAt(x, z) || !(pavedAt(ctx, x, z) < 0.5)) return;
  // Not where asphalt goes on beside its end, nor on bumpy ground, which would come up through the drive.
  if ([[1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].some(([dx, dz]) => hard?.(x + dx, z + dz))) return;
  for (const [dx, dz] of [[1, 0], [0, 1], [0.7, 0.7], [0.7, -0.7]]) for (const d of [1, 2]) {
    if (Math.abs((ctx.heightAt(x + d * dx, z + d * dz) + ctx.heightAt(x - d * dx, z - d * dz)) / 2 - ctx.heightAt(x, z)) > FLAT) return;
  }
  // Never quite in line with the drive, and more to one side: turning cars are not that neat.
  const odd = (k) => { const s = Math.sin(x * 12.9898 * k + z * 78.233) * 43758.5; return s - Math.floor(s) - 0.5; };
  const a = Math.atan2(z - p[j + 1], x - p[j]) + 0.5 * odd(1), ux = Math.cos(a), uz = Math.sin(a), side = 0.9 * odd(2), back = Math.min(2.6 + 2 * odd(3), l), on = 0.5 + odd(4);
  const mx = x - uz * side, mz = z + ux * side, line = new Float64Array([mx - ux * back, mz - uz * back, mx + ux * on, mz + uz * on]);
  paths.push({ xz: line, width: width + 0.9, y: PATH_Y, color: footpathColor(...line, width + 0.9, 0), tips: 3 });
}

/** Does most of a line run within 4 m of a street, as a pavement does? Asked at a quarter, half and three quarters. */
function besideStreet(ctx, p) {
  const n = p.length / 2 - 1;
  let near = 0, far = 0;
  for (const f of [0.25, 0.5, 0.75]) {
    const i = Math.min(n - 1, Math.floor(f * n)), t = f * n - i, x = p[2 * i] * (1 - t) + p[2 * i + 2] * t, z = p[2 * i + 1] * (1 - t) + p[2 * i + 3] * t;
    const q = ctx.nearestRoad(x, z, 11, isStreet);
    if (q && q.dist < q.seg.width / 2 + 4 ? ++near > 1 : ++far > 1) break;
  }
  return near > 1;
}
const isStreet = (s) => ROAD_WIDTH[s.cls] >= 6;

/** Line p as a gentle curve through the same points; its sharp corners stay. */
function curved(p) {
  const n = p.length / 2, ring = n > 3 && Math.hypot(p[0] - p[2 * n - 2], p[1] - p[2 * n - 1]) < 0.1, out = [];
  if (n < 3) return p;
  const way = (i) => { // at point i, per metre; none at a sharp corner
    const a = i > 0 ? i - 1 : ring ? n - 2 : -1, b = i < n - 1 ? i + 1 : ring ? 1 : -1;
    if (a < 0 || b < 0) return null;
    const ux = p[2 * i] - p[2 * a], uz = p[2 * i + 1] - p[2 * a + 1], vx = p[2 * b] - p[2 * i], vz = p[2 * b + 1] - p[2 * i + 1], u = Math.hypot(ux, uz) || 1, v = Math.hypot(vx, vz) || 1;
    if (ux * vx + uz * vz < 0.6 * u * v) return null;
    const x = ux / u + vx / v, z = uz / u + vz / v, l = Math.hypot(x, z);
    return [x / l, z / l];
  };
  for (let i = 0; i + 1 < n; i++) {
    const ax = p[2 * i], az = p[2 * i + 1], bx = p[2 * i + 2], bz = p[2 * i + 3], L = Math.hypot(bx - ax, bz - az), straight = [(bx - ax) / (L || 1), (bz - az) / (L || 1)];
    const s = way(i) ?? straight, e = way(i + 1) ?? straight, steps = L < 3 || s[0] * e[0] + s[1] * e[1] > 0.996 ? 1 : Math.min(6, Math.ceil(L / 2));
    for (let k = 0; k < steps; k++) {
      const t = k / steps, t2 = t * t, t3 = t2 * t, h = 2 * t3 - 3 * t2 + 1, m = (t3 - 2 * t2 + t) * L, q = (t3 - t2) * L;
      out.push(h * ax + m * s[0] + (1 - h) * bx + q * e[0], h * az + m * s[1] + (1 - h) * bz + q * e[1]);
    }
  }
  out.push(p[2 * n - 2], p[2 * n - 1]);
  return Float64Array.from(out);
}

/** Rounds the sharp corners (more than 35 degrees) of a line. */
function rounded(p) {
  let n = 0; // numbers written; most lines have no such corner
  for (let i = 2; i < p.length - 2; i += 2) {
    const x = p[i], z = p[i + 1], ax = p[i - 2] - x, az = p[i - 1] - z, bx = p[i + 2] - x, bz = p[i + 3] - z;
    const la = Math.sqrt(ax * ax + az * az), lb = Math.sqrt(bx * bx + bz * bz), r = Math.min(2.5, 0.45 * la, 0.45 * lb);
    if (r < 0.4 || ax * bx + az * bz < -0.82 * la * lb) { if (n) { bent[n++] = x; bent[n++] = z; } continue; }
    if (!n) {
      if (bent.length < 3 * p.length) bent = new Float64Array(6 * p.length);
      for (; n < i; n++) bent[n] = p[n];
    }
    const a = r / la, b = r / lb;
    bent[n++] = x + ax * a; bent[n++] = z + az * a;
    bent[n++] = x + 0.25 * (ax * a + bx * b); bent[n++] = z + 0.25 * (az * a + bz * b);
    bent[n++] = x + bx * b; bent[n++] = z + bz * b;
  }
  if (!n) return p;
  bent[n++] = p[p.length - 2]; bent[n++] = p[p.length - 1];
  const out = pooled(n);
  for (let i = 0; i < n; i++) out[i] = bent[i];
  return out;
}
let bent = new Float64Array(1024);

/** How paved the ground is, 0 to 1. The terrain's map is coarse and knows nothing of fields of asphalt (landuse `asphalt`) and car parks. */
const pavedAt = (ctx, x, z) => (hard?.(x, z) ? 1 : ctx.terrain?.pavedAt(x, z));
let hard = null; // fn(x, z): is this on one? Set in init

/** Returns fn(x, z): the colour of the paved square at this point, or null. */
function indexSquares(landuse, color, classes = ['plaza', 'pedestrian', 'gravel']) {
  const grid = new Grid(40);
  for (const l of landuse) {
    if (!classes.includes(l.c)) continue;
    const rings = l.r.map(flatToXZArray), b = ringBounds(rings[0]);
    const c = color.clone();
    if (l.c === 'gravel') c.set(COLORS.gravel);
    else { c.b = squareBlue(rings[0]); c.r = squareRed(rings[0], c.r); }
    grid.insert({ rings, color: c }, b.minx, b.minz, b.maxx, b.maxz);
  }
  return (x, z) => grid.at(x, z).find(({ rings }) => pointInRing(x, z, rings[0]) && !rings.slice(1).some((hole) => pointInRing(x, z, hole)))?.color ?? null;
}

/** Extra points in the long stretches of a line on which test(x, z) changes, so that splitRuns() cuts them within half a step (m) of the edge. */
function cutAtEdges(xz, test, step = 3) {
  let out = null, on; // on: the answer at this corner, where the last stretch has asked for it
  for (let i = 0; i + 3 < xz.length; i += 2) {
    const ax = xz[i], az = xz[i + 1], dx = xz[i + 2] - ax, dz = xz[i + 3] - az, len = Math.hypot(dx, dz);
    if (len <= 2 * step) { out?.push(ax, az); on = undefined; continue; }
    if (on === undefined) on = test(ax, az);
    const next = test(ax + dx, az + dz);
    if (next !== on || test(ax + dx / 2, az + dz / 2) !== on) {
      out ??= [...xz.subarray(0, i)];
      const n = Math.ceil(len / step);
      for (let k = 0; k < n; k++) out.push(ax + (dx * k) / n, az + (dz * k) / n);
    } else out?.push(ax, az);
    on = next;
  }
  return out ? Float64Array.from([...out, xz[xz.length - 2], xz[xz.length - 1]]) : xz;
}

/** Cuts a polyline where test(x, z), taken at the middle of each piece, changes. */
function splitRuns(xz, test) {
  const runs = [];
  let start = 0, on;
  for (let i = 0; i + 3 < xz.length; i += 2) {
    const t = test((xz[i] + xz[i + 2]) / 2, (xz[i + 1] + xz[i + 3]) / 2);
    if (on !== undefined && t !== on) { runs.push({ xz: xz.slice(start, i + 2), on }); start = i; }
    on = t;
  }
  if (on !== undefined) runs.push({ xz: start ? xz.slice(start) : xz, on });
  return runs;
}

/** The cut lies up to 3 m before the edge of a gravel yard, in which no path is drawn. In Trädgårdsföreningen, where both are of one stone, the paths get that last piece back. */
function upToYard(runs, test) {
  const out = [], bare = ({ xz }, i) => !test(xz[i], xz[i + 1]);
  let tip = null; // the last piece of the yard before this run
  for (const run of runs) {
    const { xz, on } = run, n = xz.length;
    if (!(on?.r > 0.75 && inGarden(xz[0], xz[1]))) {
      out.push(tip && !on ? { xz: Float64Array.from([...tip, ...xz]), on } : run);
      tip = null;
      continue;
    }
    const before = out[out.length - 1];
    if (bare(run, 0)) {
      if (before && !before.on) before.xz = Float64Array.from([...before.xz, xz[2], xz[3]]);
      else out.push({ xz: xz.slice(0, 4), on: null });
    }
    out.push(run);
    if (bare(run, n - 2) && !(n === 4 && bare(run, 0))) tip = [xz[n - 4], xz[n - 3]];
    if (tip && run === runs[runs.length - 1]) out.push({ xz: xz.slice(n - 4), on: null });
  }
  return out;
}

function offset(xz, d) {
  const n = xz.length / 2, out = pooled(xz.length);
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1);
    const dx = xz[2 * b] - xz[2 * a], dz = xz[2 * b + 1] - xz[2 * a + 1];
    const l = Math.hypot(dx, dz) || 1, m = typeof d === 'number' ? d : d(i);
    out[2 * i] = xz[2 * i] - (dz / l) * m;
    out[2 * i + 1] = xz[2 * i + 1] + (dx / l) * m;
  }
  return out;
}
