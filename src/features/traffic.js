// Cars, vans and buses driving on the car roads around the player.
//
// The road segments become a directed lane graph (segments share exact end points in the data).
// Only the area around the player / fly-over target is simulated: vehicles appear at the edge of
// that circle and vanish when they leave it, so the cost doesn't depend on the size of the city.
// The bike is stopped by vehicles through a wrapped ctx.blockedAt, and vehicles brake for the bike.
import { PANE_EDGE, PANE_NORMAL, PANE_PARS, PANE_VERTEX_PARS } from './cars/panes.js';
import { HOUSE_ROW, surroundings, THROUGH_WINDOW } from './cars/surroundings.js';
import { overLamplight } from '../core/over-lamplight.js';
import { CAST_LIGHT, HANDED_OVER, HANDOVER, lightFromAbove } from '../core/ground-light.js';
import { STREET_AT_NIGHT, streetAtNight } from './cars/street-at-night.js';
import { flatToXZArray, rng } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { crossingPoints } from '../core/crossings.js';
import { LENS_FADE, LENS_FADE_PARS, lensUniforms } from '../core/lens-fade.js';
import { driveAt, highwayLanes, isHighway, isRamp, laneCount, roadWidth } from '../core/road-width.js';
import { PART, SPECS, buildVehicle } from '../traffic/models.js';
import { busways } from '../traffic/busways.js';
import { createParked } from '../traffic/parked.js';
import { halfAt, roadTapers, tapered } from '../core/road-taper.js';
import { clearOfWalls, spread } from '../traffic/walls.js';
import { LAMP_NORMAL, LAMP_VERTEX } from './cars/lamps.js';
import { LIVERY_COLOUR, LIVERY_PARS, LIVERY_VERTEX, liveries } from './cars/liveries.js';
import { PLATE_COLOUR, PLATE_PARS, PLATE_VERTEX, PLATE_VERTEX_PARS, plateSigns } from './cars/plates.js';
import { carShapes } from '../traffic/car-shapes.js';
import { CARS, PAINTS } from './cars/specs.js';
import { RUBBER_COLOUR, RUBBER_PARS, RUBBER_VERTEX, RUBBER_VERTEX_PARS, WHEEL_NORMAL } from './cars/rubber.js';
import { EVERYDAY, EVERYDAY_PAINT } from '../traffic/everyday.js';

// speed: m/s, density: vehicles per metre of lane, rank: used to prefer the bigger road at junctions.
const CLASS = {
  motorway:      { speed: 21,  density: 0.016, rank: 6, lorries: 0.12 },
  trunk:         { speed: 18,  density: 0.016, rank: 6, lorries: 0.12 },
  primary:       { speed: 13,  density: 0.018, rank: 5, bus: true, lorries: 0.05 },
  secondary:     { speed: 13,  density: 0.018, rank: 5, bus: true, lorries: 0.03 },
  tertiary:      { speed: 11,  density: 0.016, rank: 4, bus: true },
  unclassified:  { speed: 9,   density: 0.007, rank: 2 },
  residential:   { speed: 8,   density: 0.007, rank: 2 },
  living_street: { speed: 4,   density: 0.002, rank: 1 },
};
const BUSWAY = { speed: 11, density: 0.016, rank: 4, bus: true }; // a street of their own, see busways.js
const MAX_VEHICLES = 420;
const RIDE_RADIUS = 420;
const ACCEL = 2.2, BRAKE = 3, MIN_GAP = 2;
const LANE_CAPACITY_GAP = 14;            // metres kept free around a newly placed vehicle
const MERGE = 25;                        // m before the end of a wide one-way street where its two lanes become one
const EXIT = 150, TAPER = 70;             // m before a motorway exit to look for the right lane; m of ramp that bend towards the lane it joins
const NOWHERE = [];
const YIELD = 25;                         // s that somebody gives way at most in a tight bend, or before turning round
const LAST_CHANCE = 30, BESIDE_US = 30;   // m before that exit where whoever could not get into its lane gives up; m of road before and behind us to look for others before we change lanes
const GLIDE = 1.2;                         // m/s to the side at most while changing lanes, from 10 m/s on; slower below that
const SIGNAL_CYCLE = 24, SIGNAL_GREEN = 9; // seconds, as the lamps in street-details.js
const NEAR = { standard: 42, cinematic: 110 }, MAX_NEAR = 48; // metres within which vehicles get their detailed model, and how many of a type
const EYES = 420, ALERT = 100;           // metres from the focus within which drivers look out for vehicles from other lanes; further than ALERT every third frame
const SHORT = 25;                        // m: the last piece of a street before a crossing, so short that drivers on the piece before it look at that crossing already
const ZIP = 60;                          // m before the joint of two one-way streets to look for where they begin to lie on top of each other
const ZEBRA_STOP = 2.6;                  // metres from the middle of a zebra crossing to where drivers stop for it
const PEOPLE = 190, PATIENCE = 3;         // metres from the focus within which there are people (people.js); seconds a driver waits for someone who doesn't cross
const PLAIN = { standard: 90, cinematic: 220 }; // metres from the camera to where the plainest shape is enough
const ONLY_BUSES = 2;                     // the field "no" of a street, see pipeline/street_access.py: 1 and 3 are closed to all traffic
const ROAD_Y = 0.14;                     // top of the asphalt ribbon, see roads.js
const LEAN = 0.25;                      // the steepest a street leans sideways: 14 degrees

const typeOf = (name, share, spec, own = null) => ({ name, share, spec, own, length: spec.L, width: spec.W, wheel: spec.tyre, wheelbase: spec.axles[0] - spec.axles[1] });
const TYPES = [...Object.entries({ hatch: 0.144, crossover: 0.13, van: 0.13 }).map(([name, share]) => typeOf(name, share, EVERYDAY[name], EVERYDAY_PAINT[name])), typeOf('bus', 0, SPECS.bus)];
// Built or designed in Gothenburg, see cars/specs.js: nearly six in ten, nearly all of them from this century. A classic is a treat.
// The car of 1927 is only at a gathering (car-meets.js), tractors and trailers stand by the ferry and on depots (standing-lorries.js).
for (const [name, share] of Object.entries({ v60: 0.075, v70: 0.055, v90: 0.03, xc60: 0.08, xc90: 0.04, oldXc90: 0.035, e850: 0.02, xc40: 0.06, v40: 0.045, ex30: 0.03, liftback: 0.03, suv: 0.01, coupe: 0.01, e740: 0.01, e240: 0.009, s240: 0.006,
  amazon2: 0.005, amazon: 0.003, amazonEstate: 0.003, pv: 0.004, p1800: 0.003, s144: 0.003, tourer: 0, taxi: 0.03, tractor: 0, trailer: 0, trailerAlone: 0, lorry: 0 })) TYPES.push(typeOf(name, share, CARS[name], PAINTS[name]));
const BUS = TYPES[3], LORRY = TYPES.at(-1); // these two keep to the roads marked for them in CLASS
const BUS_PAINT = ['#1f5f8b', '#1f5f8b', '#2f7199', '#e6e2d6']; // most buses in the photos are blue, see docs/reference/browser-finds.md

export default {
  name: 'traffic',
  order: 60,
  async init(ctx) {
    const { segments } = await ctx.load('roads');
    const [{ points }, { landuse }] = await Promise.all([ctx.load('furniture'), ctx.load('landuse')]);
    const random = rng(1404);
    // Built in slices, once all features are there.
    let net = null;
    const onGround = (s) => s.cls === 'cycleway' && s.level === 0 && !s.bridge, cyclePathAlong = (x, z, dx, dz) => {
      const p = ctx.nearestRoad(x, z, 4, onGround);
      return !!p && p.dist < p.seg.width / 2 && Math.abs(Math.sin(p.dir) * dx + Math.cos(p.dir) * dz) > 0.9; // one that crosses is no wall
    };
    const blocked = ctx.blockedAt, building = buildNetwork(segments, points, (x, z) => blocked(x, z)?.kind !== 'building', cyclePathAlong, roadTapers(segments, ctx.bridges?.owns));
    const fleet = createFleet(ctx);
    let details = fleet.details(), parking = null, placed = 0;
    const vehicles = [];
    let time = 0, lampTime = 0, frame = 0;

    // ---------- population
    const focus = { x: 0, z: 0, r: RIDE_RADIUS };
    let nearby = [], nearbyWeight = 0, target = 0, refreshIn = 0, seeded = false;
    const dir = new ctx.THREE.Vector3();

    function updateFocus() {
      const px = focus.x, pz = focus.z;
      if (ctx.mode === 'ride' || ctx.mode === 'landing') {
        focus.x = ctx.player.position.x; focus.z = ctx.player.position.z; focus.r = RIDE_RADIUS;
      } else {
        const c = ctx.camera.position;
        ctx.camera.getWorldDirection(dir);
        const d = dir.y < -0.05 ? c.y / -dir.y : 0;
        focus.x = c.x + dir.x * d; focus.z = c.z + dir.z * d;
        focus.r = Math.min(1100, Math.max(RIDE_RADIUS, d * 1.1));
      }
      return Math.hypot(focus.x - px, focus.z - pz) > focus.r * 0.5; // jumped somewhere else
    }

    function refreshNearby() {
      const set = new Set(net.laneGrid.near(focus.x, focus.z, focus.r));
      nearby = [...set];
      nearbyWeight = 0;
      for (const l of nearby) nearbyWeight += l.weight;
      // The grid returns whole 100 m cells: scale to the circle itself.
      target = Math.min(MAX_VEHICLES, Math.round(nearbyWeight * 0.55));
    }

    function trySpawn(anywhere) {
      let pick = random() * nearbyWeight, lane = null;
      for (const l of nearby) if ((pick -= l.weight) <= 0) { lane = l; break; }
      if (!lane || lane.internal || lane.length < 12) return;
      const type = lane.closed || (lane.cls.bus && !lane.narrow && random() < 0.12) ? BUS : !lane.narrow && random() < lane.cls.lorries ? LORRY : pickType(random);
      const s = type.length / 2 + random() * Math.max(0, lane.length - type.length);
      const p = pointOnLane(lane, s, 0);
      const d = Math.hypot(p.x - focus.x, p.z - focus.z);
      if (d > focus.r || (!anywhere && d < focus.r * 0.75)) return;
      const pl = ctx.player.position;
      if (Math.hypot(p.x - pl.x, p.z - pl.z) < 18) return;
      for (const o of lane.vehicles) if (Math.abs(o.s - s) < (o.type.length + type.length) / 2 + LANE_CAPACITY_GAP) return;
      // Room to stop at the next crossing, or it would drive across without having looked.
      let last = lane, end = lane.length - s;      // the crossing may also be a short piece or two further on
      for (let on; !last.to.crossing && (on = last.to.out.filter((l) => l !== last.reverse)).length === 1 && on[0].length < SHORT; end += last.length) last = on[0];
      const line = last.to.crossing ? end - (last.stopBack ??= stopLine(last, net.laneGrid)) - type.length / 2 : Infinity;
      if (line < 1) return;
      const looks = random(), v = {
        type, lane, s, prev: null, route: [], tour: [], came: 0, entry: null, // tour: the nodes of the crossing at the end of the route, came: the direction into it, entry: the last lane before a roundabout
        speed: Math.min(lane.speed * 0.7, Math.sqrt(2 * 2 * line)), cruise: 0.85 + random() * 0.25,
        side: lane.lanes === 3 ? Math.floor(random() * 3) - 1 : lane.mid !== null && likesMiddle(type, looks) ? 0 : random() < 0.5 ? -1 : 1, // which lane of a wide one-way road: -1 left, 0 middle of three, 1 right
        sideBefore: 0,                             // its lane on the street it came from
        leaving: 0,                                // the lane it moves over from
        slide: 0,                                  // on a city street: metres to the right of its lane, while it moves over to it
        off: 0,                                    // metres to the right of the middle of a highway's lanes; eases towards its lane
        paint: new ctx.THREE.Color(pickPaint(type, random)),
        x: p.x, y: 0, z: p.z, heading: null, pitch: 0, tilt: 0, braking: 0,
        held: [], trail: NOWHERE, wait: 0, yielded: 0, yieldedAt: Infinity, askAgain: 0, paused: false, stopDone: null, stuck: 0, gone: false,
        roll: random() * 6, blink: 0, steer: 0, looks, grow: anywhere ? 1 : 0,
        bikeWait: 0, squeeze: 0, dodge: 0,               // dodge: metres to the right of the normal path
        push: 0, courtesy: 0, since: 0, room: Infinity, onFoot: Infinity, creep: 0, waits: null, blocker: null, eyes: Infinity, aside: 0, turn: vehicles.length % 3, // see 'looking out'
      };
      v.off = laneOffset(v);
      insertVehicle(lane, v);
      extendRoute(v);
      if (crammed(v)) { removeVehicle(v); return; }
      vehicles.push(v);
    }

    /** Has v appeared too close to somebody: on a street that touches this one, or where two of them join? */
    const near = { gap: 0, speed: 0, who: null };
    function crammed(v) {
      const close = (a, b) => near.gap < LANE_CAPACITY_GAP + Math.max(0, a.speed ** 2 - b.speed ** 2) / (2 * BRAKE);
      leaderOf(v, near);
      if (near.who && close(v, near.who)) return true;
      for (const o of vehicles) {
        const d = Math.hypot(o.x - v.x, o.z - v.z), apart = (o.type.length + v.type.length) / 2;
        if (o.gone || d > apart + 60) continue;
        if (d < apart + 3 && o.lane !== v.lane && o.lane !== v.lane.reverse) return true;
        leaderOf(o, near);
        if (near.who === v && close(o, v)) return true;
      }
      return false;
    }

    function removeVehicle(v) {
      v.gone = true;
      const i = v.lane.vehicles.indexOf(v);
      if (i >= 0) v.lane.vehicles.splice(i, 1);
      for (const h of v.held) h.crossing.holders.delete(v);
      v.held.length = 0;
    }

    function inView(v) {
      const c = ctx.camera.position;
      ctx.camera.getWorldDirection(dir);
      return (v.x - c.x) * dir.x + (v.z - c.z) * dir.z > 0;
    }

    // ---------- driving
    function extendRoute(v) {
      let ahead = v.lane.length - v.s;
      for (const l of v.route) ahead += l.length;
      const far = v.lane.highway ? EXIT + 20 : 70; // see the exit in time to get into the right lane
      while (v.route.length < (v.route.at(-1)?.internal ? 20 : ahead < far ? 8 : 0)) { // never only halfway over a crossing: whoever reserves the way has to know where it ends
        const last = v.route.length ? v.route[v.route.length - 1] : v.lane;
        if (!last.internal) { v.tour.length = 0; v.tour.push(last.to); v.came = last.endDir; }
        if (!last.ring) v.entry = last;
        const next = chooseNext(last, v.type === BUS ? 'bus' : v.type === LORRY ? 'lorries' : null, random, v);
        if (!next) break;
        if (next.internal) v.tour.push(next.to);
        v.route.push(next); ahead += next.length;
      }
    }

    /** Highways: into the right lane before an exit, to the side of its own branch before a fork, onto its own side where two carriageways become one, and out to the middle where there are three. */
    function changeLane(v, dt) {
      const l = v.lane;
      if (l.lanes) {
        let to = l.lanes === 2 && v.side === 0 ? (v.looks < 0.5 ? 1 : -1) : l.lanes === 3 && v.side < 0 && v.looks < 0.6 ? 0 : v.side;
        let d = l.length - v.s, from = l;
        for (const n of v.route) {
          if (d > EXIT) break;
          const fork = forkSide(n);
          if (fork) {
            if (v.side === -fork && l.lanes === 3) to = 0; else to = n.ramp || v.side === -fork ? fork : v.side;
            if (n.ramp && v.side !== fork && d > 0 && d < LAST_CHANCE && taken(v, to)) { missExit(v, n); to = v.side; }
            break;
          }
          const join = joinSide(from);
          if (join) { to = join; break; }
          d += n.length; from = n;
        }
        if (l.lanes === 2 && v.side === 0 && taken(v, to) && !taken(v, -to)) to = -to; // the middle lane ended
        if (to !== v.side && Math.abs(laneOffset(v) - v.off) < 0.3 && (!taken(v, to) || (l.lanes === 2 && v.side === 0))) moveTo(v, to);
      }
      const step = GLIDE * Math.min(1, v.speed / 10) * dt, d = laneOffset(v) - v.off;
      v.off += Math.sign(d) * Math.min(Math.abs(d), step);
      return d;
    }
    /** Is somebody beside v in that lane, or would have to brake hard for it? A car that comes up fast needs more room. */
    function taken(v, side) {
      const beside = (l, start, all = false) => l.vehicles.some((o) => { // start: metres from v to the beginning of l; all: whatever lane they are in
        if (o === v || (o.side !== side && !all)) return false;
        const d = start + o.s, closing = Math.max(0, (d < 0 ? 1 : -1) * (o.speed - v.speed));
        return Math.abs(d) < (o.type.length + v.type.length) / 2 + 9 + closing * closing / 4;
      });
      if (beside(v.lane, -v.s)) return true;
      if (!v.lane.highway) return false;
      // Also on the pieces of road before and after this one, or two who are side by side where they meet change places through each other.
      let d = v.lane.length - v.s;
      const joins = (l) => l.lanes && l.to.in.length > 1 && feeders(l.to).some(({ m, root, far }) => root.ramp && root !== l && rampSide(root) === side && beside(m, d - far, true)); // a ramp that comes into that lane at the end of l, d metres on
      if (d < BESIDE_US && joins(v.lane)) return true;
      for (const l of v.route) {
        if (!l.highway || d > BESIDE_US) break;
        if (beside(l, d)) return true;
        d += l.length;
        if (d < BESIDE_US && joins(l)) return true;
      }
      const behind = (l, d) => d < BESIDE_US && l.from.in.some((m) => m.highway && (beside(m, -d - m.length) || behind(m, d + m.length)));
      return behind(v.lane, v.s);
    }
    /** Somebody is beside v all the way to its exit: it drives on. */
    function missExit(v, exit) {
      const on = []; // the way on, to the far side of the crossing
      for (let at = exit.from; !on.length || on.at(-1).internal; at = on.at(-1).to) {
        const l = at.out.find((m) => m.highway && !m.ramp);
        if (!l || on.includes(l)) return;
        on.push(l);
      }
      v.route.length = v.route.indexOf(exit);
      v.route.push(...on);
      const holders = exit.from.crossing?.holders, held = holders?.get(v), i = held ? held.path.lanes.indexOf(exit) : -1;
      if (i > 0) holders.set(v, { from: held.from, to: on.at(-1), path: wayAlong([...held.path.lanes.slice(0, i), ...on], v) }); // it keeps its place at the fork
    }

    function moveTo(v, side) {
      v.side = side; v.changing = true;
    }

    /** City streets with three lanes: some move to the middle one, and leave it again for a turn or where it ends. Returns how far to the right v still has to move. */
    function changeStreetLane(v, dt) {
      const l = v.lane;
      if (l.mid !== null && !l.internal && !v.held.length && !v.slide && v.speed > 3 && v.s > 8 && (v.side === 0 || likesMiddle(v.type, v.looks))) {
        const end = middleEnd(v), across = Math.abs(l.laneGap * (v.side || end.side) - l.mid);
        let to = v.side;
        if (v.side && end.d > LOOK_ON) to = 0;
        else if (!v.side && end.d < LOOK_ON - 5 && end.side) to = end.side;
        // Done before the crossing, or before the middle lane ends: others there count on us to keep to our lane.
        if (to !== v.side && Math.min(l.length - v.s, end.d) > across * Math.max(10, v.speed) / GLIDE + 8 && !taken(v, to)) {
          const before = streetOffset(v, l);
          v.leaving = v.side;
          moveTo(v, to);
          v.slide = before - streetOffset(v, l);
        }
      }
      v.slide -= Math.sign(v.slide) * Math.min(Math.abs(v.slide), GLIDE * Math.min(1, v.speed / 10) * dt);
      return -v.slide;
    }
    /** How many metres on the middle lane ends for v, and which lane it then needs: 0 = any. */
    const END = { d: 0, side: 0 }, LOOK_ON = 65; // m, a little less than the route is known
    function middleEnd(v) {
      let from = v.lane;
      END.d = from.length - v.s; END.side = 0;
      for (const n of v.route) {
        if (END.d > LOOK_ON) break;
        const turn = wrap(n.startDir - from.endDir); // positive = to the left
        if (Math.abs(turn) > 0.6) { END.side = -Math.sign(turn); return END; }
        if (n.mid === null && !n.internal) { END.side = n.wide ? sideOn(v, n) : 0; return END; }
        END.d += n.length; from = n;
      }
      return END;
    }

    /** Free distance to the vehicle in front, and its speed. */
    function leaderOf(v, out) {
      out.gap = Infinity; out.speed = 0; out.who = null;
      inFront(v, out);
      // Where the road ahead forks, those on the other branch are in the way for as long as they are not clear of ours.
      for (let k = -1, n = v.lane, d = -v.s; n && d < (n.highway ? TAPER : MERGE); d += n.length, n = v.route[++k]) {
        if (n.from.out.length > 1) for (const m of n.from.out) if (m !== n && m !== n.reverse && !m.highway === !n.highway) onBranch(v, m, 0, n, d, out);
      }
      // And where it forked just behind us: motorways fork in pieces of a few metres.
      let back = -v.s;
      if (v.lane.highway) for (const n of v.trail) {
        if (!n.highway || back - n.length < -40) break;
        back -= n.length;
        for (const m of n.from.out) if (m !== n && m.highway) onBranch(v, m, 0, n, back, out);
      }
      zipBehind(v, out);
      // Where a ramp or a second carriageway joins a highway, one after the other: whoever is nearer to the joint is in front of the rest.
      let l = v.lane, d = l.length - v.s;
      for (let k = 0; l.highway && v.route[k]?.highway && d < (l.ramp ? Math.max(TAPER, joinsFrom(l.to)) : TAPER); l = v.route[k++], d += l.length) {
        const n = v.route[k];
        if (l.to.in.length > 1) for (const { m, root, far } of feeders(l.to)) if (root !== l && (d < TAPER || root.ramp)) {
          const second = l.ramp === root.ramp ? l.xz[0] > root.xz[0] : l.ramp; // of two at the same distance
          for (const o of m.vehicles) {
            const by = d - (far - o.s);
            if (by < 0 || (by === 0 && !second) || !o.route.includes(n)) continue;
            const at = l.ramp ? rampSide(l) : rampSide(root);
            if (!l.ramp && !root.ramp ? v.side === joinSide(l) && o.side === joinSide(root) && v.side !== o.side : (l.lanes && v.side !== at) || (root.lanes && o.side !== at)) continue;
            const gap = by - (o.type.length + v.type.length) / 2;
            if (gap < out.gap) { out.gap = gap; out.speed = o.speed; out.who = o; }
          }
        }
      }
    }
    /** Where two one-way streets become one at a small angle (zipOf): whoever is nearer to the joint is in front of the rest. */
    function zipBehind(v, out) {
      for (let k = 0, l = v.lane, d = l.length - v.s; v.route[k] && d < ZIP + 25; l = v.route[k++], d += l.length) {
        if (!l.to.zip || d > l.to.zip + 25) continue;
        const m = l.to.in[l.to.in[0] === l ? 1 : 0];
        for (const o of m.vehicles) {
          const by = d - (m.length - o.s);
          let gap = by - (o.type.length + v.type.length) / 2;
          if (d > l.to.zip) gap = Math.max(gap, 1 + 0.8 * v.speed); // not on top of each other yet: drop back gently
          if (by < 0 || (by === 0 && l.xz[0] < m.xz[0]) || gap >= out.gap) continue; // the second: of two at the same distance
          out.gap = gap; out.speed = o.speed; out.who = o;
        }
      }
    }
    /** Those on m, a branch that is not ours, up to 40 m from the fork; start: metres from there to m; ours is n, which begins d metres ahead. On motorways also those on the pieces behind m. */
    function onBranch(v, m, start, n, d, out) {
      for (let i = m.vehicles.length - 1; i >= 0; i--) {
        const o = m.vehicles[i], tail = start + o.s - o.type.length / 2, gap = d + tail - v.type.length / 2;
        if (tail > 40) return;
        if (o === v || d + start + o.s <= 0 || gap >= out.gap || o.heading === null) continue;
        let l = n, s = Math.max(0, tail);
        if (n.highway) {
          const way = [...v.trail.toReversed(), v.lane, ...v.route];
          for (let j = way.indexOf(n) + 1; s > l.length && way[j]?.highway; j++) { s -= l.length; l = way[j]; }
        }
        const p = pointOnLane(l, s, l.highway ? laneOffset(v) + v.lane.offset - l.offset : offsetOn(v, l), BESIDE), h = Math.max(0, tail) - start - o.s; // our way, beside its tail
        const x = o.x + Math.sin(o.heading) * h - p.x, z = o.z + Math.cos(o.heading) * h - p.z;
        if (Math.abs(x * p.dz - z * p.dx) > (o.type.width + v.type.width) / 2 + 0.15 || Math.abs(x * p.dx + z * p.dz) > 4) continue; // the second: a branch may lead back the way we came
        out.gap = gap; out.speed = o.speed; out.who = o;
      }
      if (m.highway && start + m.length < 40) for (const l of m.to.out) if (l.highway && l !== v.lane && !v.route.includes(l) && !v.trail.includes(l)) onBranch(v, l, start + m.length, n, d, out);
    }
    /** Two carriageways become one: -1 for the left one, 1 for the right one, 0 where there is no such thing at the end of l. */
    function joinSide(l) {
      if (l.join !== undefined) return l.join;
      const m = l.ramp || !l.highway ? null : l.to.in.find((o) => o !== l && o.highway && !o.ramp), back = m ? Math.min(20, l.length, m.length) : 0;
      if (!m) return (l.join = 0);
      const a = pointOnLane(l, l.length - back, 0), b = pointOnLane(m, m.length - back, 0);
      return (l.join = (b.z - a.z) * a.dx - (b.x - a.x) * a.dz > 0 ? -1 : 1);
    }
    /** Two ramps may lie side by side, too close for two vehicles, long before they become one. How far before the joint one has to fall in behind the other, m. */
    function joinsFrom(node) {
      if (node.joinsFrom !== undefined) return node.joinsFrom;
      const [l, m] = node.in.filter((o) => o.ramp);
      let back = 0;
      if (m) for (const most = Math.min(l.length, m.length, EXIT - 25); back < most; back += 5) {
        const a = pointOnLane(l, l.length - back, 0, P0), b = pointOnLane(m, m.length - back, 0, P1);
        if (back >= TAPER && Math.abs((b.x - a.x) * a.dz - (b.z - a.z) * a.dx) > 2.8) break;
      }
      return (node.joinsFrom = back > TAPER ? back + 25 : 0);
    }
    /** The highway lanes m that lead to a joint within TAPER, through its last lane root; far: metres from the start of m to the joint. */
    function feeders(node) {
      if (node.feeders) return node.feeders;
      const list = node.in.filter((m) => m.highway).map((m) => ({ m, root: m, far: m.length }));
      for (let i = 0; i < list.length && list.length < 24; i++) {
        const { m, root, far } = list[i];
        if (far < TAPER) for (const b of m.from.in) if (b.highway && !list.some((e) => e.m === b && e.root === root)) list.push({ m: b, root, far: far + b.length });
      }
      return (node.feeders = list);
    }
    function inFront(v, out) {
      const q = v.lane.vehicles;
      let dist = v.lane.length - v.s;
      const next = dist < MERGE && !v.lane.highway ? v.route[0] : null;
      for (let i = q.indexOf(v) - 1; i >= 0; i--) {
        const o = q[i], beside = v.lane.wide && !sameLane(v, o, v.side);
        if (beside && !(next && (!next.wide || sideOn(o, next) === sideOn(v, next))) && !narrows(v, o, o.s - v.s)) continue;
        let gap = o.s - v.s - (o.type.length + v.type.length) / 2;
        if (beside) gap = Math.max(gap, 1 + 0.8 * v.speed); // two lanes become one: drop back gently behind the other
        if (gap < out.gap) { out.gap = gap; out.speed = o.speed; out.who = o; }
        if (!beside) return;
      }
      for (const l of v.route) {
        if (dist > 90) return;
        for (let i = l.vehicles.length - 1; i >= 0; i--) {
          const o = l.vehicles[i];
          if (o === v) continue;
          const beside = l.wide && !sameLane(v, o, sideOn(v, l));
          if (beside && !narrows(v, o, dist + o.s)) continue;
          let gap = dist + o.s - (o.type.length + v.type.length) / 2;
          if (beside) gap = Math.max(gap, 1 + 0.8 * v.speed);
          if (gap < out.gap) { out.gap = gap; out.speed = o.speed; out.who = o; }
          if (!beside) return;
        }
        dist += l.length;
      }
    }

    /** Do the lanes of v and of o, `ahead` metres further on, soon run too close together for both? Not where o is through already. */
    function narrows(v, o, ahead) {
      const need = (v.type.width + o.type.width) / 2 + 0.1, tail = ahead - o.type.length / 2;
      for (let k = -1, l = v.lane, d = -v.s; l && !l.highway && d < MERGE; d += l.length, l = v.route[++k]) { // d: metres to the start of l
        if (l.wide) for (const [from, to, room] of (l.close ??= tightPlaces(l))) {
          if ((sideOn(v, l) && o.side ? room : room / 2) < need && d + to > 0 && d + from < MERGE && tail <= d + to) return true;
        }
        if (l === o.lane) return false;
      }
      return false;
    }

    /** Not now: v waits at crossing x for a gap to go along `path`. */
    function refuse(x, v, path) { x.waiting.set(v, { path, asked: time }); return false; }
    /** The next gap is for whoever has waited longest. Returns somebody who has waited longer than v, still asks to go, and whose way meets `path`. */
    function firstInLine(x, v, path) {
      for (const [o, w] of x.waiting) {
        if (o.gone || time - w.asked > 0.5) x.waiting.delete(o);
        else if (o !== v && o.stuck > 3 && o.stuck > v.stuck && !(o.lane === v.lane && o.s < v.s) && meet(path, w.path, v.type.width > 2.3 || o.type.width > 2.3)) return o;
      }
      return null;
    }
    /** May v drive into the crossing at the end of its lane (or the next one), line metres ahead? Reserves its way across if so. */
    function mayEnter(v, line, lane = v.lane) {
      const x = lane.to.crossing;
      if (!x || lane.internal) return true;
      const red = x.signal && !isGreen(lane, lampTime);
      if (x.holders.has(v)) {
        // A short street between two corners of one crossing: having been let in at this end is no leave to drive out at the other.
        if (line > 1 && x.holders.get(v).to === lane) return false;
        // The lights changed on the way there: stop after all, unless that takes hard braking.
        const i = red && line > 0 && v.speed * v.speed < 2 * BRAKE * line ? v.held.findIndex((h) => h.crossing === x && !h.entered) : -1;
        if (i < 0) return true;
        x.holders.delete(v); v.held.splice(i, 1);
        return false;
      }
      x.waiting.delete(v);
      if (red) return false;
      if (v.wait > 0 || time < v.askAgain) return false;
      const q = lane.vehicles, side = lane === v.lane ? v.side : sideOn(v, lane);
      let i = (lane === v.lane ? q.indexOf(v) : q.length) - 1;
      while (i >= 0 && lane.wide && !sameLane(v, q[i], side)) i--; // those in the lane beside us have their own queue
      const ahead = q[i];
      if (ahead && !x.holders.has(ahead)) return false; // first come, first served
      let exit = null;
      for (let k = after(v, lane); k < v.route.length; k++) { exit = v.route[k]; if (!exit.internal) break; }
      if (!exit) return true;
      const path = wayAcross(lane, exit, v), big = v.type.width > 2.3;
      const first = firstInLine(x, v, path);
      if (first) { v.waits = first; return refuse(x, v, path); }
      let room = v.type.length + MIN_GAP;
      for (const at of exit.zebras) { const [from, to] = stretch(exit, at); if (at - from < room) room = at + to + v.type.length; } // nor stand on a zebra behind it
      for (const [o, h] of x.holders) {
        if (h.to === exit && o.lane !== exit) room += o.type.length + MIN_GAP;
        if (h.from === lane && (h.to === exit || o.side === v.side)) continue; // following each other, or side by side
        if (meet(path, h.path, big || o.type.width > 2.3) && !hasPassed(o, h, path, big || o.type.width > 2.3)) { v.waits = o; return refuse(x, v, path); }
      }
      // Don't block the box: there must be room to leave it again.
      const last = exit.vehicles[exit.vehicles.length - 1];
      if (last && last.s - last.type.length / 2 + last.speed ** 2 / (2 * BRAKE) < room) { v.waits = last; return last.speed > 0.5 ? refuse(x, v, path) : false; } // it soon will be, unless they stand there
      x.holders.set(v, { from: lane, to: exit, path });
      v.held.push({ crossing: x, entered: false, cleared: 0 });
      return true;
    }

    /** Indicator: 1 = right, -1 = left, 0 = off. */
    function blinker(v, toEnd) {
      let from = null, to = null;
      if (toEnd < 35 && v.route.length) { from = v.lane; to = v.route.find((l) => !l.internal) || v.route[0]; }
      else if (v.prev && v.s < 8) { from = v.prev; to = v.lane; }
      if (!from || from.to.out.length < 2 || from.internal) return 0;
      const turn = wrap(to.startDir - from.endDir); // positive = to the left
      return Math.abs(turn) < 0.6 ? 0 : -Math.sign(turn);
    }

    const lead = { gap: 0, speed: 0, who: null };
    function follow(v, gap, speed, desired) {
      const want = MIN_GAP + Math.max(0, v.speed * 1.1 + (v.speed * (v.speed - speed)) / (2 * Math.sqrt(ACCEL * BRAKE)));
      return ACCEL * (1 - (v.speed / desired) ** 4 - (want / Math.max(gap, 0.1)) ** 2);
    }

    function drive(v, dt) {
      extendRoute(v);
      const lane = v.lane, next = v.route[0], toEnd = lane.length - v.s;
      const desired = lane.speed * v.cruise;
      leaderOf(v, lead);
      v.free = lead.gap;
      v.waits = lead.gap < 4 ? lead.who : null;
      let a = follow(v, lead.gap, lead.speed, desired);

      // Slow down for the turn ahead / a slower road.
      if (next) {
        const vt = Math.min(next.speed * v.cruise, turnSpeed(lane, next));
        if (v.speed > vt && v.speed * v.speed - vt * vt > 2 * 2.2 * Math.max(0, toEnd - 4)) a = Math.min(a, -BRAKE);
      }

      // How far we get before we have to stop.
      let room = lead.speed > 3 && lead.who.braking < 0.5 ? lead.gap + lead.who.room : lead.gap + lead.speed ** 2 / (2 * BRAKE);
      let yields = false;
      if (!v.yielded || v.s > v.yieldedAt) { v.yielded = 0; v.yieldedAt = Infinity; } // past that place: the next one counts anew
      const giveWay = (at, stop, o) => { // at: metres along the lane; not for ever: two may wait for each other
        a = Math.min(a, follow(v, stop + MIN_GAP, 0, desired)); room = Math.min(room, Math.max(0, stop));
        v.waits = o;
        if (!v.yielded) v.yieldedAt = Math.min(v.yieldedAt, at);
        if (v.speed < 0.5 && lead.gap > stop + MIN_GAP) yields = true; // not while we stand in the queue behind whoever gives way
      };
      // A hairpin: slowly, and one at a time. Whoever is nearer goes first.
      for (const s of (lane.bends ??= bendsOf(lane))) {
        const d = s - v.s, stop = d - 5.5 - v.type.length / 2, on = s === lane.length && next !== lane.reverse ? next : null; // on: the bend is where one street becomes the next
        if (d < 0 || d > 45) continue;
        if (v.speed > 4.5 && v.speed * v.speed - 20 > 2 * 2.2 * Math.max(0, d - 4)) a = Math.min(a, -BRAKE);
        if (stop < -1 || stop > (v.speed * v.speed) / (2 * 2.2) + 8 || v.yielded > YIELD) continue;
        for (const o of on ? [...on.reverse.vehicles, ...lane.reverse.vehicles] : lane.reverse.vehicles) {
          const far = (on && o.lane === on.reverse ? on.reverse.length : lane.length - s) - o.s;
          if (far > 18 || far < -o.type.length / 2 - 5 || far > d || (far === d && o.looks > v.looks)) continue;
          giveWay(s, stop, o);
        }
      }
      // The end of a street that others come into by a one-way street: whoever has to turn round there lets them by first.
      if (next && next === lane.reverse && !lane.to.crossing && lane.to.in.length > 1 && v.yielded <= YIELD) {
        const stop = toEnd - Math.min(8, lane.length * 0.6);
        if (stop > -1 && stop < (v.speed * v.speed) / (2 * 2.2) + 8) {
          let first = next.vehicles.find((o) => o.s < o.type.length / 2 + 8);
          for (const m of lane.to.in) if (m !== lane) first ??= m.vehicles.find((o) => m.length - o.s < Math.max(12, o.speed * 6));
          if (first) giveWay(lane.length, stop, first);
        }
      }
      if (yields) v.yielded += dt;
      // Junction: stop at the line unless it is ours.
      const line = toEnd - (lane.stopBack ??= stopLine(lane, net.laneGrid)) - v.type.length / 2;
      if (next && line < (v.speed * v.speed) / (2 * 2.2) + 8) {
        if (!v.paused) { // decide once per junction whether to give way for a moment
          v.paused = true;
          if (!lane.internal && lane.to.crossing && !lane.to.crossing.signal && lane.cls.rank < 6 && random() < (lane.cls.rank <= 2 ? 0.5 : 0.18)) v.wait = 0.8 + random() * 2.2;
        }
        if (v.wait > 0 && v.speed < 1.2) v.wait -= dt;
        if (!mayEnter(v, line) && line > -v.type.length / 2 - 2 - Math.max(0, lane.stopBack - lane.length * 0.6)) { a = Math.min(a, follow(v, line + MIN_GAP, 0, desired)); room = Math.min(room, Math.max(0, line)); }
      }

      if (line > 0 && lane.to.crossing?.signal && !lane.internal && !isGreen(lane, lampTime)) room = Math.min(room, line);
      // A junction just beyond the end of this lane, a short piece or two further on: a zebra may lie in between, so be sure to get through before driving on.
      let inside = line <= -1 ? lane.to.crossing : null; // the crossing whose line v has passed
      if (next && !lane.to.crossing) {
        let l = next, end = toEnd + l.length;
        for (let k = 1; !l.to.crossing && l.length < SHORT && v.route[k]; k++) { l = v.route[k]; end += l.length; }
        if (l.to.crossing && l.length < SHORT && !l.internal) {
          const beyond = end - (l.stopBack ??= stopLine(l, net.laneGrid)) - v.type.length / 2;
          if (beyond <= -1) inside = l.to.crossing;
          if (beyond < (v.speed * v.speed) / (2 * 2.2) + 16 && !mayEnter(v, beyond, l) && beyond > -v.type.length / 2 - 2) { a = Math.min(a, follow(v, beyond + MIN_GAP, 0, desired)); room = Math.min(room, Math.max(0, beyond)); }
        }
      }

      // People: never drive into anyone.
      if (crowd.length && v.amongPeople) {
        if (frame % 3 === v.turn || v.onFoot < 6) v.onFoot = someoneAhead(v);
        if (v.creep > 0) {                         // people step aside for a car that moves
          v.creep -= dt;
          a = Math.min(a, v.onFoot < 0.4 ? -8 : (0.7 - v.speed) * 4);
        } else if (v.onFoot < Infinity) {
          a = Math.min(a, v.onFoot < 0.5 ? -8 : follow(v, v.onFoot + 0.8, 0, desired));
          if (v.stuck > 5) v.creep = 3;
        }
      }

      // Buses serve the stops along the way.
      if (v.type === BUS) for (const stop of lane.stops) {
        const d = stop - v.s;
        if (v.stopDone === stop || d < -2 || d > 60) continue;
        a = Math.min(a, follow(v, d + MIN_GAP, 0, desired));
        if (d < 2.5 && v.speed < 0.4) { v.dwell = (v.dwell ?? 6 + random() * 5) - dt; if (v.dwell <= 0) { v.dwell = undefined; v.stopDone = stop; } }
        v.stuck = 0;
        break;
      }

      // How far to the right and to the left there is room: up to the kerb, a row of parked cars, or those in a lay-by.
      const carsLeft = !lane.reverse && lane.shift > 0;
      let most = !lane.tight ? roomBeside(lane, v.type.width) : lane.shift < 0 || !lane.reverse ? 0.03 : 0.2, least = squeezed(lane) || carsLeft ? -0.03 : -Infinity;
      for (const b of lane.bays ?? []) { // before going round somebody we look as far as it takes to be back in the lane
        if (b.s < v.s - v.type.length / 2 - 3 || b.s > v.s + v.type.length * 1.5 + (v.dodge ? 3 : 12)) continue;
        const free = Math.max(0, b.room - b.side * (lane.offset + laneOffset(v)) - v.type.width / 2 - 0.2 - Math.max(0, v.type.length - 5) * 0.035); // the tail of a long one swings out
        if (b.side === 1) most = Math.min(most, free); else least = Math.max(least, -free);
      }

      // The bike.
      let forBike = false;
      if (ctx.mode === 'ride' && v.heading !== null) {
        const p = ctx.player.position, dx = p.x - v.x, dz = p.z - v.z;
        if (dx * dx + dz * dz < 2500 && Math.abs(p.y - v.y) < 3) { // not above or below it
          const sh = Math.sin(v.heading), ch = Math.cos(v.heading);
          const f = dx * sh + dz * ch - v.type.length / 2, side = dz * sh - dx * ch; // side > 0: on our right
          const clear = v.type.width / 2 + (v.dodge && f > 0.9 ? 0.8 : 0.55); // going around it: a little more, until we are beside it
          if (f > -0.8 && Math.abs(side) < clear) {
            forBike = true;
            v.bikeWait = v.speed < 0.7 && Math.abs(ctx.player.speed) < 0.5 ? v.bikeWait + dt : 0;
            // Parked in our way: creep around it, where that takes least of the sides that have room, and no faster than we get aside.
            // Who has begun may finish: 0.15 m more than it takes to begin, for in a bend the bike does not stay where it was beside us.
            const pass = v.type.width / 2 + 0.82, slack = v.dodge ? 0.15 : 0;
            const right = Math.min(2.6, carsLeft ? 2.6 : most) + slack - v.dodge, left = Math.max(-2.6, least) - slack - v.dodge;
            const aside = v.dodge < 0 ? side - pass : side + pass > right ? side - pass : side - pass < left || side < 0 ? side + pass : side - pass;
            if (v.bikeWait > 3 && aside <= right && aside >= left && f > 0.9 && lead.gap > 6 && (v.dodge || !oncoming(v))) {
              v.dodge += Math.sign(aside) * Math.min(Math.abs(aside), 0.9 * dt);
              a = Math.min(a, (Math.min(0.6, (f - 1) / (Math.abs(aside) + 0.1)) - v.speed) * 4);
            } else {
              const bikeSpeed = Math.max(0, ctx.player.speed * Math.cos(ctx.player.heading - v.heading));
              a = Math.min(a, follow(v, f - 0.6, bikeSpeed, desired));
            }
          } else if (v.dodge && f > -v.type.length - 1.5 && f < 8) { // passing it
            forBike = true;
            a = Math.min(a, (2.5 - v.speed) * 2);
          }
        }
      }

      // Trams always go first.
      v.squeeze = 0;
      if (rails.length) {
        const free = trackAhead(v, Math.min(45, (v.speed * v.speed) / (2 * 2.2) + 18));
        if (free < Infinity) { a = Math.min(a, follow(v, free, 0, desired)); room = Math.min(room, Math.max(0, free - MIN_GAP)); }
      }
      v.room = room;                               // for whoever follows us; keepClear may shorten it
      a = Math.min(a, keepClear(v, desired, room, dt));

      if (v.push > 0) v.push -= dt;                // waiting for each other: one of them goes
      else if (v.seen) {
        if (v.alert || frame % 3 === v.turn) { v.blocker = null; v.aside = 0; v.eyes = lookOut(v, desired, forBike); }
        if (v.aside * v.squeeze >= 0 && Math.abs(v.aside) > Math.abs(v.squeeze)) v.squeeze = v.aside; // room for a tram comes first
        if (v.eyes < a) {
          a = v.eyes;
          if (v.stuck > 28 || (v.stuck > 3 && inRing(v))) v.push = 3;
        } else v.blocker = null;
      }

      if (!forBike) { v.bikeWait = 0; const d = Math.max(least, Math.min(most, v.squeeze)) - v.dodge; v.dodge += Math.sign(d) * Math.min(Math.abs(d), v.speed * (d > 0 ? 0.2 : 0.15) * dt); }
      if (v.dodge > most && !(forBike && Math.abs(ctx.player.speed) < 0.5)) v.dodge = Math.max(most, v.dodge - 0.5 * dt); // the kerb right beside us, or parked cars

      a = Math.max(-8, Math.min(ACCEL, a));
      v.speed = Math.max(0, v.speed + a * dt);
      v.braking += ((a < -0.6 || v.speed < 0.2 ? 1 : 0) - v.braking) * Math.min(1, dt * 10);
      v.s += v.speed * dt;
      const q = v.lane.vehicles;
      for (let i = q.indexOf(v); i > 0 && q[i - 1].s < v.s; i--) { q[i] = q[i - 1]; q[i - 1] = v; } // past somebody in the lane beside: the list stays in order, first in front
      v.roll = (v.roll + (v.speed * dt) / v.type.wheel) % (Math.PI * 2);
      v.grow = Math.min(1, v.grow + dt * 2);
      const slide = v.lane.highway ? changeLane(v, dt) : changeStreetLane(v, dt);
      if (Math.abs(slide) <= 0.4) v.changing = false; // lanes that merely lie a little further left on the next road need no signal
      v.blink = (Math.abs(slide) > 0.4 && (v.changing || v.lane.ramp) ? Math.sign(slide) : blinker(v, toEnd)) * (Math.floor(time * 3) % 2);
      // Anything that hasn't moved for ages is gridlocked (not politely waiting for the bike).
      v.stuck = v.speed < 0.2 && !forBike ? v.stuck + dt : 0;

      for (let i = v.held.length - 1; i >= 0; i--) {
        const h = v.held[i];
        // It cannot go after all (a queue, a tram, people): let others go first, and do not ask again at once, or it would keep the crossing from them all the
        // time it stands. Beyond the line it stands in their way and keeps the place. The crossing may also be the one after the end of this lane.
        if (!h.entered && v.speed < 0.2 && a < 0.1 && h.crossing !== inside) {
          h.crossing.holders.delete(v); v.held.splice(i, 1);
          v.askAgain = time + 1;
          continue;
        }
        if (h.entered && !(v.lane.internal && v.lane.to.crossing === h.crossing)) h.cleared += v.speed * dt;
        if (h.cleared > v.type.length / 2 + 0.3) { h.crossing.holders.delete(v); v.held.splice(i, 1); }
      }
      while (v.s >= v.lane.length) {
        const n = v.route.shift();
        if (!n) { removeVehicle(v); return; } // end of the network (map edge, tunnel mouth)
        for (const h of v.held) if (h.crossing === v.lane.to.crossing) h.entered = true;
        v.lane.vehicles.splice(v.lane.vehicles.indexOf(v), 1);
        v.sideBefore = v.side; v.side = n.ramp && (n.highway || !n.wide) ? rampSide(n) : sideOn(v, n); // on a city ramp of several lanes it stays in its own
        v.s -= v.lane.length; v.prev = v.lane; v.lane = n;
        v.trail = n.highway ? [v.prev, ...v.trail.slice(0, 3)] : NOWHERE;
        if (n.ramp || v.prev.ramp) v.changing = true;
        if (n.highway) { v.off = v.prev.highway ? v.off + v.prev.offset - n.offset : laneOffset(v) + v.slide; v.slide = 0; } // there `off` glides
        v.paused = false; v.wait = 0; v.stopDone = null; v.yielded = 0;
        insertVehicle(n, v);
      }
    }

    /** Is anyone coming the other way, or beside us in the next of three lanes, so that this is no time to go around something? */
    function oncoming(v) {
      const at = v.lane.length - v.s;              // where we are on their lane
      if (v.lane.mid !== null && !v.lane.highway && v.lane.vehicles.some((o) => o.side !== v.side && Math.abs(o.s - v.s) < 12)) return true;
      return !!v.lane.reverse?.vehicles.some((w) => w.s < at + 5 && w.s > at - 25 && w.speed > 0.3);
    }

    // ---------- trams
    let tracks = null;                             // where lanes cross the tram network, see createTracks
    let rails = [];                                // per tram nearby: the track it covers now and in the next seconds
    const ahead = { x: 0, z: 0 };
    function watchTrams() {
      rails = [];
      if (!tracks && ctx.trams?.network) tracks = createTracks(ctx.trams.network.edges);
      for (const t of ctx.trams?.list || []) {
        if (t.state === 'away' || Math.hypot(t.x - focus.x, t.z - focus.z) > focus.r + 80) continue;
        const pts = [];                            // x, z, direction x, z, 1 = the tram is there right now
        for (const c of t.cars) if (c.visible && c.depth < 3) for (let o = -5; o <= 5; o += 2.5) pts.push(c.x + c.dx * o, c.z + c.dz * o, c.dx, c.dz, 1);
        if (t.state === 'run' && t.speed > 0.5 && pts.length) trackPoints(t, 4 + t.speed * 4.5, pts);
        if (pts.length) rails.push({ x: t.x, z: t.z, pts });
      }
    }

    /** Free metres until v's path meets a tram, or track that a tram is about to use. Infinity = clear. */
    function trackAhead(v, range) {
      let best = Infinity;
      for (const r of rails) {
        if (Math.abs(r.x - v.x) > 120 || Math.abs(r.z - v.z) > 120) continue;
        const p = r.pts, reach = v.type.width / 2 + 1.75, front = v.type.length / 2;
        let near = false;
        for (let k = 0; k < p.length && !near; k += 5) near = Math.abs(p[k] - v.x) < range + front + 4 && Math.abs(p[k + 1] - v.z) < range + front + 4;
        if (!near) continue;
        let px = v.x, pz = v.z;
        for (let d = 0; d < Math.min(range, best); d += 1.5) {
          pointAhead(v, front + d, ahead);
          const hx = ahead.x - px, hz = ahead.z - pz, l = Math.hypot(hx, hz) || 1;
          px = ahead.x; pz = ahead.z;
          let now = false, soon = false;
          for (let k = 0; k < p.length; k += 5) {
            const dx = p[k] - px, dz = p[k + 1] - pz;
            if (dx * dx + dz * dz > reach * reach) continue;
            const along = (hx * p[k + 2] + hz * p[k + 3]) / l;
            if (along < -0.85) {                   // oncoming, on a track close to our lane: keep further right
              const right = (dx * hz - dz * hx) / l;
              if (right > -0.4) v.squeeze = Math.max(v.squeeze, Math.min(1.8, reach - right));
              continue;
            }
            if (p[k + 4]) now = true;
            else soon = soon || Math.abs(along) < 0.8; // sharing the street with it is fine, crossing is not
          }
          if (now) { best = Math.min(best, d - 0.5); break; }
          if (soon) {
            if (d < 1) break;                      // already on the track: get off it
            best = Math.min(best, d - 0.5); break;
          }
        }
      }
      return best;
    }

    // ---------- looking out
    // Lanes know who is in front, crossings who may enter. This is for what is left: streets that touch at a slant or run
    // side by side, and the bike anywhere on the way.
    const CELL = 16, cellOf = (x, z) => Math.floor(x / CELL) * 65537 + Math.floor(z / CELL);
    const cells = new Map(), around = [], bikeBody = { type: { length: 1.8, width: 0.6 }, x: 0, z: 0, y: 0, heading: 0, speed: 0, lane: null, side: 0 };
    function sortIntoCells() {
      for (const [k, c] of cells) if (c.length) c.length = 0; else cells.delete(k); // or it grows with every street you ride
      for (const v of vehicles) {
        v.seen = !v.gone && v.heading !== null && Math.hypot(v.x - focus.x, v.z - focus.z) < EYES;
        v.amongPeople = v.seen && Math.hypot(v.x - focus.x, v.z - focus.z) < PEOPLE;
        v.alert = v.seen && Math.hypot(v.x - focus.x, v.z - focus.z) < ALERT;
        if (!v.seen) continue;
        const k = cellOf(v.x, v.z), c = cells.get(k);
        if (c) c.push(v); else cells.set(k, [v]);
      }
    }

    /** Does the one v waits for wait, by way of others, for v? Then nobody moves until one of them goes. */
    function inRing(v) {
      let o = v.blocker;
      for (let n = 0; o && n < 12; n++) {
        if (o === v) return true;
        if (o.push > 0) return false;              // already being sorted out
        o = o.blocker || o.waits;
      }
      return false;
    }

    /** Acceleration that keeps v clear of the bodies in its way; sets v.aside where moving over is enough, and who is in the way. */
    function lookOut(v, desired, forBike) {
      const front = v.type.length / 2, wide = v.type.width / 2 + 0.2, range = Math.min(32, (v.speed * v.speed) / (2 * 2.2) + 6);
      const sh = Math.sin(v.heading), ch = Math.cos(v.heading), reach = front + range;
      around.length = 0;
      let stay = 0;
      const cx = v.x + (sh * reach) / 2, cz = v.z + (ch * reach) / 2, half = reach / 2 + 8;
      const consider = (o) => {
        if (o === v || Math.abs(o.y - v.y) > 2 || (o.lane === v.lane && (!v.lane.wide || o.side === v.side))) return;
        const dx = o.x - v.x, dz = o.z - v.z, f = dx * sh + dz * ch;
        if (f > 0.5 && Math.hypot(dx, dz) < reach + o.type.length / 2 + 3) around.push(o);
        // Beside us and coming the other way: we stay where we are until it has gone by.
        const right = dz * sh - dx * ch, along = sh * Math.sin(o.heading) + ch * Math.cos(o.heading), close = (v.type.width + o.type.width) / 2 + 0.6;
        if (v.dodge > 0 && f < 1 && f > -(v.type.length + o.type.length) / 2 - 0.5 && along < -0.85 && Math.abs(right) < close) v.aside = Math.max(v.aside, v.dodge);
        // Beside us on the lane next to ours, and we moved over for it: the same, unless somebody ahead needs us elsewhere.
        else if (v.dodge * right < 0 && along > 0.85 && Math.abs(right) < close && Math.abs(f) < (v.type.length + o.type.length) / 2 + 0.5) stay = v.dodge;
      };
      for (let i = Math.floor((cx - half) / CELL); i <= Math.floor((cx + half) / CELL); i++)
        for (let j = Math.floor((cz - half) / CELL); j <= Math.floor((cz + half) / CELL); j++) for (const o of cells.get(i * 65537 + j) || []) consider(o);
      if (ctx.mode === 'ride' && !forBike && !v.dodge) {
        const b = ctx.player;
        bikeBody.x = b.position.x; bikeBody.z = b.position.z; bikeBody.y = b.position.y; bikeBody.heading = b.heading; bikeBody.speed = b.speed; bikeBody.type.length = b.walking ? 0.6 : 1.8;
        consider(bikeBody);
      }
      if (!around.length) { v.aside ||= stay; return Infinity; }
      let a = Infinity, px = v.x, pz = v.z;
      for (let d = 0; d <= range && around.length; d += 1.5) {
        pointAhead(v, front + d, ahead);
        const l = Math.hypot(ahead.x - px, ahead.z - pz) || 1, hx = d ? (ahead.x - px) / l : sh, hz = d ? (ahead.z - pz) / l : ch;
        px = ahead.x; pz = ahead.z;
        const x = px - hz * v.dodge, z = pz + hx * v.dodge, t = Math.min(1.5, d / Math.max(1, v.speed));
        for (let k = around.length - 1; k >= 0; k--) {
          const o = around[k], os = Math.sin(o.heading), oc = Math.cos(o.heading);
          const dx = x - o.x - os * o.speed * t, dz = z - o.z - oc * o.speed * t, along = dx * os + dz * oc, across = dx * oc - dz * os;
          const same = os * hx + oc * hz, need = o.type.width / 2 + wide - Math.abs(across);
          if (need <= 0 || Math.abs(along) > o.type.length / 2 + (Math.abs(same) > 0.8 ? 0.3 : wide)) continue;
          around.splice(k, 1);
          if (Math.abs(same) > 0.85 && need < 1.1 && o !== bikeBody) { // side by side: move over
            const right = dx * -hz + dz * hx; // > 0: we are to the right of it
            const s = v.dodge + (same < -0.85 ? 1 : Math.sign(right || 1)) * need;
            if (Math.abs(s) > Math.abs(v.aside)) v.aside = Math.max(-1.2, Math.min(1.5, s));
            if (d > 3 || same < 0) continue;
          }
          const b = follow(v, d - 0.3, Math.max(0, o.speed * same), desired);
          if (b < a) { a = b; v.blocker = o; }
        }
      }
      v.aside ||= stay;
      return a;
    }

    // ---------- people on foot
    // Drivers see the people that are drawn: people.js keeps where they stand in its instanced meshes, scanned.js (which comes later) in a list like one.
    const CROWDS = ['people-close', 'people-near', 'people-far', 'people-scanned'];
    const FOOT = 6, footCells = new Map(), crowd = [];
    let crowds = [];
    function watchPeople() {
      if (frame % 3) return;
      if (crowds.length < CROWDS.length) crowds = CROWDS.map((n) => ctx.scene.children.find((o) => o.name === n)).filter(Boolean);
      for (const [k, c] of footCells) if (c.length) c.length = 0; else footCells.delete(k);
      let n = 0;
      for (const mesh of [...crowds, ...(ctx.cyclists?.meshes || [])]) {
        const m = mesh.instanceMatrix.array, size = mesh.instanceMatrix.count;
        if (!mesh.visible || !m) continue;
        for (let i = 0, o = 0; i < Math.min(mesh.count, size); i++, o += 16) {
          const p = crowd[n] || (crowd[n] = { x: 0, y: 0, z: 0, hx: 0, hz: 0 }), l = Math.hypot(m[o + 8], m[o + 10]) || 1;
          n++;
          p.x = m[o + 12]; p.y = m[o + 13]; p.z = m[o + 14]; p.hx = m[o + 8] / l; p.hz = m[o + 10] / l;
          const k = Math.floor(p.x / FOOT) * 65537 + Math.floor(p.z / FOOT), c = footCells.get(k);
          if (c) c.push(p); else footCells.set(k, [p]);
        }
      }
      crowd.length = n;
    }
    function* onFootNear(x, z, r) {
      for (let i = Math.floor((x - r) / FOOT); i <= Math.floor((x + r) / FOOT); i++)
        for (let j = Math.floor((z - r) / FOOT); j <= Math.floor((z + r) / FOOT); j++) { const c = footCells.get(i * 65537 + j); if (c) yield* c; }
    }

    /**
     * Metres before and behind the middle of a zebra crossing that belong to those on foot. A path that crosses at a slant takes more of the lane: whoever
     * stopped as close as at a straight one would stand in their way, they in front of the car, and nobody could go on.
     */
    const STRAIGHT = [ZEBRA_STOP, ZEBRA_STOP], SLANT = 8, here = {};
    function stretch(lane, at) {
      if (!ctx.crowd?.groups.length) return STRAIGHT; // the footpaths may not be known yet
      const known = (lane.stretches ??= new Map()).get(at);
      if (known) return known;
      pointOnLane(lane, at, 0, here);
      let from = ZEBRA_STOP, to = ZEBRA_STOP;
      for (const { e } of ctx.crowd.pathsNear(here.x, here.z, 4)) {
        let first = 0, last = 0;                   // metres along the lane, from the middle of the crossing
        for (let i = 0; i < e.xz.length - 2; i += 2) {
          const ux = e.xz[i + 2] - e.xz[i], uz = e.xz[i + 3] - e.xz[i + 1], l = Math.hypot(ux, uz) || 1;
          for (let d = 0; d <= l; d += 0.5) for (const w of [-e.hw, 0, e.hw]) {
            const x = e.xz[i] + (ux * d - uz * w) / l - here.x, z = e.xz[i + 1] + (uz * d + ux * w) / l - here.z, along = x * here.dx + z * here.dz;
            if (Math.abs(x * here.dz - z * here.dx) < 1.9) { first = Math.min(first, along); last = Math.max(last, along); } // in front of a car, or closer beside it than bikes go
          }
        }
        if (Math.max(-first, last) > SLANT) continue; // it runs along the street, not across
        from = Math.max(from, 0.7 - first); to = Math.max(to, 0.7 + last);
      }
      const found = [from, to];
      lane.stretches.set(at, found);
      return found;
    }

    /** Who is at the zebra crossing at `at` on this lane? 2 = someone in our way or about to be, 1 = someone waiting at the kerb. */
    const middle = {};
    function atZebra(lane, at, y) {
      const offset = offsetAt(lane, at), half = lane.half, mine = 1.5 + lane.laneGap;
      pointOnLane(lane, at, 0, middle);
      const { dx, dz } = middle, cx = middle.x + dz * offset, cz = middle.z - dx * offset; // the middle of the street
      const [from, to] = stretch(lane, at);
      let found = 0;
      for (const p of onFootNear(cx, cz, Math.max(half + 2.5, from, to))) {
        const rx = p.x - cx, rz = p.z - cz, along = rx * dx + rz * dz, right = rz * dx - rx * dz;
        if (along < 0.2 - from || along > to - 0.2 || Math.abs(right) > half + 2.2 || Math.abs(p.y - y) > 2.5) continue;
        if (Math.abs(right) > half) { found = Math.max(found, 1); continue; }
        const away = offset - right, walks = p.hz * dx - p.hx * dz;    // towards our lane?
        if (Math.abs(away) < mine || away * walks > 0) return 2;
      }
      return found;
    }

    /**
     * Acceleration for the zebra crossings and tram tracks on the way: never stop on one, and give way to people at a zebra.
     * room: metres until something else stops us. From the far end back: whoever can't get right across a stretch stops in
     * front of it, and that may in turn leave no room behind the stretch before it.
     */
    const zones = [];                              // start and end in metres from our front bumper, how far past the start is too late, lane, place on it
    function keepClear(v, desired, room, dt) {
      const reach = (v.speed * v.speed) / (2 * 2.2) + 8, length = v.type.length;
      if ((v.since += v.speed * dt) > 12) v.courtesy = 0; // since: metres driven after waiting for people
      zones.length = 0;
      let base = -v.s - length / 2, on = false;    // on: we are on a zebra already
      for (let i = -1; i < Math.min(3, v.route.length) && base < reach + length + 6; i++) {
        const l = i < 0 ? v.lane : v.route[i];
        for (const at of l.zebras) {
          const [from, to] = stretch(l, at);
          if (base + at - from > -1) zones.push([base + at - from, base + at + to, l, at]);
          else if (base + at + to > -length) on = true;
        }
        if (tracks) for (const [at, half] of l.trackCrossings ??= tracks.crossings(l)) {
          if (base + at - half > 0) zones.push([base + at - half - 1.5, base + at + half + 0.5, null, 0]);
        }
        base += l.length;
      }
      if (!zones.length) return Infinity;
      zones.sort((p, q) => p[0] - q[0]);
      let stop = Infinity, waiting = 0, slanted = false;
      for (let i = zones.length - 1; i >= 0; i--) {
        const [start, end, l, at] = zones[i];
        if (l && (v.speed * v.speed) / (2 * Math.max(start, 0.1)) > 5) continue;           // too late to stop
        let hold = Math.min(room, stop) < end + length;
        if (l && v.amongPeople && crowd.length && v.courtesy <= PATIENCE && start < reach + length) {
          const who = atZebra(l, at, v.y);
          if (who === 2 || (who === 1 && !on && !(l.to.crossing?.signal && l.length - at < 30))) { hold = true; waiting = Math.max(waiting, who); slanted ||= start > -0.5 && stretch(l, at)[0] > ZEBRA_STOP + 1; }
        }
        if (hold) stop = start;
      }
      v.room = Math.min(room, stop);
      if (stop > reach) return Infinity;
      if (waiting) {
        if (v.speed < 0.5) { v.courtesy += dt * (waiting === 1 ? 1 : slanted ? 0.05 : 0.3); v.since = 0; } // pushing in between those who come at a slant only blocks them
        v.stuck = Math.min(v.stuck, 2);
      }
      return follow(v, stop + MIN_GAP, 0, desired);
    }

    /** Free metres until our path meets someone on foot. Infinity = clear. */
    function someoneAhead(v) {
      const front = v.type.length / 2, wide = v.type.width / 2 + 0.3, range = Math.min(22, (v.speed * v.speed) / (2 * 3) + 3);
      let px = v.x, pz = v.z, sx = Math.sin(v.heading), sz = Math.cos(v.heading);
      for (let d = 0; d <= range; d += 1.5) {
        pointAhead(v, front + d, ahead);
        if (d) { const l = Math.hypot(ahead.x - px, ahead.z - pz) || 1; sx = (ahead.x - px) / l; sz = (ahead.z - pz) / l; }
        px = ahead.x; pz = ahead.z;
        const x = px - sz * v.dodge, z = pz + sx * v.dodge;
        for (const p of onFootNear(x, z, wide)) {
          const rx = p.x - x, rz = p.z - z, f = rx * sx + rz * sz;
          if (f > -0.2 && f < 1.5 && Math.abs(rx * sz - rz * sx) < wide && Math.abs(p.y - v.y) < 2.5) return Math.max(0, d + f - 0.3);
        }
      }
      return Infinity;
    }

    // ---------- pose
    const A = { x: 0, z: 0 }, B = { x: 0, z: 0 };
    function place(v, dt) {
      const half = v.type.length * 0.3;
      pathPoint(v, v.s + half, A); pathPoint(v, v.s - half, B);
      // The height of its own street where that is raised or sunk, whatever lies above, below or beside it. Elsewhere (a junction, a verge)
      // the deck there, else the ground: a vehicle's own last height tells which of two streets above each other it is on.
      const flat = ROAD_Y + (v.lane.bridge && !ctx.bridges?.owns(v.lane.seg) ? 0.25 : 0), near = v.heading !== null ? v.y : v.lane.bridge ? ctx.bridges?.heightOn(v.lane.seg, A.x, A.z) : undefined;
      const own = (x, z, s) => {
        const lane = s > v.lane.length ? v.route[0] : s < 0 ? v.prev : v.lane, y = lane?.seg && ctx.bridges?.owns(lane.seg) ? ctx.bridges.heightOn(lane.seg, x, z, 1) : NaN;
        return y > -99 ? y : null;
      };
      const floor = (x, z, s) => own(x, z, s) ?? ctx.bridges?.deckAt(x, z, near)?.y ?? (ctx.groundAt ?? ctx.heightAt)(x, z) + flat;
      const ya = floor(A.x, A.z, v.s + half), yb = floor(B.x, B.z, v.s - half);
      const dx = A.x - B.x, dz = A.z - B.z, l = Math.hypot(dx, dz);
      v.x = (A.x + B.x) / 2; v.z = (A.z + B.z) / 2; v.y = (ya + yb) / 2;
      if (l > 0.2) {
        const h = Math.atan2(dx, dz);
        if (v.heading === null) v.heading = h;
        else {
          const turn = wrap(h - v.heading) * Math.min(1, dt * 9);
          v.heading += turn;
          if (v.speed > 0.5 && dt > 0) { // the front wheels point where the curve asks for
            const want = Math.max(-0.6, Math.min(0.6, Math.atan((turn / (v.speed * dt)) * v.type.wheelbase)));
            v.steer += (want - v.steer) * Math.min(1, dt * 6);
          }
        }
      } else if (v.heading === null) v.heading = 0;
      v.pitch = -Math.atan2(ya - yb, 2 * half); // not over l: on the inside of a sharp corner the two points nearly meet, the axles never do
      const cos = Math.cos(v.heading), sin = Math.sin(v.heading);
      v.x -= cos * v.dodge; v.z += sin * v.dodge;
      // Lean with streets that slope sideways, so that no wheel sinks into the asphalt or hangs over it.
      const w = v.type.width * 0.42;
      const middle = (ya + yb) / 2, level = (y) => Math.abs(y - middle) < w * LEAN;
      let yl = floor(v.x + cos * w, v.z - sin * w, v.s), yr = floor(v.x - cos * w, v.z + sin * w, v.s);
      // No street leans more than that: such a side is past the edge of its own, over a ditch or on the ramp beside it.
      if (!level(yl)) yl = level(yr) ? 2 * middle - yr : middle;
      if (!level(yr)) yr = 2 * middle - yl;
      v.tilt = Math.atan2(yl - yr, 2 * w);
      v.y = Math.max(ya + yb, yl + yr) / 2;
    }

    // ---------- collisions with the bike
    let close = [];
    function vehicleAt(x, z, grow = 0) {
      for (const v of close) if (!v.gone && insideVehicle(v, x, z, grow)) return v;
      return null;
    }
    const staticBlockedAt = ctx.blockedAt;
    ctx.blockedAt = (x, z) => {
      const c = staticBlockedAt(x, z);
      if (c || !close.length || ctx.placing) return c;
      const v = vehicleAt(x, z);
      return v && !v.overBike ? { kind: 'vehicle', data: v } : null;
    };
    /** For tests and other features (minimap, audio). */
    ctx.parking = []; // generators that add parked cars, see car-meets.js
    ctx.traffic = { types: TYPES, vehicles, vehicleAt, pointOnLane, wayAcross, network: null };

    ctx.onUpdate((dt) => {
      // street-details.js starts its lamp clock in the frame in which it sets this, and updates before us.
      if (ctx.stats.streetProps) lampTime += dt;
      if (!net) {
        let step;
        if (!ctx.spare(() => (step = building.next()).done)) return;
        net = ctx.traffic.network = step.value;
        ctx.stats.trafficLanes = net.lanes.length;
        ctx.mark('traffic');
      }
      if (details) { // also the shapes that the first cars need
        if (ctx.spare(() => details.next().done)) details = null;
        if (!fleet.ready()) return;
      }
      time += dt; frame++;
      const jumped = updateFocus();
      if ((refreshIn -= dt) <= 0 || jumped) { refreshNearby(); refreshIn = 1; }
      if (!seeded || jumped) {
        for (let i = 0; i < target * 6 && vehicles.length < target; i++) trySpawn(true);
        seeded = true;
      } else for (let i = 0; i < 4 && vehicles.length < target; i++) trySpawn(false);

      watchTrams();
      sortIntoCells();
      watchPeople();
      for (const v of vehicles) if (!v.gone) drive(v, dt);

      close = [];
      const bike = ctx.player.position;
      let kept = 0;
      for (const v of vehicles) {
        if (!v.gone) {
          place(v, dt);
          const toFocus = Math.hypot(v.x - focus.x, v.z - focus.z), toBike = Math.hypot(v.x - bike.x, v.z - bike.z);
          if (toFocus > focus.r * 1.15 || (v.stuck > 30 && (ctx.mode !== 'ride' || toBike > 80 || (toBike > 25 && !inView(v))))) removeVehicle(v);
          else if (toBike < 25 && Math.abs(v.y - bike.y) < 3) {
            close.push(v);
            v.overBike = insideVehicle(v, bike.x, bike.z, 0.3); // already overlapping: let the bike escape
          }
        }
        if (!v.gone) vehicles[kept++] = v;
      }
      vehicles.length = kept;
      fleet.draw(vehicles);
      // The car parks last: trees, lamps and other things have found their places by then.
      const lamps = !ctx.stats.lamps || ctx.stats.postsMs?.lamp !== undefined; // furniture.js, if it is there
      // And posts.js must know them all, bike racks and the fences of cemetery-walls.js above all. It sees new things one frame later, hence three frames in a row.
      placed = ctx.stats.streetProps && ctx.trees && lamps && ctx.postsIndexed !== false && !ctx.wallsComing ? placed + 1 : 0;
      if (!parking && !details && placed > 2) {
        parking = createParked(ctx, segments, landuse, net.lanes, (type) => fleet.models.get(type), (rnd, name) => {
          let type = TYPES.find((t) => t.name === name) ?? pickType(rnd);
          if (!name && type.name === 'van' && rnd() < 0.6) type = TYPES[0]; // most of them are out working by day
          if (!name && type.name === 'taxi') type = TYPES.find((t) => t.name === 'v90'); // they wait at ranks, not along the kerb
          let paint = null; // of twenty cars at a kerb about one is bright: docs/reference/cars-and-traffic.md
          for (let i = 0; i < 3; i++) { paint = new ctx.THREE.Color(pickPaint(type, rnd)); if (name || Math.max(paint.r, paint.g, paint.b) - Math.min(paint.r, paint.g, paint.b) < 0.12) break; }
          return { type, paint };
        });
      }
      if (parking?.planning) ctx.spare(parking.step);
      parking?.draw();
      for (let i = (parking?.moved.length ?? 0) - 1; i >= 0; i--) { // the lanes make room for them, gently
        const [lane, to, beside] = parking.moved[i], want = to - lane.offset, d = want - lane.shift;
        lane.tight = true; lane.beside = beside;
        if (Math.abs(d) < 0.01) { lane.shift = want; lane.close = null; parking.moved.splice(i, 1); } else lane.shift += Math.sign(d) * Math.min(Math.abs(d), 0.5 * dt);
      }
      if (parking && !parking.planning && !parking.told) { // after the lanes above have heard of their rows
        parking.told = true;
        for (const l of net.lanes) l.narrow = l.busClosed || (!!l.beside && !roomForBuses(l));
        closeTraps(net.lanes, 'narrow');
        for (const l of net.lanes) l.narrowEnd = !l.narrow && !l.to.out.some((o) => o !== l.reverse && !o.narrow);
      }
      ctx.stats.vehicles = kept;
    });
  },
};

// ====================================================================== lane network

/** Generator: yields often so the caller can spread the work; returns the network. */
function* buildNetwork(segments, points, free, cyclePathAlong, tapers) {
  const nodes = new Map(), lanes = [], segs = [];
  const nodeAt = (p, i) => { // p: raw decimetre coordinates, exact at shared end points
    const k = p[i] * 1e6 + p[i + 1], x = p[i] / 10, z = -p[i + 1] / 10;
    let n = nodes.get(k);
    if (!n) nodes.set(k, (n = { x, z, out: [], in: [], degree: 0, crossing: null }));
    return n;
  };
  let count = 0;
  const linesOf = yield* busways(segments, (s) => s.t === 'road' && (!s.tu || s.tube) && !!CLASS[s.c],
    (s) => s.no === ONLY_BUSES || !!CLASS[s.c].bus); // tube: the first stretch of a tunnel (tunnel-mouths.js)
  for (const s of segments) for (const p of linesOf(s) ?? []) {
    if (++count % 1000 === 0) yield;
    let xz = flatToXZArray(p);
    const n = xz.length, against = s.ow === 2; // one-way, but drawn from its end to its start
    if (n < 4) continue;
    const a = nodeAt(p, against ? n - 2 : 0), b = nodeAt(p, against ? 0 : n - 2);
    if (against) xz = reversed(xz);
    if (s.no && s.no !== ONLY_BUSES) { a.closed = b.closed = true; continue; }
    a.degree++; b.degree++;
    segs.push({ xz, a, b, c: s.c, name: s.n || null, seg: s, bridge: !!(s.br || s.tube), oneway: !!s.ow || s.c === 'motorway' || s.c === 'trunk' || isRamp(s), length: polyLength(xz), turn: totalTurn(xz) });
  }
  yield* markRoundabouts(segs);

  for (const g of segs) {
    if (++count % 500 === 0) yield;
    const f = makeLane(g, g.xz, g.a, g.b);
    lanes.push(f);
    if (g.oneway) continue;
    const r = makeLane(g, reversed(g.xz), g.b, g.a);
    f.reverse = r; r.reverse = f;
    lanes.push(r);
  }
  const laneGrid = new Grid(100);
  for (const l of lanes) {
    if (++count % 1000 === 0) yield;
    l.from.out.push(l); l.to.in.push(l);
    let minx = Infinity, minz = Infinity, maxx = -Infinity, maxz = -Infinity;
    for (let i = 0; i < l.xz.length; i += 2) {
      minx = Math.min(minx, l.xz[i]); maxx = Math.max(maxx, l.xz[i]);
      minz = Math.min(minz, l.xz[i + 1]); maxz = Math.max(maxz, l.xz[i + 1]);
    }
    laneGrid.insert(l, minx, minz, maxx, maxz);
  }
  yield;
  // Where only a driveway goes on, there is no traffic to go on with.
  for (const s of segments) {
    if (++count % 1000 === 0) yield;
    if (s.t !== 'road' || s.c !== 'service' || s.tu) continue;
    for (let i = 0; i < s.p.length; i += 2) { const node = nodes.get(s.p[i] * 1e6 + s.p[i + 1]); if (node && !node.out.length) node.closed = true; }
  }
  // Nobody turns into a street that is closed to them, nor into a one-way street that only leads there.
  for (const l of lanes) l.closed = l.seg.no === ONLY_BUSES;
  closeTraps(lanes, 'closed');
  closeTraps(lanes, 'busClosed');
  for (const l of lanes) if (l.closed) l.weight *= l.busClosed ? 0 : l.cls === BUSWAY ? 0.25 : 0.12;
  // Lanes that lead nowhere get less traffic.
  for (const l of lanes) l.deadEnd = !l.to.out.some((o) => o !== l.reverse && !(l.closed ? o.busClosed : o.closed));

  // Crossings: junction nodes, merged when only a short link apart (e.g. two divided streets
  // meeting in four nodes). A vehicle reserves its way over the whole crossing, so nobody gets stuck inside one.
  for (const n of nodes.values()) if (n.degree > 2) n.crossing = { nodes: [n], signal: null, waiting: new Map(), holders: new Map() };
  for (const l of [...lanes].sort((p, q) => p.length - q.length)) {
    if (l.length > 24) break;
    const a = l.from.crossing, b = l.to.crossing;
    if (!a || !b || a === b || a.nodes.length + b.nodes.length > 14) continue;
    for (const n of b.nodes) { n.crossing = a; a.nodes.push(n); }
  }
  for (const l of lanes) l.internal = l.length <= 24 && !!l.to.crossing && l.from.crossing === l.to.crossing;

  yield;
  // Traffic lights: the crossings next to a signal point.
  const nodeGrid = new Grid(40);
  for (const n of nodes.values()) if (n.crossing) nodeGrid.insert(n, n.x, n.z, n.x, n.z);
  const sig = points.traffic_signals || [];
  for (let i = 0; i < sig.length; i += 2) {
    const x = sig[i] / 10, z = -sig[i + 1] / 10;
    for (const n of nodeGrid.near(x, z, 22)) {
      if (n.crossing.signal || Math.hypot(n.x - x, n.z - z) > 22) continue;
      n.crossing.signal = true;
    }
    // The lamps take their turn from the direction of the street right at the signal point.
    for (const l of laneGrid.near(x, z, 4)) {
      const h = projectOnLane(l, x, z);
      if (h.dist < 4 && l.length - h.s < 30) l.lampDir = h.dir;
    }
  }

  yield;
  // Bus stops: nearest bus lane that has the stop on its right-hand side.
  const stops = points.bus_stop || [];
  for (let i = 0; i < stops.length; i += 2) {
    if (i % 50 === 0) yield;
    const x = stops[i] / 10, z = -stops[i + 1] / 10;
    let best = null, bd = 14;
    for (const l of laneGrid.near(x, z, 14)) {
      if (!l.cls.bus || l.length < 30) continue;
      const h = projectOnLane(l, x, z);
      if (h.right > 0 && h.dist < bd) { bd = h.dist; best = { l, s: h.s }; }
    }
    if (best) best.l.stops.push(Math.min(Math.max(best.s, 8), best.l.length - 14));
  }
  for (const l of lanes) l.stops.sort((p, q) => p - q);

  yield;
  // Crossings for people and bikes on each lane, painted or not: metres from its start.
  for (const { x, z } of crossingPoints(points)) {
    if (++count % 50 === 0) yield;
    for (const l of new Set(laneGrid.near(x, z, 3))) {
      const h = projectOnLane(l, x, z);
      if (h.dist < 2 && !l.zebras.some((o) => Math.abs(o - h.s) < 4)) l.zebras.push(h.s);
    }
  }
  // And wherever a cycle path crosses, though the map says nothing of a crossing there.
  for (const c of segments) {
    if (c.c !== 'cycleway' || c.tu || c.br || c.lv) continue;
    const xz = flatToXZArray(c.p);
    for (let i = 0; i < xz.length - 2; i += 2) {
      if (++count % 100 === 0) yield;
      const x = xz[i], z = xz[i + 1], dx = xz[i + 2] - x, dz = xz[i + 3] - z, long = Math.hypot(dx, dz), around = new Set();
      for (let d = 0, parts = Math.ceil(long / 20) || 1; d < parts; d++) for (const l of laneGrid.near(x + (dx * (d + 0.5)) / parts, z + (dz * (d + 0.5)) / parts, 10)) around.add(l);
      for (const l of around) if (!l.highway && !l.bridge && !l.seg.lv) for (const at of crossingsOf(l, x, z, dx, dz)) if (!l.zebras.some((o) => Math.abs(o - at) < 4)) l.zebras.push(at);
    }
  }
  for (const l of lanes) l.zebras.sort((p, q) => p - q);
  for (const l of lanes) l.free = l.laneGap && !l.highway ? (x, z, dx, dz) => free(x, z) && !cyclePathAlong(x, z, dx, dz) : free; // the outer lane reaches further out than the only one did
  for (const l of lanes) { // where the kerbs come closer, see walls.js
    if (l.highway || l.ramp || l.bridge || !tapers.has(l.seg)) continue;
    const taper = l.reverse?.halfAt ? null : tapered(l.seg, flatToXZArray(l.seg.p), tapers.get(l.seg));
    l.halfAt = taper ? (x, z) => halfAt(taper, x, z) : l.reverse.halfAt;
  }
  yield;
  for (const n of nodes.values()) if (n.degree > 2) findSplits(n);
  yield;
  for (const l of lanes) if ((l.wide || l.cls === BUSWAY) && !l.highway) { keepApart(l, laneGrid); if (++count % 20 === 0) yield; }
  for (const n of nodes.values()) if ((n.zip = zipOf(n))) n.crossing = null; // nothing to reserve: they fall in behind each other
  return { nodes, lanes, laneGrid };
}

/**
 * Two one-way streets become one at so small an angle that they lie on top of each other long before: whoever waited at the end of one was touched by those on
 * the other. How far before the joint one has to fall in behind the other, m; 0 where they meet like other streets.
 */
function zipOf(node) {
  const [a, b] = node.in, [on] = node.out, x = node.crossing;
  if (node.in.length !== 2 || node.out.length !== 1 || !x || x.signal || x.nodes.length > 1) return 0;
  if ([a, b, on].some((l) => l.highway || l.reverse || l.length < SHORT) || Math.abs(wrap(a.endDir - b.endDir)) > 0.45) return 0;
  const apart = (d) => Math.min(...placesOn(a).flatMap((p) => placesOn(b).map((q) => {
    pointOnLane(a, a.length - d, p, P0); pointOnLane(b, b.length - d, q, P1);
    return Math.abs((P1.x - P0.x) * P0.dz - (P1.z - P0.z) * P0.dx);
  })));
  const most = Math.min(a.length, b.length, ZIP);
  let back = 5;
  while (back < most && apart(back) < 2.6) back++;
  return back < 12 ? 0 : back;
}

/** Marks, under `key`, the lanes from which one cannot drive on because every way out of them is closed. */
function closeTraps(lanes, key) {
  const queue = lanes.filter((l) => l.to.closed || l[key]);
  for (let l; (l = queue.pop());) {
    if (!l[key] && l.to.out.some((o) => !o[key])) continue; // turning around counts as a way out
    if (!l[key] && !l.to.closed && !l.to.out.length) continue; // the edge of the map
    l[key] = true;
    for (const before of l.from.in) if (!before[key]) queue.push(before);
  }
}

function makeLane(g, xz, from, to) {
  const cls = !CLASS[g.c] ? BUSWAY : g.seg.no === ONLY_BUSES ? { ...CLASS[g.c], bus: true } : CLASS[g.c], n = xz.length, cum = new Float64Array(n / 2);
  for (let i = 2; i < n; i += 2) {
    cum[i / 2] = cum[i / 2 - 1] + Math.hypot(xz[i] - xz[i - 2], xz[i + 1] - xz[i - 1]);
  }
  const length = cum[n / 2 - 1], width = roadWidth(g.seg);
  // Two lanes side by side; a wider highway has a third between them. Roundabouts have no `ow`, but often their number of lanes.
  // On a highway's ramp of two lanes everybody keeps to the right one: there is nobody to change lanes with.
  const highway = isHighway(g.seg) && highwayLanes(g.seg), fast = g.c === 'motorway' || g.c === 'trunk', keep = fast && isRamp(g.seg), abreast = keep ? 1 : g.seg.ow || g.seg.ln ? laneCount(g.seg) : width >= 10 ? 2 : 1, wide = !!highway || (g.oneway && abreast > 1);
  return {
    xz, cum, from, to, cls, length, bridge: g.bridge, seg: g.seg, name: g.name, wide,
    offset: highway ? highway.off : keep && laneCount(g.seg) === 2 ? width / 4 - 0.3 : g.oneway ? 0 : driveAt(g.seg), shift: 0, // shift: see offsetAt
    laneGap: highway ? highway.lane * (highway.lanes - 1) / 2 : wide ? width * (abreast - 1) / (2 * abreast) : 0,
    mid: highway ? (highway.lanes === 3 ? 0 : null) : wide && abreast > 2 ? (abreast % 2 ? 0 : width / (2 * abreast)) : null, // the lane between the outer two, m to the right of the middle (of four, the right one of the inner two); null = there is none
    ramp: isRamp(g.seg), ring: !!g.roundabout, half: width / 2,
    lanes: highway ? highway.lanes : 0, highway: fast, // including their ramps
    speed: Math.max(3.5, Math.min(cls.speed, g.turn > 0.5 ? Math.sqrt(2.5 * (length / g.turn)) : Infinity)),
    room: undefined, free: null,             // between the walls, see walls.js
    halfAt: null,                            // (x, z): half the width there, only where the street gets narrower or wider towards an end
    stopBack: null,                          // see stopLine
    startDir: dirAt(xz, 0), endDir: dirAt(xz, n - 4), lampDir: dirAt(xz, n - 4),
    weight: length * cls.density, reverse: null, deadEnd: false, closed: false, busClosed: false, // closed: to cars; only buses if not busClosed
    splits: null, apart: null,               // see findSplits, keepApart
    close: null,                             // see tightPlaces
    narrowEnd: false,                        // from here buses and lorries can only turn around
    narrow: false,                           // parked cars leave no room for buses and lorries, here or on every way on
    internal: false, stops: [], zebras: [], vehicles: [],
  };
}

/** Small, round, counter-clockwise loops of segments are roundabouts: one-way, which the data leaves unsaid. */
function* markRoundabouts(segs) {
  const out = new Map();
  for (const g of segs) { if (!out.has(g.a)) out.set(g.a, []); out.get(g.a).push(g); }
  let count = 0;
  yield;
  for (const g of segs) {
    if (++count % 500 === 0) yield;
    // Mostly the way on that bends least; where a street that leaves the ring bends less than the ring itself, the one furthest left.
    if (g.length <= 150 && !g.roundabout) for (const s of ringFrom(g, out, false) ?? ringFrom(g, out, true) ?? []) s.oneway = s.roundabout = true;
  }
}
/** The pieces of the roundabout that begins with g, or null if it is none. leftmost: at each joint take the way furthest left; then only for a small, truly round one. */
function ringFrom(g, out, leftmost) {
  const loop = [g];
  let len = g.length, cur = g;
  while (cur.b !== g.a && loop.length < 14 && len < 260) {
    const d = dirAt(cur.xz, cur.xz.length - 4);
    let best = null, bt = leftmost ? Infinity : 1.2;
    for (const o of out.get(cur.b) || []) {
      const turn = wrap(dirAt(o.xz, 0) - d), t = leftmost ? -turn : Math.abs(turn);
      if (Math.abs(turn) < 1.2 && t < bt && !loop.includes(o)) { bt = t; best = o; }
    }
    if (!best) return null;
    loop.push(best); len += best.length; cur = best;
  }
  if (cur.b !== g.a || len > (leftmost ? 130 : 260)) return null;
  let area = 0;
  for (const s of loop) for (let i = 0; i < s.xz.length - 2; i += 2) area += s.xz[i] * -s.xz[i + 3] - s.xz[i + 2] * -s.xz[i + 1];
  area /= 2; // positive = counter-clockwise seen from above (x east, -z north)
  return (4 * Math.PI * area) / (len * len) > (leftmost ? 0.85 : 0.75) ? loop : null;
}

/** Two lanes of one street, there and back: 25 m away from the roundabout they lie side by side. */
function sameArm(into, out) {
  const a = pointOnLane(into, Math.max(0, into.length - 25), 0, P0), b = pointOnLane(out, Math.min(out.length, 25), 0, P1);
  return Math.hypot(a.x - b.x, a.z - b.z) < 20;
}
/** How much draws a driver on a roundabout to exit o. Not how sharp the turn is: that is the same at every arm. Hardly anybody turns back. */
function pullOf(o, only, entry) {
  if (only === 'bus' ? o.busClosed : o.closed) return 0;
  return (1 + o.cls.rank * o.cls.rank) * (o.deadEnd || (only && o.narrowEnd) ? 0.03 : 1) * (entry && sameArm(entry, o) ? 0.02 : 1) * (only && !o.cls[only] ? 0.001 : 1) * (only && o.narrow ? 1e-6 : 1);
}
/** The same for all exits still ahead on the ring, from its piece o on, until the driver would be where they came in. */
function pullAhead(o, only, entry) {
  let sum = 0;
  for (let l = o, n = 0; l && n < 40; n++) {
    if (l.to === entry?.to || (n && l === o)) break;
    for (const e of l.to.out) if (!e.ring) sum += pullOf(e, only, entry);
    l = l.to.out.find((e) => e.ring);
  }
  return sum;
}

/** Is there no way on from o but to where the tour has been? */
function leadsBack(o, tour, far = 2) {
  if (tour.includes(o.to)) return true;
  const on = far && o.to.crossing === tour[0].crossing ? o.to.out.filter((l) => l !== o.reverse) : [];
  return on.length > 0 && on.every((l) => leadsBack(l, tour, far - 1));
}
function chooseNext(lane, only, random, { tour, came, entry }) {
  if (only && lane.narrowEnd && lane.reverse && !lane.reverse.narrow) return lane.reverse; // closeTraps counted on that
  let total = 0;
  const w = [];
  for (const o of lane.to.out) {
    let k = 0;
    if (lane.ring) k = o.ring ? pullAhead(o, only, entry) + 1e-9 : pullOf(o, only, entry);
    else if (o !== lane.reverse && !(only === 'bus' ? o.busClosed : o.closed)) {
      const turn = Math.abs(wrap(o.startDir - lane.endDir));
      k = (1 + o.cls.rank * o.cls.rank) * (turn < 0.5 ? 3 : turn < 2 ? 1 : turn < 2.5 ? 0.05 : o.internal ? 1e-5 : 0.002); // back the way it came only where there is no other way, and never by a hairpin within a crossing
      if (o.deadEnd || (only && o.narrowEnd)) k *= 0.03;
      if (lane.internal) { // two divided streets meet in a square: nobody drives round and round in it, and few turn back
        if (leadsBack(o, tour)) k *= 1e-4;
        if (!o.internal && Math.abs(wrap(o.startDir - came)) > 2.3) k *= 0.05;
      }
      if (only && !o.cls[only]) k *= 0.001;
      if (only && o.narrow) k *= 1e-6; // only one that is in there already
    }
    w.push(k); total += k;
  }
  if (!total) return lane.reverse; // cul-de-sac: turn around (null on a one-way: leave the map)
  let p = random() * total;
  for (let i = 0; i < w.length; i++) if (w[i] && (p -= w[i]) <= 0) return lane.to.out[i];
  return lane.to.out[w.findIndex((k) => k > 0)];
}

/** Where a two-way street turns by more than 60 degrees within a few metres, a narrow one by more than 40: too tight for two to meet there. Also where it becomes the next street, without a crossing. */
function bendsOf(lane) {
  const found = [];
  if (!lane.reverse || lane.internal || lane.highway || lane.wide) return found;
  const tight = (half) => (half * 2 < NARROW ? 0.77 : 0.5), most = tight(lane.half);
  // The middle of the bend, and the same place for both directions: half a metre between them, and two who are as near to it each wait for the other.
  const known = lane.reverse.bends?.filter((s) => s < lane.reverse.length);
  if (known) for (const s of known) found.unshift(lane.length - s);
  let from = 0;
  if (!known) for (let s = 5; s <= lane.length - 4; s++) {
    const a = pointOnLane(lane, s - 4, 0, P0), b = pointOnLane(lane, Math.min(lane.length, s + 4), 0, P1), sharp = s <= lane.length - 5 && a.dx * b.dx + a.dz * b.dz < most;
    if (sharp) from ||= s; else if (from) { found.push((from + s - 1) / 2); from = 0; }
  }
  const [on, ...more] = lane.to.crossing ? [] : lane.to.out.filter((o) => o !== lane.reverse);
  if (on?.reverse && !more.length && !on.wide && Math.cos(on.startDir - lane.endDir) < tight(Math.min(on.half, lane.half))) found.push(lane.length);
  return found;
}

const NARROW = 6; // m
/** How far to the right somebody can move in a street, m: in a narrow one with two wheels just over the kerb at most, or, where two could not pass each other otherwise, as far as that takes if both move over. */
function roomBeside(lane, width) {
  if (lane.half * 2 >= NARROW) return Infinity;
  return Math.max(0.03, lane.half - lane.offset - width / 2 + 0.3, lane.reverse ? width / 2 + 0.1 - lane.offset : 0);
}
/** How far from the corner between two lanes a vehicle begins to turn, m. In a bend of a narrow street later, so that it does not cut over the pavement: with a radius of 6 m. */
function roundFrom(a, b) {
  const most = Math.min(7, a.length * 0.45, b.length * 0.45);
  if (a.half * 2 >= NARROW && b.half * 2 >= NARROW) return most;
  return Math.min(most, Math.max(2.5, 6 * Math.tan(Math.min(1.5, Math.abs(wrap(b.startDir - a.endDir)) / 2))));
}
function turnSpeed(a, b) {
  const t = Math.abs(wrap(b.startDir - a.endDir));
  return t > 2.4 ? 2.5 : t > 1 || (t > 0.5 && Math.min(a.half, b.half) * 2 < NARROW) ? 4.5 : t > 0.5 ? 7 : Infinity;
}

/** Where v's route goes on behind that lane. Its own lane may be in the route once more: it drives round a square and comes back. */
const after = (v, lane) => (lane === v.lane ? 0 : v.route.indexOf(lane) + 1);
/** The way v takes over a crossing, from the stop line on `from` to the first metres of `to`: x, z every 1.5 m. */
function wayAcross(from, to, v) {
  const next = after(v, from);
  return wayAlong([from, ...v.route.slice(next, v.route.indexOf(to, next) + 1)], v);
}
function wayAlong(lanes, v) {
  const from = lanes[0], to = lanes.at(-1), side = lanes.some((l) => l.wide) ? v.side || (v.looks < 0.5 ? 0.5 : -0.5) : 0; // from the middle there are two ways on, see sideOn
  const known = (from.ways ??= []).find((w) => w.side === side && w.lanes.length === lanes.length && w.lanes.every((l, i) => l === lanes[i]));
  if (known) return known;
  const p = {}, pts = [], at = []; // at: metres along the way
  let from0 = Math.min(6, from.length) - from.length;
  lanes.forEach((lane, i) => {
    const w = { lane, prev: lanes[i - 1], route: lanes.slice(i + 1), side: v.side, sideBefore: v.side, looks: v.looks, slide: 0, off: lane.laneGap * v.side };
    const start = i ? 0 : Math.max(0, lane.length - 6), end = lane === to ? Math.min(6, lane.length) : lane.length;
    for (let s = start; s < end; s += 1.5) { pathPoint(w, s, p); pts.push(p.x, p.z); at.push(from0 + s); }
    from0 += lane.length;
  });
  const way = { pts, at, lanes, side, to, meets: new Map(), until: new Map() };
  from.ways.push(way);
  return way;
}
/** Do two ways over a crossing merge or come so close that only one vehicle can go at a time? big: one of them is a bus or lorry. */
function meet(a, b, big) {
  if (a.to === b.to) return true;
  let near = a.meets.get(b);
  if (near === undefined) {
    near = Infinity;
    for (let i = 0; i < a.pts.length; i += 2) for (let j = 0; j < b.pts.length; j += 2) near = Math.min(near, Math.hypot(a.pts[i] - b.pts[j], a.pts[i + 1] - b.pts[j + 1]));
    a.meets.set(b, near); b.meets.set(a, near);
  }
  return near < (big ? 2.9 : 2.4);
}

/** Is o, on its way h over a crossing, out of the way of somebody who wants to take `path`? On a big roundabout that is long before it leaves. */
function hasPassed(o, h, path, big) {
  const k = h.path.lanes.indexOf(o.lane), tail = o.type.length / 2;
  if (k < 1) return false;
  if (path.lanes.indexOf(o.lane) > 0 && (!o.lane.wide || o.side === path.side)) return o.s > tail + 1; // ahead of us on the same way: follow it
  let at = Math.min(6, h.path.lanes[0].length) + o.s;
  for (let i = 1; i < k; i++) at += h.path.lanes[i].length;
  return at - tail - 1 > lastMeeting(h.path, path, big);
}
/** How many metres along a the last place lies where it comes close to b. */
function lastMeeting(a, b, big) {
  const key = big ? 1 : 0, known = a.until.get(b) ?? [];
  if (known[key] === undefined) {
    known[key] = -Infinity;
    for (let i = a.at.length - 1; i >= 0 && known[key] === -Infinity; i--)
      for (let j = 0; j < b.pts.length; j += 2) if (Math.hypot(a.pts[2 * i] - b.pts[j], a.pts[2 * i + 1] - b.pts[j + 1]) < (big ? 2.9 : 2.4)) { known[key] = a.at[i]; break; }
    a.until.set(b, known);
  }
  return known[key];
}

function isGreen(lane, lampTime) {
  // Same rule as the lamps: streets running mostly east-west go first, the others half a cycle later.
  const phase = Math.abs(Math.sin(lane.lampDir)) > Math.abs(Math.cos(lane.lampDir)) ? 0 : SIGNAL_CYCLE / 2;
  return (lampTime + phase) % SIGNAL_CYCLE < SIGNAL_GREEN;
}

/**
 * How far before the end of its lane a vehicle waits: normally a car length or so, but further back where
 * streets meet at a slant and the others would drive through the corner of whoever is waiting there.
 * The last piece of a street may be shorter than a car: then the line may lie on the piece before it, and be further back than the lane is long.
 */
function stopLine(lane, laneGrid) {
  const x = lane.to.crossing;
  if (!x || lane.internal) return Math.min(5.5, lane.length * 0.3);
  const from = lane.from.in.filter((l) => l !== lane.reverse), before = !lane.from.crossing && from.length === 1 && lane.length < SHORT ? from[0] : null;
  const whole = lane.length + (before ? before.length : 0), usual = Math.min(5.5, whole * 0.3);
  const others = [], p = {}; // points on the paths of the others through this crossing
  for (const o of laneGrid.near(lane.to.x, lane.to.z, 40)) {
    const comes = o.to.crossing === x, goes = o.from.crossing === x;
    if (o === lane || o === lane.reverse || !(comes || goes)) continue;
    for (const right of placesOn(o)) for (let d = 0; d <= Math.min(45, o.length); d += 1.5) {
      pointOnLane(o, goes ? d : o.length - d, right, p);
      others.push(p.x, p.z);
    }
  }
  const free = (d) => {
    for (const right of placesOn(lane)) for (const back of [0, 2.3, 4.6]) {
      const s = lane.length - d - back;
      if (s < 0 && before) pointOnLane(before, before.length + s, right, p); else pointOnLane(lane, s, right, p);
      for (let i = 0; i < others.length; i += 2) if (Math.hypot(others[i] - p.x, others[i + 1] - p.z) < 2.4) return false;
    }
    return true;
  };
  let at = usual;
  for (let d = usual; d <= Math.min(25, whole * 0.6); d += 1.5) if (free(d)) { at = d; break; }
  // Behind the zebra crossing, not on it.
  for (let i = lane.zebras.length - 1; i >= 0; i--) {
    const d = lane.length - lane.zebras[i];
    if (at + 4.8 > d - ZEBRA_STOP && at < d + ZEBRA_STOP && d + ZEBRA_STOP < lane.length - 3) at = d + ZEBRA_STOP;
  }
  return at;
}

/** Finds where car lanes cross tram tracks. Lanes are looked up once, the first time someone drives there. */
function createTracks(edges) {
  const CELL = 40, grid = new Map(), key = (i, j) => i * 100003 + j;
  const cells = (ax, az, bx, bz, fn) => {
    for (let i = Math.floor(Math.min(ax, bx) / CELL); i <= Math.floor(Math.max(ax, bx) / CELL); i++)
      for (let j = Math.floor(Math.min(az, bz) / CELL); j <= Math.floor(Math.max(az, bz) / CELL); j++) fn(key(i, j));
  };
  for (const { pts: p, tunnel } of edges) if (!tunnel) for (let k = 0; k < p.length - 2; k += 2) {
    const seg = [p[k], p[k + 1], p[k + 2], p[k + 3]];
    cells(...seg, (c) => { if (grid.has(c)) grid.get(c).push(seg); else grid.set(c, [seg]); });
  }
  return {
    /** [[metres along the lane, half the length of lane the tram needs], ...] */
    crossings(lane) {
      const out = [], { xz, cum } = lane;
      if (lane.bridge) return out;
      for (let i = 0; i < cum.length - 1; i++) {
        const ax = xz[2 * i], az = xz[2 * i + 1], dx = xz[2 * i + 2] - ax, dz = xz[2 * i + 3] - az, l = Math.hypot(dx, dz);
        if (l) cells(ax, az, ax + dx, az + dz, (c) => {
          for (const [px, pz, qx, qz] of grid.get(c) || []) {
            const ex = qx - px, ez = qz - pz, el = Math.hypot(ex, ez), cross = dx * ez - dz * ex, sin = Math.abs(cross) / (l * el);
            if (!(sin > 0.5)) continue;            // running along the street, not across it
            const t = ((px - ax) * ez - (pz - az) * ex) / cross, u = ((px - ax) * dz - (pz - az) * dx) / cross;
            if (t < 0 || t > 1 || u < 0 || u > 1) continue;
            const at = cum[i] + t * l;
            if (!out.some((o) => Math.abs(o[0] - at) < 0.5)) out.push([at, 2.4 / sin]);
          }
        });
      }
      out.sort((a, b) => a[0] - b[0]);
      // Double track counts as one crossing: there is no room to wait in between.
      for (let i = out.length - 1; i > 0; i--) {
        const [a, ah] = out[i - 1], [b, bh] = out[i];
        if (b - bh - a - ah < 7) { const from = Math.min(a - ah, b - bh), to = Math.max(a + ah, b + bh); out.splice(i - 1, 2, [(from + to) / 2, (to - from) / 2]); }
      }
      return out;
    },
  };
}

/** Adds the next `range` metres of a tram's track to pts, a point every 2.5 m. */
function trackPoints(t, range, pts) {
  let base = 0, next = t.s + 2.5;
  for (const e of t.path) {
    const p = e.pts, c = e.cum;
    for (let k = 1; k < c.length && next <= t.s + range; k++) {
      const l = c[k] - c[k - 1], dx = (p[2 * k] - p[2 * k - 2]) / l, dz = (p[2 * k + 1] - p[2 * k - 1]) / l;
      for (; next <= base + c[k] && next <= t.s + range; next += 2.5) {
        const o = next - base - c[k - 1];
        if (o >= 0) pts.push(p[2 * k - 2] + dx * o, p[2 * k - 1] + dz * o, dx, dz, 0);
      }
    }
    base += e.len;
    if (base > t.s + range) return;
  }
}

/** Point on the way v will take, d metres in front of its middle. */
function pointAhead(v, d, out) {
  let s = v.s + d;
  if (s < v.lane.length) return pathPoint(v, s, out);
  s -= v.lane.length;
  let lane = v.route[0] || v.lane;
  for (let i = 1; s > lane.length && i < v.route.length; i++) { s -= lane.length; lane = v.route[i]; }
  pointOnLane(lane, Math.min(s, lane.length), offsetOn(v, lane), E);
  out.x = E.x; out.z = E.z;
  return out;
}

/** Lane queues are ordered front-most vehicle first. */
function insertVehicle(lane, v) {
  let i = lane.vehicles.length;
  while (i > 0 && lane.vehicles[i - 1].s < v.s) i--;
  lane.vehicles.splice(i, 0, v);
}

function pickPaint(type, random) {
  if (!type.own) return BUS_PAINT[Math.floor(random() * BUS_PAINT.length)];
  let r = random() * type.own.reduce((sum, [, n]) => sum + n, 0);
  return (type.own.find(([, n]) => (r -= n) < 0) ?? type.own[0])[0];
}

function pickType(random) {
  let r = random();
  for (const t of TYPES) if ((r -= t.share) < 0) return t;
  return TYPES[0];
}

// ====================================================================== geometry on lanes

/** Is it a one-way street with parked cars on both sides? */
const squeezed = (lane) => !!lane.beside && !lane.reverse && !lane.shift;

/** Main streets with a row of cars at one kerb only: 8 m less those leaves nearly 3 m each way, 5.2 m more than 3 m one way. */
const roomForBuses = (lane) => lane.seg.c !== 'residential' && !squeezed(lane) && lane.half >= (lane.reverse ? 3.9 : 2.6);

/** Metres right of the middle of the street, s along the lane: `shift` more beside the rows of parked cars (`beside`: from, to in metres). */
function offsetAt(lane, s) {
  if (!lane.shift) return lane.offset;
  let t = 0;
  for (const [from, to] of lane.beside) t = Math.max(t, 1 - Math.max(0, from - s, s - to) / 8);
  return lane.offset + lane.shift * t * t * (3 - 2 * t);
}

/**
 * Where a two-way street splits into two one-way halves, these are drawn from one point: near it each half would be driven down
 * the middle of the street, through whoever comes the other way. There both keep to the right, as on the undivided street.
 */
const SPLIT_STEP = 2, SPLIT_REACH = 40, SPLIT = { k: 0, offset: 0 };
function findSplits(node) {
  const whole = node.out.find((l) => l.reverse && !l.highway);
  if (!whole) return;
  for (const i of node.in) for (const o of node.out) {
    if (i.reverse || o.reverse || i.highway || o.highway || Math.abs(wrap(o.startDir - i.endDir)) < 2.2) continue;
    for (const [lane, other, end] of [[i, o, true], [o, i, false]]) {
      const ks = [], p = {};
      for (let d = 0; d <= Math.min(SPLIT_REACH, lane.length); d += SPLIT_STEP) {
        pointOnLane(lane, end ? lane.length - d : d, 0, p);
        const h = projectOnLane(other, p.x, p.z);
        if (d > 3 && h.right > 0.3) break; // the other half is on our right: nothing to keep clear of
        const k = 1 - h.dist / (2 * whole.offset);
        if (k <= 0) break;
        ks.push(k);
      }
      if (ks.length > 1) (lane.splits ??= []).push({ end, ks, offset: whole.offset });
    }
  }
}
/** How much of that applies at s: k 0..1 of the way from the usual place to `offset` metres right of the middle. */
function splitAt(lane, s) {
  SPLIT.k = 0;
  for (const { end, ks, offset } of lane.splits) {
    const at = (end ? lane.length - s : s) / SPLIT_STEP, i = Math.floor(at);
    if (i >= ks.length) continue;
    const k = ks[i] + ((ks[i + 1] ?? 0) - ks[i]) * (at - i);
    if (k > SPLIT.k) { SPLIT.k = k; SPLIT.offset = offset; }
  }
  return SPLIT.k > 0 ? SPLIT : null;
}

/**
 * The two halves of a street often lie closer together than their left lanes need. There the left lane moves over to its own
 * side of the middle between them. So does a lane that lies half on the buses' own street, or that street half on it. lane.apart: every APART metres, how far right of its middle vehicles must keep at least.
 */
const JOINT = 30;                       // m from the end of a busway
const APART = 4, HALF_WIDE = 1.45; // half a bus and a hand's breadth
function keepApart(lane, laneGrid) {
  const n = Math.ceil(lane.length / APART) + 1, least = new Float32Array(n).fill(-Infinity), p = {}, q = {};
  let any = false;
  for (let i = 0; i < n; i++) {
    pointOnLane(lane, i * APART, 0, p);
    const dir = Math.atan2(p.dx, p.dz);
    for (const o of laneGrid.near(p.x, p.z, 8)) {
      const beside = (o.cls === BUSWAY) !== (lane.cls === BUSWAY); // buses on their own street, cars on the one next to it
      if (o === lane || o.highway || (o.reverse && !beside)) continue;
      const h = projectOnLane(o, p.x, p.z);
      if (o.cls === BUSWAY && Math.min(h.s, o.length - h.s) < JOINT) continue; // it joins the street there or leaves it: that is a crossing, not its other half
      if (beside && Math.abs(wrap(h.dir - dir)) < 0.5) { // the same way: the one on the right moves over
        if (h.dist > 8 || (lane.cls === BUSWAY && Math.min(i * APART, lane.length - i * APART) < JOINT)) continue;
        const across = (right) => { pointOnLane(o, h.s, right, q); return (q.z - p.z) * p.dx - (q.x - p.x) * p.dz; }; // m that o's vehicles are to our right
        const need = Math.min(across(o.laneGap) + 2 * HALF_WIDE - 0.3, lane.half - 1.28); // no further than a bus fits onto the asphalt
        if (across(0) < 0 && need > -lane.laneGap && need > least[i]) { least[i] = need; any = true; }
        continue;
      }
      if (o.reverse) continue;
      if (h.right > 0.3 || h.dist > 8 || Math.abs(wrap(h.dir - dir)) < 2.6) continue; // not oncoming, or on our right
      const need = o.wide ? HALF_WIDE - h.dist / 2 : 2 * HALF_WIDE - h.dist; // a narrow half has its cars in the middle
      if (need > -lane.laneGap && need > least[i]) { least[i] = need; any = true; }
    }
  }
  if (!any) return;
  for (let i = 1; i < n; i++) least[i] = Math.max(least[i], least[i - 1] - 0.5); // no sudden swerves
  for (let i = n - 2; i >= 0; i--) least[i] = Math.max(least[i], least[i + 1] - 0.5);
  lane.apart = least;
}

/** Point at distance s along the lane, `right` metres to the right of its middle, on the driving side. Also returns the direction (dx, dz). */
function pointOnLane(lane, s, right, out = {}) {
  const { xz, cum } = lane;
  s = Math.max(0, Math.min(lane.length, s));
  let i = 0;
  while (i < cum.length - 2 && cum[i + 1] < s) i++;
  const j = 2 * i, l = cum[i + 1] - cum[i] || 1, t = (s - cum[i]) / l;
  let dx = (xz[j + 2] - xz[j]) / l, dz = (xz[j + 3] - xz[j + 1]) / l;
  // Blend the direction near vertices so the offset path has no steps.
  const near = Math.min(3, l / 2), before = s - cum[i], after = cum[i + 1] - s;
  let k = -1, w = 0;
  if (before < near && i > 0) { k = j - 2; w = 0.5 * (1 - before / near); }
  else if (after < near && i < cum.length - 2) { k = j + 2; w = 0.5 * (1 - after / near); }
  const x = xz[j] + (xz[j + 2] - xz[j]) * t, z = xz[j + 1] + (xz[j + 3] - xz[j + 1]) * t;
  if (k >= 0) {
    const ex = xz[k + 2] - xz[k], ez = xz[k + 3] - xz[k + 1], el = Math.hypot(ex, ez) || 1;
    dx = dx * (1 - w) + (ex / el) * w; dz = dz * (1 - w) + (ez / el) * w;
    const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl;
  }
  let off;
  if (lane.mid === null || lane.highway) off = roomFor(lane, s, right);
  else { // where the outer lanes had to move over, those between them do too
    const g = lane.laneGap, a = roomFor(lane, s, -g);
    off = a + ((roomFor(lane, s, g) - a) * (right + g)) / (2 * g);
  }
  out.x = x - dz * off; out.z = z + dx * off; out.dx = dx; out.dz = dz;
  return out;
}

/** `right` metres to the right of the middle of the lane, or as near to it as oncoming traffic and walls allow. */
function roomFor(lane, s, right) {
  right = spread(lane, s, right);
  if (lane.apart) {
    const at = s / APART, j = Math.min(lane.apart.length - 2, Math.floor(at)), a = lane.apart[j];
    const least = a + (lane.apart[j + 1] - a) * (at - j);
    if (least > right) right = least;
  }
  const split = lane.splits && splitAt(lane, s);
  if (split) right += (split.offset - right) * split.k;
  return clearOfWalls(lane, s, offsetAt(lane, s) + right); // to the right: Sweden drives on the right
}

/** Where walls, parked cars or the other half of the street push two lanes side by side together: [from, to, least room between the middles of two cars there], m. */
function tightPlaces(lane) {
  const found = [], a = {}, b = {}, STEP = 2, most = lane.mid === null ? 2.65 : 5.3; // two buses need no more, nor three
  for (let s = 0; s <= lane.length; s += STEP) {
    pointOnLane(lane, s, -lane.laneGap, a); pointOnLane(lane, s, lane.laneGap, b);
    const room = Math.hypot(b.x - a.x, b.z - a.z), last = found[found.length - 1];
    if (room > most) continue;
    // Pieces of their own where the room differs much: a bus need not wait for where only it is too wide.
    if (last && s - last[1] < 1.5 * STEP && Math.abs(last[2] - room) < 0.3) { last[1] = s; last[2] = Math.min(last[2], room); } else found.push([s, s, room]);
  }
  return found;
}

/** On which side the ramp l joins a highway: 1 = into its right lane, as nearly all do, -1 = into the left one. */
function rampSide(l) {
  if (l.joins) return l.joins;
  const m = l.ramp && l.to.in.find((o) => o !== l && o.lanes && !o.ramp), back = m ? Math.min(30, l.length, m.length) : 0;
  if (!m) return (l.joins = 1);
  const a = pointOnLane(m, m.length - back, 0), b = pointOnLane(l, l.length - back, 0);
  return (l.joins = (b.z - a.z) * a.dx - (b.x - a.x) * a.dz < 0 ? -1 : 1);
}

/** Where a highway forks: on which side n leaves, 1 = right, -1 = left; 0 = no fork, or n is the road that an exit leaves. */
function forkSide(n) {
  if (n.leaves !== undefined) return n.leaves;
  const o = n.highway && n.from.out.find((m) => m !== n && m.highway && (n.ramp || !m.ramp)), d = o ? Math.min(30, n.length, o.length) : 0;
  if (!o) return (n.leaves = n.ramp ? 1 : 0);
  const a = pointOnLane(o, d, 0), b = pointOnLane(n, d, 0), from = pointOnLane(o, 0, 0);
  return (n.leaves = (b.z - a.z) * from.dx - (b.x - a.x) * from.dz < 0 ? -1 : 1);
}

const P0 = {}, P1 = {}, P2 = {}, E = {}, BESIDE = {};
/** Where v should drive now, in metres to the right of the middle of its lane. The end of a ramp bends towards the lane it joins,
 * and to the middle before it goes on with a single lane. */
function laneOffset(v) {
  const l = v.lane, n = v.route[0];
  if (l.highway && l.ramp) {
    if (!n?.highway || l.length - v.s >= TAPER) return 0;
    return n.lanes ? n.offset - l.offset + n.laneGap * rampSide(l) : Math.min(0, n.offset - l.offset);
  }
  return l.laneGap * v.side;
}
/** Where vehicles drive on l, m to the right of its middle. */
const placesOn = (l) => (!l.wide ? [0] : l.mid === null ? [-l.laneGap, l.laneGap] : [-l.laneGap, l.mid, l.laneGap]);
/** A third of the cars drive in the middle of three lanes in the city. Buses don't look for it: they have to get to their stops. */
const likesMiddle = (type, looks) => type !== BUS && looks > 1 / 3 && looks < 2 / 3;
/** Which lane v takes on l: its own, but where the middle one ends, one of the two that are left. */
const sideOn = (v, l) => (v.side || l.mid !== null || !l.wide || (l.highway && v.lane.highway) ? v.side : v.looks < 0.5 ? 1 : -1);
/** Is v in that lane, or not out of it yet while it moves over? */
const inLane = (v, side) => v.side === side || (v.leaving === side && Math.abs(v.slide) > 1);
/** Does o drive in front of v, or behind it, if v takes that lane? */
const sameLane = (v, o, side) => inLane(o, side) || inLane(v, o.side) || (Math.abs(v.slide) > 1 && inLane(o, v.leaving));
const streetOffset = (v, l) => { const side = l === v.prev ? v.sideBefore : sideOn(v, l); return side ? l.laneGap * side : l.mid ?? 0; };
/** Where v drives on l: on highways it glides from lane to lane, on city streets it turns with its lane. */
const offsetOn = (v, l) => (l.highway && v.lane.highway ? v.off + v.lane.offset - l.offset : streetOffset(v, l) + v.slide); // the lanes of one road may lie further left than those of the next
/** Point on the vehicle's path: its lane, with junctions rounded by a Bézier curve. */
function pathPoint(v, s, out) {
  let a = null, b = null, d = 0; // d = signed distance from the node
  if (v.route[0] && s > v.lane.length / 2) { a = v.lane; b = v.route[0]; d = s - a.length; }
  else if (v.prev && s <= v.lane.length / 2) { a = v.prev; b = v.lane; d = s; }
  if (a) {
    const r = roundFrom(a, b);
    if (Math.abs(d) < r) {
      pointOnLane(a, a.length - r, offsetOn(v, a), P0); pointOnLane(b, r, offsetOn(v, b), P2);
      pointOnLane(a, a.length, offsetOn(v, a), P1); pointOnLane(b, 0, offsetOn(v, b), E);
      // Control point: where the two lane lines meet, or midway if they are nearly parallel.
      const cross = P1.dx * E.dz - P1.dz * E.dx;
      let cx = (P1.x + E.x) / 2, cz = (P1.z + E.z) / 2;
      if (Math.abs(cross) > 0.35) {
        const t = ((E.x - P1.x) * E.dz - (E.z - P1.z) * E.dx) / cross;
        if (Math.abs(t) < 8) { cx = P1.x + P1.dx * t; cz = P1.z + P1.dz * t; }
      }
      const t = (d + r) / (2 * r), u = 1 - t;
      out.x = u * u * P0.x + 2 * u * t * cx + t * t * P2.x;
      out.z = u * u * P0.z + 2 * u * t * cz + t * t * P2.z;
      return out;
    }
    if (d > 0 && a === v.lane) { pointOnLane(b, d, offsetOn(v, b), E); out.x = E.x; out.z = E.z; return out; }
    if (d < 0 && b === v.lane) { pointOnLane(a, a.length + d, offsetOn(v, a), E); out.x = E.x; out.z = E.z; return out; }
  }
  pointOnLane(v.lane, s, offsetOn(v, v.lane), E);
  // Past the end of the known path: carry on straight.
  const over = s < 0 ? s : Math.max(0, s - v.lane.length);
  out.x = E.x + E.dx * over; out.z = E.z + E.dz * over;
  return out;
}

/** Where the line from x, z on by dx, dz crosses a lane, in metres from its start; not where it runs nearly along it. */
function crossingsOf(lane, x, z, dx, dz) {
  const p = lane.xz, found = [], long = Math.hypot(dx, dz);
  for (let i = 0; i < p.length - 2; i += 2) {
    const ux = p[i + 2] - p[i], uz = p[i + 3] - p[i + 1], l = Math.hypot(ux, uz), across = ux * dz - uz * dx;
    if (Math.abs(across) < 0.35 * l * long || !across) continue; // 20 degrees
    const ex = x - p[i], ez = z - p[i + 1], t = (ex * dz - ez * dx) / across, u = (ex * uz - ez * ux) / across;
    if (Math.min(t, u) > -1e-6 && Math.max(t, u) < 1 + 1e-6) found.push(lane.cum[i / 2] + t * l);
  }
  return found;
}

function projectOnLane(lane, x, z) {
  const p = lane.xz;
  let best = { dist: Infinity, s: 0, right: 0, dir: 0 };
  for (let i = 0; i < p.length - 2; i += 2) {
    const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], l = Math.hypot(dx, dz) || 1;
    const t = Math.max(0, Math.min(l, ((x - p[i]) * dx + (z - p[i + 1]) * dz) / l));
    const ex = x - p[i] - (dx / l) * t, ez = z - p[i + 1] - (dz / l) * t, d = Math.hypot(ex, ez);
    if (d < best.dist) best = { dist: d, s: lane.cum[i / 2] + t, right: (ez * dx - ex * dz) / l, dir: Math.atan2(dx, dz) };
  }
  return best;
}

function insideVehicle(v, x, z, grow) {
  const dx = x - v.x, dz = z - v.z, far = (v.type.length + v.type.width) / 2 + 2 * grow;
  if (Math.abs(dx) > far || Math.abs(dz) > far) return false; // most are: spares the sine, this is asked thousands of times a second
  const sh = Math.sin(v.heading), ch = Math.cos(v.heading);
  return Math.abs(dx * sh + dz * ch) < v.type.length / 2 + grow && Math.abs(dz * sh - dx * ch) < v.type.width / 2 + grow;
}

/** Heading (three.js convention: 0 = +z) of the polyline piece starting at array index i. */
function dirAt(xz, i) { return Math.atan2(xz[i + 2] - xz[i], xz[i + 3] - xz[i + 1]); }
function wrap(a) { return Math.atan2(Math.sin(a), Math.cos(a)); }
function polyLength(xz) {
  let l = 0;
  for (let i = 2; i < xz.length; i += 2) l += Math.hypot(xz[i] - xz[i - 2], xz[i + 1] - xz[i - 1]);
  return l;
}
/** Sum of all direction changes along the polyline, in radians. */
function totalTurn(xz) {
  let sum = 0;
  for (let i = 4; i < xz.length; i += 2) {
    const ax = xz[i - 2] - xz[i - 4], az = xz[i - 1] - xz[i - 3], bx = xz[i] - xz[i - 2], bz = xz[i + 1] - xz[i - 1];
    sum += Math.abs(Math.atan2(ax * bz - az * bx, ax * bx + az * bz));
  }
  return sum;
}
function reversed(xz) {
  const n = xz.length, out = new Float64Array(n);
  for (let i = 0; i < n; i += 2) { out[i] = xz[n - 2 - i]; out[i + 1] = xz[n - 1 - i]; }
  return out;
}

// ====================================================================== drawing: per type one mesh for vehicles close by, one for the rest

/**
 * What the lamps do to their surroundings at dusk, at night and in rain, in two draws for all vehicles together.
 * On the road: dipped headlights, further along the kerb than towards oncoming traffic, and red behind the car. This
 * multiplies what is there, so markings and setts show up in the beam. In the air: a halo round each lamp, seen from
 * where it shines, and its long reflection on a wet street.
 */
function createLights(ctx, lampsOf) {
  const { THREE } = ctx, night = ctx.sky?.uniforms?.night ?? { value: 0 }, rain = ctx.sky?.uniforms?.rain ?? { value: 0 };
  // One quad per effect. kind: x = what it is, y = which side of the vehicle, z = front (1) or rear (-1).
  // A fourth number cuts it into rows, so that it can follow the road.
  const quads = (list) => {
    const pos = [], kind = [], index = [];
    for (const k of list) {
      const a = pos.length / 3, rows = k[3] || 1;
      for (let j = 0; j <= rows; j++) for (const x of [-1, 1]) { pos.push(x, (2 * j) / rows - 1, 0); kind.push(k[0], k[1], k[2]); }
      for (let j = 0; j < rows; j++) { const b = a + 2 * j; index.push(b, b + 1, b + 3, b, b + 3, b + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('kind', new THREE.Float32BufferAttribute(kind, 3));
    g.setIndex(index);
    return g;
  };
  const lamps = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
  // Dipped headlights on the road at p (x to the left, y forward), from lamps at x = +-side.
  const BEAM = `
    float beam(vec2 p, float side) {
      float reach = mix(12.0, 19.0, smoothstep(1.0, -1.5, p.x / (1.0 + 0.12 * p.y)));
      vec2 u = (p.x + vec2(side, -side)) / (0.45 + 0.2 * p.y), lobe = exp(-u * u);
      return (lobe.x + lobe.y) * smoothstep(0.0, 4.0, p.y) * pow(max(0.0, 1.0 - p.y / reach), 1.6) * smoothstep(7.0, 5.0, abs(p.x)) * smoothstep(vFree + 0.6, vFree - 1.0, p.y); // the car in front catches it
    }`;
  const head = new THREE.InstancedBufferAttribute(new Float32Array(MAX_VEHICLES * 4), 4), rear = new THREE.InstancedBufferAttribute(new Float32Array(MAX_VEHICLES * 4), 4);
  const matrices = new THREE.InstancedBufferAttribute(new Float32Array(MAX_VEHICLES * 16), 16);
  const bend = new THREE.InstancedBufferAttribute(new Float32Array(MAX_VEHICLES * 4), 4); // how far the road rises above the vehicle's own plane, 6.7, 13.3 and 20 m ahead; and metres to whoever is in front (on a bridge or in a tunnel -1 less that)
  const buffers = [head, rear, matrices, bend];
  for (const a of buffers) a.setUsage(THREE.DynamicDrawUsage);
  const make = (name, geometry, vertex, fragment, blending) => {
    geometry.setAttribute('head', head); geometry.setAttribute('rear', rear); geometry.setAttribute('bend', bend);
    const m = new THREE.InstancedMesh(geometry, new THREE.ShaderMaterial({
      name, uniforms: { ...HANDOVER, uNight: night, uRain: rain }, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, ...blending,
      vertexShader: `
        attribute vec3 kind; attribute vec4 bend; attribute vec4 head, rear; // lamp: side, height, along; and how hard it shines
        varying vec2 vP; varying vec4 vLight; varying float vFree, vHigh;
        uniform float uNight, uRain;
        ${HANDED_OVER}
        float rise() { return position.y < -0.9 ? 0.0 : position.y < 0.0 ? bend.x : position.y < 0.9 ? bend.y : bend.z; }
        void main() {
          vec4 lamp = kind.z > 0.0 ? head : rear;
          vec3 at = vec3(lamp.x * kind.y, lamp.yz);
          vP = position.xy; vFree = bend.w < -0.5 ? -1.0 - bend.w : bend.w;
          ${vertex}
        }`,
      fragmentShader: `varying vec2 vP; varying vec4 vLight; varying float vFree, vHigh; uniform float uNight, uRain;\n${BEAM}\n${CAST_LIGHT}\nvoid main() { ${fragment} }`,
    }), MAX_VEHICLES);
    m.instanceMatrix = matrices;
    m.name = name; m.count = 0; m.visible = false; m.frustumCulled = false;
    ctx.scene.add(m);
    return m;
  };
  const road = make('traffic-beams', quads([[0, 0, 1, 3], [1, 0, -1]]), `
      // The road in front (20 m) or behind (4.5 m), in the vehicle's own axes: x to its left, z forward.
      vec2 p = kind.x < 0.5 ? vec2(position.x * 7.0, (position.y * 0.5 + 0.5) * 20.0) : vec2(position.x * 2.6, (position.y * 0.5 + 0.5) * 4.5);
      vP = p;
      vLight = vec4(lamp.x, lamp.w, kind.x, 0.0);
      vec4 spot = vec4(p.x, 0.07 + (kind.x < 0.5 ? rise() : 0.0), lamp.z + (kind.x < 0.5 ? p.y : -p.y), 1.0), mv = viewMatrix * instanceMatrix * spot;
      vLight.y *= (1.0 - smoothstep(180.0, 320.0, -mv.z)) * handedOver(instanceMatrix[3].xz, step(bend.w, -0.5));
      vHigh = (instanceMatrix * spot).y - uLitBase;
      gl_Position = projectionMatrix * mv;`, `
      float z = vP.y;
      if (vLight.z < 0.5) {
        gl_FragColor = vec4(vec3(1.0, 0.93, 0.78) * (1.0 - exp(-2.2 * beam(vP, vLight.x))) * vLight.y * uNight, 1.0);
      } else {
        float f = exp(-0.55 * dot(vP, vP)) * smoothstep(4.5, 2.5, z) * smoothstep(2.6, 1.6, abs(vP.x)) * smoothstep(0.0, 0.5, z);
        gl_FragColor = vec4(vec3(1.0, 0.05, 0.02) * f * vLight.y * uNight, 1.0);
      }
      #ifdef FROM_ABOVE
        gl_FragColor = castLight(gl_FragColor.rgb * 5.0, vHigh);
      #endif
`,
  { blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  const air = make('traffic-glow', quads([...lamps.map(([x, z]) => [0, x, z]), ...lamps.map(([x, z]) => [1, x, z]), [2, 0, 1, 3]]), `
      mat3 turn = mat3(instanceMatrix);
      vec3 eye = (cameraPosition - instanceMatrix[3].xyz) * turn / dot(turn[2], turn[2]); // the camera in the vehicle's axes
      vec3 to = eye - at;
      float far = length(to), facing = dot(to / far, vec3(0.0, 0.0, kind.z));
      vec3 tint = kind.z > 0.0 ? vec3(1.0, 0.93, 0.78) : vec3(1.0, 0.07, 0.03);
      float power = lamp.w * max(uNight, 0.45 * uRain) * (1.0 - smoothstep(250.0, 500.0, far)) * smoothstep(1.5, 5.0, far);
      power *= kind.z > 0.0 ? 0.3 * smoothstep(-0.05, 0.3, facing) + 0.7 * pow(max(facing, 0.0), 5.0) : smoothstep(-0.05, 0.6, facing);
      vec4 mv;
      if (kind.x < 0.5) {
        mv = viewMatrix * instanceMatrix * vec4(at + vec3(0.0, 0.0, 0.05 * kind.z), 1.0);
        float r = (kind.z > 0.0 ? 0.8 : 0.55) + 0.008 * far;
        mv.xyz += normalize(-mv.xyz) * 0.4;       // in front of the bodywork round the lamp
        mv.xy += position.xy * r;
        vLight = vec4(tint * power * (kind.z > 0.0 ? 0.75 : 0.5), 0.0);
      } else if (kind.x > 1.5) {                   // a little light on the road itself: black asphalt has nothing to multiply
        vP = vec2(position.x * 7.0, (position.y * 0.5 + 0.5) * 20.0);
        mv = viewMatrix * instanceMatrix * vec4(vP.x, 0.07 + rise(), at.z + vP.y, 1.0);
        far = -mv.z;
        power = lamp.w * uNight * (1.0 - smoothstep(180.0, 320.0, far)) * handedOver(instanceMatrix[3].xz, step(bend.w, -0.5));
        mv.xyz *= 0.997;
        vLight = vec4(tint * power * 0.2, 2.0 + lamp.x);
      } else {                                     // where the wet road mirrors the lamp, drawn out towards the camera
        vec3 spot = mix(at, eye, at.y / max(at.y + eye.y, 0.1));
        vec2 way = normalize(to.xz);
        float len = clamp(0.9 * length(spot.xz - at.xz), 0.6, 6.0);
        vec2 p = spot.xz + way * position.y * len + vec2(-way.y, way.x) * position.x * (0.13 + 0.005 * far);
        mv = viewMatrix * instanceMatrix * vec4(p.x, 0.05, p.y, 1.0);
        mv.xyz *= 0.995;
        vLight = vec4(tint * power * uRain * step(0.1, eye.y) * (kind.z > 0.0 ? 0.5 : 0.4), 1.0);
      }
      gl_Position = power < 0.004 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mv;`, `
      float d = min(1.0, length(vP)), f = 1.0 - d;
      gl_FragColor = vec4(vLight.rgb * (vLight.a > 1.5 ? beam(vP, vLight.a - 2.0) : vLight.a > 0.5 ? max(0.0, 1.0 - vP.x * vP.x) * max(0.0, 1.0 - vP.x * vP.x) * pow(max(0.0, 1.0 - abs(vP.y)), 1.3) * 0.8 : f * f * f + 0.9 * pow(f, 12.0)), 1.0);`,
  { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation });
  lightFromAbove(road);
  let frame = 0;
  return {
    begin() {
      frame++;
      road.count = air.count = 0;
      road.visible = night.value > 0.03;
      air.visible = Math.max(night.value, rain.value) > 0.03;
    },
    add(v, M) {
      if (!air.visible) return;
      const i = air.count++, { front, back } = lampsOf(v.type);
      road.count = air.count;
      M.toArray(matrices.array, i * 16);
      head.setXYZW(i, ...front, v.grow);
      rear.setXYZW(i, ...back, v.grow * (0.3 + 0.7 * v.braking));
      const rise = v.rise ||= [0, 0, 0], m = M.elements, eye = ctx.camera.position;
      if (road.visible && (frame + i) % 4 === 0) {
        const flat = v.lane.bridge || Math.hypot(v.x - eye.x, v.z - eye.z) > 90;
        for (let k = 0; k < 3; k++) {
          const d = front[2] + (k + 1) * (20 / 3), x = v.x + m[8] * d, z = v.z + m[10] * d;
          rise[k] = flat ? 0 : Math.max(-1.5, Math.min(1.5, (ctx.groundAt ?? ctx.heightAt)(x, z) + ROAD_Y - v.y - m[9] * d));
        }
      }
      const free = Math.min(v.free ?? 99, 99);
      bend.setXYZW(i, ...rise, v.lane.bridge ? -1 - Math.max(free, 0) : free);
    },
    end() {
      if (air.count) for (const a of buffers) { a.clearUpdateRanges(); a.addUpdateRange(0, air.count * a.itemSize); a.needsUpdate = true; }
    },
  };
}


/** Adds what the vehicle parts do (paint, lamps, wheels, people) and what lacquer and glass reflect to a Lambert material. */
export function vehicleShader(material, night, glass) {
  const real = material.isMeshStandardMaterial; // Cinematic: reflects the sky by itself, see sky-env.js
  const define = Object.entries(PART).map(([k, v]) => `#define P_${k} ${v}`).join('\n');
  material.onBeforeCompile = (sh) => {
    sh.uniforms.uNight = night; lensUniforms(sh);
    if (!glass) { sh.uniforms.uSigns = { value: plateSigns() }; sh.uniforms.uLiveries = { value: liveries() }; }
    sh.uniforms.uSurroundings = surroundings();
    Object.assign(sh.uniforms, streetAtNight());
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        ${define}
        attribute float part;
        attribute vec3 hub;
        attribute vec4 motion; // brake lights 0..1 (-1: parked, all lamps off), wheel angle, indicator -1/0/1, steering angle
        attribute float looks; // random number per vehicle: who drives it
        varying float vGloss;
        varying float vFlakes; // metal in the paint
        varying vec3 vLamp;
        ${PLATE_VERTEX_PARS}
        ${glass ? PANE_VERTEX_PARS : RUBBER_VERTEX_PARS}
        varying vec3 vSurface; // roughness, metalness, clear coat
        varying vec3 vInside, vInto, vCabin; // see THROUGH_WINDOW
        uniform float uNight;
        int P;
        vec3 spin(vec3 v) {
          bool rolls = P == P_WHEEL || P == P_STEERED_WHEEL; float c, s;
          if (rolls) { c = cos(motion.y); s = sin(motion.y); v.yz = vec2(c * v.y - s * v.z, s * v.y + c * v.z); }
          if (P == P_STEERED_WHEEL || P == P_STEERED) { c = cos(motion.w); s = sin(motion.w); v.xz = vec2(c * v.x + s * v.z, c * v.z - s * v.x); }
          return v;
        }`)
      .replace('#include <color_vertex>', `#include <color_vertex>
        P = int(part + 0.5);
        bool lettered = P == P_SIGNED && hub.z > 1.5 && hub.z < 3.5; // on the paint of a van or a taxi
        vGloss = P == P_PAINTED || lettered ? 1.0 : P == P_SIGNED ? 0.5 : P == P_GLOSSY || P == P_LIT || P == P_HEADLIGHT ? 1.3 : P == P_BRAKE_LIGHT ? 0.8 : P == P_FIXED || P == P_STEERED || P == P_CLOTH ? 0.25 : 0.0;
        vFlakes = P == P_PAINTED && fract(looks * 17.0) < 0.7 ? vGloss * (1.0 - smoothstep(0.5, 0.7, vColor.g)) : 0.0; // white is plain paint
        ${real ? `bool metal = (P == P_WHEEL || P == P_STEERED_WHEEL) && color.r > 0.05;
        vSurface = P == P_SIGNED && !lettered ? vec3(0.45, 0.0, 0.4) : P == P_PAINTED || lettered ? vec3(0.42, fract(looks * 17.0) < 0.5 ? 0.2 : 0.0, vGloss) : P == P_GLOSSY || P == P_LIT || P == P_HEADLIGHT || P == P_BRAKE_LIGHT ? vec3(0.1, 0.0, 1.0)
          : metal ? vec3(0.42, 0.6, 0.0) : vec3(0.8, 0.0, 0.0);` : ''}
        vLamp = vec3(0.0); // light given off, on top of what the sun and sky do
        if (P != P_PAINTED && P != P_CLOTH && !lettered) vColor.rgb = color.rgb;
        if (P == P_HEADLIGHT) vLamp = vec3(1.0, 0.95, 0.85) * (0.5 + 1.1 * uNight) * step(-0.5, motion.x);
        if (P == P_BRAKE_LIGHT) { float on = max(motion.x, 0.0); vLamp = vec3(0.9, 0.03, 0.02) * (0.35 * uNight * step(-0.5, motion.x) + (0.45 + 0.6 * uNight) * on); vColor.rgb *= 0.6 + 1.8 * on; }
        if (P == P_BLINK_RIGHT || P == P_BLINK_LEFT) {
          bool on = P == P_BLINK_RIGHT ? motion.z > 0.5 : motion.z < -0.5;
          vLamp = vec3(1.0, 0.4, 0.03) * (on ? 0.5 + 0.7 * uNight : 0.0); vColor.rgb *= on ? 2.0 : 0.35;
        }
        if (P == P_LIT) vLamp = (color.r > 0.5 ? vec3(1.0, 0.45, 0.05) : vec3(0.5, 0.42, 0.28)) * uNight;
        if (P == P_LIT_CABIN) vLamp = (2.2 * color.rgb + 0.06) * vec3(1.0, 0.86, 0.6) * uNight;
        ${glass ? '' : RUBBER_VERTEX}
        float who = fract(looks + hub.x * 0.37 + hub.z * 0.231);
        if (P == P_SHIRT) {
          float k = fract(who * 37.0);
          vColor.rgb = k < 0.2 ? vec3(0.03, 0.04, 0.07) : k < 0.4 ? vec3(0.32, 0.33, 0.34) : k < 0.55 ? vec3(0.05, 0.12, 0.28) : k < 0.7 ? vec3(0.36, 0.05, 0.05) : k < 0.85 ? vec3(0.09, 0.16, 0.1) : vec3(0.6, 0.55, 0.45);
        }
        if (P == P_SKIN) vColor.rgb = mix(vec3(0.72, 0.44, 0.31), vec3(0.16, 0.08, 0.045), pow(fract(who * 91.0), 2.5));
        if (P == P_HAIR) { float k = fract(who * 53.0); vColor.rgb = k < 0.35 ? vec3(0.03, 0.02, 0.015) : k < 0.65 ? vec3(0.12, 0.06, 0.03) : k < 0.85 ? vec3(0.42, 0.28, 0.12) : vec3(0.42); }`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\nobjectNormal = spin(objectNormal);${glass ? PANE_NORMAL : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        transformed = hub + spin(transformed - hub);
        vCabin = P == P_GLOSSY && hub.y > 0.0 && color.b > 0.01 ? hub : vec3(0.0); // a dark pane; pillars are darker still
        vInside = position;
        ${glass ? `vOnCar = position - vec3(0.0, 1.2, 0.0);
        #ifdef USE_INSTANCING
          vOnCar = mat3(instanceMatrix) * vOnCar;
        #endif` : ''}
        ${PLATE_VERTEX}
        ${LAMP_VERTEX}
        ${LIVERY_VERTEX}
        #ifdef USE_INSTANCING
          mat3 turned = mat3(instanceMatrix); vInto = position - (cameraPosition - instanceMatrix[3].xyz) * turned / dot(turned[0], turned[0]);
        #else
          vInto = position;
        #endif`);
    // Lacquer and glass mirror their surroundings: sky above, a band of houses at the horizon, asphalt below. The hemisphere
    // light gives the colours, so it is right at night and in rain. The sun's glint fades where the surface is in shadow.
    if (real) {
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>\n${LENS_FADE_PARS}${HOUSE_ROW}${STREET_AT_NIGHT}\nvarying vec3 vSurface;\nvarying vec3 vLamp;\n${glass ? PANE_PARS : `varying vec3 vInside, vInto;${PLATE_PARS + LIVERY_PARS + RUBBER_PARS}`}`)
        .replace('#include <color_fragment>', `${LENS_FADE}
#include <color_fragment>
${glass ? PANE_EDGE : PLATE_COLOUR + LIVERY_COLOUR + RUBBER_COLOUR}`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
${glass ? '' : LAMP_NORMAL + 'if (bowl > 0.0) { metalnessFactor = 1.0; roughnessFactor = 0.12; diffuseColor.rgb *= bowl; }' + WHEEL_NORMAL + 'if (chrome > 0.0) { metalnessFactor = chrome; roughnessFactor = 0.07; } else if (vBare.z > 5.0) { metalnessFactor = 0.9 * alloy; roughnessFactor = mix(0.8, 0.34, alloy); }'}`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vSurface.x;')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vSurface.y;')
        .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat *= vSurface.z${glass ? '' : ' * (1.0 - film) * step(chrome, 0.0)'};
// Under the lacquer the paint has no surface of its own that mirrors: only its metal flakes do. Without this black turns milky.
material.specularColor *= 1.0 - material.clearcoat; material.specularColorBlended -= 0.04 * (1.0 - metalnessFactor) * material.clearcoat; material.specularF90 = mix(1.0, metalnessFactor, material.clearcoat);
#endif`)
        // The clear blue overhead would tint paint and alloy; streets send back a mix with the pale horizon and the walls.
        .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
          radiance = mix(vec3(dot(radiance, vec3(0.2126, 0.7152, 0.0722))), radiance, 0.45);
          #ifdef USE_CLEARCOAT
            clearcoatRadiance = mix(vec3(dot(clearcoatRadiance, vec3(0.2126, 0.7152, 0.0722))), clearcoatRadiance, 0.45);
            { // the map of the sky has plain walls and an empty street
              vec3 to = inverseTransformDirection(reflect(-geometryViewDir, geometryClearcoatNormal), viewMatrix);
              vec4 seen = houseRow(to);
              clearcoatRadiance *= mix(0.2 + 1.5 * seen.rgb, vec3(1.0), seen.a);
            }
          #endif${glass ? `
          { vec4 seen = houseRow(fromCar(inverseTransformDirection(reflect(-geometryViewDir, geometryNormal), viewMatrix))); radiance *= mix(0.2 + 1.5 * seen.rgb, vec3(1.0), seen.a); }` : `
          if (chrome > 0.0) { vec4 seen = houseRow(inverseTransformDirection(reflect(-geometryViewDir, geometryNormal), viewMatrix)); radiance *= mix(0.2 + 1.5 * seen.rgb, vec3(1.0), seen.a); }`}`)
        // Glass: what it mirrors hides what is behind it.
        .replace('#include <opaque_fragment>', `if (uLit.x > 0.0) {
            vec3 eye = normalize(vViewPosition);
            vec3 lampLit, lampBroad, atNight = streetAtNight(cameraPosition - (vec4(vViewPosition, 0.0) * viewMatrix).xyz, inverseTransformDirection(normal, viewMatrix), inverseTransformDirection(reflect(-eye, normal), viewMatrix), lampLit, lampBroad);
            float seenIn = vSurface.z${glass ? '' : ' * (1.0 - film)'} * (0.05 + 0.9 * pow(1.0 - saturate(dot(normal, eye)), 5.0));
            ${glass ? '' : 'seenIn = mix(seenIn, 0.62, chrome); lampLit *= 1.0 - chrome;'}
            atNight *= seenIn; totalSpecular += atNight; outgoingLight += atNight + diffuseColor.rgb * 0.8 * lampLit;
          }
          outgoingLight += vLamp${glass ? '' : ' * glow'};
          ${glass ? `float clear = diffuseColor.a, mirror = saturate(max(totalSpecular.r, max(totalSpecular.g, totalSpecular.b)));
          diffuseColor.a = clear + (1.0 - clear) * mirror;
          outgoingLight = ((totalDiffuse + vLamp) * clear + totalSpecular) / diffuseColor.a;` : ''}
          #include <opaque_fragment>`);
      return;
    }
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\n${LENS_FADE_PARS}${HOUSE_ROW}${STREET_AT_NIGHT}\nvarying float vGloss;\nvarying float vFlakes;\nvarying vec3 vLamp;\n${glass ? PANE_PARS : THROUGH_WINDOW + PLATE_PARS + LIVERY_PARS + RUBBER_PARS}`)
      .replace('#include <color_fragment>', `${LENS_FADE}
#include <color_fragment>
${glass ? PANE_EDGE : PLATE_COLOUR + LIVERY_COLOUR + RUBBER_COLOUR}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
${glass ? '' : LAMP_NORMAL + 'if (bowl > 0.0) diffuseColor.rgb *= 0.2 * bowl;' + WHEEL_NORMAL}`)
      .replace('#include <opaque_fragment>', `
        outgoingLight += vLamp${glass ? '' : ' * glow'};
        #if NUM_HEMI_LIGHTS > 0
          vec3 eye = normalize(vViewPosition), away = reflect(-eye, normal);
          float up = dot(away, hemisphereLights[0].direction);
          vec3 sky = hemisphereLights[0].skyColor, ground = hemisphereLights[0].groundColor;
          // A street all round, see surroundings(): edges that slide over the body as it passes.
          vec3 to = inverseTransformDirection(away, viewMatrix);${glass ? ' vec3 shifted = fromCar(to); up = shifted.y;' : ''} vec4 seen = houseRow(${glass ? 'shifted' : 'to'});
          vec3 road = mix(vec3(dot(ground, vec3(0.2126, 0.7152, 0.0722))), ground, 0.35), street = road * 0.35, wall = mix(road, sky, 0.35);
          #ifdef SUN_DIRECTION
            street += SUN_COLOR * 0.09 * saturate(dot(SUN_DIRECTION, hemisphereLights[0].direction)); // partly in the shade of the houses
            wall += SUN_COLOR * 0.3 * saturate(-dot(away, SUN_DIRECTION)); // the side of the street that has the sun
          #endif
          #define MIRRORED(seen) mix(mix(street * 1.2, wall * 1.7, smoothstep(-0.05, 0.01, up)) * seen.rgb, sky * (1.0 - 0.3 * up) * (1.3 + 1.1 * seen.g), seen.a)
          vec3 mirrored = MIRRORED(seen);
          bool isPane = ${glass ? 'true' : 'vCabin.y > 0.5'}; // glass sends back less of the sky than lacquer
          if (isPane) mirrored = mix(mirrored, sky * (0.35 + 1.5 * seen.g * seen.g), seen.a);
          float fresnel = (isPane ? 0.05 : 0.07) + 0.8 * pow(1.0 - saturate(dot(normal, eye)), 5.0);${glass ? '' : '\n          if (bowl > 0.0) fresnel = 0.65 * bowl;\n          if (chrome > 0.0) { fresnel = 0.62 * chrome; outgoingLight *= 1.0 - chrome; }'}
          float gloss = vGloss${glass ? '' : ' * (1.0 - film)'}, flakes = ${glass ? 'vFlakes' : 'max(vFlakes * (1.0 - film), alloy)'}; // none through dirt
          vec3 shine = gloss * fresnel * RECIPROCAL_PI * mirrored;
          ${glass ? '' : 'if (sheen > 0.0) shine += (sheen + 0.35 * pow(1.0 - saturate(dot(normal, eye)), 4.0)) * RECIPROCAL_PI * mix(road, sky, smoothstep(-0.5, 0.8, up)) * 0.6;'}
          ${glass ? '' : `if (flakes > 0.0) { // flakes of metal under the lacquer mirror the street too, blurred and in the colour of the paint
            vec4 wide = houseRowWide(to);
            outgoingLight *= 1.0 - 0.6 * flakes;
            shine += 0.85 * flakes * RECIPROCAL_PI * diffuseColor.rgb * MIRRORED(wide);
          }`}
          if (uLit.x > 0.0) {
            vec3 lampLit, lampBroad, atNight = streetAtNight(cameraPosition - (vec4(vViewPosition, 0.0) * viewMatrix).xyz, inverseTransformDirection(normal, viewMatrix), to, lampLit, lampBroad);
            outgoingLight += diffuseColor.rgb * 0.8 * lampLit${glass ? '' : ' * (1.0 - chrome)'};
            shine += gloss * fresnel * atNight + flakes * diffuseColor.rgb * lampBroad;
          }
          #ifdef SUN_DIRECTION
            float facing = saturate(dot(normal, SUN_DIRECTION));
            float full = dot(SUN_COLOR * diffuseColor.rgb, vec3(RECIPROCAL_PI)) * facing;
            float sunlit = saturate(dot(reflectedLight.directDiffuse, vec3(1.0)) / max(full, 1e-4));
            shine += gloss * sunlit * SUN_COLOR * 0.5 * pow(saturate(dot(away, SUN_DIRECTION)), 350.0);
            ${glass ? '' : 'shine += flakes * sunlit * SUN_COLOR * diffuseColor.rgb * 0.8 * pow(saturate(dot(away, SUN_DIRECTION)), 10.0);'}
          #endif
          ${glass ? '' : `float soft = length(fwidth(vInside));
          if (isPane) outgoingLight += (1.0 - fresnel) * 0.3 * RECIPROCAL_PI * mix(ground, sky, 0.35) * 0.45 * throughWindow(vInside, normalize(vInto), vCabin, soft);`}
          ${glass ? `float clear = diffuseColor.a, mirror = saturate(vGloss * fresnel); // what the glass mirrors hides what is behind it
          diffuseColor.a = saturate(clear + (1.0 - clear) * mirror + 0.06 * vLamp.g);
          outgoingLight = (outgoingLight * clear + shine) / diffuseColor.a;` : 'outgoingLight += shine;'}
        #endif
        #include <opaque_fragment>`);
  };
  return material;
}

function createFleet(ctx) {
  const { THREE } = ctx;
  const night = ctx.sky?.uniforms?.night ?? { value: 0 };
  surroundings(ctx.later); streetAtNight(ctx);
  const paint = vehicleShader(new THREE.MeshLambertMaterial({ name: 'vehicle', vertexColors: true }), night, false);
  const pane = vehicleShader(new THREE.MeshLambertMaterial({ name: 'vehicle-glass', vertexColors: true, transparent: true, opacity: 0.7, depthWrite: false }), night, true);
  pane.customProgramCacheKey = () => 'vehicle-glass';
  let paintNear = paint, paneNear = pane;
  if (ctx.quality === 'cinematic' && ctx.sky?.reflect) { // lacquer, glass, rubber and alloy that mirror the real sky, up close only
    paintNear = vehicleShader(new THREE.MeshPhysicalMaterial({ name: 'vehicle-lacquer', vertexColors: true, clearcoat: 1, clearcoatRoughness: 0.05 }), night, false);
    paneNear = vehicleShader(new THREE.MeshStandardMaterial({ name: 'vehicle-window', vertexColors: true, transparent: true, opacity: 0.45, depthWrite: false }), night, true);
    paneNear.customProgramCacheKey = () => 'vehicle-window';
    ctx.sky.reflect([paintNear, paneNear]);
  }
  const all = [];
  const mesh = (name, geometry, material, room) => {
    for (const [k, size] of [['motion', 4], ['looks', 1]]) geometry.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(room * size), size).setUsage(THREE.DynamicDrawUsage));
    const m = new THREE.InstancedMesh(geometry, material, room);
    m.name = name;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.setColorAt(0, new THREE.Color(1, 1, 1)); // allocate before the first compile
    m.instanceColor.setUsage(THREE.DynamicDrawUsage);
    m.count = 0;
    m.frustumCulled = false; // instances surround the player
    m.castShadow = m.userData.moves = material !== pane && material !== paneNear;
    m.receiveShadow = true;
    if (m.castShadow) overLamplight(m); // or tyres look washed out under a street lamp
    ctx.scene.add(m);
    all.push(m);
    return m;
  };
  const models = new Map(), reach = NEAR[ctx.quality] ?? NEAR.standard;
  const finish = (steps) => { for (;;) { const s = steps.next(); if (s.done) return s.value; } };
  // In the order in which details() asks for them: the two simple ones of every type, then those for close by.
  const own = TYPES.filter((t) => t.own).map((t) => t.name);
  const carShape = carShapes([...own.flatMap((name) => [{ name, detail: 1 }, { name, detail: 0 }]), ...own.map((name) => ({ name, detail: 2 }))]);
  /** detail: 2 = close by, 1 = the usual, 0 = far away. */
  const shape = (type, detail) => (type.own ? carShape(type.name, detail) : buildVehicle(THREE, type.spec, detail === 2, detail === 0));
  const lampPlaces = new Map(); // per type, where its lamps are: to the side, up, forward
  function* simple(type) {
    const one = (name, { body }) => mesh(name, body, paint, MAX_VEHICLES);
    models.set(type, { far: [one(`traffic-${type.name}`, yield* shape(type, 1))], plain: [one(`traffic-${type.name}-plain`, yield* shape(type, 0))], near: null });
    const { position, part } = models.get(type).plain[0].geometry.attributes, middle = (look) => {
      let n = 0, x = 0, y = 0, z = 0;
      for (let i = 0; i < part.count; i++) if (part.getX(i) === look && position.getX(i) > 0) { n++; x += position.getX(i); y += position.getY(i); z += position.getZ(i); }
      return [x / n, y / n, z / n];
    };
    lampPlaces.set(type, { front: middle(PART.HEADLIGHT), back: middle(PART.BRAKE_LIGHT) });
  }
  for (const type of TYPES) if (!type.own) finish(simple(type));
  const lights = createLights(ctx, (type) => lampPlaces.get(type));
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), R = new THREE.Euler(0, 0, 0, 'YXZ');
  const pos = new THREE.Vector3(), size = new THREE.Vector3();
  return {
    /** Is there a shape for every type? */
    ready: () => models.size === TYPES.length,
    models,
    /** The detailed models. Made in slices once the game runs; until then the simple ones are used everywhere. */
    * details() {
      for (const type of TYPES) if (type.own) { yield* simple(type); yield; }
      for (const type of TYPES) {
        const { body, glass } = yield* shape(type, 2);
        const near = [mesh(`traffic-${type.name}-near`, body, paintNear, MAX_NEAR)];
        if (glass) near.push(mesh(`traffic-${type.name}-glass`, glass, paneNear, MAX_NEAR)); // a trailer has none
        yield;
        // New shaders: have them ready before the first frame that needs them.
        ctx.background('traffic', Promise.all(near.map((m) => ctx.renderer.compileAsync(m, ctx.camera, ctx.scene))).then(() => { models.get(type).near = near; }));
        yield;
      }
    },
    draw(vehicles) {
      for (const m of all) m.count = 0;
      const eye = ctx.camera.position;
      lights.begin();
      for (const v of vehicles) {
        const { near, far, plain } = models.get(v.type), away = Math.hypot(v.x - eye.x, v.y - eye.y, v.z - eye.z) - v.type.length / 2;
        const close = near && away < reach && near[0].count < MAX_NEAR;
        R.set(v.pitch, v.heading, v.tilt);
        M.compose(pos.set(v.x, v.y, v.z), Q.setFromEuler(R), size.setScalar(Math.max(v.grow, 0.01)));
        for (const m of close ? near : away > PLAIN[ctx.quality] ? plain : far) {
          const i = m.count++;
          m.setMatrixAt(i, M);
          m.setColorAt(i, v.paint);
          m.geometry.attributes.motion.setXYZW(i, v.braking, v.roll, v.blink, v.steer);
          m.geometry.attributes.looks.setX(i, v.looks);
        }
        lights.add(v, M);
      }
      for (const m of all) {
        if (!(m.visible = m.count > 0)) continue; // no draw call for types that are not around
        const { motion, looks } = m.geometry.attributes;
        for (const a of [m.instanceMatrix, m.instanceColor, motion, looks]) {
          a.clearUpdateRanges(); a.addUpdateRange(0, m.count * a.itemSize); a.needsUpdate = true;
        }
      }
      lights.end();
    },
  };
}
