// Highways and railways that go underground: the road or track sinks into a cutting between concrete walls and enters the tunnel through a
// portal. The first stretch of the tunnel is there too, lit by lamps, and gets dark towards its end.
// Runs after bridges.js and before roads.js, and joins in where decks do: a sunk road is a deck below the ground. Cars,
// bike and camera ask ctx.heightAt(x, z, y) and ctx.bridges as before. terrain-trenches.js opens the ground above.
import { buildRibbons } from '../core/geo.js';
import { linesOf as linesRight } from '../core/road-width.js';
import { RAIL_COLOURS, railStrips } from '../core/rail-look.js';
import { findTrenches } from '../core/trenches.js';
import { Soup, stoneMaterial } from './bridges.js';
import { CYCLE_Y, ROAD_Y } from './roads.js';
import { CLEAR } from '../core/tall-fog.js';
import { HEADROOM, STREET_HEADROOM } from '../core/underpasses.js';
import { tunnelLook, SKIN } from '../core/tunnel-look.js';

/** The painted lines of a street, counted to the left as everything is here. */
const linesOf = (s) => linesRight(s).map((l) => ({ ...l, off: -l.off }));
const WALL = 0.35, PARAPET = 0.95;   // m: thickness of the walls, and how high they stand above the ground
const CEILING = 4.75, OVER_TRACK = 5.9; // m above the road; above a track, with room for its wire
const STOP = 8;                      // m before the drawn end of a tunnel, where the bike has to turn round
const LAMP = 8;                      // m between the lamps
const PLINTH = 0.85, PANELS = 3.1;   // m, where the pale panels on the walls of a tunnel begin and end
const IN = { road: '#4a4a4c', line: '#d9d9d2', panel: '#cdc9bc', concrete: '#7d7a72', ceiling: '#55534e', bed: '#4f4a43', ...RAIL_COLOURS };
const SKINS = { road: SKIN.road, line: SKIN.paint, panel: SKIN.panel, concrete: SKIN.wall, ceiling: SKIN.ceiling, bed: SKIN.bed, rust: SKIN.paint, rail: SKIN.paint, siding: SKIN.paint };
/** m from the floor of a run to its ceiling. */
const high = (run) => (run.rail ? OVER_TRACK : run.path ? HEADROOM : run.street ? STREET_HEADROOM : CEILING);
/** How high its surface lies above its floor: a path goes on outside as high as it is there. */
const lift = (run) => (run.path ? CYCLE_Y : ROAD_Y);
/** How well a tunnel is lit d m from its mouth (negative). The drawn part ends in the dark. */
const light = (d) => Math.min(1, Math.max(0, (d + 57) / 30)) * 0.85;

export default {
  name: 'tunnel-mouths',
  order: 19,
  async init(ctx) {
    if (!ctx.terrain || !ctx.bridges) return;
    const { THREE } = ctx, { segments } = await ctx.load('roads'), t0 = performance.now(), { bridges } = ctx, ground = ctx.groundAt;
    const T = findTrenches(segments, { ground, owns: bridges.owns, stop: (s) => bridges.owns(s) && bridges.onGround(s).length === 0, wet: bridges.inWater, trams: ctx.tramTubes });
    if (!T.runs.length) return;

    // ---------- The rest of the city.
    const { heightAt } = ctx, { owns, onGround, deckAt, heightOn, trackAt } = bridges;
    // Inside the tunnel only for those already down there: above it is a street, a park or a house. What stands still asks
    // without a height and gets the ground: nothing that belongs beside the cutting may slide into it.
    const sunkAt = (x, z, y, but, wider) => T.at(x, z, y !== undefined && y < ground(x, z) - 2, but, wider);
    const rider = () => ctx.mode === 'ride' && ctx.player ? ctx.player.position : null;
    // The camera of a rider in a tunnel may swing out beside it for a moment: not up onto the hill.
    const beside = (x, z, y) => { const p = rider(), q = p && y === p.y && y < ground(x, z) - 2 ? sunkAt(p.x, p.z, y) : null; return q?.run.tube ? q : null; };
    ctx.heightAt = (x, z, y) => {
      const q = y === undefined ? null : sunkAt(x, z, y) ?? beside(x, z, y);
      if (!q) return heightAt(x, z, y);
      const over = y > q.base + 2.5 ? deckAt(x, z, y) : null; // a bridge across the cutting
      return over ? over.y : q.y;
    };
    Object.assign(bridges, {
      owns: (s) => !!s.sunk || owns(s),
      onGround: (s) => (s.sunk ? [] : onGround(s)),
      /** How high the surface of a sunk road or path lies above its floor, for whoever is down there at height y; undefined: nobody is. */
      sunkUnder: (x, z, y) => { const q = y < ground(x, z) + 0.01 ? sunkAt(x, z, y) : null; return q && Math.abs(y - q.y) < 1 ? lift(q.run) : undefined; },
      heightOn: (s, x, z, within) => (s.sunk ? T.on(s, x, z) + ROAD_Y : heightOn(s, x, z, within)),
      trackAt: (cls, x, z, reach) => {
        const q = cls === 'standard_gauge' && reach === undefined ? T.at(x, z) : null;
        return q?.run.rail ? q.y : trackAt(cls, x, z, reach);
      },
      deckAt: (x, z, y, skip) => {
        const deck = deckAt(x, z, y, skip), q = y === undefined ? null : sunkAt(x, z, y);
        return !q || (deck && !(y < q.base + 2.5)) ? deck : { y: q.y + lift(q.run), piece: { a: { h: q.y - q.base }, d: { sunk: true, hw: q.hw } } };
      },
    });
    ctx.addRoof((x, z) => {
      const p = rider();
      if (!p || p.y > ground(x, z) - 1) return null;
      const q = T.at(x, z, true);
      return q && q.d < 0 ? { under: q.y + high(q.run), top: q.base } : null;
    });

    const { points } = await ctx.load('furniture');
    for (const kind in points) points[kind] = clearOut(points[kind], T, kind === 'street_lamp');

    // ---------- Walls, portals, tunnels.
    const soup = new Soup(THREE), rails = new Soup(THREE), lamps = [], walls = [], inner = baked(THREE);
    const roads = [], lines = [];
    const asphalt = new THREE.Color('#4b4e53'), paint = new THREE.Color('#d9d9d2');
    for (const run of T.runs) {
      const { pts, s } = run, top = high(run);
      let m = 0;
      if (run.rail) track(run);
      for (let i = 0; i + 1 < pts.length; i++) {
        const a = pts[i], b = pts[i + 1], inside = (a.d + b.d) / 2 < 0;
        for (const side of [-1, 1]) wall(run, a, b, side, inside);
        if (!inside) continue;
        const l = Math.hypot(b.x - a.x, b.z - a.z), n = a.hw, o = b.hw;
        inner.strip(a, b, n, o, -n, -o, top, IN.ceiling);
        inner.strip(a, b, n, o, -n, -o, lift(run), run.rail ? IN.bed : IN.road);
        if (run.rail) railStrips((r, half, up, c) => inner.strip(a, b, r + half, r + half, r - half, r - half, ROAD_Y + 0.13 + up, IN[c]));
        for (const { off, w, dash, gap } of linesOf(s)) if (!gap || Math.floor((m + l / 2) / (dash + gap)) !== Math.floor((m - l / 2) / (dash + gap))) {
          const side = gap ? 0 : Math.sign(off), p = off + side * (a.hw - run.hw), q = off + side * (b.hw - run.hw);
          inner.strip(a, b, p + w / 2, q + w / 2, p - w / 2, q - w / 2, lift(run) + 0.02, IN.line);
        }
        const under = Math.max(Math.floor(a.d / LAMP), Math.floor(b.d / LAMP)) * LAMP; // tunnel-look.js lights the walls at the same places
        if (Math.floor(a.d / LAMP) !== Math.floor(b.d / LAMP) && light(under) > 0.02) for (const side of [-0.45, 0.45]) lamps.push([a, b, (under - a.d) / (b.d - a.d), side, light(under), top]);
        m += l;
      }
      roads.push(run);
      for (const p of pts) if (p.end) inner.quad(at(p, p.hw, p.y), at(p, -p.hw, p.y), at(p, -p.hw, p.y + top), at(p, p.hw, p.y + top), 0, 0, IN.road);
      if (s.c !== 'tram') for (let i = 0; i + 1 < pts.length; i++) { // the portal, wherever a piece passes from outside to inside; the trams' are in tram-portals.js
        const a = pts[i], b = pts[i + 1];
        if ((a.d < 0) === (b.d < 0) && !(a.d === 0 && !run.tube && i === 0) && !(b.d === 0 && !run.tube && i + 2 === pts.length)) continue;
        portal(run, a.d === 0 ? a : b.d === 0 ? b : Math.abs(a.d) < Math.abs(b.d) ? a : b);
      }
    }
    /** Rails in the open cutting. track-beds.js lays the ballast, as it does on bridges, which count sideways from the other side. */
    function track({ pts, tube }) {
      if (tube) return;
      let s = 0;
      const bed = pts.map((p, i) => ({ x: p.x, z: p.z, nx: -p.nx, nz: -p.nz, y: p.y + ROAD_Y, s: i ? (s += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z)) : 0, piece: { l: p.hw, r: p.hw, gapL: 1, gapR: 1 } }));
      for (let i = 0; i + 1 < bed.length; i++) railStrips((o, half, up, c) => rails.strip(bed[i], bed[i + 1], o + half, o - half, 0.13 + up, c));
      bridges.railways?.push(bed);
    }
    function at(p, o, y) { return [p.x + p.nx * o, y, p.z + p.nz * o]; }

    function wall(run, a, b, side, inside) {
      if (inside) {
        const y = (a.y + b.y) / 2, next = beyond(run, between(a, b, 0.5), side, true);
        const top = high(run);
        if (next && Math.abs(next.y - y) < 1) { step(run, a, b, side, next); return; }
        const l = light(a.d), m = light(b.d), o = a.hw * side, q = b.hw * side; // pale panels to above a car's roof, bare concrete higher up
        const face = (y0, y1, colour) => inner.quad(at(a, o, a.y + y0), at(b, q, b.y + y0), at(b, q, b.y + y1), at(a, o, a.y + y1), l, m, colour, [a.d, o, y0], [b.d, q, y0], [b.d, q, y1], [a.d, o, y1]);
        if (run.rail || run.path || run.street) face(0, top, IN.concrete);
        else { face(0, PLINTH, IN.concrete); face(PLINTH, PANELS, IN.panel); face(PANELS, top, IN.concrete); }
        walls.push([a, b, side, false, undefined, Math.min(CEILING, top)]);
        return;
      }
      // Where the edge of the road beside it crosses this one, the wall ends right there, not at the next sample.
      const free = (t) => !opens(run, between(a, b, t), side), tight = (t) => gap(run, between(a, b, t), side) < WALL;
      const cuts = [0, ...turns(free), ...turns(tight), 1].sort((p, q) => p - q);
      // A sliver of wall with the open road before and behind it is a post in the way: in a bend a hand's breadth belongs to neither stretch of that road.
      const hand = 0.5 / Math.hypot(b.x - a.x, b.z - a.z), post = (t, u) => u - t < hand && !free(t - hand) && !free(u + hand);
      for (let i = 0; i + 1 < cuts.length; i++) {
        const [t, u] = [cuts[i], cuts[i + 1]], from = t ? between(a, b, t) : a, to = u < 1 ? between(a, b, u) : b;
        if (u - t <= 0.01) continue;
        if (!post(t, u) && free(Math.min(0.98, Math.max(0.02, (t + u) / 2)))) openWall(run, from, to, side);
        else if (run.path) sill(run, from, to, side);
      }
    }
    /** Below a path that comes in from the side and has climbed already: one would see through under it. */
    function sill(run, a, b, side) {
      const next = beyond(run, between(a, b, 0.5), side);
      if (!next?.run.path || !joins(run, between(a, b, 0.5), next)) return;
      const [ya, yb] = [a, b].map((p) => { const q = beyond(run, p, side); return Math.max(p.y - 0.1, (q?.run === next.run ? q : next).y - 0.02); });
      soup.quad(...at(a, a.hw * side, a.y - 0.1), ...at(b, b.hw * side, b.y - 0.1), ...at(b, b.hw * side, yb), ...at(a, a.hw * side, ya), 'concrete');
    }
    /** Two tunnels side by side in one hall, but not level: a low wall along the higher floor of a path beside a street, as outside, and a face up to the higher ceiling. */
    function step(run, a, b, side, next) {
      const level = lift(run), other = [a, b].map((p) => (beyond(run, p, side, true) ?? next)), [na, nb] = other.map((q, i) => q.y - [a, b][i].y), up = lift(next.run) - level, kerb = run.street && next.run.path && Math.min(na, nb) > 0.3 ? 0.6 : 0, roof = high(next.run), top = high(run);
      const face = (a0, a1, b0, b1, o = 0, i = 0) => { if (Math.max(a1 - a0, b1 - b0) + i > 0.03) { const corners = [[a, o, a0], [b, o, b0], [b, o + i, Math.max(b0, b1)], [a, o + i, Math.max(a0, a1)]]; inner.quad(...corners.map(([p, off, y]) => at(p, (p.hw + off) * side, p.y + y)), light(a.d), light(b.d), IN.concrete, ...corners.map(([p, off, y]) => [p.d, (p.hw + off) * side, y])); } };
      face(level, level + na + up + kerb, level, level + nb + up + kerb);
      face(Math.min(top, na + roof), top, Math.min(top, nb + roof), top);
      if (!kerb) return;
      const ta = level + na + up + kerb, tb = level + nb + up + kerb;
      face(ta, ta, tb, tb, 0, WALL); // its top, and the side towards the path
      face(ta - kerb - 0.1, ta, tb - kerb - 0.1, tb, WALL);
      walls.push([a, b, side, false, undefined, Math.min(CEILING, top)]);
    }
    /** At which shares between 0 and 1 does yes(t) change its answer? Looks at both ends and the middle. */
    function turns(yes) {
      const all = [0.02, 0.5, 0.98].map(yes), out = [];
      for (const i of [0, 1]) if (all[i] !== all[i + 1]) {
        let [lo, hi] = i ? [0.5, 0.98] : [0.02, 0.5];
        for (let n = 0; n < 6; n++) { const m = (lo + hi) / 2; if (yes(m) === all[i]) lo = m; else hi = m; }
        out.push((lo + hi) / 2);
      }
      return out;
    }
    /** How thick the wall at p can be: where two roads part it fills the wedge between them and stands in neither. */
    function gap(run, p, side) {
      const o = (p.hw + WALL) * side, q = T.at(p.x + p.nx * o, p.z + p.nz * o, false, run, 0, false);
      return q ? Math.max(0.02, WALL - (q.hw - q.off)) : WALL;
    }
    /** The place at a share t of the way from sample a to b. */
    function between(a, b, t) {
      const q = {};
      for (const k of ['x', 'z', 'nx', 'nz', 'hw', 'y', 'base', 'depth', 'd']) q[k] = a[k] + (b[k] - a[k]) * t;
      return q;
    }
    /** The sunk road just past the edge at p, if any. Two tracks with measured heights (`fl`) go on into open ground, one of them a little earlier: no stub of wall between them there. */
    function beyond(run, p, side, inside = false, reach = 0.05) { return T.at(p.x + p.nx * (p.hw + reach) * side, p.z + p.nz * (p.hw + reach) * side, inside, run, 0, !!run.s.fl); }
    /** The same for an open stretch. Where a street and the path beside it go under a road at a slant, one of them is in the tunnel already where the other is not yet, and their edges may be a hand apart. */
    function besideOpen(run, p, side) {
      const next = beyond(run, p, side);
      if (next || !(run.street || run.path)) return next;
      const near = (q) => q && (q.run.street || q.run.path) && Math.abs(q.y - p.y) < 1;
      return [beyond(run, p, side, true), beyond(run, p, side, false, WALL), beyond(run, p, side, true, WALL)].find(near) ?? null;
    }
    /** Does that path come in from the side? Then it has climbed from the middle of this one already. */
    function joins(run, p, next) { return !!run.path && !!next.run.path && Math.abs(next.nx * p.nx + next.nz * p.nz) < 0.5; }
    /** No wall here: open towards the road beside it, or held up by its own wall, or towards a street on the ground. */
    function opens(run, p, side) {
      const next = besideOpen(run, p, side);
      if (next) return next.y - p.y < (joins(run, p, next) ? 0.9 : 0.3);
      const tube = p.d < 1 && beyond(run, p, side, true); // right at the mouth: the tunnel may be wider than this road
      return tube && Math.abs(tube.y - p.y) < 1 ? true : !run.rail && p.depth < 0.3 && T.level(p.x + p.nx * (p.hw + 0.05) * side, p.z + p.nz * (p.hw + 0.05) * side, -0.3);
    }
    function openWall(run, a, b, side) {
      const next = besideOpen(run, between(a, b, 0.5), side), beside = next && [a, b].map((p) => { const q = besideOpen(run, p, side); return q?.run === next.run ? q.y : next.y; }); // how high that road lies at either end
      // Out of the ground it grows with the depth, from a kerb to a parapet.
      const rise = (q) => PARAPET * Math.min(1, Math.max(0, (q.base - q.y - 0.25) / 0.5)), top = (q) => (next ? Math.max(q.y, beside[q === a ? 0 : 1] + 0.6) : q.base + 0.06 + rise(q));
      const face = (o, y0, y1) => {
        soup.quad(...at(a, o(a), y0(a)), ...at(b, o(b), y0(b)), ...at(b, o(b), y1(b)), ...at(a, o(a), y1(a)), 'concrete');
        soup.below(y1(a) - y0(a), y1(b) - y0(b));
      };
      const near = (q) => q.hw * side, outer = (q) => (q.hw + (next ? WALL : gap(run, q, side))) * side;
      face(near, (q) => q.y - 0.1, top);
      face(outer, (q) => (next ? beside[q === a ? 0 : 1] : q.base) - 0.8, top);
      soup.quad(...at(a, near(a), top(a)), ...at(b, near(b), top(b)), ...at(b, outer(b), top(b)), ...at(a, outer(a), top(a)), 'concrete');
      if (next) for (const [q, low] of [[a, beside[0]], [b, beside[1]]]) soup.quad(...at(q, near(q), low - 0.8), ...at(q, outer(q), low - 0.8), ...at(q, outer(q), top(q)), ...at(q, near(q), top(q)), 'concrete'); // it may begin in the open
      if (Math.max(a.base - a.y, b.base - b.y) > 0.5) walls.push([a, b, side, true]);
    }

    /** The front of the tunnel: a beam across the road, up to a parapet, and as deep as a bridge is wide. */
    function portal(run, p) {
      const w = p.hw + WALL, back = 0.5, out = run.pts[0] === p || run.pts[0].d < run.pts[run.pts.length - 1].d ? 1 : -1;
      const fx = p.nz * -out, fz = p.nx * out; // towards the tunnel, or away from it: the beam is as thick both ways
      const y0 = p.y + high(run) - 0.02, y1 = p.base + PARAPET + 0.12, c = (o, f, y) => [p.x + p.nx * o + fx * f, y, p.z + p.nz * o + fz * f];
      const box = (o0, o1, lo, hi, f0, f1) => {
        for (const f of [f0, f1]) soup.quad(...c(o0, f, lo), ...c(o1, f, lo), ...c(o1, f, hi), ...c(o0, f, hi), 'concrete');
        for (const o of [o0, o1]) soup.quad(...c(o, f0, lo), ...c(o, f1, lo), ...c(o, f1, hi), ...c(o, f0, hi), 'concrete');
        soup.quad(...c(o0, f0, hi), ...c(o1, f0, hi), ...c(o1, f1, hi), ...c(o0, f1, hi), 'concrete');
        soup.quad(...c(o0, f0, lo), ...c(o1, f0, lo), ...c(o1, f1, lo), ...c(o0, f1, lo), 'concrete');
      };
      box(-w, w, y0, y1 - 0.14, -back, back);
      // The floor inside dips under the road outside, whose edges lie a little lower: one would see through between them.
      if (run.street) inner.quad(c(-p.hw, 0, p.y + lift(run)), c(p.hw, 0, p.y + lift(run)), c(p.hw, -0.3, p.y + lift(run) - 0.3), c(-p.hw, -0.3, p.y + lift(run) - 0.3), light(0), light(0), IN.road);
      box(-w - 0.06, w + 0.06, y1 - 0.14, y1, -back - 0.06, back + 0.06);
      walls.push([{ ...p, x: p.x + p.nx * w, z: p.z + p.nz * w, hw: 0 }, { ...p, x: p.x - p.nx * w, z: p.z - p.nz * w, hw: 0 }, 1, true, p.base]);
    }

    // ---------- Meshes.
    const group = new THREE.Group(), stone = stoneMaterial(ctx, true);
    group.name = 'tunnel-mouths';
    ctx.scene.add(group);
    const mesh = (name, geometry, material) => { const m = new THREE.Mesh(geometry, material); m.name = name; m.receiveShadow = true; m.userData.maxDist = CLEAR - 100; group.add(m); return m; };
    mesh('tunnel-walls', soup.geometry(), stone).castShadow = true;
    if (rails.n) mesh('sunk-rails', rails.geometry(), stone);
    mesh('tunnel-inside', inner.geometry(), tunnelLook(ctx, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), LAMP)).castShadow = true; // lamps burn day and night

    // The road is made like the streets, so that it goes on without a seam, at the height of the run it belongs to.
    const ribbons = (items) => {
      const parts = items.filter(({ run }) => !run.tube).map(({ run, off = 0, w, y, color, pts = run.pts, room, side = 0 }) => { // room: from its edge to the wall, instead of w. side: which edge it follows where the road grows wider
        const middle = (p) => off + side * (p.hw - run.hw), xz = new Float64Array(pts.length * 2);
        pts.forEach((p, i) => { xz[2 * i] = p.x; xz[2 * i + 1] = p.z; });
        const g = buildRibbons([{ xz, width: 1, y: 0, color }]), pos = g.attributes.position.array;
        // Corners come as (left a, left b, right a), (right a, left b, right b) per piece.
        for (let i = 0; i < pos.length / 18; i++) [0, 1, 0, 0, 1, 1].forEach((k, j) => {
          const p = pts[i + k], o = middle(p) + (j === 0 || j === 1 || j === 4 ? -1 : 1) * (w ? w / 2 : p.hw - (p.snug ? Math.max(room, 0) : room)), at = 18 * i + 3 * j;
          // Square to the road as the walls are, so that no slit opens where two pieces meet.
          pos[at] = p.x + p.nx * o; pos[at + 1] = p.y + y; pos[at + 2] = p.z + p.nz * o;
        });
        return g;
      });
      const n = parts.reduce((k, g) => k + g.attributes.position.count, 0), all = new THREE.BufferGeometry();
      for (const name of ['position', 'color', 'normal']) {
        const a = new Float32Array(n * 3);
        let o = 0;
        for (const g of parts) { a.set(g.attributes[name].array, o); o += g.attributes[name].array.length; }
        all.setAttribute(name, new THREE.BufferAttribute(a, 3));
      }
      return all;
    };
    const plain = new THREE.MeshLambertMaterial({ vertexColors: true });
    const road = mesh('sunk-roads', ribbons(roads.flatMap((run) => [{ run, room: -WALL, y: lift(run) - 0.03, color: asphalt }, { run, room: 0.6, y: lift(run), color: asphalt }, ...aprons(run)])), plain);
    for (const run of roads) if (!run.tube) for (const { off, w, dash, gap } of linesOf(run.s)) {
      if (!gap) { const side = Math.sign(off); lines.push(...open(run, off, side).filter((pts) => Math.hypot(pts.at(-1).x - pts[0].x, pts.at(-1).z - pts[0].z) > 1).map((pts) => ({ run, pts, off, side, w, y: lift(run) + 0.02, color: paint }))); continue; }
      let m = 0;
      for (let i = 0; i + 1 < run.pts.length; i++) { // samples are about as far apart as a dash is long
        const a = run.pts[i], b = run.pts[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z);
        if (l > 1 && Math.floor((m + l / 2) / (dash + gap)) !== Math.floor((m - l / 2) / (dash + gap))) lines.push({ run, off, w, y: lift(run) + 0.02, color: paint, pts: [a, b] });
        m += l;
      }
    }
    /** Where a path or a street comes up to the ground its surface dips under the one that goes on there: the two are not equally high to the centimetre, and one would see through between them. */
    function aprons(run) {
      if (!(run.path || run.street) || run.tube) return [];
      return [[0, 1], [run.pts.length - 1, run.pts.length - 2]].filter(([i]) => run.pts[i].depth < 0.1).map(([i, k]) => {
        const p = run.pts[i], q = run.pts[k], l = Math.hypot(p.x - q.x, p.z - q.z) || 1, end = { ...p, x: p.x + (p.x - q.x) / l * 0.4, z: p.z + (p.z - q.z) / l * 0.4, y: p.y - 0.4 };
        return { run, room: -WALL, y: lift(run) - 0.03, color: asphalt, pts: i ? [p, end] : [end, p] };
      });
    }
    /** The stretches where an edge line doesn't run across a road that joins, as lists of samples. It ends right where it meets the line of that road. */
    function open(run, at, side) {
      const out = [], { pts } = run;
      const free = (p) => {
        const off = at + side * (p.hw - run.hw), x = p.x + p.nx * off, z = p.z + p.nz * off;
        return !T.at(x, z, run.tube, run, -1.3, false) && !(p.depth < 0.3 && T.level(x, z, -0.7));
      };
      // Where the road beside it lies a little higher, its asphalt would hide the line.
      const shown = (p) => { const off = at + side * (p.hw - run.hw), q = T.at(p.x + p.nx * off, p.z + p.nz * off, run.tube, run); return q && q.y > p.y && q.y - p.y < 0.3 ? { ...p, y: q.y } : p; };
      let line = null;
      for (let i = 0; i + 1 < pts.length; i++) {
        const a = pts[i], b = pts[i + 1], cuts = [0, ...turns((t) => free(between(a, b, t))), 1];
        for (let k = 0; k + 1 < cuts.length; k++) {
          const p = shown(cuts[k] ? between(a, b, cuts[k]) : a), q = shown(cuts[k + 1] < 1 ? between(a, b, cuts[k + 1]) : b);
          if (!free(between(a, b, Math.min(0.98, Math.max(0.02, (cuts[k] + cuts[k + 1]) / 2))))) line = null;
          else if (line) line.push(q);
          else out.push(line = [p, q]);
        }
      }
      return out;
    }
    mesh('sunk-lines', ribbons(lines), plain).userData.maxDist = 350;
    let waiting = true;
    ctx.onUpdate(() => { if (waiting) { waiting = false; const m = ctx.scene.getObjectByName('roads'); if (m) road.material = m.material; } });

    const glow = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.08, 1.5), new THREE.MeshBasicMaterial({ color: '#ffe9c4' }), lamps.length), m4 = new THREE.Matrix4(), c = new THREE.Color();
    lamps.forEach(([a, b, t, side, bright, top], i) => {
      const at = (key) => a[key] + (b[key] - a[key]) * t, o = side * at('hw');
      m4.makeRotationY(Math.atan2(b.x - a.x, b.z - a.z)).setPosition(at('x') + at('nx') * o, at('y') + top - 0.06, at('z') + at('nz') * o);
      glow.setMatrixAt(i, m4); glow.setColorAt(i, c.setScalar(bright));
    });
    glow.name = 'tunnel-lamps'; glow.userData.maxDist = 400; group.add(glow);

    // ---------- Solid for the bike, at its own height, and for everybody on foot.
    for (const [a, b, side, above, low, ceiling] of walls) {
      const o = (p) => p.hw * side, q = (p) => (p.hw + WALL) * side, y = low ?? Math.min(a.y, b.y) - 1, top = Math.max(a.base, b.base) + 2;
      if (low === undefined) ctx.addCollider(Float64Array.of(a.x + a.nx * o(a), a.z + a.nz * o(a), b.x + b.nx * o(b), b.z + b.nz * o(b), b.x + b.nx * q(b), b.z + b.nz * q(b), a.x + a.nx * q(a), a.z + a.nz * q(a)), 'cutting', { y, top: above ? top : a.y + ceiling, above });
      else { // the parapet over the mouth stops who comes along above it
        const l = Math.hypot(b.x - a.x, b.z - a.z), nx = -(b.z - a.z) / l * WALL, nz = (b.x - a.x) / l * WALL;
        ctx.addCollider(Float64Array.of(a.x + nx, a.z + nz, b.x + nx, b.z + nz, b.x - nx, b.z - nz, a.x - nx, a.z - nz), 'cutting', { y: low - 0.7, top, above });
      }
    }
    for (const { pts } of T.runs) for (const end of pts) if (end.end) for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i], b = pts[i + 1];
      if (Math.min(Math.hypot(a.x - end.x, a.z - end.z), Math.hypot(b.x - end.x, b.z - end.z)) > STOP) continue;
      ctx.addCollider(Float64Array.of(...[[a, 1], [b, 1], [b, -1], [a, -1]].flatMap(([p, o]) => [p.x + p.nx * p.hw * o, p.z + p.nz * p.hw * o])), 'cutting', { y: a.y - 1, top: a.y + CEILING, above: false });
    }
    ctx.addPassRule((x, z, c) => {
      const p = rider();
      // A house above does not reach down to the rider and the camera. For everybody else, and while things are placed, it stands there.
      if (c.kind !== 'cutting') return !!p && !ctx.placing && Math.hypot(p.x - x, p.z - z) < 12 && !!sunkAt(p.x, p.z, p.y) && !!sunkAt(x, z, p.y);
      return p ? p.y < c.data.y || p.y > c.data.top : !c.data.above;
    });

    // For terrain-trenches.js: the outline of the open part, up to the middle of the walls.
    const holes = [];
    for (const { pts } of T.runs) for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i], b = pts[i + 1], w = WALL / 2;
      if (Math.min(a.d, b.d) < -0.01) continue;
      holes.push([a.x + a.nx * (a.hw + w), a.z + a.nz * (a.hw + w), b.x + b.nx * (b.hw + w), b.z + b.nz * (b.hw + w), b.x - b.nx * (b.hw + w), b.z - b.nz * (b.hw + w), a.x - a.nx * (a.hw + w), a.z - a.nz * (a.hw + w)]);
    }
    ctx.trenches = { ...T, holes };
    // terrain-grass.js looks from above where grass may grow. A sheet that only it can see keeps the blades off the walls. Blue, as water is there, and far too bright, so that a trace in a pixel is enough: grey is a path, which tufts at the edge climb.
    // Without depth: the picture also tells how high the ground lies, and the sheet is not ground.
    const sheet = [], index = [], LEAN = 0.02;
    for (const { pts, tube } of T.runs) if (!tube) pts.forEach((p, i) => {
      for (const side of [1, -1]) sheet.push(p.x + p.nx * side * (p.hw + WALL + LEAN), p.base + 0.3, p.z + p.nz * side * (p.hw + WALL + LEAN));
      const n = sheet.length / 3 - 2;
      if (i) index.push(n - 2, n - 1, n, n, n - 1, n + 1);
    });
    const over = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 9), side: THREE.DoubleSide, depthTest: false, depthWrite: false }));
    over.geometry.setAttribute('position', new THREE.Float32BufferAttribute(sheet, 3)); over.geometry.setIndex(index);
    over.name = 'sunk-roads'; over.layers.set(2); over.renderOrder = 2.7; over.frustumCulled = false; over.userData.noTile = true;
    ctx.scene.add(over);
    ctx.stats.tunnelMouths = T.mouths - T.skipped;
    ctx.stats.railTunnelMouths = T.rails.mouths - T.rails.skipped;
    ctx.stats.tunnelMouthsMs = Math.round(performance.now() - t0);
  },
};

/** Nothing stands in the air above a cutting: lamps move to the edge of it, the rest goes. list: x, y, ... in dm. */
function clearOut(list, T, move) {
  if (!Array.isArray(list)) return list;
  const out = [];
  for (let i = 0; i < list.length; i += 2) {
    let x = list[i] / 10, z = -list[i + 1] / 10;
    const q = T.at(x, z, false, null, WALL);
    if (!q) { out.push(list[i], list[i + 1]); continue; }
    if (!move) continue;
    const by = (q.hw + WALL + 0.5) / Math.max(q.off, 0.01);
    x = q.x + (q.off > 0.01 ? (x - q.x) * by : q.nx * (q.hw + WALL + 0.5)); z = q.z + (q.off > 0.01 ? (z - q.z) * by : q.nz * (q.hw + WALL + 0.5));
    if (!T.at(x, z, false, null, WALL)) out.push(Math.round(x * 10), Math.round(-z * 10));
  }
  return out;
}

/** Faces that carry their own light. */
function baked(THREE) {
  const pos = [], col = [], skin = [], c = {}, kind = {}, NONE = [0, 0, 0];
  for (const k in IN) { c[IN[k]] = new THREE.Color(IN[k]); kind[IN[k]] = SKINS[k]; }
  const put = (p, l, { r, g, b }, on, what) => { pos.push(...p); col.push(r * l, g * l, b * l); skin.push(...(on ?? NONE), on ? what : 0); };
  // l: light at p and s, m: at q and r. P to S: where the corners lie in the tunnel, see tunnel-look.js
  const quad = (p, q, r, s, l, m, colour, P, Q, R, S) => {
    const k = c[colour], w = kind[colour];
    put(p, l, k, P, w); put(q, m, k, Q, w); put(r, m, k, R, w); put(p, l, k, P, w); put(r, m, k, R, w); put(s, l, k, S, w);
  };
  return {
    quad,
    strip(a, b, la, lb, ra, rb, y, colour) {
      const at = (p, o) => [p.x + p.nx * o, p.y + y, p.z + p.nz * o];
      quad(at(a, la), at(b, lb), at(b, rb), at(a, ra), light(a.d), light(b.d), colour, [a.d, la, y], [b.d, lb, y], [b.d, rb, y], [a.d, ra, y]);
    },
    geometry() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.setAttribute('skin', new THREE.Float32BufferAttribute(skin, 4));
      return g;
    },
  };
}
