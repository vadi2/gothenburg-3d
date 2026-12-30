// Trams: articulated blue-and-white trams running on the real track network.
//
// The rail/tram segments are digitised in the direction of travel (right-hand running), so they
// form a directed graph. Each tram follows its line there and back (trams/lines.js), with the number and
// the destination of that way on its signs. Trams stop at the real stops, slow down in curves, keep their
// distance, give way at junctions and brake (ringing) for the bike. They run on over the rails of
// beyond-rails.js to their last stops, or to the edge of the land, where they leave and come back on the opposite track.
//
// For other features:
//   ctx.trams.list            [{ x, z, y, speed, state: 'run' | 'dwell' | 'away', cars, line, way }]
//                             line: { n, box, ink, ways: [{ to }, { to }] }, of public/data/tram-lines.json; way: 0 or 1, it goes to line.ways[way].to
//   ctx.trams.lines           all lines, as above
//   ctx.trams.platforms       [[x, y, letter]]: where trams stop, decimetres, y to the north
//   ctx.trams.rounds          the way of each line: [{ n, len, steps }], see trams/lines.js
//   ctx.trams.onBell(fn)      fn({ x, z, reason: 'depart' | 'warning', tram }) - the bell hook
//                             (nearby bells also ring through ctx.audio.tramBell when the audio feature is there)
//   ctx.trams.at(x, z, pad)   the tram car covering a point, or null
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { distSqToSegment, DM, ringBounds, rng } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { TUBE } from '../core/trenches.js';
import { nearestCourt } from '../core/tram-courts.js';
import { tunnelIn } from '../core/tram-tunnels.js';
import { tramModel, boardPassengers, LEAF_X, LEAF_TURN, OLD_SIGN, SIDE_SIGN, LOW, OLD_LAMPS, OLD_TAILS, ADVERT, oldFace } from './tram-model.js';
import { bodyGeometry, dress } from './people-body.js';
import { createBoarding } from './trams/boarding.js';
import { ADVERTS, advertTexture } from './trams/adverts.js';
import { farTracks, tramsBeyond } from './trams/beyond.js';
import { rounds as roundsOf, wayAt } from './trams/lines.js';
import { CAST_LIGHT, HANDED_OVER, HANDOVER, isRaised, lightFromAbove } from '../core/ground-light.js';

const COUNT = 54;
const CARS = 3, PITCH = 10, LENGTH = CARS * PITCH; // three 10 m modules
const HALF_W = 1.32, HALF_L = PITCH / 2;
const VMAX = 12, ACCEL = 1.1, BRAKE = 1.3;         // m/s, m/s2
const LOOKAHEAD = 80;                              // must exceed VMAX^2 / (2 BRAKE)
const DECK_LOW = 0.11;                             // on a bridge the rails lie this much nearer to the deck (0.13, bridges.js)
const RAIL_Y = 0.24;                               // rail top above heightAt (roads.js 0.18 + terrain-drape.js 0.06)
const MAX_TURN = 1.1;                              // rad; sharper joints are switches taken backwards
const DOOR_TIME = 1.3;                             // s to open or close
const EVEN = 0.95, HELD = 120;                     // trams of a line keep their distance: who comes nearer to the one ahead than this much of the usual one stops longer, and off the map up to so many s
const isOld = (id) => id % 5 === 1 || id % 5 === 3;    // two in five trams are of the older type (tram-model.js)
const NEAR = 38, NEAR_TRAMS = 4;                    // m from the camera and how many trams show their inside
const BEHIND = 150;                                  // m: trams further off are skipped when behind the camera or in full fog
const DETAIL = 90;                                 // m within which a tram shows its small parts
const TUNNEL_DEPTH = 8;                            // `depth` in the tunnel, out of sight; half of it in the 60 m at its ends that are drawn
const PORTAL = 2;                                  // m of a tunnel beyond the old edge in which trams are still drawn: then all of a module is behind the dark of far-tunnels.js
const PLAYER_CLEAR = 2.1;
const CAR_CLEAR = 1.05, PATIENCE = 60;             // m beside the track's middle that a car may not touch; s to wait for it
export const TRACK_GAP = 2.95, SHIFT_STEP = 5;           // room two passing trams need; spacing of shift samples

export default {
  name: 'trams',
  order: 45,
  async init(ctx) {
    const { THREE } = ctx;
    const [{ segments }, meta, { lines, platforms = [], tunnels }] = await Promise.all([ctx.load('roads'), ctx.load('meta'), ctx.load('tram-lines').catch((e) => { console.warn(`trams: no lines, so no trams (${e.message})`); return { lines: [] }; })]); // the tracks, the platforms and the lights at the stops do without
    const net = buildNetwork(segments, meta.extent_m, tramsBeyond(await farTracks(ctx), tunnels), platforms);
    const rand = rng(1879); // the year Gothenburg's first tram ran
    const bellFns = [];
    const trams = [];
    const trackY = (x, z) => { const y = ctx.bridges?.trackAt('tram', x, z); return y == null ? ctx.farRailAt?.(x, z) ?? ctx.heightAt(x, z) : y - DECK_LOW; }; // raised on bridges over streets, evened out beyond the map
    /** In the tunnel the track is as high as at the nearer of its mouths, also past the part that is drawn: a tram that leaves it is still seen. */
    const railTop = ({ x, z, depth, deck }) => (deck ?? (depth ? nearestCourt(ctx.tramCourts ?? [], x, z)?.level ?? trackY(x, z) - depth : trackY(x, z))) + RAIL_Y;
    const tmp = { x: 0, z: 0, dx: 0, dz: 0, depth: 0, deck: null }, front = new THREE.Vector3(), back = new THREE.Vector3();

    const { rounds, lost } = roundsOf(net, lines);
    for (const what of lost) console.warn(`trams: ${what}`);
    share(rounds.map((r) => r.len), COUNT).forEach((count, k) => {
      const round = rounds[k], line = lines.find((l) => l.n === round.n), first = rand();
      round.count = count;
      for (let i = 0; i < count; i++) {
        const t = {
          id: trams.length, old: isOld(trams.length), line, round, way: 0, first: 0, path: [], s: 0, total: 0, speed: 0, state: 'run', dwell: 0, extra: 0, lastStop: null,
          stuck: 0, held: 0, bellAt: 0, carSince: null, pushOn: 0, door: 0, brake: 0, brakeUntil: 0, x: 0, y: 0, z: 0, exit: null,
          body: new Float64Array(2 * (LENGTH / 5 + 1)), // points every 5 m, front to back
          cars: Array.from({ length: CARS }, () => ({ x: 0, z: 0, dx: 0, dz: 1, visible: false })),
        };
        if (place(t, (first + i / count) * round.len)) trams.push(t);
      }
    });

    const model = tramModel(THREE), oldModel = tramModel(THREE, true);
    const instanced = (g, material, count, name) => {
      const m = new THREE.InstancedMesh(g, material, count);
      m.frustumCulled = false; m.name = name;
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      ctx.scene.add(m);
      return m;
    };
    const perInstance = (n, size = 1) => new THREE.InstancedBufferAttribute(new Float32Array(n * size), size).setUsage(THREE.DynamicDrawUsage);
    const lit = { value: 0 }; // lights: 0 off .. 1 night; front and rear lamps burn by day too
    const saloon = { value: 0 }; // the ceiling lamps inside, dimmer by day but never off
    const haze = { value: ctx.scene.fog?.color ?? new THREE.Color('#b7cbdc') }; // the fog's own colour, so it follows the time of day; the sky in the mirror also glows towards the sunset
    // Cinematic: paint and glass reflect the real sky. Making that map would add a fifth to the load time, so Standard has a painted one.
    const pbr = ctx.quality === 'cinematic', material = (kind) => tramMaterial(THREE, kind === 'interior' ? saloon : lit, haze, kind, pbr && kind !== 'interior');
    // Doors: leaf vertices carry `slide` (how they move), each tram has `door` (0 shut .. 1 open).
    // Trams near the camera (`near` = 1) fold away their opaque panes: the glass and interior meshes take over.
    const bodyMat = material('body'), insideMat = material('interior'), glassMat = material('glass');
    // Each type of tram has its own meshes and its own slots in them.
    const fleet = (model, old, name) => {
      const count = trams.filter((t) => t.old === old).length, doors = perInstance(count), near = perInstance(count), brake = perInstance(count), own = perInstance(count);
      own.array.fill(-1);
      const mesh = (g, i, part) => {
        g.setAttribute('door', doors); g.setAttribute('near', near); g.setAttribute('brake', brake); g.setAttribute('own', own);
        const m = instanced(g, bodyMat, count, `${name}${part}-${i}`);
        m.receiveShadow = true;
        return m;
      };
      const meshes = model.body.map((g, i) => mesh(g, i, 's'));
      for (const m of meshes) m.castShadow = m.userData.moves = true;
      // Small parts, for the first slots only: flush() hands those to the closest trams. They share everything else with the bodies.
      const details = model.detail.map((g, i) => mesh(g, i, '-detail'));
      details.forEach((m, i) => { m.instanceMatrix = meshes[i].instanceMatrix; });
      return { old, doors, near, brake, own, meshes, details, panes: null, slots: 0 };
    };
    const fleets = [fleet(model, false, 'tram'), fleet(oldModel, true, 'old-tram')], fleetOf = (t) => fleets[+t.old];
    const nearDoors = perInstance(NEAR_TRAMS), nearOff = perInstance(NEAR_TRAMS);
    const nearMesh = (g, material, name) => {
      g.setAttribute('door', nearDoors); g.setAttribute('near', nearOff);
      const m = instanced(g, material, NEAR_TRAMS, name);
      m.count = 0;
      return m;
    };
    const inside = (g, name) => { const m = nearMesh(g, insideMat, name); m.receiveShadow = true; return m; };
    const interiors = model.interior.map((g, i) => inside(g, `tram-interior-${i}`)), lowInterior = inside(oldModel.interior[1], 'tram-interior-low'); // the older trams' middle section; their cabs look the same inside
    [model, oldModel].forEach((from, k) => {
      fleets[k].panes = from.glass.map((g, i) => { const m = nearMesh(g, glassMat, `${k ? 'old-' : ''}tram-glass-${i}`); m.renderOrder = 2; return m; });
    });
    const nearMeshes = [...interiors, lowInterior, ...fleets.flatMap((f) => f.panes)];
    // Passengers have the same bodies as the people in the street.
    const riderTime = { value: 0 }, riderBody = bodyGeometry(THREE, pbr ? 2 : 1), RIDER = { anim: 'aAnim', look: 'aLook', col: 'aCol', body: 'aBody' };
    const modelOf = (t) => (t.old ? oldModel : model), maxRiders = NEAR_TRAMS * model.spots.reduce((a, l) => a + l.length, 0); // the older ones have fewer places
    for (const k of Object.values(RIDER)) riderBody.setAttribute(k, perInstance(maxRiders, 4));
    const riders = instanced(riderBody, passengerMaterial(THREE, saloon, riderTime), maxRiders, 'tram-passengers');
    riders.count = 0; riders.receiveShadow = true;
    const nearTrams = []; // the trams that show their inside now
    const signs = signMesh(THREE, trams, lines);
    const numbers = numberMesh(THREE, trams);
    const beams = beamMesh(THREE, trams, lit);
    ctx.scene.add(signs, numbers, beams);
    lightFromAbove(beams);
    ctx.sky?.onChange((sky) => { lit.value = Math.max(sky.night, sky.rain * 0.5); saloon.value = Math.max(lit.value, 0.5); beams.visible = lit.value > 0.02; });

    const mtx = new THREE.Matrix4(), seat = new THREE.Matrix4(), hidden = new THREE.Matrix4().makeScale(0, 0, 0);
    const ax = new THREE.Vector3(), ay = new THREE.Vector3(), az = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), gaze = new THREE.Vector3();
    let clock = 0;
    const boarded = (t) => t.riders || (t.riders = boardPassengers(THREE, modelOf(t), t.id));
    const boarding = createBoarding(ctx, { modelOf, trams, boarded, rand: rng(1902) }); // not `rand`: who gets off must not change how the trams run
    for (const t of trams) pose(t);
    flush();

    ctx.onUpdate((dt) => {
      clock += dt;
      for (const t of trams) {
        const before = t.speed;
        drive(t, dt);
        // Brake lights: on while it slows down or stands, and a moment longer. Lamps with a filament need a little time.
        if (t.speed < 0.05 || before - t.speed > 0.25 * dt) t.brakeUntil = clock + 0.5;
        t.brake += ((clock < t.brakeUntil ? 1 : 0) - t.brake) * Math.min(1, dt * 14);
        if (t.brake < 0.004) t.brake = 0; else if (t.brake > 0.996) t.brake = 1;
      }
      boarding.update(dt);
      flush();
      if (ctx.mode === 'ride') pushBikeOut();
    });

    // The bike asks ctx.blockedAt every frame, so trams simply join the answer as moving colliders.
    const staticBlockedAt = ctx.blockedAt;
    ctx.blockedAt = (x, z) => staticBlockedAt(x, z) || (ctx.mode === 'ride' && !ctx.placing && carAt(x, z, 0, ctx.player.position.y)) || null;

    ctx.trams = { list: trams, at: carAt, onBell(fn) { bellFns.push(fn); }, network: net, lines, platforms, rounds, lost };
    ctx.stats.trams = trams.length;
    ctx.stats.tramTrackKm = Math.round(net.edges.reduce((a, e) => a + e.len, 0) / 1000);
    ctx.stats.tramStops = net.stopCount;

    // ---------- Driving

    function drive(t, dt) {
      if (t.state === 'away') { // off the map: return when the opposite track is free
        if ((t.dwell -= dt) > 0 || (gapAhead(t) < EVEN && (t.held += dt) < HELD)) return;
        const at = (t.first + t.path.length) % t.round.steps.length, [x, z] = t.round.steps[at].e.pts;
        if (!isFree(x, z, LENGTH + 30, t)) return;
        start(t, at, 0);
        t.speed = 6;
      }
      extend(t);
      if (t.state === 'dwell') {
        const open = t.dwell > DOOR_TIME + 0.7 ? dt : -dt; // shut again just before the bell
        t.door = Math.max(0, Math.min(1, t.door + open / DOOR_TIME));
        if ((t.dwell -= dt) > 0) return;
        t.state = 'run'; t.door = 0;
        bell(t, 'depart');
      }

      let v2 = VMAX * VMAX; // squared speed allowed right now
      const limitAt = (d, v = 0) => { v2 = Math.min(v2, v * v + 2 * BRAKE * Math.max(0, d)); };

      // Curves (as long as any car is still in one) and the next stop.
      let base = 0, stop = null, stopD = Infinity;
      for (const e of t.path) {
        for (const [s, v] of e.curves) {
          const d = base + s - t.s;
          if (d > -LENGTH && d < LOOKAHEAD) limitAt(d, v);
        }
        for (const st of e.stops) {
          const d = base + st.s - t.s;
          if (d > -1 && d < stopD && st.group !== t.lastStop && st.not !== t.line.n) { stopD = d; stop = st; }
        }
        base += e.len;
      }
      if (stop) limitAt(stopD);

      const free = clearAhead(t);
      limitAt(free);
      const v = Math.sqrt(v2);
      t.speed = v < t.speed ? Math.max(v, t.speed - 3 * dt) : Math.min(v, t.speed + ACCEL * dt);
      const step = Math.min(t.speed * dt, free);
      t.s += step;
      turn(t);

      if (stop && stopD - step < 0.4) {
        t.state = 'dwell'; t.speed = 0; t.lastStop = stop.group;
        const gap = gapAhead(t);
        t.dwell = 8 + 9 * rand() ** (gap < EVEN ? 0.5 : gap > 2 - EVEN ? 2 : 1) + (t.extra = Math.max(0, Math.min(8, (EVEN - gap) * 25))); // much too near: up to 8 s more
      }
      // Safety net: a tram that got gridlocked out of sight starts over elsewhere on its line.
      t.stuck = t.speed < 0.05 && t.state === 'run' ? t.stuck + dt : 0;
      const p = ctx.player?.position;
      if (t.stuck > 45 && !(p && Math.hypot(p.x - t.x, p.z - t.z) < 400)) { ctx.trams.restarts = (ctx.trams.restarts || 0) + 1; place(t, widest(t)); }

      if (t.exit && t.s - LENGTH > t.total) { t.state = 'away'; t.dwell = 4 + rand() * 20; t.speed = 0; }
      pose(t);
    }

    /** Free track (m) in front of the tram: other trams, junctions to give way at, cars, the bike. */
    function clearAhead(t) {
      let free = LOOKAHEAD;
      const near = [];
      for (const o of trams) {
        if (o === t || o.state === 'away' || Math.hypot(o.x - t.x, o.z - t.z) > LOOKAHEAD + 2 * LENGTH) continue;
        near.push(o);
        free = Math.min(free, giveWay(t, o));
      }
      const p = ctx.mode === 'ride' ? ctx.player.position : null;
      const bike = p && Math.hypot(p.x - t.x, p.z - t.z) < LOOKAHEAD + LENGTH;
      // Cars give way to trams (traffic.js), but one in a queue may stand across the track, or drive ahead on it.
      const cars = [];
      if (clock > t.pushOn) for (const v of ctx.traffic?.vehicles || []) if (!v.gone && Math.abs(v.x - t.x) < LOOKAHEAD + 5 && Math.abs(v.z - t.z) < LOOKAHEAD + 5) cars.push(v);
      let car = false;
      if (!near.length && !bike && !cars.length) return free;
      for (let d = 0; d < free; d += 1.5) {
        if (t.s + d > t.total) break;
        sample(t, t.s + d, tmp);
        for (const o of near) for (let k = 0; k < o.body.length; k += 2) {
          const b = o.body, dx = b[k] - tmp.x, dz = b[k + 1] - tmp.z;
          if (dx * dx + dz * dz > 3.2 * 3.2) continue; // body points are 5 m apart: 3.2 m covers the gaps
          // A tram facing us here is on the opposite track: pass it, however close that track is mapped.
          const i = Math.min(k, b.length - 4), hx = b[i] - b[i + 2], hz = b[i + 1] - b[i + 3];
          if (hx * tmp.dx + hz * tmp.dz < 0) continue;
          free = Math.min(free, Math.max(0, d - 5));
        }
        if (tmp.depth < 3) for (const v of cars) {
          const sin = Math.sin(v.heading), cos = Math.cos(v.heading), dx = tmp.x - v.x, dz = tmp.z - v.z;
          if (Math.abs(dx * sin + dz * cos) > v.type.length / 2 + CAR_CLEAR || Math.abs(dz * sin - dx * cos) > v.type.width / 2 + CAR_CLEAR) continue;
          const along = v.speed * (sin * tmp.dx + cos * tmp.dz);
          if (v.speed > 2 && along < v.speed * 0.3) continue; // crossing or oncoming: gone before we are there
          const gap = Math.max(0, d - 2.5 + (along > 0 ? Math.min(d / 2, along * along / 12) : 0)); // it can brake much harder than a tram
          if (gap >= free) continue;
          free = gap; car = v.speed < 2;
          if (car && d < 35 && clock > t.bellAt) { t.bellAt = clock + 6; bell(t, 'warning'); }
        }
        if (bike && Math.hypot(p.x - tmp.x, p.z - tmp.z) < PLAYER_CLEAR) {
          free = Math.min(free, Math.max(0, d - 3));
          if (d < 35 && clock > t.bellAt) { t.bellAt = clock + 4; bell(t, 'warning'); }
        }
      }
      // Should car and tram ever wait for each other, the tram goes on.
      if (car && t.speed < 0.05) { if (t.carSince === null) t.carSince = clock; else if (clock - t.carSince > PATIENCE) t.pushOn = clock + 8; }
      else t.carSince = null;
      return free;
    }

    /** Where two planned paths meet or cross, whoever is closer goes first; the other waits before it. */
    function giveWay(t, o) {
      let bt = 0, free = LOOKAHEAD;
      for (const e of t.path) {
        for (const c of e.crossings) {
          const d = bt + c.from - t.s;
          if (d <= 0 || d > LOOKAHEAD) continue; // on it already, or too far away to care
          let bo = 0;
          for (const f of o.path) {
            const od = bo + c.otherFrom - o.s;
            if (f === c.other && od < LOOKAHEAD && bo + c.otherTo > o.s - LENGTH && (od < d || (od === d && o.id < t.id))) free = Math.min(free, Math.max(0, d - 2));
            bo += f.len;
          }
        }
        bt += e.len;
      }
      return Math.min(free, giveWayAtNode(t, o));
    }

    function giveWayAtNode(t, o) {
      let bt = 0;
      for (let i = 0; i < t.path.length; bt += t.path[i++].len) {
        const d = bt + t.path[i].len - t.s; // distance to the node at the end of edge i
        if (d <= 0) continue;
        if (d > LOOKAHEAD) break;
        let bo = 0;
        for (let j = 0; j < o.path.length; j++) {
          bo += o.path[j].len;
          if (o.path[j].b !== t.path[i].b) continue;
          if (o.path[j] === t.path[i]) return LOOKAHEAD; // already on the same track: plain following
          if (o.path[j].single || t.path[i].single) continue; // one of them comes off a single track: giveWay sees that
          const od = bo - o.s;
          if (od < -LENGTH - 4 || od > LOOKAHEAD) continue;
          if (od < d || (od === d && o.id < t.id)) return Math.max(0, d - 14);
        }
      }
      return LOOKAHEAD;
    }

    /** Glass, interior and passengers for the few trams nearest to the camera. */
    function showInside() {
      const cam = ctx.camera.position, found = [];
      for (const t of trams) {
        let d = Infinity;
        for (const c of t.cars) if (c.visible && c.depth < TUNNEL_DEPTH) d = Math.min(d, Math.hypot(c.x - cam.x, c.y - cam.y, c.z - cam.z) - HALF_L);
        if (d < NEAR) found.push([d, t]);
      }
      found.sort((a, b) => a[0] - b[0]);
      found.length = Math.min(found.length, NEAR_TRAMS);
      const same = found.length === nearTrams.length && found.every(([, t]) => nearTrams.includes(t));
      if (!same || boarding.changed) {
        nearTrams.length = 0;
        for (const [, t] of found) nearTrams.push(t);
        let n = 0;
        for (const t of nearTrams) for (const p of boarded(t)) {
          for (const k in RIDER) riderBody.attributes[RIDER[k]].array.set(p[k], 4 * n);
          n++;
        }
        for (const k in RIDER) riderBody.attributes[RIDER[k]].needsUpdate = true;
        riders.count = n;
        for (const m of [...interiors, lowInterior]) m.count = nearTrams.length;
        lowInterior.visible = nearTrams.some((t) => t.old);
        for (const f of fleets) for (const m of f.panes) { m.count = nearTrams.length; m.visible = nearTrams.some((t) => t.old === f.old); }
      }
      for (const t of trams) if (t.slot >= 0) {
        const v = nearTrams.includes(t) ? 1 : 0, { near } = fleetOf(t);
        if (near.array[t.slot] !== v) { near.array[t.slot] = v; near.needsUpdate = true; }
      }
      if (!nearTrams.length) return;
      riderTime.value = clock % 3600;
      let n = 0;
      nearTrams.forEach((t, k) => {
        nearDoors.array[k] = t.door;
        const { meshes } = fleetOf(t);
        for (let i = 0; i < CARS; i++) {
          meshes[i].getMatrixAt(t.slot, mtx); interiors[i].setMatrixAt(k, t.old && i === 1 ? hidden : mtx);
          if (i === 1) lowInterior.setMatrixAt(k, t.old ? mtx : hidden);
          for (const f of fleets) f.panes[i].setMatrixAt(k, f.old === t.old ? mtx : hidden);
        }
        for (const p of t.riders) {
          meshes[p.module].getMatrixAt(t.slot, mtx);
          seat.makeRotationY(p.yaw).scale(ax.set(p.size * (p.girth ?? 1), p.size, p.size)).setPosition(p.x, modelOf(t).floors[p.module] + 0.02, p.z);
          riders.setMatrixAt(n++, mtx.multiply(seat));
        }
      });
      nearDoors.needsUpdate = true;
      for (const m of [...nearMeshes, riders]) m.instanceMatrix.needsUpdate = true;
    }

    /** Never leave the bike inside a tram (tail swing, landing on one): slide it out sideways. */
    function pushBikeOut() {
      const p = ctx.player.position, c = carAt(p.x, p.z, 0.5, p.y);
      if (!c) return;
      const rx = p.x - c.x, rz = p.z - c.z;
      const side = rx * c.dz - rz * c.dx, along = rx * c.dx + rz * c.dz;
      let best = null;
      for (const sg of side >= 0 ? [1, -1] : [-1, 1]) {
        const w = (HALF_W + 0.55) * sg;
        const x = c.x + c.dx * along + c.dz * w, z = c.z + c.dz * along - c.dx * w;
        if (!staticBlockedAt(x, z)) { best = [x, z]; break; }
      }
      if (best) { p.x = best[0]; p.z = best[1]; p.y = ctx.heightAt(p.x, p.z, p.y); }
    }

    /** y: how high the one who asks is, for the rider, who may be in the tunnel or on the hill above it. Without it a car counts until all of it is in the tunnel. */
    function carAt(x, z, pad = 0, y = null) {
      for (const t of trams) {
        if (Math.abs(t.x - x) > LENGTH || Math.abs(t.z - z) > LENGTH) continue;
        for (const c of t.cars) {
          if (!c.visible || (y === null ? c.depth > 3 : c.under && Math.abs(y - c.y) > 3)) continue;
          const rx = x - c.x, rz = z - c.z;
          if (Math.abs(rx * c.dx + rz * c.dz) < HALF_L + pad && Math.abs(rx * c.dz - rz * c.dx) < HALF_W + pad) return c;
        }
      }
      return null;
    }

    function bell(t, reason) {
      const c = t.cars[0], cam = ctx.camera.position;
      if (Math.hypot(c.x - cam.x, c.z - cam.z) < 600) ctx.audio?.tramBell?.(c.x, c.z);
      for (const fn of bellFns) fn({ x: c.x, z: c.z, reason, tram: t });
    }

    // ---------- Paths

    /** Puts a tram on step `at` of its round, s metres into that edge. */
    function start(t, at, s) {
      const { e } = t.round.steps[at];
      Object.assign(t, { first: at, path: [e], total: e.len, s, speed: 0, state: 'run', stuck: 0, held: 0, lastStop: null, exit: null });
      extend(t);
      turn(t);
    }

    /** Keep the path planned past the lookahead, and drop what the last car has left behind. */
    function extend(t) {
      const { steps } = t.round;
      while (!t.exit && t.total < t.s + LOOKAHEAD + 10) {
        const last = steps[(t.first + t.path.length - 1) % steps.length];
        if (last.leaves) { t.exit = last.e; break; }
        const { e } = steps[(t.first + t.path.length) % steps.length];
        t.path.push(e); t.total += e.len;
      }
      while (t.path.length > 1 && t.path[0].len < t.s - LENGTH - 5) {
        const l = t.path.shift().len;
        t.s -= l; t.total -= l;
        t.first = (t.first + 1) % steps.length;
      }
    }

    /** Which way the tram goes now: its signs change at the last stop. */
    function turn(t) {
      const { steps } = t.round;
      let i = 0, s = t.s;
      while (i < t.path.length - 1 && s > t.path[i].len) s -= t.path[i++].len;
      t.way = wayAt(steps[(t.first + i) % steps.length], s);
    }

    /** Puts a tram on its round, its front about `at` metres from the beginning, or as soon after that as there is room. */
    function place(t, at) {
      const { steps, len } = t.round;
      for (let d = 0; d < len; d += 40) {
        const tail = (at + d) % len, i = steps.findLastIndex((s) => s.from <= tail);
        start(t, i, tail - steps[i].from + LENGTH);
        if (t.s > t.total - LOOKAHEAD && t.exit) continue; // about to leave the map
        sample(t, t.s - LENGTH / 2, tmp);
        if (tmp.depth || !isFree(tmp.x, tmp.z, 110, t)) continue;
        pose(t);
        return true;
      }
      return false;
    }

    /** How far the next tram of the same line is ahead, 1 being the usual distance. */
    function gapAhead(t) {
      const { steps, len, count } = t.round, at = (o) => steps[o.first].from + o.s;
      let gap = len;
      for (const o of trams) if (o !== t && o.round === t.round) gap = Math.min(gap, (at(o) - at(t) + len) % len);
      return gap * count / len;
    }

    /** The middle of the longest stretch of its round without another tram of its line, metres from the beginning. */
    function widest(t) {
      const { steps, len } = t.round, at = trams.filter((o) => o !== t && o.round === t.round).map((o) => (steps[o.first].from + o.s) % len).sort((a, b) => a - b);
      let from = rand() * len, most = 0; // anywhere if it is the only one
      at.forEach((a, i) => { const gap = (at[i + 1] ?? at[0] + len) - a; if (gap > most) { most = gap; from = a; } });
      return (from + most / 2) % len;
    }

    function isFree(x, z, r, self) {
      return !trams.some((o) => o !== self && o.state !== 'away' && Math.hypot(o.x - x, o.z - z) < r);
    }

    /** Position, direction and tunnel depth s metres along the tram's path. */
    function sample(t, s, out) {
      let i = 0;
      while (i < t.path.length - 1 && s > t.path[i].len) s -= t.path[i++].len;
      const e = t.path[i], p = e.pts, c = e.cum;
      s = Math.max(0, Math.min(e.len, s));
      let k = 1;
      while (k < c.length - 1 && c[k] < s) k++;
      const f = (s - c[k - 1]) / (c[k] - c[k - 1]);
      out.dx = p[2 * k] - p[2 * k - 2]; out.dz = p[2 * k + 1] - p[2 * k - 1]; // direction, not normalised
      out.x = p[2 * k - 2] + out.dx * f;
      out.z = p[2 * k - 1] + out.dz * f;
      const sh = e.shift || (e.shift = keepRight(e, net.grid)), u = s / SHIFT_STEP, n = Math.min(sh.length - 2, Math.floor(u));
      const off = (sh[n] + (sh[n + 1] - sh[n]) * Math.min(1, u - n)) / (c[k] - c[k - 1]);
      out.x -= out.dz * off; out.z += out.dx * off;
      out.depth = 0;
      out.deck = null;
      if (e.below) { // a tunnel beyond the old edge: straight from the one mouth to the other
        const [first, last] = e.below.map((mouth, i) => mouth && trackY(p[i ? p.length - 2 : 0], p[i ? p.length - 1 : 1]));
        out.depth = Math.min(first === false ? Infinity : s, last === false ? Infinity : e.len - s) < PORTAL ? TUNNEL_DEPTH / 2 : TUNNEL_DEPTH;
        out.deck = first === false ? last || 0 : last === false ? first : first + (last - first) * s / e.len;
      } else if (e.tunnel) {
        const inside = Math.min(s - e.tunnel[0], e.tunnel[1] - s);
        if (inside > 0) out.depth = inside < TUBE - 2 ? TUNNEL_DEPTH / 2 : TUNNEL_DEPTH;
      }
    }

    // ---------- Placing the models

    function pose(t) {
      for (let k = 0; k < t.body.length; k += 2) {
        sample(t, t.s - k * 2.5, tmp);
        t.body[k] = tmp.x; t.body[k + 1] = tmp.z;
      }
      for (let i = 0; i < CARS; i++) {
        const c = t.cars[i], s = t.s - i * PITCH;
        c.visible = t.state !== 'away' && s - PITCH >= 0 && s <= t.total;
        if (!c.visible) continue;
        // Each module rides on two points of the track, like bogies.
        sample(t, s - 1.5, tmp); front.set(tmp.x, railTop(tmp), tmp.z);
        c.depth = tmp.depth;
        sample(t, s - PITCH + 1.5, tmp); back.set(tmp.x, railTop(tmp), tmp.z);
        c.under = Math.max(c.depth, tmp.depth);
        c.depth = Math.min(c.depth, tmp.depth);
        const l = Math.hypot(front.x - back.x, front.z - back.z) || 1;
        c.dx = (front.x - back.x) / l; c.dz = (front.z - back.z) / l;
        c.x = (front.x + back.x) / 2; c.z = (front.z + back.z) / 2;
        c.y = (front.y + back.y) / 2; c.slope = (front.y - back.y) / l;
        c.kind = 'tram';
      }
      t.x = t.body[LENGTH / 5]; t.z = t.body[LENGTH / 5 + 1];
      t.y = t.cars[1].y ?? 0;
    }

    function flush() {
      // Trams that can be seen (or cast a shadow into view) get a slot in the body meshes; the others are not drawn.
      const cam = ctx.camera.position, look = ctx.camera.getWorldDirection(gaze), far = ctx.scene.fog?.far ?? Infinity;
      for (const t of trams) {
        t.close = false;
        t.slot = t.cars.some((c) => {
          if (!c.visible || c.depth >= TUNNEL_DEPTH) return false;
          const x = c.x - cam.x, y = c.y - cam.y, z = c.z - cam.z, d = Math.hypot(x, y, z);
          return d < BEHIND || (d < far + HALF_L && x * look.x + y * look.y + z * look.z > 0);
        }) ? 0 : -1;
        if (t.slot === 0) t.close = t.cars.some((c) => c.visible && Math.hypot(c.x - cam.x, c.y - cam.y, c.z - cam.z) < DETAIL);
      }
      for (const f of fleets) f.slots = 0;
      for (const t of trams) if (t.close) t.slot = fleetOf(t).slots++;
      for (const f of fleets) for (const m of f.details) { m.count = f.slots; m.visible = f.slots > 0; }
      for (const t of trams) {
        const f = fleetOf(t), { doors, brake, own } = f;
        if (t.slot >= 0 && !t.close) t.slot = f.slots++;
        if (t.slot >= 0 && doors.array[t.slot] !== t.door) { doors.array[t.slot] = t.door; doors.needsUpdate = true; }
        if (t.slot >= 0 && brake.array[t.slot] !== Math.fround(t.brake)) { brake.array[t.slot] = t.brake; brake.needsUpdate = true; }
        if (t.old && t.slot >= 0 && own.array[t.slot] !== t.id) { own.array[t.slot] = t.id; own.needsUpdate = true; }
      }
      for (const f of fleets) for (const m of f.meshes) { m.count = f.slots; m.visible = f.slots > 0; }
      trams.forEach((t, j) => signs.userData.show(j, t.way));
      for (let j = 0; j < trams.length; j++) for (let i = 0; i < CARS; i++) {
        const c = trams[j].cars[i], slot = trams[j].slot, { meshes } = fleetOf(trams[j]);
        const sign = i === 0 ? 2 * j : i === CARS - 1 ? 2 * j + 1 : -1;
        if (slot < 0 || !c.visible || c.depth >= TUNNEL_DEPTH) {
          if (slot >= 0) meshes[i].setMatrixAt(slot, hidden);
          if (sign >= 0) { signs.setMatrixAt(sign, hidden); numbers.setMatrixAt(sign, hidden); beams.setMatrixAt(sign, hidden); }
          continue;
        }
        az.set(c.dx, c.slope, c.dz).normalize();
        ax.crossVectors(up, az).normalize();
        ay.crossVectors(az, ax);
        mtx.makeBasis(ax, ay, az).setPosition(c.x, c.y, c.z);
        meshes[i].setMatrixAt(slot, mtx);
        if (sign < 0) continue;
        if (i) mtx.makeBasis(ax.negate(), ay, az.negate()).setPosition(c.x, c.y, c.z); // the rear cab faces backwards
        signs.setMatrixAt(sign, mtx); numbers.setMatrixAt(sign, mtx); beams.setMatrixAt(sign, mtx);
      }
      showInside();
      for (const f of fleets) if (f.slots) for (const m of f.meshes) m.instanceMatrix.needsUpdate = true;
      signs.instanceMatrix.needsUpdate = numbers.instanceMatrix.needsUpdate = true;
      if (beams.visible) {
        beams.instanceMatrix.needsUpdate = true;
        const { tint, raised } = beams.geometry.attributes;
        trams.forEach((t, j) => {
          if (t.slot >= 0) [t.cars[0], t.cars[CARS - 1]].forEach((c, i) => {
            const is = isRaised(ctx, c.x, c.y, c.z);
            if (raised.array[2 * j + i] !== is) { raised.array[2 * j + i] = is; raised.needsUpdate = true; }
          });
          const k = Math.fround(TAIL_TINT[0] * (1 + 0.5 * t.brake)), at = 6 * j + 3;
          if (t.slot < 0 || tint.array[at] === k) return;
          for (let i = 0; i < 3; i++) tint.array[at + i] = TAIL_TINT[i] * (1 + 0.5 * t.brake);
          tint.needsUpdate = true;
        });
      }
    }
  },
};

// ---------- Track network

/** Shares `count` trams out among the lines by their lengths, at least one each: so all of them run equally often, as in reality. */
function share(lengths, count) {
  if (!lengths.length) return [];
  const all = lengths.reduce((a, l) => a + l, 0), out = lengths.map((l) => Math.max(1, Math.floor(l / all * count)));
  const order = lengths.map((l, i) => [l / all * count - out[i], i]).sort((a, b) => b[0] - a[0]);
  for (let left = count - out.reduce((a, n) => a + n, 0), k = 0; left > 0; left--) out[order[k++ % order.length][1]]++;
  return out;
}

/** Depots: [minx, miny, maxx, maxy] in data decimetres. */
const CLOSED = [
  [-4000, 15200, 4500, 20000],      // Ringön depot
  [15000, 1500, 18000, 4600],       // Gårda depot
];
const isClosed = (p) => {
  for (let i = 0; i < p.length; i += 2) {
    const x = p[i], y = p[i + 1];
    if (CLOSED.some((b) => x > b[0] && y > b[1] && x < b[2] && y < b[3])) return true;
    if (x > -33600 && x < -31300 && y > -23000 && y < -20600 && x + y < -53100) return true; // Majorna depot
  }
  return false;
};

/** Tracks that trams use both ways [x, y, x, y, ...], in the direction of the data: over Slakthusgatan, on the way to and from Angered. */
const SINGLE = [[22654, 25043, 22652, 25011, 22647, 24971, 22614, 24704, 22604, 24612, 22588, 24441, 22584, 24381, 22582, 24361]], SINGLE_ROOM = 14; // m from its switches at which a tram waits

/** The tracks, each of SINGLE in one piece again: bridges.js cuts them where a bridge begins and ends. */
function whole(tram) {
  for (const line of SINGLE) {
    const on = (p) => { for (let i = 0; i < p.length; i += 2) if (!line.some((x, k) => k % 2 === 0 && k < line.length - 2 && distSqToSegment(p[i], p[i + 1], x, line[k + 1], line[k + 2], line[k + 3]) < 100)) return false; return true; };
    const parts = tram.filter((s) => on(s.p)).sort((a, b) => Math.hypot(a.p[0] - line[0], a.p[1] - line[1]) - Math.hypot(b.p[0] - line[0], b.p[1] - line[1]));
    if (parts.length) tram = [...tram.filter((s) => !parts.includes(s)), { p: parts.flatMap((s, i) => s.p.slice(i ? 2 : 0)), single: true }];
  }
  return tram;
}

/** Directed graph of the tram tracks: only edges from which a tram can carry on forever. pieces, open: the tracks outside the old map and where they are cut off, from trams/beyond.js. platforms: of tram-lines.json, the stops out there. */
export function buildNetwork(segments, extent, { pieces, open } = { pieces: [], open: new Set() }, platforms = []) {
  const tram = whole(segments.filter((s) => s.t === 'rail' && s.c === 'tram').concat(pieces));
  const key = (p, i) => p[i] * 1e6 + p[i + 1]; // a number for every place
  const [minx, miny, maxx, maxy] = extent.map((v) => v / DM);
  const atBorder = (p, i) => {
    const d = Math.min(p[i] - minx, maxx - p[i], p[i + 1] - miny, maxy - p[i + 1]);
    return d < -30 ? open.has(`${p[i]},${p[i + 1]}`) : d < 30;
  };

  // Split segments wherever they share a vertex.
  const uses = new Map();
  for (const s of tram) for (let i = 0; i < s.p.length; i += 2) { const k = key(s.p, i); uses.set(k, (uses.get(k) || 0) + 1); }
  const edges = [], edgeOf = (p) => makeEdge(p, key(p, 0), key(p, p.length - 2), atBorder(p, 0), atBorder(p, p.length - 2));
  for (const s of tram) {
    let cur = [s.p[0], s.p[1]];
    for (let i = 2; i < s.p.length; i += 2) {
      cur.push(s.p[i], s.p[i + 1]);
      if (i < s.p.length - 2 && uses.get(key(s.p, i)) < 2) continue;
      if (!isClosed(cur)) {
        edges.push(edgeOf(cur));
        if (s.tunnel) edges.at(-1).below = true;
        if (s.single) { // the same track for the other way
          const back = [];
          for (let k = cur.length - 2; k >= 0; k -= 2) back.push(cur[k], cur[k + 1]);
          const there = edges.at(-1), other = edgeOf(back);
          there.single = other; other.single = there;
          edges.push(other);
        }
      }
      cur = [s.p[i], s.p[i + 1]];
    }
  }
  const from = new Map();
  for (const e of edges) { if (!from.has(e.a)) from.set(e.a, []); from.get(e.a).push(e); }
  for (const e of edges) e.next = (from.get(e.b) || []).filter((f) => Math.abs(angleDiff(e.dirOut, f.dirIn)) < MAX_TURN);
  for (const e of edges) for (const f of e.next) f.prev.push(e);

  // Drop dead ends (other than the map border), then keep what hangs together with the centre.
  const live = new Set(edges);
  for (let changed = true; changed;) {
    changed = false;
    for (const e of live) {
      if ((e.leaves || e.next.some((f) => live.has(f))) && (e.enters || e.prev.some((f) => live.has(f)))) continue;
      live.delete(e); changed = true;
    }
  }
  const reach = (root, dir) => {
    const seen = new Set([root]), todo = [root];
    while (todo.length) for (const f of todo.pop()[dir]) if (live.has(f) && !seen.has(f)) { seen.add(f); todo.push(f); }
    return seen;
  };
  let root = null, bd = Infinity;
  for (const e of live) { const d = Math.hypot(e.pts[0], e.pts[1]); if (d < bd) { bd = d; root = e; } }
  const ahead = reach(root, 'next'), behind = reach(root, 'prev');
  const keep = [...live].filter((e) => ahead.has(e) || behind.has(e));
  const kept = new Set(keep);
  for (const e of keep) { e.next = e.next.filter((f) => kept.has(f)); e.prev = e.prev.filter((f) => kept.has(f)); if (!kept.has(e.single)) e.single = null; }

  // Tunnels: the mouths lie on the track itself.
  for (const e of keep) {
    e.tunnel = e.below ? [0, e.len] : tunnelIn(e.pts);
    if (e.below) e.below = [e.prev, e.next].map((there) => there.some((f) => !f.below)); // has it a mouth where it begins, and where it ends?
  }
  // Stops: one per track and place. The tram pulls a little past the mapped point.
  let stopCount = 0;
  const all = STOPS.concat(platforms.filter(([x, y]) => x < minx || x > maxx || y < miny || y > maxy).flatMap(([x, y]) => [x, y]));
  for (let i = 0; i < all.length; i += 2) {
    const hit = project(keep, all[i] * DM, -all[i + 1] * DM, 2.5);
    if (!hit) continue;
    const s = Math.min(hit.edge.len, hit.s + 8);
    if (hit.edge.stops.some((o) => Math.abs(o.s - s) < 60)) continue;
    hit.edge.stops.push({ s, group: i, at: [all[i], all[i + 1]], not: NOT_FOR[`${all[i]},${all[i + 1]}`] });
    stopCount++;
  }
  const grid = new Grid(20);
  for (const e of keep) for (let i = 0; i < e.pts.length - 2; i += 2) {
    const [ax, az, bx, bz] = e.pts.subarray(i, i + 4);
    grid.insert([ax, az, bx, bz, e, e.cum[i / 2]], Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz));
  }
  findCrossings(grid);
  oneAtATime(keep);
  return { edges: keep, stopCount, grid };
}

/** A track for both ways: whoever is on it or nearer to it goes first, the other waits SINGLE_ROOM before the switch. */
function oneAtATime(edges) {
  for (const e of edges) if (e.single) {
    const f = e.single;
    for (const q of e.prev) {
      q.crossings.push({ from: q.len - SINGLE_ROOM, other: f, otherFrom: -SINGLE_ROOM, otherTo: f.len + SINGLE_ROOM });
      for (const o of f.prev) q.crossings.push({ from: q.len - SINGLE_ROOM, other: o, otherFrom: o.len - SINGLE_ROOM, otherTo: o.len + f.len + SINGLE_ROOM });
    }
  }
}

/** Tracks that cross without a switch: both edges learn where the stretch begins and ends that only one tram may use. */
function findCrossings(grid) {
  for (const cell of grid.map.values()) for (let i = 1; i < cell.length; i++) for (let j = 0; j < i; j++) {
    const p = cell[i], q = cell[j], e = p[4], f = q[4];
    if (e === f || f.a === e.a || f.b === e.b || f.a === e.b || f.b === e.a) continue; // meeting at a switch: giveWay sees that
    const dx = p[2] - p[0], dz = p[3] - p[1], ux = q[2] - q[0], uz = q[3] - q[1], det = dx * uz - dz * ux;
    if (Math.abs(det) < 1e-6) continue;
    const t = ((q[0] - p[0]) * uz - (q[1] - p[1]) * ux) / det, u = ((q[0] - p[0]) * dz - (q[1] - p[1]) * dx) / det;
    if (t < 0 || t > 1 || u < 0 || u > 1) continue;
    const l = Math.hypot(dx, dz), m = Math.hypot(ux, uz), half = Math.min(40, 3.2 * l * m / Math.abs(det)); // shallow angle, long stretch
    const s = p[5] + t * l, v = q[5] + u * m;
    if (e.crossings.some((c) => c.other === f && Math.abs(c.from + half - s) < 5)) continue; // seen in another cell
    e.crossings.push({ from: s - half, other: f, otherFrom: v - half, otherTo: v + half });
    f.crossings.push({ from: v - half, other: e, otherFrom: s - half, otherTo: s + half });
  }
}

function makeEdge(p, a, b, enters, leaves) {
  const n = p.length / 2, pts = new Float64Array(2 * n), cum = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    pts[2 * i] = p[2 * i] * DM; pts[2 * i + 1] = -p[2 * i + 1] * DM;
    if (i) cum[i] = cum[i - 1] + Math.hypot(pts[2 * i] - pts[2 * i - 2], pts[2 * i + 1] - pts[2 * i - 1]);
  }
  const dir = (i) => Math.atan2(pts[2 * i + 2] - pts[2 * i], pts[2 * i + 3] - pts[2 * i + 1]);
  // [distance, speed] wherever the bend calls for less than full speed (0.9 m/s2 sideways).
  const curves = [];
  for (let i = 1; i < n - 1; i++) {
    const k = Math.abs(angleDiff(dir(i - 1), dir(i))) / Math.max(5, (cum[i + 1] - cum[i - 1]) / 2);
    const v = Math.max(4, Math.sqrt(0.9 / Math.max(k, 1e-6)));
    if (v < VMAX) curves.push([cum[i], v]);
  }
  return {
    pts, cum, len: cum[n - 1], bounds: ringBounds(pts), a, b, enters, leaves, curves, dirIn: dir(0), dirOut: dir(n - 2),
    next: [], prev: [], stops: [], crossings: [], tunnel: null, single: null, shift: null,
  };
}

const SWITCH = 25; // m from a switch where the tracks that meet there still lie close together
const nodes = new WeakMap(); // grid -> every place where tracks begin or end -> these tracks
/** The tracks that can be reached from this end of e within SWITCH metres, each with the distance to it. */
function meeting(node, e, grid) {
  let at = nodes.get(grid);
  if (!at) {
    nodes.set(grid, at = new Map());
    for (const f of new Set([...grid.map.values()].flat().map((v) => v[4]))) for (const n of [f.a, f.b]) { if (!at.has(n)) at.set(n, []); at.get(n).push(f); }
  }
  const out = new Map(), todo = [[node, 0]];
  while (todo.length) {
    const [n, d] = todo.pop();
    for (const f of at.get(n) ?? []) {
      if (f === e || (out.get(f) ?? Infinity) <= d) continue;
      out.set(f, d);
      if (d + f.len < SWITCH) todo.push([f.a === n ? f.b : f.a, d + f.len]);
    }
  }
  return out;
}

/**
 * Opposite tracks are mapped as little as 1 m apart in places. Returns how far (m, every SHIFT_STEP)
 * trams on edge e must move to the right so that two of them can pass there.
 */
export function keepRight(e, grid) {
  const out = new Float32Array(Math.max(2, Math.ceil(e.len / SHIFT_STEP) + 1)), atStart = meeting(e.a, e, grid), atEnd = meeting(e.b, e, grid);
  for (let n = 0, k = 1; n < out.length; n++) {
    const s = Math.min(e.len, n * SHIFT_STEP);
    while (k < e.cum.length - 1 && e.cum[k] < s) k++;
    const px = e.pts[2 * k - 2], pz = e.pts[2 * k - 1], l = e.cum[k] - e.cum[k - 1];
    const dx = (e.pts[2 * k] - px) / l, dz = (e.pts[2 * k + 1] - pz) / l;
    const x = px + dx * (s - e.cum[k - 1]), z = pz + dz * (s - e.cum[k - 1]);
    for (const [ax, az, bx, bz, o] of grid.near(x, z, TRACK_GAP)) {
      if (e.single === o) continue; // the same track, for the other way
      if (Math.min(s + (atStart.get(o) ?? Infinity), e.len - s + (atEnd.get(o) ?? Infinity)) < SWITCH) continue; // joins ours at a switch
      const ox = bx - ax, oz = bz - az, ol = Math.hypot(ox, oz);
      if (ox * dx + oz * dz > -0.9 * ol) continue; // only tracks running the other way
      const t = ((x - ax) * ox + (z - az) * oz) / (ol * ol);
      if (t < -0.01 || t > 1.01) continue;
      const left = (ax + t * ox - x) * dz - (az + t * oz - z) * dx; // the other track is on our left
      if (left > 0 && left < TRACK_GAP) out[n] = Math.max(out[n], (TRACK_GAP - left) / 2);
    }
  }
  // Ease in and out: at most 0.3 m sideways per step.
  for (let n = 1; n < out.length; n++) out[n] = Math.max(out[n], out[n - 1] - 0.3);
  for (let n = out.length - 2; n >= 0; n--) out[n] = Math.max(out[n], out[n + 1] - 0.3);
  return out;
}

function angleDiff(a, b) {
  const d = b - a;
  return Math.atan2(Math.sin(d), Math.cos(d));
}

function project(edges, x, z, r) {
  let best = null, bd = r;
  for (const e of edges) {
    const { minx, minz, maxx, maxz } = e.bounds;
    if (x < minx - r || x > maxx + r || z < minz - r || z > maxz + r) continue;
    for (let i = 0; i < e.cum.length - 1; i++) {
      const ax = e.pts[2 * i], az = e.pts[2 * i + 1], dx = e.pts[2 * i + 2] - ax, dz = e.pts[2 * i + 3] - az;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
      const d = Math.hypot(ax + t * dx - x, az + t * dz - z);
      if (d < bd) { bd = d; best = { edge: e, s: e.cum[i] + t * (e.cum[i + 1] - e.cum[i]) }; }
    }
  }
  return best;
}

// ---------- Materials, signs and lamps (the tram itself is in tram-model.js)

/** Warm light from the saloon ceiling: strongest on what faces up, some bounced back from the floor. */
const CEILING_LAMPS = `vec3 ceilingLamps(vec3 n, float lit) {
  float up = dot(n, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
  return lit * lit * vec3(2.0, 1.48, 0.86) * (0.62 + 0.5 * up + 0.12 * abs(n.x));
}
`;

// Tinted glass closes up towards the distance where the opaque panes take over.
const SHUT = `float shut = smoothstep(${(NEAR * 0.55).toFixed(1)}, ${NEAR.toFixed(1)}, length(vViewPosition));`;

/**
 * What a flat side mirrors: a row of houses and trees 13 m away, the street in front of it and the sky above. rgb is the colour,
 * a = 1 where it is open sky. `haze`: the light on all this; `low`: the sky at the horizon that way. It hangs on world coordinates, so it slides along the side as the tram passes. `blur` in metres.
 */
const STREET_MIRROR = `float hash1(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
vec4 streetMirror(vec3 P, vec3 along, float height, vec3 N, vec3 R, float blur, vec3 haze, vec3 low) {
  vec2 axis = along.xy;
  float ahead = dot(R, N), open = smoothstep(0.35, 0.6, abs(N.y));
  float t = 13.0 / max(ahead, 0.08), y = height + R.y * t, u = dot(P.xz + R.xz * t, abs(dot(N.xz, axis)) > 0.66 ? vec2(-axis.y, axis.x) : axis);
  float wu = max(fwidth(u), blur) + 0.02, wy = max(fwidth(y), blur) + 0.02;
  float house = floor(u / 17.0), h = hash1(house), at = (u / 17.0 - house) * 17.0;
  float top = 11.0 + 9.0 * hash1(house + 5.3);
  vec3 wall = haze * mix(vec3(0.72, 0.62, 0.5), vec3(0.46, 0.29, 0.22), step(0.6, h)) * (0.75 + 0.5 * hash1(house + 9.1));
  vec2 bay = abs(fract(vec2(at / 2.43, y / 3.4)) - 0.5) * vec2(2.43, 3.4);
  float pane = (1.0 - smoothstep(0.55 - wu * 0.5, 0.55 + wu * 0.5, bay.x)) * (1.0 - smoothstep(0.85 - wy * 0.5, 0.85 + wy * 0.5, bay.y));
  wall *= 1.0 - 0.45 * mix(0.23, pane, clamp(1.25 - max(wu, wy), 0.0, 1.0));
  float cell = floor(u / 9.0), k = hash1(cell + 2.7); // trees in front of about half of it
  vec2 crown = vec2((u / 9.0 - cell - 0.5) * 9.0, y - 5.6 - k) / vec2(2.6 + k, 3.0);
  float edge = 0.12 * sin(u * 3.1 + 2.0 * sin(y * 2.3)) + 0.08 * sin(y * 5.7 + u * 2.0);
  float tree = step(0.45, k) * (1.0 - smoothstep(0.85, 1.0 + blur * 0.4, length(crown) + edge));
  tree *= 1.0 - along.z;
  wall = mix(wall, haze * vec3(0.44, 0.37, 0.3), along.z);
  float sky = smoothstep(mix(top, 15.0, along.z) - wy, mix(top, 15.0, along.z) + wy, y), road = 1.0 - smoothstep(-wy, wy, y);
  vec3 air = low * mix(vec3(1.0), vec3(0.42, 0.6, 0.85), smoothstep(0.05, 0.8, R.y));
  vec3 c = mix(wall, air, sky);
  c = mix(c, haze * vec3(0.15, 0.2, 0.08) * (1.0 + 2.0 * edge), tree); sky *= 1.0 - tree;
  c = mix(c, haze * vec3(0.24, 0.235, 0.23), road);
  return vec4(mix(c, air, open), mix(sky * (1.0 - road), 1.0, open));
}
`;

/** What a lit pane shows from afar: the pale ceiling, the far side, and the heads and seats in front of it, which are lower in the older trams' low section. */
const LIT_PANE = `vec3 litPane(vec3 at, float glow) {
  float y = at.y + 0.36 * step(abs(glow - ${LOW.glass.toFixed(2)}), 0.01), w = max(fwidth(at.z), 1e-3), sharp = clamp(1.5 - w * 4.0, 0.0, 1.0);
  float cell = floor(at.z / 0.41), who = fract(sin(cell * 12.9898 + step(0.0, at.x) * 7.0) * 43758.5453);
  vec2 head = vec2((fract(at.z / 0.41) - 0.5) * 0.41, y - 1.98 - 0.06 * who) / vec2(0.1, 0.14);
  float seats = 1.0 - smoothstep(1.86, 1.86 + 0.03 + w, y), person = step(0.55, who) * (1.0 - smoothstep(0.8, 1.1 + w * 8.0, length(head)));
  float ceiling = smoothstep(2.2, 2.35, at.y);
  vec3 c = mix(vec3(0.8, 0.56, 0.3), vec3(1.15, 0.92, 0.62), ceiling);
  return min(1.0, glow * 1.6) * c * (1.0 - step(1.45, y) * step(glow, 0.9) * mix(0.3, max(0.62 * seats, 0.7 * person), sharp));
}
`;

/** Inside: a woven pattern of small squares on whatever is blue, grit in the floor; both fade out before they shimmer. */
const WOVEN = `#include <color_fragment>
  {
    vec2 at = vec2(vAt.x, vAt.y + vAt.z) / 0.03;
    float blue = step(diffuseColor.r * 2.2, diffuseColor.b), floorAt = (vGlow > 0.005 ? step(vAt.y, abs(vAt.z) > ${LOW.step} ? 0.775 : 0.415) : step(vAt.y, 0.775) * step(0.7, vAt.y)) * (1.0 - blue); // glow: the older trams' low section
    at = mix(at, vec2(vAt.x, vAt.z) / 0.012, floorAt);
    float w = max(max(fwidth(at.x), fwidth(at.y)), 1e-3), seen = 1.0 - smoothstep(0.35, 0.9, w);
    float r = fract(sin(dot(floor(at), vec2(12.9898, 78.233))) * 43758.5453);
    vec2 edge = abs(fract(at) - 0.5);
    diffuseColor.rgb *= 1.0 + seen * blue * (0.35 * step(0.72, r) - 0.22 * step(r, 0.3) - 0.25 * step(0.42, max(edge.x, edge.y)));
    diffuseColor.rgb += seen * blue * step(0.95, r) * vec3(0.07, 0.055, 0.025);
    diffuseColor.rgb *= 1.0 + seen * floorAt * (0.5 * step(0.9, r) - 0.25 * step(r, 0.12));
  }`;

/** `kind` body: vertex colours, lamps, opaque mirrored panes. `pbr`: physically based, else Lambert. `kind` glass: the same panes, see-through up close. `kind` interior: lit by the ceiling lamps. */
function tramMaterial(THREE, lit, haze, kind, pbr) {
  const glass = kind === 'glass', body = kind === 'body';
  // sky-env.js hands every MeshStandardMaterial its map of the sky.
  const mat = new THREE[pbr ? 'MeshStandardMaterial' : 'MeshLambertMaterial']({ vertexColors: true, transparent: glass, depthWrite: !glass });
  mat.name = `tram-${kind}`;
  mat.customProgramCacheKey = () => mat.name;
  let adverts;
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = 'attribute float door, glow, far, near, brake, own;\nattribute vec3 slide;\nvarying float vGlow, vBrake;\nflat varying float vOwn, vAdvert;\nvarying vec3 vAt, vPlace;\nvarying vec3 vAxis;\n' + sh.vertexShader
      .replace('#include <project_vertex>', `#include <project_vertex>
        vPlace = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
        // The nearest of eight compass directions: measured from the middle of the city, any finer turn would whip the mirrored street along.
        // z = 1 at the change from one to the next, in a curve: there the houses fade to one tone, so nothing jumps.
        float turn = atan(instanceMatrix[2].z, instanceMatrix[2].x) / 0.785398 + 0.5, way = floor(turn) * 0.785398;
        vAxis = vec3(cos(way), sin(way), 1.0 - smoothstep(0.01, 0.09, 0.5 - abs(fract(turn) - 0.5)));`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vAt = position;
        if (slide.z == 0.0) { transformed.x += slide.y * min(1.0, door * 6.0); transformed.z += slide.x * smoothstep(0.1, 1.0, door); }
        else {
          float t = position.x - sign(position.x) * ${LEAF_X};
          transformed.x += slide.y * fold.y + t * (fold.x - 1.0);
          transformed.z += slide.x * (1.0 - fold.x) + slide.z * fold.y * t;
        }
        transformed *= 1.0 - far * near;
        vGlow = max(glow, 0.0); vBrake = brake; vOwn = own;
        vAdvert = glow < -0.5 ? -glow - 1.0 : -1.0; // which of a tram's two`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        // The older trams' folding doors: cosine and sine of the turn.
        vec2 fold = vec2(cos(door * ${LEAF_TURN}), sin(door * ${LEAF_TURN}));
        if (slide.z != 0.0) objectNormal.xz = vec2(fold.x * objectNormal.x - slide.z * fold.y * objectNormal.z, fold.x * objectNormal.z + slide.z * fold.y * objectNormal.x);`);
    // Lights: `glow` up to 1 is warm light from inside, 2 is a lamp shining in its own colour. The red ones are no brighter than
    // this even when it brakes: any more and the tone mapping turns them orange.
    sh.uniforms.lit = lit; sh.uniforms.haze = haze;
    if (body) sh.uniforms.adverts = { value: adverts ??= advertTexture(THREE) }; // a change of lights compiles it again
    sh.fragmentShader = CEILING_LAMPS + LIT_PANE + (kind === 'interior' ? '' : STREET_MIRROR) + (body ? 'uniform sampler2D adverts;\n' : '') + 'uniform float lit;\nuniform vec3 haze;\nvarying float vGlow, vBrake;\nflat varying float vOwn, vAdvert;\nvarying vec3 vAt, vPlace;\nvarying vec3 vAxis;\n' + sh.fragmentShader
      // Paint: joints between the panels (the older trams: sides, the newer: only along the roof), and road dirt that thickens towards the rail.
      .replace('#include <color_fragment>', kind === 'interior' ? WOVEN : !body ? '#include <color_fragment>\nfloat gloss = 1.0, dirt = 0.0;' : `#include <color_fragment>
        // The cab narrows towards the nose; on the newer trams hatches and streaks run on to the joint there.
        float cab = step(vOwn, -0.5) * step(abs(vAt.z), 4.1) * step(1.25 * (1.0 - 0.105 * max(0.0, abs(vAt.z) - 3.5)), abs(vAt.x));
        float side = max(step(1.25, abs(vAt.x)), cab) * step(vAt.y, 3.2), w = max(fwidth(vAt.z), 1e-3);
        float old = step(-0.5, vOwn); // vOwn is below 0 on the newer ones: their sides are smooth, only the moulding along the roof has joints
        float joint = abs(fract((vAt.z + 4.7) / 1.6 + 0.5) - 0.5) * 1.6 + 9.0 * (1.0 - old) * step(vAt.y, 2.72);
        diffuseColor.rgb *= 1.0 - 0.45 * side * step(abs(vAt.x), 1.327) * step(abs(vAt.y - 1.98), 1.2) * (1.0 - smoothstep(0.004, 0.004 + w, joint)) * min(1.0, 0.012 / w);
        // Hinged flaps along the bottom, here and there a hatch with its lock; both gone where they would be finer than a pixel.
        float up = max(fwidth(vAt.y), 1e-3), low = side * step(0.3, vAt.y) * step(vAt.y, 1.45) * step(abs(vAt.x), 1.33); // not on doors and adverts
        float flap = abs(fract((vAt.z + 4.7) / 0.8 + 0.5) - 0.5) * 0.8;
        float line = old * (1.0 - smoothstep(0.004, 0.004 + up, abs(vAt.y - 0.7))) * min(1.0, 0.012 / up);
        line = max(line, old * step(vAt.y, 0.7) * (1.0 - smoothstep(0.004, 0.004 + w, flap)) * min(1.0, 0.012 / w));
        float cell = floor((vAt.z + 4.7) / 1.6), pick = fract(sin((cell + 17.0 * step(0.0, vAt.x) + 3.0) * 12.9898) * 43758.5453);
        vec2 hatch = vec2(vAt.z + 4.7 - (cell + 0.35 + 0.3 * pick) * 1.6, vAt.y - 0.98), rim = vec2(0.17, 0.12 + 0.05 * pick) - abs(hatch);
        float px = max(w, up), edge = min(rim.x, rim.y), hatched = step(0.45, pick);
        line = max(line, hatched * step(0.0, edge) * (1.0 - smoothstep(0.003, 0.003 + px, edge)) * min(1.0, 0.01 / px));
        line = max(line, hatched * (1.0 - smoothstep(0.012, 0.012 + px, length(hatch - vec2(0.13, 0.0)))) * min(1.0, 0.02 / px));
        diffuseColor.rgb *= 1.0 - 0.5 * low * line;
        // The older trams' sheets were not all painted in the same year.
        float sheet = fract(sin((cell + 17.0 * step(0.0, vAt.x) + 5.0 * vOwn) * 39.3468) * 24634.6345);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.52, 0.58), old * low * step(vAt.y, 1.42) * (0.02 + 0.13 * smoothstep(0.55, 1.0, sheet)));
        // Grey runs where rain drips off the window seals: no two as wide, as long or as dark. Dust thrown up from the wheels.
        float drip = vAt.z * 9.0, one = floor(drip), r1 = fract(sin(one * 78.233 + vOwn) * 43758.5453), r2 = fract(r1 * 57.31), r3 = fract(r1 * 911.7);
        float wide = 0.05 + 0.17 * r2, off = abs(drip - one - 0.3 - 0.4 * r3), blurred = w * 9.0;
        float thin = (1.0 - smoothstep(wide * 0.3, wide + blurred, off)) * wide / (wide + blurred), top = mix(1.47, 1.5, old);
        float rain = side * step(abs(vAt.x), 1.33) * step(vAt.y, top) * thin * r1 * r1 * smoothstep(top - 0.12 - 0.9 * r3 * r3, top, vAt.y);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.15, 0.135), 0.42 * rain);
        if (vAdvert > -0.5) {
          vec2 on = vec2(0.5 - sign(vAt.x) * (vAt.z - (vAdvert < 0.5 ? ${ADVERT.z[0].toFixed(2)} : ${ADVERT.z[1].toFixed(2)})) / ${ADVERT.w.toFixed(2)}, 0.5 + (vAt.y - ${ADVERT.y.toFixed(2)}) / ${ADVERT.h.toFixed(2)});
          float which = mod(2.0 * floor(vOwn / 2.0) + vAdvert, ${ADVERTS.toFixed(1)});
          diffuseColor.rgb = texture2D(adverts, (clamp(on, 0.004, 0.996) + vec2(mod(which, 2.0), ${(ADVERTS / 2 - 1).toFixed(1)} - floor(which / 2.0))) / vec2(2.0, ${(ADVERTS / 2).toFixed(1)})).rgb;
        }
        float streak = 0.6 + 0.25 * sin(vAt.z * 5.0 + 2.0 * sin(vAt.z * 1.7)) + 0.12 * sin(vAt.z * 17.0);
        float dirt = (1.0 - smoothstep(0.3, 1.25, vAt.y + 0.25 * streak)) * step(vGlow, 0.001);
        float gloss = step(0.012, max(diffuseColor.r, diffuseColor.b));
        // Soot and iron dust on the roof, washed into streaks towards the edges.
        float across = sin(vAt.z * 9.0 + 1.6 * sin(vAt.z * 2.3)) * 0.5 + 0.3 * sin(vAt.z * 31.0) * clamp(1.5 - w * 12.0, 0.0, 1.0);
        float soot = smoothstep(mix(3.13, 3.0, old), mix(3.23, 3.12, old), vAt.y) * step(vGlow, 0.001) * (0.5 + 0.28 * across * smoothstep(0.2, 1.1, abs(vAt.x)) + 0.2 * sin(vAt.x * 3.1 + sin(vAt.z * 1.3) * 2.0));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.05, 0.042, 0.034), max(mix(0.24, 0.42, old) * dirt, 0.5 * soot));
        dirt = max(dirt, min(1.0, 1.6 * soot));
        // At night there is little light to see colours by, and the street lamps have hardly any blue in it.
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.5, 0.44, 0.38) * dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1)), 0.7 * lit * step(vGlow, 0.001));`)
      // Smooth glass, varnished paint that is duller where it is dirty, dull rubber. Glass is never perfectly flat.
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = ${body ? 'vGlow > 0.005 && vGlow < 0.9 ? 0.05 : mix(0.75, 0.26 + 0.5 * dirt, gloss)' : '0.05'};`)
      .replace('#include <normal_fragment_maps>', !pbr ? '#include <normal_fragment_maps>' : `if (vGlow > 0.005 && vGlow < 0.9)
          normal = normalize(normal + 0.006 * vec3(sin(vAt.z * 4.1 + vAt.y * 2.3), sin(vAt.z * 2.7 - vAt.y * 5.0), 0.0));
        ${body ? '// Sheet metal is never quite flat either.\n        else normal = normalize(normal + 0.012 * vec3(sin(vAt.z * 3.9 + 1.7 * sin(vAt.y * 3.0)), sin(vAt.y * 6.0 + 1.3 * sin(vAt.z * 2.1)), 0.0));' : ''}`)
      // Cinematic: the map of the sky knows no houses, so put the street in front of it.
      .replace('#include <lights_fragment_end>', !pbr ? '#include <lights_fragment_end>' : `#include <lights_fragment_end>
        if (gloss > 0.5 && vGlow < 0.9) {
          bool pane = vGlow > 0.005;
          vec3 N = inverseTransformDirection(normal, viewMatrix), V = normalize(vPlace - cameraPosition);
          vec4 street = streetMirror(vPlace, vAxis, vAt.y, N, reflect(V, N), pane ? 0.3 : 0.9, haze, haze);
          float f = 0.05 + 0.95 * pow(1.0 - abs(dot(V, N)), 5.0);
          reflectedLight.indirectSpecular = mix(street.rgb * f * (pane ? 2.6 : 0.8 * (1.0 - dirt)), reflectedLight.indirectSpecular, street.a);
        }`)
      .replace('#include <emissivemap_fragment>', glass ? '' : `#include <emissivemap_fragment>
        totalEmissiveRadiance += vGlow > 1.5 ? ${kind === 'interior' ? 'lit' : '(diffuseColor.r > 3.0 * diffuseColor.g ? 0.22 + 0.13 * lit + 0.6 * vBrake : max(lit, 0.6))'} * 2.0 * diffuseColor.rgb : ${kind === 'interior' ? 'max(step(0.7, vAt.y), step(0.005, vGlow)) * diffuseColor.rgb * (ceilingLamps(normal, lit) + step(2.45, vAt.y) * lit * vec3(0.4, 0.42, 0.46))' : 'lit * lit * lit * litPane(vAt, vGlow)'};`)
      .replace('#include <opaque_fragment>', kind === 'interior' ? '#include <opaque_fragment>' : pbr ? `${glass ? `
        ${SHUT}
        diffuseColor.a = mix(0.55 - 0.43 * lit + 0.35 * pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 3.0), 1.0, shut);
        // What it mirrors is not dimmed by being see-through.
        outgoingLight = outgoingLight / diffuseColor.a + shut * lit * lit * lit * litPane(vAt, vGlow);` : ''}
        #include <opaque_fragment>`
      // Standard: glass (0 < glow < 1), and faintly the glossy paint, mirrors the street.
      : `if (${body ? 'vGlow < 0.9 && max(diffuseColor.r, diffuseColor.b) > 0.012' : 'vGlow > 0.005 && vGlow < 0.9'}) {
          vec3 V = normalize(vPlace - cameraPosition), N = inverseTransformDirection(normal, viewMatrix);
          vec3 mirror = streetMirror(vPlace, vAxis, vAt.y, N, reflect(V, N), vGlow < 0.005 ? 0.9 : 0.3, haze, airMirrored(reflect(V, N), haze)).rgb;
          float fresnel = pow(1.0 - abs(dot(V, N)), 3.0);
          outgoingLight += mirror * (vGlow < 0.005 ? (0.05 + 0.32 * fresnel) * (1.0 - ${body ? 'dirt' : '0.0'}) : 0.2 + 0.55 * fresnel);
          ${glass ? `${SHUT}
          diffuseColor.a = mix(0.55 - 0.43 * lit + 0.35 * fresnel, 1.0, shut);
          outgoingLight = outgoingLight / diffuseColor.a * mix(0.75, 1.0, shut) + shut * lit * lit * lit * litPane(vAt, vGlow);` : ''}
        }
        #include <opaque_fragment>`);
  };
  return mat;
}

/** The street's people (people-body.js) under the ceiling lamps, out of the rain. */
function passengerMaterial(THREE, lit, time) {
  const mat = dress(new THREE.MeshLambertMaterial({ name: 'tram-passengers' }), { uTime: time, uWet: { value: 0 }, uNight: { value: 0 } }, true);
  const dressed = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => mat.name;
  mat.onBeforeCompile = (sh) => {
    dressed(sh);
    sh.uniforms.lit = lit;
    sh.fragmentShader = CEILING_LAMPS + 'uniform float lit;\n' + sh.fragmentShader
      .replace('#include <lights_lambert_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * ceilingLamps(normal, lit);\n#include <lights_lambert_fragment>');
  };
  return mat;
}

/**
 * Signs and lamps sit elsewhere on the older trams. Both sets are in one geometry, still one draw call: vertices with `type`
 * 1 belong to the new trams, 2 to the front of the old ones and 3 to their rear (4 to the rear of the new ones, where that differs), and ONLY_OWN folds away the others.
 */
function bothTypes(THREE, trams, forNew, forOld, forOldRear, forNewRear) {
  const sets = [forNew, forOld, forOldRear, forNewRear].filter(Boolean), geo = mergeGeometries(sets), type = Float32Array.from(sets.flatMap((g, k) => Array(g.attributes.position.count).fill(k + 1)));
  geo.setAttribute('type', new THREE.BufferAttribute(type, 1));
  geo.setAttribute('own', new THREE.InstancedBufferAttribute(Float32Array.from({ length: 2 * trams.length }, (_, i) => (trams[i >> 1].old ? 2 + i % 2 : forNewRear && i % 2 ? 4 : 1)), 1));
  return geo;
}
const ONLY_OWN = 'step(abs(type - own), 0.5)';

/** Line number and destination in front, behind the windscreen, and on the sides; behind only the number: one draw call. The signs change with the way a tram goes, see show(). */
function signMesh(THREE, trams, lines) {
  const W = 340, H = 64, BOX = 86, canvas = document.createElement('canvas'); // columns: the one way, the other way, only the number
  canvas.width = W * 3; canvas.height = H * lines.length;
  const g = canvas.getContext('2d');
  g.fillStyle = '#0b0d0f'; g.fillRect(0, 0, canvas.width, canvas.height);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach(({ n, box, ink, ways }, i) => {
    const y = H * (i + 0.54);
    for (let k = 0; k < 3; k++) {
      const x = W * k + (k === 2 ? (W - BOX) / 2 : 4);
      g.fillStyle = box; g.fillRect(x, H * i + 4, BOX, H - 8);
      g.fillStyle = ink; g.font = 'bold 54px system-ui, sans-serif'; g.fillText(n, x + BOX / 2, y);
      g.fillStyle = '#ffb02e'; g.font = '600 42px system-ui, sans-serif';
      if (k < 2) g.fillText(ways[k].to, W * k + BOX + (W - BOX) / 2, y, W - BOX - 24);
    }
  });
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;

  // The front sign lies flat against the curved windscreen (tram-model.js).
  const plate = (w, x, y, z) => new THREE.PlaneGeometry(w, w * H / W).rotateY(Math.sign(x) * Math.PI / 2).translate(x, y, z);
  const front = new THREE.PlaneGeometry(1.6, 0.3, 12, 1).rotateX(-0.393).translate(0, 2.69, 4.306), p = front.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - 0.083 * p.getX(i) ** 2);
  // Behind, the older trams show only the middle of the picture, with the number.
  const oldSign = (rear) => {
    const part = rear ? 0.3 : 1, tall = rear ? 0.26 : 0.23, g = new THREE.PlaneGeometry(tall * part * W / H, tall).translate(0, OLD_SIGN.y, OLD_SIGN.z), u = g.attributes.uv;
    for (let i = 0; i < u.count; i++) u.setX(i, 0.5 + part * (u.getX(i) - 0.5));
    return g;
  };
  // The older trams have it in a box above the windscreen.
  // The side signs hang in the windows. On the newer ones they are not opposite each other, and the rear module is turned round, so its doors are on the other side.
  const newSign = (doors) => mergeGeometries([front, ...[-1, 1].map((s) => plate(SIDE_SIGN.w, s * SIDE_SIGN.x, SIDE_SIGN.y, SIDE_SIGN.z[+(s === doors)]))]);
  const geo = bothTypes(THREE, trams, newSign(-1),
    ...[0, 1].map((rear) => mergeGeometries([oldSign(rear), ...[-1, 1].map((s) => plate(SIDE_SIGN.w, s * SIDE_SIGN.x, SIDE_SIGN.y, SIDE_SIGN.old))])), newSign(1));
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3, 1 - (1 - uv.getY(i)) / lines.length);
  const cell = new THREE.InstancedBufferAttribute(new Float32Array(4 * trams.length), 2).setUsage(THREE.DynamicDrawUsage);
  trams.forEach((t, j) => { const y = -lines.indexOf(t.line) / lines.length; cell.setXY(2 * j, t.way / 3, y); cell.setXY(2 * j + 1, 2 / 3, y); });
  geo.setAttribute('cell', cell);
  const mat = new THREE.MeshBasicMaterial({ map });
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = 'attribute vec2 cell;\nattribute float type, own;\n' + sh.vertexShader
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv += cell;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\ntransformed *= ${ONLY_OWN};`);
  };
  const mesh = new THREE.InstancedMesh(geo, mat, 2 * trams.length);
  mesh.frustumCulled = false; mesh.name = 'tram-signs';
  mesh.userData.show = (j, way) => { if (cell.getX(2 * j) !== Math.fround(way / 3)) { cell.setX(2 * j, way / 3); cell.needsUpdate = true; } };
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  return mesh;
}

/** The tram's own number, painted in white on the blue of both ends: one draw call. */
function numberMesh(THREE, trams) {
  const W = 40, H = 64, canvas = document.createElement('canvas');
  canvas.width = W * 10; canvas.height = H;
  const g = canvas.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, canvas.width, H);
  g.fillStyle = '#fff'; g.font = '600 64px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  for (let i = 0; i < 10; i++) g.fillText(i, W * (i + 0.5), H - 9);
  const alphaMap = new THREE.CanvasTexture(canvas);
  alphaMap.anisotropy = 4;

  // Three digits, `wide` apart, laid on the nose: z(x, y) is its surface (tram-model.js).
  const digits = (tall, wide, y, z, x = 0) => mergeGeometries([-1, 0, 1].map((k) => {
    const d = new THREE.PlaneGeometry(tall * W / H, tall, 2, 2).translate(x + k * wide, y, 0), p = d.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, z(p.getX(i), p.getY(i)) + 0.006);
    d.computeVertexNormals();
    d.setAttribute('place', new THREE.BufferAttribute(new Float32Array(3 * p.count).map((_, i) => +(i % 3 === k + 1)), 3));
    return d;
  }));
  const geo = bothTypes(THREE, trams, digits(0.17, 0.092, 0.79, (x, y) => 4.915 + 0.285 * (y - 0.8) - 0.27 * x * x),
    digits(0.18, 0.09, 0.95, oldFace, -0.9), digits(0.18, 0.098, 0.9, oldFace)); // in front on the slanted corner by the door
  const uv = geo.attributes.uv, number = new Float32Array(6 * trams.length);
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) / 10);
  trams.forEach((t, i) => {
    const n = (t.old ? 341 : 501) + i, d = [Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10].map((v) => v / 10);
    number.set([...d, ...d], 6 * i);
  });
  geo.setAttribute('number', new THREE.InstancedBufferAttribute(number, 3));
  const mat = new THREE.MeshLambertMaterial({ name: 'tram-numbers', color: 0xe6e8e6, alphaMap, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = 'attribute vec3 place, number;\nattribute float type, own;\n' + sh.vertexShader
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvAlphaMapUv.x += dot(place, number);')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\ntransformed *= ${ONLY_OWN};`);
  };
  const mesh = new THREE.InstancedMesh(geo, mat, 2 * trams.length);
  mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.name = 'tram-numbers';
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  return mesh;
}

const SPILL_Y = 0.3;

const TAIL_TINT = [0.5, 0.04, 0.02];

/** Lamp halos and light on the ground, white ahead and red behind: one draw call, night only. */
function beamMesh(THREE, trams, lit) {
  const quad = (w, l, power) => {
    const g = new THREE.PlaneGeometry(w, l);
    g.setAttribute('power', new THREE.BufferAttribute(new Float32Array(4).fill(power), 1));
    return g;
  };
  // Ahead on the ground, and what falls out of the windows on both sides of the half of the tram behind this cab. `power` below 0
  // marks the latter, high enough to lie on a platform as well.
  const ground = () => mergeGeometries([quad(6, 13, 0.5).rotateX(-Math.PI / 2).translate(0, 0.03, 10.5),
    ...[-1, 1].map((s) => quad(15, 5, -0.36).rotateX(-Math.PI / 2).rotateY(s * Math.PI / 2).translate(s * 3.7, SPILL_Y, -2.5))]);
  const geo = bothTypes(THREE, trams,
    mergeGeometries([...[-1, 1].map((s) => quad(1.5, 1.5, 0.9).rotateY(0.38 * s).translate(0.86 * s, 1.16, 4.93)), ground()]), // along the curve of the nose
    ...[OLD_LAMPS, OLD_TAILS].map((l) => mergeGeometries([...[-1, 1].map((s) => quad(1.2, 1.2, 0.8).translate(l.x * s, l.y, l.z)), ground()])));
  const tint = new Float32Array(6 * trams.length);
  for (let i = 0; i < trams.length; i++) tint.set([1, 0.92, 0.72, ...TAIL_TINT], 6 * i);
  geo.setAttribute('tint', new THREE.InstancedBufferAttribute(tint, 3).setUsage(THREE.DynamicDrawUsage)); // the rear ones follow the brake lights
  geo.setAttribute('raised', new THREE.InstancedBufferAttribute(new Float32Array(2 * trams.length), 1).setUsage(THREE.DynamicDrawUsage)); // see ground-light.js
  const mesh = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({
    name: 'tram-beams', uniforms: { ...HANDOVER, lit }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8,
    vertexShader: /* glsl */`
      attribute float power, type, own, raised; attribute vec3 tint; varying vec2 vP; varying vec3 vC; varying float vSpill, vHigh;
      ${HANDED_OVER}
      void main() {
        vSpill = step(power, 0.0);
        vP = uv * 2.0 - 1.0;
        vec4 mv = modelViewMatrix * instanceMatrix * vec4(position * ${ONLY_OWN}, 1.0);
        vC = (power < 0.0 ? -power * vec3(1.0, 0.74, 0.42) : tint * power * (position.y < 0.1 && tint.r < 0.9 ? 0.3 : 1.0)) * (1.0 - smoothstep(500.0, 1200.0, -mv.z));
        bool halo = power > 0.6;
        // The halo of a lamp is a flat sheet: gone before it is seen as a line from the side.
        if (halo) vC *= smoothstep(0.04, 0.4, abs(dot(normalize(mat3(modelViewMatrix) * mat3(instanceMatrix) * normal), normalize(mv.xyz))));
        else vC *= handedOver(instanceMatrix[3].xz, raised);
        vHigh = (instanceMatrix * vec4(position, 1.0)).y - uLitBase;
        gl_Position = projectionMatrix * mv;
        #ifdef FROM_ABOVE
          if (halo) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        #endif
      }`,
    fragmentShader: /* glsl */`
      uniform float lit; varying vec2 vP; varying vec3 vC; varying float vSpill, vHigh;
      ${CAST_LIGHT}
      void main() {
        float f = max(0.0, 1.0 - length(vP));
        // From the windows, over the edge of the side: brightest a metre out, open towards the other half of the tram.
        float out1 = 0.5 - 0.5 * vP.y, beside = smoothstep(0.02, 0.3, out1) * (1.0 - out1), along = 1.0 - smoothstep(0.75, 1.0, abs(vP.x));
        float much = mix(f * f, beside * beside * along, vSpill) * lit;
        gl_FragColor = vec4(vC, much);
        #ifdef FROM_ABOVE
          gl_FragColor = castLight(vC * 5.0 * much, vHigh);
        #endif
      }`,
  }), 2 * trams.length);
  mesh.frustumCulled = false; mesh.name = 'tram-beams'; mesh.visible = false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  return mesh;
}

// ---------- Data (decimetres, x = east, y = north; Overture Maps 2026-12-16.0 / OpenStreetMap)

/** Stops that a line passes though its trams run through them: at Virginsgatan line 5 has its own, 107 m before that of line 3. */
const NOT_FOR = { '33736,3991': 5 };

/** Tram stop positions [x, y, x, y, ...]: `railway=tram_stop` points in the infrastructure theme. */
const STOPS = [
  -32179, -20287, -32354, -20090, -34077, -27201, -33874, -27141, -38680, -29663, -38794, -29819, -29929, -25610,
  -29740, -25446, -30429, -21795, -30757, -21556, -28218, -14416, -30525, -17293,
  -30813, -17569, -27925, -14152, -27657, -23047, -27384, -22775, -23650, -11407,
  -23258, -11148, -19575, -9085, -19017, -10050, -20313, -33247, -20222, -33479,
  -21830, -29866, -21718, -30144, -22993, -27679, -23101, -27543, -23988, -24226, -24195, -24344, -24306, -25264,
  -24428, -24984, -23427, -38629, -23331, -38864, -23174, -38759, -23030, -38692, -18582, -36464, -18174, -36446,
  -18108, -36320, -17815, -36002, 24533, -35538, 24422, -35408, 25707,
  -39420, 25676, -39108, -12619, -28874, -12438, -28638, -18619, -18107, -18583, -17951, -18167, -14478, -18184,
  -14216, -14349, -8763, -18588, -8759, -17235, 884, -13959, -8722, -9248, -11480, -9187, -11939, -8151, -7871, -8160,
  -8060, -8229, -8037, -8435, -7791, -5569, -1714, -5207, -1380, -1689, -5125, -1904, -5196, -1834, -3210, -1849,
  -3296, 516, 324, 1032, -153, 598, -89, -1112, -5303, -1143, -5187, 89, -10051, -220, -9962,
  -2221, -8471, -2584, -8412, -2584, -12269, -2508, -11878, 830, -20296, 881, -19950, 957,
  -20227, 991, -20480, -4326, -14934, -4534, -15051, -5733, -16850, -5506, -16530, -8523, -16764, -8451, -16458,
  -7813, -17028, -8095, -16991, -8618, -18929, -8773, -18998, -8773, -19185, -3391, -26263, -3173, -26183, -1567,
  -24411, -1445, -24232, 5347, -29287, 4976, -29382, 3487, -25297, 3789, -25465, 18258, -22725, 17706, -21874, 14925,
  -17009, 15048, -17275, 3742, -19122, 3474, -19254, 1064, -20279, 1233, -19914, 4014, -16064, 3897,
  -15479, 9228, -9893, 8767, -9509, 5038, -7838, 4928, -7652, 4098, -7511, 4398, -7506, 2207, -9195, 1933, -9188,
  1559, -8938, 1504, -8664, 1783, -3599, 1676, -3416, 1218, -677, 1775, -548, 1584, -26, 3669, 502, 3791, 565, 3717,
  955, 3659, 686, 4001, 442, 3984, 393, 10825, -3613, 10792, -2631, 11524, 1018, 11526, 962, 16445, -10758, 16076,
  -10772, 11341, -7576, 11334, -7316, 12007, -11085, 12139, -11311, 11911, -11534, 11599, -11541, 25475, -8386, 25200,
  -8474, 19274, -9558, 19430, -9429, 19609, -9352, 29529, -6770, 34093, -1605, 33966, -1250, 33110, -5215, 32911,
  -5410, 29266, -6962, 19706, -25486, 20005, -26450, 21275, -29774, 21565, -30707, -28338, 12406, -28333, 12361,
  -33699, 10577, -33833, 10342, -38782, 7006, -38001, 7164, -16950, 1128, -13008, 5338, -13163, 5235, -12867, 14845,
  -12877, 14886, -18362, 14890, -18558, 14917, -18706, 15145, -18538, 14963, -23252, 13713, -23758, 13540, -3975,
  14621, -3989, 14579, -8636, 14925, -8052, 14912, -3089, 11906, -2747, 11985, -29, 2170, -18, 2251, 2506, 2352, 2590,
  1936, 14019, 3540, 23124, 22689, 23062, 23084, 22901, 23312, 22778, 22618, 22406, 22702, 22509, 23114, 23219, 15168,
  23283, 15387, 19001, 8270, 14833, 6855, 14636, 6601, 14328, 3398, 19371, 8294, 22535, 10340, 22438, 10125, 22663,
  10106, 22820, 10170, 28122, 11017, 27832, 10985, 27644, 24403, 27908, 24525, 35416, 12655, 35209, 12463, 31623,
  12230, 31307, 12158, 33743, 4628, 33736, 3991, 33649, 2916, 34698, 10351, 34627, 10099,
];
