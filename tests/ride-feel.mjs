// Ride feel test: drives the real bike through the real city with a fixed clock (no waiting for frames), and
// measures pace, hills, wall contact and the chase camera. Build first (npm run build).
// Usage: node tests/ride-feel.mjs [--part=1/2]
// --part=1/2 is the bike and the camera on the open road, --part=2/2 street furniture, gateways and landings; run-all.mjs runs both.
// run-all: 90 s, 4.5 GB
import { spawn, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { drawing, gameReady, startUndrawn } from './lib/frames.mjs';
import { readFileSync } from 'node:fs';
import { DOORS } from '../src/bridges/indoors.js';
import { findPassages } from '../src/core/passage-search.js';
import { flatToXZArray } from '../src/core/geo.js';
import { gatesOf } from '../src/landmarks/gateways.js';

let pw;
try { pw = await import('playwright'); } catch {
  pw = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
}
const PORT = Number(process.env.TEST_PORT) || 7000 + Math.floor(Math.random() * 1000); // this range has no ports Chromium refuses
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
await new Promise((r, j) => {
  server.stdout.on('data', (d) => String(d).includes(String(PORT)) && r());
  server.on('exit', (c) => j(new Error(`vite preview exited ${c}`)));
});
const browser = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const part = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7).split('/')[0] ?? 0); // 0: everything
let failed = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${detail}`); if (!ok) failed++; };
try {
  const errors = [];
  let page, handover;
  if (part !== 2) {
    page = await browser.newPage({ viewport: { width: 320, height: 180 } });
    page.on('pageerror', (e) => errors.push(String(e)));
    await startUndrawn(page);
    await page.goto(`http://localhost:${PORT}/?ride&t=19.25&only=terrain,buildings,water,roads,trees,posts`, { waitUntil: 'commit' });
    await gameReady(page);
    // Landing hands the camera from main.js to the bike: the view must not jump. Uses the real game loop.
    handover = await page.evaluate(() => new Promise((done) => {
      const { ctx } = window.__game, cam = ctx.camera, prev = { p: cam.position.clone(), q: cam.quaternion.clone() };
      dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyF' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyF' }));
      ctx.onUpdate(() => {
        if (ctx.mode === 'ride' && prev.mode === 'landing') done({ metres: +cam.position.distanceTo(prev.p).toFixed(2), degrees: +(cam.quaternion.angleTo(prev.q) * 57.3).toFixed(1) });
        prev.p.copy(cam.position); prev.q.copy(cam.quaternion); prev.mode = ctx.mode;
      });
      setTimeout(() => dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter' })), 300);
    }));
    // From here on every ride is stepped by hand, so stop drawing: it would only slow down the page below.
    await page.evaluate(() => window.__game.ctx.renderer.setAnimationLoop(null));
  }
  // Streets straight through a house, hand-built ones included: the bike gets through and no wall is drawn across.
  const straight = part !== 1 && (async () => {
    const data = (name) => JSON.parse(readFileSync(`dist/data/${name}.json`, 'utf8')), { buildings } = data('buildings');
    const runs = [...findPassages(buildings, data('roads').segments).byBuilding].flatMap(([b, e]) => gatesOf(e, b.r.map(flatToXZArray))?.runs.map((r) => ({ name: b.n ?? b.c, p: r.p })) ?? []);
    const town = await browser.newPage({ viewport: { width: 320, height: 180 } });
    town.on('pageerror', (e) => errors.push(String(e)));
    await startUndrawn(town);
    await town.goto(`http://localhost:${PORT}/?ride&t=19.25&only=terrain,buildings,water,roads,passages,landmarks-buildings,landmarks-city,landmarks-river`, { waitUntil: 'commit' });
    await gameReady(town);
    const res = await town.evaluate((runs) => {
      const { ctx } = window.__game, { THREE } = ctx, models = ctx.scene.getObjectByName('landmarks-buildings');
      models.updateMatrixWorld(true);
      // The street through the shop hall at Eriksberg is too long for a gateway: its model has no opening, so nobody rides through that wall.
      const ray = new THREE.Raycaster(), out = { closed: ctx.blockedAt(-2749, -263)?.kind === 'building', runs: runs.length, carved: 0, shut: [], walled: [] };
      const carved = new Set([...ctx.passages.byBuilding].filter(([b]) => b.carved).flatMap(([, e]) => e.runs.map((r) => r.p[0].toFixed(1) + r.p[1].toFixed(1))));
      for (const { name, p } of runs) {
        const mine = carved.has(p[0].toFixed(1) + p[1].toFixed(1)), at = `${name} ${p[0].toFixed()},${p[1].toFixed()}`;
        if (mine) out.carved++;
        let shut = false, walled = false;
        for (let i = 2; i < p.length; i += 2) {
          const [ax, az, bx, bz] = p.slice(i - 2, i + 2), l = Math.hypot(bx - ax, bz - az);
          for (let t = 0.05; t < 1; t += 0.1) shut ||= ctx.blockedAt(ax + (bx - ax) * t, az + (bz - az) * t)?.kind === 'building';
          if (!mine || l < 0.3) continue;
          const a = new THREE.Vector3(ax, ctx.heightAt(ax, az) + 1.3, az), b = new THREE.Vector3(bx, ctx.heightAt(bx, bz) + 1.3, bz), d = b.sub(a).normalize();
          ray.set(a.addScaledVector(d, -0.8), d); ray.far = l + 1.6; // from outside to outside
          walled ||= ray.intersectObject(models, true).length > 0;
        }
        if (shut) out.shut.push(at); if (walled) out.walled.push(at);
      }
      return out;
    }, runs);
    await town.close();
    return res;
  })();
  // Street furniture, on a page of its own: ride at every kind of post, bench and rack, head on and a little off centre.
  // It shares nothing with the rides further down, so both run at the same time.
  const streetRides = part !== 1 && (async () => {
    const street = await browser.newPage({ viewport: { width: 320, height: 180 } });
    street.on('pageerror', (e) => errors.push(String(e)));
    await startUndrawn(street); // the lists of posts arrive one per frame, and nobody looks at those frames
    await street.goto(`http://localhost:${PORT}/?ride&t=19.25&only=terrain,buildings,water,roads,bridges,passages,canopies,posts,furniture,street-details,catenary,bike-share`, { waitUntil: 'commit' });
    const KINDS = ['lamp', 'bench', 'bin', 'postbox', 'bollard', 'rack', 'bike', 'sign', 'signal', 'stop', 'shelter', 'mast', 'dock'];
    await street.waitForFunction((kinds) => window.__game?.ready && kinds.every((k) => window.__game.ctx.stats.postsMs[k] !== undefined), KINDS, { timeout: 900_000 }).catch(async (e) => {
      const state = street.evaluate(() => JSON.stringify({ ready: window.__game?.ready, errors: window.__game?.errors, loading: document.getElementById('loading-msg')?.textContent, posts: window.__game?.ctx.stats.postsMs, timings: window.__game?.ctx.timings }));
      console.log('The city when time was up:', await Promise.race([state, new Promise((r) => setTimeout(r, 20_000, 'no answer in 20 s'))]).catch(String));
      throw e;
    });
    await street.evaluate(() => { window.__game.ctx.renderer.setAnimationLoop(null); }); // or one more frame of the whole city slips in
    await drawing(street, true);
    // Things right in front of the lens are there or gone, not half there as grain: walk up to a road sign, stopping at every 2 cm.
    const lens = await street.evaluate(() => {
      const { ctx, player: p } = window.__game, { renderer, scene, camera: cam } = ctx, N = 16;
      renderer.setAnimationLoop(null);
      ctx.mode = 'ride';
      const sign = ctx.posts.find((l) => l.kind === 'sign').items.find((s) => !ctx.blockedAt(s.x + Math.sin(s.rot) * 5, s.z + Math.cos(s.rot) * 5) && Math.abs(ctx.heightAt(s.x + Math.sin(s.rot) * 3, s.z + Math.cos(s.rot) * 3) - ctx.heightAt(s.x, s.z)) < 0.1);
      const y = ctx.heightAt(sign.x, sign.z) + 2.45, sx = Math.sin(sign.rot), sz = Math.cos(sign.rot);
      const flat = Object.assign(document.createElement('canvas'), { width: N, height: N }).getContext('2d', { willReadFrequently: true });
      const middle = () => { // the middle of the picture: only the sign's face
        renderer.render(scene, cam);
        flat.drawImage(renderer.domElement, 0, renderer.domElement.height - N, N, N, 0, 0, N, N);
        return flat.getImageData(0, 0, N, N).data;
      };
      // Draw only that, or the whole city is drawn some 250 times.
      cam.setViewOffset(320, 180, (320 - N) / 2, (180 - N) / 2, N, N); renderer.setViewport(0, 0, N, N); renderer.shadowMap.autoUpdate = false;
      p.spawn(sign.x + sx * 6, sign.z + sz * 6, sign.rot); p.autopilot = { throttle: 0, steer: 0 };
      for (let n = 0; n < 90; n++) ctx._update(1 / 60);
      // What the sign is made of. The trees behind it come and go with the distance too, and a sign that is gone shows them.
      const meshes = [], at = new ctx.THREE.Matrix4();
      scene.traverse((o) => {
        if (!o.isInstancedMesh) return;
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, at); at.premultiply(o.matrixWorld);
          if (Math.hypot(at.elements[12] - sign.x, at.elements[14] - sign.z) < 0.5) { meshes.push(o); return; }
        }
      });
      const res = { there: 0, gone: 0, half: 0 };
      for (let d = 2.4; d < 4.6; d += 0.02) {
        cam.position.set(sign.x + sx * d, y, sign.z + sz * d); cam.lookAt(sign.x, y, sign.z); cam.updateMatrixWorld();
        const a = middle(), shown = meshes.map((m) => m.visible);
        for (const m of meshes) m.visible = false;
        const b = middle();
        meshes.forEach((m, i) => { m.visible = shown[i]; });
        let differ = 0;
        for (let i = 0; i < a.length; i += 4) if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > 8) differ++;
        res[differ > 0.9 * N * N ? 'there' : differ < 0.1 * N * N ? 'gone' : 'half']++;
      }
      // Small open roofs: seen from the street, gone once the camera is under them. Large ones stay as a ceiling.
      let roofs; scene.traverse((o) => { if (o.name === 'canopies' && o.geometry?.attributes.aFoot) roofs ??= o; });
      const foot = roofs.geometry.attributes.aFoot, seen = new Set();
      res.roofs = { small: 0, blocks: 0, unseen: 0, large: 0, open: 0 };
      const up = new ctx.THREE.Raycaster(); up.ray.direction.set(0, 1, 0);
      const bridges = []; scene.traverse((o) => { if (o.name.startsWith('bridge-') && o.visible) bridges.push(o); });
      for (const o of bridges) o.visible = false; // a ramp that runs under a roof hides it
      const drawn = () => {
        cam.updateMatrixWorld(); roofs.visible = true;
        const a = middle(); roofs.visible = false;
        const b = middle(); roofs.visible = true;
        return a.some((v, i) => Math.abs(v - b[i]) > 8);
      };
      for (let i = 0; i < foot.count && Math.min(res.roofs.small, res.roofs.large) < 8; i++) {
        const x = foot.getX(i), z = foot.getY(i), key = `${x},${z}`, small = foot.getZ(i) > 0;
        if (seen.has(key) || res.roofs[small ? 'small' : 'large'] >= 8) continue;
        seen.add(key);
        const hits = []; // what is right above the ground here; some roofs have a hole or a bend in the middle
        up.ray.origin.set(x, ctx.heightAt(x, z) + 0.5, z); roofs.raycast(up, hits);
        const under = Math.min(...hits.map((h) => h.point.y));
        if (!hits.length) continue;
        const between = []; // a ramp or bridge that hides the roof: look at the next roof instead
        up.ray.origin.y = under - 1.2; up.far = 1.1;
        for (const name of ['bridge-structure', 'bridge-surface']) scene.getObjectByName(name).raycast(up, between);
        up.far = Infinity;
        if (between.length) { res.roofs.hidden = (res.roofs.hidden ?? 0) + 1; continue; }
        p.spawn(x, z, 0); for (let n = 0; n < 60; n++) ctx._update(1 / 60); // what is far away is not drawn
        p.model.visible = false; // stands right in front of the lens
        cam.position.set(x, under - 1.2, z); cam.lookAt(x + 0.1, under, z);
        const over = drawn();
        if (!small) { res.roofs.large++; if (!over) res.roofs.open++; continue; }
        res.roofs.small++; if (over) res.roofs.blocks++;
        cam.position.set(x, under + 6, z + foot.getW(i) + 4); cam.lookAt(x, under, z); // from outside, above the trees' trunks and walls
        if (!drawn()) res.roofs.unseen++;
      }
      for (const o of bridges) o.visible = true;
      p.model.visible = true; cam.clearViewOffset();
      return res;
    });
    // No more pictures from here on. While its group is hidden, street-details does not rebuild kerbs and paving around the
    // rider, which took most of the time: every ride starts somewhere else. What the bike bumps into stays.
    await street.evaluate(() => {
      Object.defineProperty(window.__game.ctx.scene.getObjectByName('street-details'), 'visible', { get: () => false, set() {} });
    });
    const result = await street.evaluate((kinds) => {
      const { ctx, player: p } = window.__game, res = {};
      ctx.renderer.setAnimationLoop(null);
      ctx.mode = 'ride';
      // At the height of the wheels, as the bike asks: a mast on a viaduct is not in the way of who rides below.
      const touching = (x, z, r, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => ctx.postAt(x, z, r, dx, dz, y));
      for (const kind of kinds) {
        const { items } = ctx.posts.find((l) => l.kind === kind), r = (res[kind] = { rides: 0, stopped: 0, through: 0, met: 0 });
        for (let i = 0; i < items.length && r.rides < 24; i += Math.ceil(items.length / 60)) {
          const { x, z } = items[i], off = r.rides % 2 ? 0.25 : 0.05;
          if ([-5, -3, -1, 1].some((d) => ctx.blockedAt(x + off, z + d)) || touching(x + off, z - 5, 0.5, ctx.heightAt(x + off, z - 5))) continue;
          p.spawn(x + off, z - 5, 0); p.speed = 6; p.autopilot = { throttle: 0.7, steer: 0 };
          let met = 0, through = 0;
          for (let n = 0; n < 150; n++) {
            ctx._update(1 / 60);
            if (touching(p.position.x, p.position.z, 0.35, p.position.y)) met = 1;
            if (touching(p.position.x, p.position.z, 0.2, p.position.y)) through = 1;
          }
          r.rides++; r.met += met; r.through += through; if (p.speed < 1) r.stopped++;
        }
      }
      return res;
    }, KINDS);
    // Lamps and bike racks belong beside footpaths and cycleways, not on them.
    const [lampsInWay, racksInWay] = await street.evaluate(() => ['lamp', 'rack'].map((kind) => {
      const { ctx } = window.__game, { items } = ctx.posts.find((l) => l.kind === kind);
      const onPath = ({ x, z }) => { const r = ctx.nearestRoad(x, z, 3, (s) => s.level === 0 && ['footway', 'path', 'cycleway'].includes(s.cls)); return r && r.dist < r.seg.width / 2; };
      return items.filter(onPath).length / items.length;
    }));
    // Straight through below bridges: the bike must follow the ground, not the deck above it.
    const below = await street.evaluate(() => {
      const { ctx, player: p } = window.__game, res = { rides: 0, reared: 0 };
      for (const d of ctx.bridges.list) for (let i = 2; i < d.pts.length - 2 && res.rides < 60; i += 6) {
        const a = d.pts[i], b = d.pts[i + 1], h = Math.atan2(b.x - a.x, b.z - a.z) + Math.PI / 2;
        const x = a.x - Math.sin(h) * 12, z = a.z - Math.cos(h) * 12, ground = ctx.groundAt(x, z);
        if (a.y - ctx.groundAt(a.x, a.z) < 3.5 || ctx.bridges.inWater(a.x, a.z) || ctx.blockedAt(x, z) || Math.abs(ctx.heightAt(x, z, ground) - ground) > 0.5) continue;
        p.spawn(x, z, h); p.position.y = ground; p.speed = 7; p.autopilot = { throttle: 0.8, steer: 0 };
        let most = 0;
        for (let n = 0; n < 210; n++) {
          ctx._update(1 / 60);
          // The hills at the ends of Älvsborgsbron are that steep themselves: there the bike may tilt as far as they do, a few degrees more at a bend.
          const { x: px, z: pz } = p.position, sx = Math.sin(p.heading) * 0.8, sz = Math.cos(p.heading) * 0.8;
          const hill = Math.atan(Math.abs(ctx.groundAt(px + sx, pz + sz) - ctx.groundAt(px - sx, pz - sz)) / 1.6) * 57.3;
          most = Math.max(most, Math.min(Math.abs(p.model.rotation.x) * 57.3, Math.abs(p.model.rotation.x) * 57.3 - hill + 15));
        }
        res.rides++; if (most > 20) res.reared++;
      }
      return res;
    });
    // Whoever rides along a bridge to a door upstairs doesn't get through it: how near to the wall the middle of the bike comes, m, negative inside.
    below.doors = await street.evaluate((doors) => {
      const { ctx, player: p } = window.__game;
      return doors.map(([x, z, x1, z1]) => {
        const ox = z1 - z, oz = x - x1;
        let least = Infinity;
        for (const aside of [-0.8, 0, 0.8]) {
          const px = x + ox * 1.6 + (x1 - x) * aside, pz = z + oz * 1.6 + (z1 - z) * aside, d = ctx.bridges.deckAt(px, pz, 6);
          if (!d) continue;
          p.spawn(px, pz, Math.atan2(-ox, -oz)); p.position.y = d.y; p.speed = 5; p.autopilot = { throttle: 1, steer: 0 };
          for (let n = 0; n < 90; n++) { ctx._update(1 / 60); if (Math.abs((p.position.x - x) * (x1 - x) + (p.position.z - z) * (z1 - z)) < 1.5) least = Math.min(least, (p.position.x - x) * ox + (p.position.z - z) * oz); }
        }
        p.autopilot = null;
        return +least.toFixed(2);
      });
    }, DOORS);
    // Road bridges pass high over the railways and tram lines below them: Flöjelbergsgatan, Sankt Sigfridsgatan,
    // Högsboleden, Sävenäsleden, Margretebergsgatan.
    below.over = await street.evaluate(() => {
      const { ctx } = window.__game;
      return [[2629, 3716], [2199, 2528], [-2003, 3384], [3398, -1961], [-1295, 2926]].map(([x, z]) => {
        const y = ctx.bridges.list.reduce((m, d) => d.pts.reduce((h, q) => (!d.rail && Math.hypot(q.x - x, q.z - z) < 8 ? Math.max(h, q.y) : h), m), -99);
        return Math.max(0, Math.round((y - ctx.groundAt(x, z)) * 10) / 10);
      });
    });
    // Drives are drawn up to the house, but the road that riders follow ends in front of its wall.
    below.walled = await street.evaluate(async () => {
      const { ctx } = window.__game, { segments } = await ctx.load('roads'), DRIVES = ['service', 'track', 'unknown'], drives = new Set();
      for (const s of segments) if (s.t === 'road' && s.e && !s.br && !s.tu && DRIVES.includes(s.c)) ctx.nearestRoad(s.p[0] / 10, -s.p[1] / 10, 4, (q) => { if (DRIVES.includes(q.cls) && !q.bridge) drives.add(q); return false; });
      let walled = 0;
      for (const { xz } of drives) for (const i of [0, xz.length - 2]) if (ctx.blockedAt(xz[i], xz[i + 1])?.kind === 'building') walled++;
      return [walled, drives.size];
    });
    // Along every ramp, stair and bridge on land, both ways and also off the middle: nothing below may open a hole in the floor
    // (which shuts the way, as a drop does). Over the side of a high one it stays shut.
    below.holes = await street.evaluate(() => {
      const { ctx, player: p } = window.__game, R = 0.45, BIKE = [0, 0.6, -0.6, 1.2, -1.2], shut = new Set(), res = { rides: 0, shut: 0, edges: 0, open: 0 };
      for (const d of ctx.bridges.list) if (d.land && !d.rail) for (const pts of [d.pts, [...d.pts].reverse()]) for (const off of [0, 0.6, -0.6]) {
        let y = pts[0].y, stopped = false;
        res.rides++;
        for (let i = 0; i < pts.length - 1 && !stopped; i++) {
          const a = pts[i], b = pts[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(l / 0.3)), h = Math.atan2(b.x - a.x, b.z - a.z);
          for (let k = 0; k < n && !stopped; k++) {
            const t = k / n, o = (a.nx + (b.nx - a.nx) * t) * off, q = (a.nz + (b.nz - a.nz) * t) * off, x = a.x + (b.x - a.x) * t + o, z = a.z + (b.z - a.z) * t + q;
            y = ctx.heightAt(x, z, y);
            if (Math.abs(y - a.y - (b.y - a.y) * t) > 0.8) { stopped = true; break; } // over on another ramp
            p.position.set(x, y, z);
            stopped = BIKE.some((e) => ctx.blockedAt(x + Math.sin(h + e) * R, z + Math.cos(h + e) * R)?.kind === 'water');
            if (stopped) { res.shut++; shut.add(`${Math.round(x)},${Math.round(z)}`); }
          }
          if (off || l < 0.1 || !a.piece || a.y - ctx.groundAt(a.x, a.z) < 3) continue;
          for (const side of [-1, 1]) {
            const w = (side > 0 ? a.piece.l : a.piece.r) - 0.4, x = a.x + a.nx * side * (w + 1.5), z = a.z + a.nz * side * (w + 1.5);
            p.position.set(a.x + a.nx * side * w, a.y, a.z + a.nz * side * w);
            if (Math.abs(p.position.x - x) > 3 || Math.abs(ctx.heightAt(x, z, a.y) - a.y) < 1.5 || a.y - ctx.heightAt(p.position.x, p.position.z, a.y) > 0.5) continue;
            res.edges++;
            if (!ctx.blockedAt(x, z)) res.open++;
          }
        }
      }
      return { ...res, at: [...shut].slice(0, 8).join(' ') };
    });
    // Kungstorget's low corner by the moat stops the bike as water does: by the kind that the camera sees past.
    below.corner = await street.evaluate(() => { const { ctx } = window.__game; return [[130, 531], [130, 526]].map(([x, z]) => ctx.blockedAt(x, z)?.kind ?? null); });
    // The slipway at Lindholmen: its beam is shut, its low edges touch a wheel, the gap in the southern one does not. The fence at the old dry dock touches one too.
    below.slipway = await street.evaluate(() => {
      const { ctx } = window.__game, edge = (x, z) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dz]) => ctx.postAt(x, z, 0.3, dx, dz));
      return [!!ctx.blockedAt(-1915.6, 405), edge(-1894.1, 405.7), !ctx.blockedAt(-1904.6, 420.6) && !edge(-1904.6, 420.6), edge(-2106.6, 399.7)];
    });
    // Footbridges end on the ground or at another deck of about their height, not in the air above the street they lead to; or at a door upstairs (src/bridges/indoors.js).
    // The ten left are mostly gangways for the ferries and walkways between buildings.
    below.loose = await street.evaluate((doors) => {
      const { ctx } = window.__game, WALK = ['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track', 'cycleway'];
      const cells = new Map(), key = (x, z) => Math.floor(x / 8) * 1e5 + Math.floor(z / 8);
      for (const d of ctx.bridges.list) for (const q of d.pts) { const k = key(q.x, q.z); (cells.get(k) ?? cells.set(k, []).get(k)).push([q, d]); }
      const out = [];
      for (const d of ctx.bridges.list) if (d.land && WALK.includes(d.cls)) for (const q of [d.pts[0], d.pts[d.pts.length - 1]]) {
        if (q.y - ctx.groundAt(q.x, q.z) < 1.5 || doors.some(([x, z]) => Math.hypot(x - q.x, z - q.z) < 1.5)) continue;
        let held = false;
        for (const i of [-8, 0, 8]) for (const j of [-8, 0, 8]) held ||= (cells.get(key(q.x + i, q.z + j)) ?? []).some(([o, e]) => e !== d && Math.abs(o.y - q.y) < 1 && Math.hypot(o.x - q.x, o.z - q.z) < 8);
        if (!held) out.push(`${Math.round(q.x)},${Math.round(q.z)}`);
      }
      return out;
    }, DOORS);
    // Up and down two stair towers of Hisingsbron: from the cycle path on the northern quay round the lift to the foot of
    // the stair, and from the southern quay on the east side. And the stairs of a footbridge at Gustaf Dalénsgatan,
    // which have to reach the ground at their foot, where the pavement of the street begins. And the footpath of
    // Sankt Sigfridsgatan, which a long walking route on the map belongs to.
    below.ramps = await street.evaluate(() => {
      const { ctx, player: p } = window.__game;
      const ways = [[[-88, -920], [-64, -936], [-53.3, -949.8], [-46.9, -960.1], [-36.4, -969.5], [-27.5, -974.2], [-24.8, -971], [-28.5, -968.5], [-33.7, -965.1], [-41, -959.6], [-40.7, -957], [-38.7, -955.9], [-31.4, -960.2], [-27.6, -962.7]],
        [[131.4, -773.8], [137.2, -777.7], [140.5, -779.9], [146.6, -784], [147.9, -782.1], [142.8, -778.4], [139, -775.9]], [[-376.5, -1448.8], [-373.2, -1447.7], [-358.4, -1442.8]],
        [[-1303, -1446.2], [-1311.7, -1446], [-1315.9, -1446.7], [-1322.6, -1450], [-1321.1, -1453.8], [-1317.9, -1460.2]],
        [[2171.2, 2108.3], [2178.5, 2105.1], [2184.6, 2099.1], [2193, 2087.4], [2200.9, 2075.8], [2209.7, 2062.4]]];
      return ways.flatMap((way) => [way, [...way].reverse()]).map((way) => {
        const [a, b] = way, top = !ways.includes(way), end = way[way.length - 1];
        const from = top ? ctx.heightAt(...a, 40) : ctx.groundAt(...a); // 40 m: from above, the highest there is
        p.spawn(...a, Math.atan2(b[0] - a[0], b[1] - a[1])); p.position.y = from;
        let k = 1, n = 0;
        for (; n < 60 * 90 && k < way.length; n++) { // the longest is 125 m, with six sharp corners
          const dx = way[k][0] - p.position.x, dz = way[k][1] - p.position.z;
          if (Math.hypot(dx, dz) < 0.75) { k++; continue; }
          const off = Math.atan2(Math.sin(Math.atan2(dx, dz) - p.heading), Math.cos(Math.atan2(dx, dz) - p.heading));
          p.autopilot = { steer: Math.max(-1, Math.min(1, off * 2)), throttle: p.speed < (Math.abs(off) > 0.5 ? 1.2 : 3) ? 0.6 : -0.2 };
          ctx._update(1 / 60);
        }
        return { there: k === way.length, high: !top || from - ctx.groundAt(...a) > 4, y: Math.round((p.position.y - ctx.groundAt(...end)) * 10) / 10 };
      });
    });
    // Over Älvsborgsbron from hill to hill, both ways, on the right-hand carriageway: high enough for ships, no steep slopes, no stops.
    below.high = await street.evaluate(() => {
      const { ctx, player: p } = window.__game;
      return [[[-3747, 2212], [-4010, 1420]], [[-4006, 1414], [-3743, 2198]]].map(([a, b]) => {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l;
        p.spawn(...a, Math.atan2(ux, uz)); p.position.y = ctx.heightAt(...a);
        let u = 0, n = 0, top = 0, steep = 0, y0 = p.position.y, u0 = 0;
        for (; n < 60 * 150 && u < l - 5; n++) {
          const dx = p.position.x - a[0], dz = p.position.z - a[1], ahead = Math.atan2(ux * 12 - (dx - ux * u), uz * 12 - (dz - uz * u));
          u = dx * ux + dz * uz;
          const off = Math.atan2(Math.sin(ahead - p.heading), Math.cos(ahead - p.heading));
          p.autopilot = { steer: Math.max(-1, Math.min(1, off * 2)), throttle: 1, boost: true };
          ctx._update(1 / 60);
          top = Math.max(top, p.position.y);
          if (u - u0 > 10) { steep = Math.max(steep, Math.abs(p.position.y - y0) / (u - u0)); u0 = u; y0 = p.position.y; }
        }
        p.autopilot = null;
        return { metres: Math.round(u), of: Math.round(l), top: Math.round(top), steep: Math.round(steep * 100) / 100, seconds: Math.round(n / 60) };
      });
    });
    // Landings all over the city: over the roofs, not through them, and never whipping round.
    const shots = await street.evaluate(async () => {
      const { ctx, player } = window.__game, { camera: c, fly: f } = ctx, q = c.quaternion.clone();
      ctx.renderer.setAnimationLoop(null);
      let seed = 5, n = 0, through = 0, whip = 0, away = 0;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 100; i++) {
        const x = (rnd() - 0.5) * 3000, z = (rnd() - 0.5) * 3000;
        f.target.set(x, ctx.heightAt(x, z), z); f.dist = 200 + rnd() * 700; f.yaw = rnd() * 6.28; f.pitch = 0.6 + rnd() * 0.6;
        f.place(); ctx.mode = 'fly';
        document.body.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', bubbles: true }));
        document.body.dispatchEvent(new KeyboardEvent('keyup', { code: 'Enter', bubbles: true }));
        for (const t = performance.now(); ctx.mode !== 'landing';) { if (performance.now() - t > 30_000) throw new Error('no landing'); await new Promise((r) => { setTimeout(r); }); } // first the place itself is built
        n++;
        let hit = false;
        q.copy(c.quaternion);
        for (let k = 0; k < 600 && !f.landing(1 / 60); k++) {
          const b = ctx.blockedAt(c.position.x, c.position.z);
          if (b && b.kind !== 'water' && c.position.y < ctx.heightAt(c.position.x, c.position.z) + (b.data?.h ?? 0) / 10) hit = true;
          whip = Math.max(whip, q.angleTo(c.quaternion) * 57.3 * 60); q.copy(c.quaternion);
        }
        if (hit) through++;
        if (!player.model.visible || player.model.position.distanceTo(player.position) > 0.1) away++;
      }
      ctx.mode = 'ride';
      return { n, through, away, whip: Math.round(whip) };
    });
    // Landing at a dead end, in a yard or on a gangway: face the open street, not the wall.
    const facing = await street.evaluate(() => {
      const { ctx, player: p } = window.__game, res = { n: 0, wall: 0 };
      const free = (from, to, dir) => { for (let d = from; d <= to; d++) if (ctx.blockedAt(p.position.x + Math.sin(dir) * d, p.position.z + Math.cos(dir) * d)) return false; return true; };
      let seed = 3;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 1000; i++) {
        p.spawnOnRoad((rnd() - 0.5) * 5000, (rnd() - 0.5) * 5000, rnd() * 6.28, true);
        res.n++; if (!free(1, 5, p.heading) && free(1, 15, p.heading + Math.PI)) res.wall++;
      }
      return res;
    });
    // An upright phone shows a narrow strip of the city: the rider must stay in it, in corners and beside walls too.
    const upright = await street.evaluate(() => {
      const { ctx, player: p } = window.__game, { camera: c } = ctx, wide = c.aspect, at = c.position.clone();
      let seed = 9, far = 0, rides = 0;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      c.aspect = 0.49; c.updateProjectionMatrix();
      for (let i = 0; i < 40; i++) {
        const q = ctx.nearestRoad((rnd() - 0.5) * 2400, (rnd() - 0.5) * 2400, 80, (s) => s.level === 0 && !['motorway', 'trunk', 'steps'].includes(s.cls));
        if (!q) continue;
        p.spawn(q.x, q.z, q.dir); rides++;
        for (let n = 0; n < 300; n++) {
          p.autopilot = { throttle: 1, steer: [1, 0, -1, 0.5, -0.5][Math.floor(n / 60)] };
          ctx._update(1 / 60); c.updateMatrixWorld();
          at.copy(p.position); at.y += 1; far = Math.max(far, Math.abs(at.project(c).x));
        }
      }
      c.aspect = wide; c.updateProjectionMatrix();
      return { rides, far: +far.toFixed(2) };
    });
    // Sweden rides on the right: where the bike lands, and where "back to the street" (R) puts it, without turning it round.
    const sides = await street.evaluate(() => {
      const { ctx, player: p, land } = window.__game, res = { n: 0, right: 0, left: 0, turned: 0, against: 0 };
      const cars = (s) => s.level === 0 && ['primary', 'secondary', 'tertiary', 'residential'].includes(s.cls);
      const rightOf = (r) => (r.x - p.position.x) * Math.cos(p.heading) - (r.z - p.position.z) * Math.sin(p.heading);
      let seed = 7;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 300; i++) {
        const q = ctx.nearestRoad((rnd() - 0.5) * 3000, (rnd() - 0.5) * 3000, 120, cars);
        if (!q || ctx.nearestRoad(q.x, q.z, 40, (s) => s !== q.seg && s.name !== q.seg.name && s.level === 0)?.dist < 8) continue; // away from other streets
        land(q.x, q.z);
        const side = rightOf(q);
        res.n++; if (side > 0.5) res.right++; if (side < -0.5) res.left++;
        p.heading += Math.PI; // the other way: over to the other side, or to the other half of a divided street
        const h = p.heading;
        document.body.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyR', bubbles: true }));
        p.autopilot = null; ctx._update(1 / 60);
        document.body.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyR', bubbles: true }));
        if (Math.cos(p.heading - h) < 0.5) res.turned++;
        if (rightOf(ctx.nearestRoad(p.position.x, p.position.z, 9, cars) ?? q) < -0.5) res.against++;
      }
      return res;
    });
    // Gateways: the camera stays below the ceiling, and a landing does not come down through the house above.
    const gateways = await street.evaluate(async () => {
      const { ctx, player: p } = window.__game, { camera: c, fly: f } = ctx, res = { rides: 0, above: 0, landings: 0, through: 0 };
      const runs = [...ctx.passages.byBuilding.values()].flatMap((e) => e.runs).filter((r) => Math.hypot(r.p[2] - r.p[0], r.p[3] - r.p[1]) > 6);
      const inRoof = () => { const r = ctx.roofAt(c.position.x, c.position.z); return !!r && c.position.y > r.under && c.position.y < r.top; };
      const room = () => { const { x, z } = c.position; return ctx.roofAt(x, z).under - ctx.heightAt(x, z); }; // where the ground comes nearer to the roof than 2 m, the camera stays above the house
      for (let i = 0; i < runs.length; i += Math.ceil(runs.length / 60)) {
        const [ax, az, bx, bz] = runs[i].p, h = Math.atan2(bx - ax, bz - az);
        p.spawn(ax + Math.sin(h), az + Math.cos(h), h); ctx.mode = 'ride'; p.autopilot = { throttle: 0.8, steer: 0 };
        let above = false;
        for (let n = 0; n < 150; n++) { ctx._update(1 / 60); above ||= inRoof() && room() > 2; }
        res.rides++; if (above) res.above++;
        const x = (ax + bx) / 2, z = (az + bz) / 2;
        f.target.set(x, ctx.heightAt(x, z), z); f.dist = 400; f.yaw = i; f.pitch = 0.9; f.place(); ctx.mode = 'fly';
        for (const type of ['keydown', 'keyup']) document.body.dispatchEvent(new KeyboardEvent(type, { code: 'Enter', bubbles: true }));
        for (const t = performance.now(); ctx.mode !== 'landing';) { if (performance.now() - t > 30_000) throw new Error('no landing'); await new Promise((r) => { setTimeout(r); }); } // first the place itself is built
        let hit = false;
        for (let k = 0; k < 600 && !f.landing(1 / 60); k++) hit ||= inRoof();
        res.landings++; if (hit) res.through++;
      }
      ctx.mode = 'ride';
      return res;
    });
    // Nothing of a gateway comes out through the roof above it, also where the ground rises under the house. Seen from above, in houses of up to 10 m.
    // Each triangle looks which places lie below or above it: a ray from each place through all houses took 100 s.
    const roofs = await street.evaluate(() => {
      const { ctx } = window.__game, { THREE } = ctx, { mesh, byBuilding } = ctx.passages, CELL = 8, places = [], cells = new Map(), key = (i, j) => `${i},${j}`;
      for (const [b, { runs }] of byBuilding) {
        if (b.h > 100) continue;
        for (const { p } of runs) for (let i = 0; i + 3 < p.length; i += 2) for (const s of [0.1, 0.5, 0.9]) {
          const q = { x: p[i] + (p[i + 2] - p[i]) * s, z: p[i + 1] + (p[i + 3] - p[i + 1]) * s, roof: -Infinity, gate: -Infinity }, k = key(Math.floor(q.x / CELL), Math.floor(q.z / CELL));
          places.push(q); (cells.get(k) ?? cells.set(k, []).get(k)).push(q);
        }
      }
      const T = [0, 1, 2].map(() => new THREE.Vector3()), [A, B, C] = T;
      const highest = (o, what, below) => { // below: also what is drawn from below only, as the ceilings of the gateways
        if (o.name === 'passage-floors') return; // would hide that a ceiling is missing
        for (const child of o.children) highest(child, what, below);
        if (!o.isMesh || o.isInstancedMesh) return; // no balconies: each stands where its own matrix says
        const { position: P } = o.geometry.attributes, I = o.geometry.index, both = below || o.material.side === THREE.DoubleSide;
        for (let i = 0; i + 2 < (I ?? P).count; i += 3) {
          T.forEach((v, k) => v.fromBufferAttribute(P, I ? I.getX(i + k) : i + k).applyMatrix4(o.matrixWorld));
          const area = (B.z - A.z) * (C.x - A.x) - (B.x - A.x) * (C.z - A.z); // above 0: seen from above
          if (!area || area < 0 && !both) continue;
          const [x0, x1, z0, z1] = [Math.min(A.x, B.x, C.x), Math.max(A.x, B.x, C.x), Math.min(A.z, B.z, C.z), Math.max(A.z, B.z, C.z)].map((v) => Math.floor(v / CELL));
          for (let cx = x0; cx <= x1; cx++) for (let cz = z0; cz <= z1; cz++) for (const q of cells.get(key(cx, cz)) ?? []) {
            const v = ((q.z - A.z) * (C.x - A.x) - (q.x - A.x) * (C.z - A.z)) / area, w = ((B.z - A.z) * (q.x - A.x) - (B.x - A.x) * (q.z - A.z)) / area;
            if (v >= 0 && w >= 0 && v + w <= 1) q[what] = Math.max(q[what], A.y + (B.y - A.y) * v + (C.y - A.y) * w);
          }
        }
      };
      highest(ctx.buildings.group, 'roof'); highest(mesh, 'gate', true);
      const both = places.filter((q) => q.roof > -Infinity && q.gate > -Infinity);
      return { seen: both.length, out: both.filter((q) => q.gate > Math.max(q.roof, ctx.heightAt(q.x, q.z) + 0.3) + 0.05).map((q) => `${Math.round(q.x)},${Math.round(q.z)}: ${(q.gate - q.roof).toFixed(1)} m`) };
    });
    // Nor out of the wall: no ceiling reaches more than 0.35 m into the open beside its house.
    const ceilings = await street.evaluate(() => {
      const { ctx } = window.__game, { mesh, byBuilding } = ctx.passages, { position: pos, normal } = mesh.geometry.attributes, res = { seen: 0, out: [] };
      const houses = [...byBuilding.keys()].map(({ r }) => {
        const rings = r.map((q) => q.map((v, i) => (i % 2 ? -v : v) / 10)), xs = rings[0].filter((_, i) => i % 2 === 0), zs = rings[0].filter((_, i) => i % 2);
        return { rings, box: [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)] };
      });
      const under = (x, z) => !!ctx.blockedAt(x, z) || houses.some(({ rings, box: [x0, x1, z0, z1] }) => {
        if (x < x0 || x > x1 || z < z0 || z > z1) return false;
        let odd = false;
        for (const r of rings) for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > z) !== (r[j + 1] > z) && x < (r[j] - r[i]) * (z - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) odd = !odd;
        return odd;
      });
      const near = (x, z) => { if (under(x, z)) return true; for (let a = 0; a < 6.28; a += 0.52) if (under(x + 0.35 * Math.cos(a), z + 0.35 * Math.sin(a))) return true; return false; };
      for (let q = 0; q < pos.count; q += 4) {
        if (normal.getY(q) > -0.99) continue;
        const at = [0, 1, 2, 3].map((k) => [pos.getX(q + k), pos.getZ(q + k)]);
        if (Math.hypot(at[0][0] - at[2][0], at[0][1] - at[2][1]) < 0.6) continue; // a lamp
        res.seen++;
        if (at.some(([x, z], k) => { const [u, v] = at[(k + 1) % 4]; return [0, 0.25, 0.5, 0.75].some((t) => !near(x + (u - x) * t, z + (v - z) * t)); })) res.out.push(at[0].map(Math.round).join());
      }
      return res;
    });
    // Standing with a wall right behind: the camera finds a place from which the rider is in the picture.
    const backed = await street.evaluate(() => {
      const { ctx, player: p } = window.__game, c = ctx.camera, res = { n: 0, unseen: 0 }, head = new ctx.THREE.Vector3();
      const house = (x, z) => ctx.blockedAt(x, z)?.kind === 'building';
      for (let i = 0; i < 6000 && res.n < 50; i++) {
        const x = (i * 0.618 % 1 - 0.5) * 2400, z = (i * 0.414 % 1 - 0.5) * 2400, h = i * 2.4, s = Math.sin(h), k = Math.cos(h);
        if (ctx.blockedAt(x, z) || !house(x - s * 1.5, z - k * 1.5) || ctx.blockedAt(x + s * 3, z + k * 3)) continue;
        p.spawn(x, z, h); ctx.mode = 'ride'; p.autopilot = { throttle: 0, steer: 0 };
        for (let n = 0; n < 60; n++) ctx._update(1 / 60);
        c.updateMatrixWorld(); head.copy(p.position); head.y += 1.5; head.project(c);
        res.n++; if (Math.abs(head.x) > 0.95 || Math.abs(head.y) > 0.95 || head.z > 1) res.unseen++;
      }
      return res;
    });
    await street.close();
    return { facing, lens, posts: result, below, shots, upright, lampsInWay, racksInWay, sides, gateways, roofs, ceilings, backed };
  })();
  if (streetRides) streetRides.catch(() => {}); // reported where it is awaited
  const m = page && await page.evaluate(() => {
    const { ctx, player: p } = window.__game;
    ctx.renderer.setAnimationLoop(null);
    ctx.mode = 'ride';
    const go = (t, input, dt = 1 / 60, each) => {
      p.autopilot = { steer: 0, boost: false, ...input };
      for (let n = Math.round(t / dt); n--;) { ctx._update(dt); each?.(); }
    };
    const real = { height: ctx.heightAt, blocked: ctx.blockedAt };
    const onSlope = (g, fn) => { // an endless empty plane, rising g metres per metre northwards
      ctx.heightAt = (x, z) => 100 + z * g; ctx.blockedAt = () => null;
      try { p.spawn(0, 0, 0); return fn(); } finally { ctx.heightAt = real.height; ctx.blockedAt = real.blocked; }
    };
    const round = (v, d = 2) => +v.toFixed(d);
    const out = {};

    // Pace on the flat and on hills, in m/s after 30 s.
    const pace = (g, input) => onSlope(g, () => { go(30, input); return round(p.speed); });
    out.flat = pace(0, { throttle: 1 });
    out.half = pace(0, { throttle: 0.5 });
    out.sprint = pace(0, { throttle: 1, boost: true });
    out.up4 = pace(0.04, { throttle: 1 });
    out.up10 = pace(0.10, { throttle: 1 });
    out.down10 = pace(-0.10, { throttle: 1 });
    out.roll5 = onSlope(-0.05, () => { p.speed = 3; go(30, { throttle: 0 }); return round(p.speed); });
    out.parked10 = onSlope(-0.10, () => { go(5, { throttle: 0 }); return round(Math.abs(p.speed)); });
    // How far down the picture the rear tyre is, 1 = the lower edge.
    out.tyre = [0, 0.05, 0.1, 0.15].map((g) => onSlope(g, () => {
      go(6, { throttle: 1 }); ctx.camera.updateMatrixWorld(); p.model.updateMatrixWorld();
      return round(-p.model.localToWorld(new ctx.THREE.Vector3(0, 0, -0.55)).project(ctx.camera).y);
    }));
    out.to5 = onSlope(0, () => { let t = 0; while (p.speed < 5 && t < 20) { go(1 / 60, { throttle: 1 }); t += 1 / 60; } return round(t); });
    out.stopM = onSlope(0, () => { p.speed = 8.5; let n = 0; while (p.speed > 0 && n++ < 600) go(1 / 60, { throttle: -1 }); return round(p.position.z); });
    out.coastM = onSlope(0, () => { p.speed = 8.5; go(60, { throttle: 0 }); return round(p.position.z); });

    // On a hill both wheels stay on the ground; a step in the ground (a bridge end) lifts the bike softly.
    out.tilt = [0.1, -0.1].map((g) => onSlope(g, () => {
      go(4, { throttle: 1 });
      const wheel = (z) => { const w = p.model.localToWorld(new ctx.THREE.Vector3(0, 0, z)); return Math.abs(w.y - ctx.heightAt(w.x, w.z)); };
      p.model.updateMatrixWorld(true);
      return round(Math.max(wheel(0.52), wheel(-0.52)));
    }));
    out.step = onSlope(0, () => {
      ctx.heightAt = (x, z) => (z > 20 ? 100.45 : 100);
      let most = 0, y = p.position.y;
      go(5, { throttle: 1 }, 1 / 60, () => { most = Math.max(most, Math.abs(p.position.y - y)); y = p.position.y; });
      return { most: round(most), off: round(Math.abs(y - 100.45), 3) };
    });

    // The same ride at different frame rates must end in the same place.
    const ride = (fps) => onSlope(0, () => {
      for (const [t, i] of [[3, { throttle: 1 }], [2, { throttle: 1, steer: 1 }], [2, { throttle: 1, steer: -0.5 }], [1, { throttle: -1 }]]) go(t, i, 1 / fps);
      return [p.position.x, p.position.z];
    });
    const a = ride(120);
    out.fpsDrift = [60, 30, 10].map((f) => { const b = ride(f); return round(Math.hypot(a[0] - b[0], a[1] - b[1])); });

    // Cornering: full lock at cruise and at sprint, as sideways force and as how far the bike leans into it.
    out.corner = [false, true].map((boost) => onSlope(0, () => {
      go(6, { throttle: 1, boost }); go(1.5, { throttle: 1, boost, steer: 1 });
      const h = p.heading; go(1, { throttle: 1, boost, steer: 1 });
      return { g: round((p.speed * (p.heading - h)) / 9.81), radius: round(p.speed / (p.heading - h), 1), lean: round(Math.abs(p.model.children[0].rotation.z) * 57.3, 0) };
    }));

    // Trees: aim at 150 trunks in the open, dead centre and a little off centre.
    while (ctx.stats.postsMs.tree === undefined) ctx._update(1 / 60);
    const trees = ctx.trees.list.filter((t, i) => i % 40 === 0 && ![0, 1, 2, 3, 4].some((d) => ctx.blockedAt(t.x, t.z - 6 + d * 3))).slice(0, 150);
    const aim = (off) => trees.map((t) => {
      p.spawn(t.x + off, t.z - 6, 0); p.speed = 6;
      let gap = Infinity;
      go(3, { throttle: 0.7 }, 1 / 60, () => { gap = Math.min(gap, Math.hypot(p.position.x - t.x, p.position.z - t.z)); });
      return { gap, moving: p.speed > 1 };
    });
    const tc = performance.now(), hits = aim(0), glances = aim(0.25);
    out.trees = { n: trees.length, all: ctx.trees.list.length, indexMs: ctx.stats.postsMs.tree, through: [...hits, ...glances].filter((h) => h.gap < 0.3).length, stoppedPct: round(100 * hits.filter((h) => !h.moving).length / hits.length, 0), glancedPct: round(100 * glances.filter((h) => h.moving).length / glances.length, 0), ms: round(performance.now() - tc, 0) };
    // Trunks standing where people ride would be a nuisance.
    let onRoad = 0, checked = 0;
    for (const t of ctx.trees.list) { if (checked++ % 10) continue; const r = ctx.nearestRoad(t.x, t.z, 1.2, (s) => s.level === 0); if (r) onRoad++; }
    out.trees.onRoad = onRoad;

    // Streets all over town: ride 8 s at an angle to the street, so most rides scrape a wall.
    const starts = [];
    for (let x = -2600; x <= 2600; x += 260) for (let z = -2600; z <= 2600; z += 260) {
      const r = ctx.nearestRoad(x, z, 60, (s) => s.level === 0 && !['motorway', 'trunk', 'steps'].includes(s.cls));
      if (r && !ctx.blockedAt(r.x, r.z)) starts.push(r);
    }
    const w = { rides: 0, stuck: 0, metres: 0, inside: 0, camInside: 0, camUnder: 0, frames: 0, camJump: 0, jerks: 0, whip: 0 };
    const t0 = performance.now();
    for (const s of starts) for (const turn of [0.5, -0.5]) {
      p.spawn(s.x, s.z, s.dir + turn);
      let prev = null, prevV = null, prevQ = null;
      const c = ctx.camera.position, d0 = p.distance;
      const x0 = p.position.x, z0 = p.position.z;
      go(8, { throttle: 1 }, 1 / 60, () => {
        const { x, z } = p.position;
        w.frames++;
        if (ctx.blockedAt(x, z)) w.inside++;
        if (ctx.blockedAt(c.x, c.z)?.kind === 'building') w.camInside++;
        if (c.y < ctx.heightAt(c.x, c.z) + 0.3) w.camUnder++;
        const v = prev && c.clone().sub(prev);
        if (prevV) { const j = v.clone().sub(prevV).length() * 60; w.camJump = Math.max(w.camJump, j); if (j > 3) w.jerks++; }
        prev = c.clone(); prevV = v;
        const q = ctx.camera.quaternion; if (prevQ) w.whip = Math.max(w.whip, q.angleTo(prevQ) * 57.3 * 60);
        prevQ = q.clone();
      });
      w.rides++; w.metres += Math.hypot(p.position.x - x0, p.position.z - z0);
      if (Math.abs(p.speed) < 0.5) w.stuck++;
    }
    out.usPerFrame = round((performance.now() - t0) * 1000 / w.frames, 1);
    out.metresPerRide = round(w.metres / w.rides, 1);
    out.stuckPct = round(100 * w.stuck / w.rides, 1);
    out.camJump = round(w.camJump); out.whip = round(w.whip, 0);
    out.jerksPer1000 = round(1000 * w.jerks / w.frames);
    out.camInsidePct = round(100 * w.camInside / w.frames);
    out.camUnderPct = round(100 * w.camUnder / w.frames);
    out.inside = w.inside; out.rides = w.rides;
    return out;
  });
  if (m) {
    m.handover = handover;
    console.log(JSON.stringify(m));
    const near = (v, want, tol) => Math.abs(v - want) <= tol;
    check('cruise and sprint pace', near(m.flat, 8.5, 0.1) && near(m.sprint, 12.5, 0.1), `${m.flat} and ${m.sprint} m/s`);
    check('half throttle is half pace', near(m.half, 4.25, 0.1), `${m.half} m/s`);
    check('climbing is slower, steeper slower still', m.up4 < m.flat - 0.8 && m.up10 < m.up4 - 1 && m.up10 > 3, `4%: ${m.up4}, 10%: ${m.up10} m/s`);
    check('downhill is faster, within reason', m.down10 > m.flat + 1 && m.down10 < 14, `${m.down10} m/s`);
    check('rolls down a hill without pedalling', m.roll5 > 3, `${m.roll5} m/s`);
    check('a parked bike stays put on a hill', m.parked10 === 0, `${m.parked10} m/s`);
    check('both wheels follow a hill', Math.max(...m.tilt) < 0.02, `${m.tilt.join(' and ')} m off the ground up and down 10%`);
    check('no hop at a step in the ground', m.step.most < 0.15 && m.step.off === 0, `45 cm step: at most ${m.step.most} m per frame`);
    check('pushes off briskly', m.to5 < 1.5, `5 m/s after ${m.to5} s`);
    check('brakes within 8 m', m.stopM < 8, `${m.stopM} m`);
    check('same ride at 60, 30 and 10 fps', Math.max(...m.fpsDrift) < 0.25, `${m.fpsDrift} m apart`);
    check('never inside a wall', m.inside === 0, `${m.inside} frames`);
    check('scraping a wall rarely stops the bike', m.stuckPct < 5, `${m.stuckPct}% of ${m.rides} rides`);
    check('camera stays out of walls', m.camInsidePct < 0.5, `${m.camInsidePct}% of frames inside`);
    check('camera stays above ground', m.camUnderPct === 0, `${m.camUnderPct}% of frames`);
    check('uphill the wheels stay in the picture', Math.max(...m.tyre) < 0.98 && Math.min(...m.tyre) > 0.6, `rear tyre at ${m.tyre.join(', ')} of the way to the lower edge on 0, 5, 10 and 15%`);
    check('camera has no jolts', m.camJump < 13, `largest change ${m.camJump} m/s in one frame`);
    check('the view never whips round', m.whip < 200, `at most ${m.whip}° per second`);
    check('corners within grip, sprinting wider', m.corner.every((c) => c.g < 0.95 && c.lean > 15 && c.lean < 40) && m.corner[1].radius > m.corner[0].radius * 1.5, m.corner.map((c) => `${c.radius} m at ${c.g} g, leaning ${c.lean}°`).join('; '));
    check('tree trunks are solid', m.trees.n === 150 && m.trees.through === 0, `${m.trees.through} of ${m.trees.n * 2} rides went through a trunk`);
    check('off-centre trunks are glanced off', m.trees.glancedPct > 85, `${m.trees.glancedPct}% ride on`);
    check('no trunks on the streets', m.trees.onRoad === 0, `${m.trees.onRoad} found`);
    check('landing hands over without a jump', m.handover.metres < 0.5 && m.handover.degrees < 2, `${m.handover.metres} m, ${m.handover.degrees}°`);
  }
  if (streetRides) {
    const { facing, lens, posts, below, shots, upright, lampsInWay, racksInWay, sides, gateways, roofs, ceilings, backed } = await streetRides;
    const sum = (key) => Object.values(posts).reduce((n, r) => n + r[key], 0);
    check('rides level under bridges', below.rides >= 30 && below.reared <= below.rides * 0.05, `${below.reared} of ${below.rides} rides tilted over 20° and more than the ground`);
    check('road bridges pass over the rails below', below.over.every((y) => y > 5.5), `${below.over.join(', ')} m up`);
    check('drives end in front of the house, not in its wall', below.walled[1] > 1000 && below.walled[0] === 0, `${below.walled[0]} of ${below.walled[1]} drives end in a wall`);
    check('the slipway: the beam, the low edges and the dock\'s fence are solid, the gap is open', below.slipway.every(Boolean), below.slipway.join(' '));
    check('the low corner by the moat is shut like water, the square beside it open', below.corner[0] === 'water' && below.corner[1] === null, below.corner.join(' '));
    check('no holes in ramps and bridges, and no way off over their edge', below.holes.rides > 5000 && below.holes.shut === 0 && below.holes.edges > 1000 && below.holes.open === 0,
      `${below.holes.shut} of ${below.holes.rides} rides shut ${below.holes.at}, ${below.holes.open} of ${below.holes.edges} edges open`);
    check('one cannot ride through the doors at the end of a bridge', below.doors.every((out) => out > 0.1 && out < 1.5), `${below.doors.join(', ')} m from the wall`);
    check('footbridges do not end in the air', below.loose.length <= 10, `${below.loose.length}: ${below.loose.join(' ')}`);
    check('ramps and stairs lead up to Hisingsbron, a footbridge and Sankt Sigfridsgatan, and down again', below.ramps.every((r, i) => r.there && r.high && (i % 2 ? r.y < 0.5 : r.y > 4)), below.ramps.map((r) => `${r.high ? '' : 'began on the ground, '}${r.there ? 'arrived' : 'stuck'} ${r.y} m up`).join(', '));
    check('Älvsborgsbron carries you high over the river', below.high.every((r) => r.metres > r.of - 10 && r.top > 40 && r.steep < 0.15), JSON.stringify(below.high));
    check('street furniture is solid', Object.values(posts).every((r) => r.rides > 5 && r.met > r.rides * 0.8) && sum('through') === 0, `${sum('through')} of ${sum('rides')} rides went through; ${Object.entries(posts).map(([k, r]) => `${k} ${r.met}/${r.rides}`).join(', ')}`);
    check('street furniture rarely stops the bike', sum('stopped') < sum('rides') * 0.15, `${sum('stopped')} of ${sum('rides')} rides: ${Object.entries(posts).filter(([, r]) => r.stopped).map(([k, r]) => `${k} ${r.stopped}`).join(', ')}`);
    check('lamps stand beside the paths', lampsInWay < 0.02, `${(lampsInWay * 100).toFixed(1)}% stand on one`);
    check('bike racks stand beside the paths', racksInWay < 0.02, `${(racksInWay * 100).toFixed(1)}% stand on one`);
    check('the rider stays in view on an upright phone', upright.rides > 30 && upright.far < 0.7, `at most ${upright.far} of the way to the edge`);
    check('starts on the right-hand side', sides.n > 40 && sides.right >= sides.n * 0.85 && sides.left + sides.against <= sides.n * 0.03, JSON.stringify(sides));
    check('back to the street keeps your direction', sides.turned === 0, `turned round ${sides.turned} of ${sides.n} times`);
    check('the rider is in view with a wall right behind', backed.n > 30 && backed.unseen === 0, `out of the picture in ${backed.unseen} of ${backed.n}`);
    check('a sign close to a still camera is there or gone, not grainy', lens.there > 20 && lens.gone > 20 && lens.half <= 3, `there at ${lens.there} distances, gone at ${lens.gone}, half there at ${lens.half}`);
    check('small roofs make way for the camera, large ones stay', lens.roofs.small === 8 && lens.roofs.large === 8 && !lens.roofs.blocks && !lens.roofs.open && lens.roofs.unseen <= 1, JSON.stringify(lens.roofs));
    check('the camera stays below the ceiling in gateways', gateways.rides > 40 && gateways.above === 0, `${gateways.above} of ${gateways.rides} rides went above it`);
    const through = await straight, solid = through.shut.filter((s) => !/^(Masthuggskyrkan|Nordkaparen|Dan Broström|Ada I) /.test(s)); // under a church tower and through ships
    check('streets go through houses, hand-built ones too', through.runs > 500 && through.carved >= 10 && !solid.length && !through.walled.length,
      `${through.runs} streets, ${through.carved} through hand-built houses; shut: ${solid.join('; ') || 'none'}; a wall across: ${through.walled.join('; ') || 'none'}`);
    check('no way through the wall of a modelled hall without an opening', through.closed);
    check('no ceiling of a gateway sticks out of the wall', ceilings.seen > 5000 && ceilings.out.length === 0, `${ceilings.out.length} of ${ceilings.seen} pieces: ${ceilings.out.slice(0, 5).join(', ')}`);
    check('no gateway comes out through a roof', roofs.seen > 2000 && roofs.out.length === 0, `${roofs.out.length} of ${roofs.seen} places: ${roofs.out.slice(0, 5).join(', ')}`);
    check('no landing through the house over a gateway', gateways.through <= gateways.landings * 0.04, `${gateways.through} of ${gateways.landings}`);
    check('landings clear the roofs', shots.n > 90 && shots.through <= shots.n * 0.04, `${shots.through} of ${shots.n} went through a building`);
    check('landings face the open street', facing.wall <= facing.n * 0.01, `${facing.wall} of ${facing.n} face a wall with the way behind free`);
    check('landings turn calmly', shots.whip < 200, `at most ${shots.whip}° per second`);
    check('the rider is there while landing', shots.away === 0, `missing in ${shots.away} of ${shots.n}`);
  }
  check('no page errors', !errors.length, errors.join(' '));
} catch (e) { console.error(e); failed++; }
await browser.close();
server.kill();
process.exit(failed ? 1 : 0);
