// Other people on bikes, on the cycle paths round the player: src/cyclists/. Started after the game is ready, a bit at a time.
// Near the camera they are photographed people (`ride` in people/scanned.js), further away the bodies of the pedestrians (people-body.js) in a pose of
// their own; drivers see them as they see people on foot (traffic.js).
import { bodyGeometry, dress, POSE_GLSL, F_PACK, F_HAT, HAIR, TOP, LEGS_IN } from './people-body.js';
import { TOPS, JEANS, LEGS, SKINS, HAIRS, DARK_HAIRS } from './people.js';
import { BIKE, withHelmet } from '../cyclists/pose.js';
import { bikeMesh, HIGH, LOW, BASKET, PANNIERS, CHILD_SEAT } from '../cyclists/bike-model.js';
import { cycleNetwork, along, cellKey, CELL } from '../cyclists/network.js';
import { newRider, think, move } from '../cyclists/riders.js';
import { clearLens } from '../core/lens-fade.js';
import { overLamplight } from '../core/over-lamplight.js';
import { rng } from '../core/geo.js';
import { Grid } from '../core/spatial.js';

const RADIUS = 190, KEEP = 50, UNSEEN = 120; // m: where they ride, how much further before they are dropped, and from where on nobody notices one arrive
const MOST = 60, HIDE_ABOVE = 450;
const ALOFT = 30; // m of the camera above them: from there on shadows of the photographed people are not drawn in every frame (core/sun-shadow.js), but those of these bodies and the bikes are
const DETAIL = { standard: [9, 32], cinematic: [22, 70] }; // m: finest and middle body
// Riders per metre of path and direction at the busiest hour. The city counted 5,130 a day on Vasagatan (2006, a weekday in summer); a tenth of
// a day in its busiest hour, at 5 m/s, is one every 35 m, both directions together. How it falls off further out: between the counts of 2018 on main paths and what
// smaller ones may have (docs/reference/bike-paths.md).
const density = (x, z) => 0.002 + 0.0205 * Math.exp(-Math.hypot(x, z) / 1800);
const HOURS = [[0, 0.1], [4, 0.04], [6, 0.4], [7.5, 1], [9, 0.75], [12, 0.6], [15, 0.8], [17, 1], [19, 0.75], [22, 0.35], [24, 0.1]];
const PAINTS = ['#1f2123', '#1f2123', '#33373b', '#7f2b27', '#2b4766', '#cfcbbf', '#3c5c47', '#6d8fa3', '#58293d', '#b9a27a'];

export default {
  name: 'cyclists',
  order: 72,
  async init(ctx) {
    const { THREE } = ctx, random = rng(2612), pick = (a) => a[(random() * a.length) | 0], between = (a, b) => a + (b - a) * random();
    const uniforms = { uTime: { value: 0 }, uWet: { value: 0 }, uNight: ctx.sky?.uniforms.night || { value: 0 } };
    let frame = 0, share = 0.8, net = null, bodies = null, bikes = null, warm = false, list = [];
    const seen = { visible: true, count: 0, instanceMatrix: { array: new Float32Array(MOST * 16), count: MOST } }; // all who are drawn, with either body
    ctx.cyclists = { meshes: [seen], get list() { return list; }, get network() { return net; } };
    ctx.sky?.onChange((sky) => {
      const i = Math.max(1, HOURS.findIndex(([h]) => h >= sky.time)), [h0, v0] = HOURS[i - 1], [h1, v1] = HOURS[i];
      share = (v0 + ((v1 - v0) * (sky.time - h0)) / (h1 - h0)) * (sky.rain > 0 ? 0.55 : 1);
    });

    /** No wall across it? Some paths lead through a house that stands wrong on the map, or the other way round. */
    const spot = [0, 0, 0, 0];
    function clear(e) {
      if (e.open || frame < e.again) return e.open;
      e.open = true; e.again = frame + 1800; // asked again later: a railing only counts while the player is up there
      for (let s = 0; s < e.len && e.open; s += 0.8) { along(e, s, spot); e.open = !solid(spot[0] - spot[3] * e.base, spot[1] + spot[2] * e.base); }
      return e.open;
    }
    /** Without trams and cars, which drive on. */
    function solid(x, z) {
      const was = ctx.placing;
      ctx.placing = true;
      try { return !!ctx.blockedAt(x, z); } finally { ctx.placing = was; }
    }
    const open = (e, further = 4) => clear(e) && (!further || e.to.some((o) => open(o, further - 1)));
    const colour = new THREE.Color();
    const packed = (hex) => {
      const n = colour.set(hex).getHex(THREE.SRGBColorSpace), k = between(0.9, 1.1), ch = (s) => Math.min(255, Math.round(((n >> s) & 255) * k));
      return ch(16) * 65536 + ch(8) * 256 + ch(0);
    };
    function somebody(edge, s) {
      const r = newRider(edge, s, random, open), woman = random() < 0.48, tone = (random() * SKINS.length) | 0, dark = SKINS.length - tone, sport = random() < 0.22 ? between(0.6, 1) : between(0, 0.35);
      const top = pick([TOP.OPEN, TOP.OPEN, TOP.SWEATER, TOP.HOODIE, TOP.TEE]), legs = top === TOP.TEE && random() < 0.4 ? LEGS_IN.SHORTS : random() < 0.6 ? LEGS_IN.JEANS : LEGS_IN.TROUSERS;
      const low = random() < (woman ? 0.7 : 0.25), load = random();
      return Object.assign(r, {
        woman, size: woman ? between(0.9, 0.99) : between(0.96, 1.06), pace: between(4.1, 5.6) + 1.7 * sport, sport, seed: random() * 100, leaving: false, shown: 0, turn: (random() * 6) | 0, lx: 1e6, lz: 1e6,
        flags: (random() < 0.42 ? F_PACK : 0) | (random() < 0.55 ? F_HAT : 0), head: between(0.98, 1.03), // the hat is a helmet here
        colours: [packed(pick(TOPS)), packed(pick(legs === LEGS_IN.JEANS ? JEANS : LEGS)), packed(SKINS[tone]), packed(dark > 4 ? pick(HAIRS) : pick(DARK_HAIRS))],
        build: [woman ? between(0.75, 1) : between(0, 0.25), random() ** 3, woman ? pick([HAIR.LONG, HAIR.TAIL, HAIR.BOB, HAIR.BUN]) : pick([HAIR.SHORT, HAIR.SHORT, HAIR.SWEPT, HAIR.CROPPED]), top + 8 * legs],
        has: (low ? LOW : HIGH) | (sport < 0.5 && random() < (low ? 0.5 : 0.22) ? BASKET : 0) | (load < 0.2 ? PANNIERS : load < 0.28 ? CHILD_SEAT : 0), dye: new THREE.Color(pick(PAINTS)),
      });
    }

    // ---------- Who is about.
    let since = 9, before = null;
    function refresh(fx, fz) {
      const jumped = !before || Math.hypot(before[0] - fx, before[1] - fz) > 60;
      before = [fx, fz];
      list = list.filter((r) => Math.hypot(r.x - fx, r.z - fz) < RADIUS + KEEP && !(r.leaving && !r.shown));
      for (const r of list) if (!r.leaving && r.route.some((e) => !clear(e))) r.leaving = true; // nowhere to go but through a wall
      const places = [], reach = Math.ceil(RADIUS / CELL), cx = Math.floor(fx / CELL), cz = Math.floor(fz / CELL);
      let want = 0, sum = 0;
      for (let i = -reach; i <= reach; i++) for (let j = -reach; j <= reach; j++) for (const p of net.cells.get(cellKey(cx + i, cz + j)) ?? []) {
        const d = Math.hypot(p[2] - fx, p[3] - fz);
        if (d > RADIUS) continue;
        const w = density(p[2], p[3]) * p[4];
        want += w;
        if (jumped || d > UNSEEN) { sum += w; places.push(p, w); }
      }
      want = Math.min(MOST, want * share);
      if (list.length > want + 3) { const r = list.find((o) => !o.leaving && Math.hypot(o.x - fx, o.z - fz) > KEEP); if (r) r.leaving = true; } // evening comes, or rain
      for (let t = 0; t < (jumped ? MOST : 3) && list.length < want && places.length; t++) {
        let k = random() * sum, i = 0;
        while (i < places.length - 2 && (k -= places[i + 1]) > 0) i += 2;
        const [edge, s] = places[i];
        if (!open(edge)) continue;
        const r = somebody(edge, Math.max(0, Math.min(edge.len, s + (random() - 0.5) * 20)));
        if (!list.some((o) => Math.hypot(o.x - r.x, o.z - r.z) < 6) && !solid(r.x, r.z)) list.push(r);
      }
      ctx.stats.cyclistsWanted = Math.round(want);
    }

    // ---------- What is in their way.
    const movers = [], cars = [], near = [];
    let moving = 0;
    const mover = (x, y, z, vx, vz, room, who = null) => { const m = (movers[moving] ??= {}); moving++; m.x = x; m.y = y; m.z = z; m.vx = vx; m.vz = vz; m.room = room; m.who = who; };
    function lookRound(fx, fz) {
      moving = 0; cars.length = 0;
      const far = (o) => Math.abs(o.x - fx) > RADIUS + KEEP || Math.abs(o.z - fz) > RADIUS + KEEP;
      const pl = ctx.player;
      if (ctx.mode === 'ride') mover(pl.position.x, pl.position.y, pl.position.z, Math.sin(pl.heading) * pl.speed, Math.cos(pl.heading) * pl.speed, pl.walking ? 0.3 : 0.42);
      for (const r of list) if (r.shown > 0.3) mover(r.x, r.height, r.z, Math.sin(r.h) * r.v, Math.cos(r.h) * r.v, 0.36, r);
      for (const g of ctx.crowd?.groups ?? []) if (g.shown > 0.3 && !far(g)) mover(g.x, g.at, g.z, Math.sin(g.h) * g.v, Math.cos(g.h) * g.v, 0.15 + (g.room ?? 0.4) * (g.shrink ?? 1));
      for (const v of ctx.traffic?.vehicles ?? []) if (!v.gone && v.heading !== null && !far(v)) cars.push({ x: v.x, y: v.y, z: v.z, dx: Math.sin(v.heading), dz: Math.cos(v.heading), half: v.type.length / 2, room: v.type.width / 2 + 0.55, speed: Math.max(0, v.speed) });
      for (const t of ctx.trams?.list ?? []) if (t.state !== 'away' && !far(t)) for (const c of t.cars) if (c.visible && !(c.depth > 2)) cars.push({ x: c.x, y: c.y, z: c.z, dx: c.dx, dz: c.dz, half: 7, room: 1.95, speed: t.speed, rail: true });
    }
    const post = (x, z, dx, dz, y) => !!ctx.postAt?.(x, z, 0.3, dx, dz, y) || solid(x, z);
    const light = (...where) => ctx.streetDetails?.lightAt?.(...where) ?? null;
    /** Is o on r's level, not on a bridge above or below? Up a steep street a car far off is much higher too, but on the ground like r. */
    const onGround = (o, y) => Math.abs(y - (ctx.groundAt ?? ctx.heightAt)(o.x, o.z)) < 1;
    const level = (o, r) => r.height === null || !(Math.abs(o.y - r.height) > 2) || (onGround(o, o.y) && onGround(r, r.height));

    // ---------- Drawing.
    function crowd(level, name, material, depth) {
      const geo = withHelmet(THREE, bodyGeometry(THREE, level), level > 0), m = new THREE.InstancedMesh(geo, material, MOST);
      const own = (key) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4).setUsage(THREE.DynamicDrawUsage); geo.setAttribute(key, a); return a; };
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.frustumCulled = false; m.castShadow = m.receiveShadow = m.userData.moves = level > 0; m.customDepthMaterial = depth; m.count = 0; m.name = name;
      return { mesh: m, n: 0, anim: own('aAnim'), look: own('aLook'), col: own('aCol'), body: own('aBody') };
    }
    function* build(segments) {
      net = yield* cycleNetwork(segments);
      yield;
      const made = (name, detail) => {
        const m = new THREE.MeshLambertMaterial({ name });
        m.defines = { PEOPLE_RIDE: 1 };
        return clearLens(dress(m, uniforms, detail, detail && ctx.quality === 'cinematic'));
      };
      const painted = made('cyclists', true), plain = made('cyclists-far', false), depth = new THREE.MeshDepthMaterial();
      depth.defines = { PEOPLE_RIDE: 1 };
      depth.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, uniforms);
        sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${POSE_GLSL}`)
          .replace('#include <begin_vertex>', 'vec3 transformed = position; vec3 pplN = vec3(0.0, 1.0, 0.0); pplPose(transformed, pplN);');
      };
      const close = crowd(2, 'cyclists-close', painted, depth); yield;
      const mid = crowd(1, 'cyclists-near', painted, depth); yield;
      const far = crowd(0, 'cyclists-far', plain, depth); yield;
      const fine = bikeMesh(ctx, uniforms.uNight, true, MOST); yield;
      const coarse = bikeMesh(ctx, uniforms.uNight, false, MOST, fine.mat);
      bodies = [close, mid, far]; bikes = [fine, coarse];
      const all = [...bodies.map((b) => b.mesh), ...bikes.map((b) => b.mesh)], probe = new THREE.Group(), show = () => { warm = true; };
      for (const m of all) overLamplight(m);
      probe.add(...all);
      ctx.background('cyclists', ctx.renderer.compileAsync(probe, ctx.camera, ctx.scene).then(show, show).finally(() => { ctx.scene.add(...all); }));
      for (const m of all) ctx.prepare(m);
    }

    const ahead = new THREE.Vector3(), aside = new THREE.Vector3(), up = new THREE.Vector3(), matrix = new THREE.Matrix4();
    const ball = new THREE.Sphere(new THREE.Vector3(), 1.6), frustum = new THREE.Frustum(), view = new THREE.Matrix4();
    /** Height of what the wheels stand on. */
    const ground = (x, z, from) => { const y = ctx.heightAt(x, z, from); return y + (ctx.floor?.above(x, z, y) ?? 0.05); };
    let lamps = null, lampsKnown = null;
    function findLamp(r) {
      if (lampsKnown !== ctx.lampHeads) {
        lampsKnown = ctx.lampHeads; lamps = new Grid(20);
        for (const l of lampsKnown ?? []) lamps.insert(l, l.x, l.z, l.x, l.z);
      }
      r.lx = r.lz = 1e6;
      let best = 81;
      for (const l of lamps?.near(r.x, r.z, 9) ?? []) { const d = (l.x - r.x) ** 2 + (l.z - r.z) ** 2; if (d < best) { best = d; r.lx = l.x; r.lz = l.z; } }
    }
    /** One of the photographed people for r, and their size, colours and clothes for the built body in the distance. */
    function embody(r, scanned) {
      r.helmet = !!(r.flags & F_HAT);
      const { size, look: [hair, top, legs], ...c } = scanned.cast(r, false, true);
      Object.assign(r, { size, colours: [c.shirt, c.trousers, c.skin, c.hair], build: [r.build[0], r.build[1], HAIR[hair], TOP[top] + 8 * LEGS_IN[legs]] });
    }
    function draw(r, d, scanned) {
      if (scanned && !r.scan) embody(r, scanned);
      const [CLOSE, NEAR] = DETAIL[ctx.quality], s = r.size, gone = 1 - r.shown;
      const cp = Math.cos(r.pitch), sin = Math.sin(r.h), cos = Math.cos(r.h), cr = Math.cos(r.roll), sr = Math.sin(r.roll);
      ahead.set(sin * cp, Math.sin(r.pitch), cos * cp); aside.set(cos, 0, -sin); up.crossVectors(ahead, aside);
      // The top leans into the bend.
      const ax = aside.x * cr - up.x * sr, ay = aside.y * cr - up.y * sr, az = aside.z * cr - up.z * sr;
      up.multiplyScalar(cr).addScaledVector(aside, sr); aside.set(ax, ay, az);
      matrix.makeBasis(aside.multiplyScalar(s), up.multiplyScalar(s), ahead.multiplyScalar(s)).setPosition(r.x, r.height, r.z);
      matrix.toArray(seen.instanceMatrix.array, seen.count++ * 16);
      bikes[d < NEAR ? 0 : 1].put(matrix, r.wheel, r.crank, r.has, gone, r.dye, r.lx - r.x, r.lz - r.z);
      if (ctx.camera.position.y - r.height < ALOFT && scanned?.ride(r, matrix, d)) return;
      const b = bodies[d < CLOSE ? 0 : d < NEAR ? 1 : 2], q = b.n++ * 4;
      matrix.toArray(b.mesh.instanceMatrix.array, q * 4);
      b.anim.array.set([r.crank, r.stand, 3 + 0.89 * r.sport, r.seed], q);
      b.look.array.set([r.flags + 0.99 * gone, r.head, r.lx - r.x, r.lz - r.z], q);
      b.col.array.set(r.colours, q); b.body.array.set(r.build, q);
    }

    let job = null;
    const look = new THREE.Vector3();
    ctx.load('roads').then(({ segments }) => { job = build(segments); }).catch((e) => console.error('[feature cyclists]', e));
    ctx.onUpdate((dt) => {
      if (job) { if (ctx.spare(() => job.next().done)) job = null; return; }
      if (!warm) return;
      const cam = ctx.camera, cp = cam.position, flying = ctx.mode === 'fly';
      let fx = ctx.player.position.x, fz = ctx.player.position.z, hidden = false;
      if (flying) {
        const high = cp.y - ctx.heightAt(cp.x, cp.z), t = cam.getWorldDirection(look).y < -0.1 ? high / -look.y : 0;
        hidden = high > HIDE_ABOVE;
        fx = cp.x + look.x * t; fz = cp.z + look.z * t;
      }
      for (const m of [...bodies, ...bikes]) m.mesh.visible = !hidden;
      seen.visible = !hidden;
      if (hidden) return;
      frame++;
      uniforms.uTime.value = (uniforms.uTime.value + dt) % 3600;
      if ((since += dt) > 0.4) { since = 0; refresh(fx, fz); }
      if (frame % 3 === 0) lookRound(fx, fz);
      cam.updateMatrixWorld();
      frustum.setFromProjectionMatrix(view.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
      for (const b of bodies) b.n = 0;
      seen.count = 0;
      const scanned = ctx.crowd?.scanned;
      for (const b of bikes) b.begin();
      const step = Math.min(dt, 0.1);
      let out = 0;
      for (const r of list) {
        const here = !r.leaving;
        if (here) out++;
        r.shown = Math.max(0, Math.min(1, r.shown + (here ? 2 : -2) * dt));
        if (!r.shown) continue;
        if ((frame + r.turn) % 6 === 0) {
          near.length = 0;
          for (let i = 0; i < moving; i++) { const m = movers[i]; if (m.who !== r && Math.abs(m.x - r.x) < 26 && Math.abs(m.z - r.z) < 26 && level(m, r)) near.push(m); }
          think(r, near, cars.filter((c) => Math.abs(c.x - r.x) < 45 && Math.abs(c.z - r.z) < 45 && level(c, r)), post, light);
          if (uniforms.uNight.value > 0.05) findLamp(r);
        }
        if (dt) move(r, step, r.pace, random);
        const d = Math.hypot(r.x - cp.x, (r.height ?? cp.y) - cp.y, r.z - cp.z), sin = Math.sin(r.h), cos = Math.cos(r.h), first = r.height === null;
        if (first || d < 60 || (frame + r.turn) % 4 === 0) {
          const from = first ? (r.on.bridge ? Infinity : r.on.under ? -Infinity : ctx.groundAt?.(r.x, r.z)) : r.height, a = ground(r.x + sin * BIKE.front, r.z + cos * BIKE.front, from), b = ground(r.x + sin * BIKE.rear, r.z + cos * BIKE.rear, from);
          r.high = b + ((a - b) * -BIKE.rear) / (BIKE.front - BIKE.rear); r.slope = Math.max(-0.3, Math.min(0.3, Math.atan2(a - b, BIKE.front - BIKE.rear)));
        }
        if (first) { r.height = r.high; r.pitch = r.slope; }
        const k = Math.min(1, dt * 12);
        r.height += (r.high - r.height) * k; r.pitch += (r.slope - r.pitch) * k;
        ball.center.set(r.x, r.height + 1, r.z);
        if (d > 30 && !frustum.intersectsSphere(ball)) continue;
        draw(r, d, scanned);
      }
      scanned?.rode();
      for (const b of bodies) {
        b.mesh.count = b.n;
        for (const a of [b.mesh.instanceMatrix, b.anim, b.look, b.col, b.body]) { a.clearUpdateRanges(); a.addUpdateRange(0, b.n * a.itemSize); a.needsUpdate = b.n > 0; }
      }
      for (const b of bikes) b.end();
      ctx.stats.cyclists = out;
    });
  },
};
