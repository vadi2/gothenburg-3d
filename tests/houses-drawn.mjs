// The houses as they are drawn, on one loaded page, three sections one after the other:
// 1. Photographed materials (src/core/materials.js): files complete and small enough, there when the game is ready, and really on the wall.
// 2. Finely modelled houses far away are drawn in a coarse version (src/core/far-models.js): far cheaper, and hardly to be told apart.
// 3. Walls close by are drawn as bare depth first (src/core/depth-first.js). That saves work, and must never show.
// Build first (npm run build). Usage: node tests/houses-drawn.mjs [outDir] [--part=1/2]
// --part=1/2 does 1 and one half of the places of 3, --part=2/2 does 2 and the other half; run-all.mjs runs both. On GitHub's AMD processors the shaders of walls and landmarks are about 17 times slower
// than on the Intel ones tried: a picture of the centre takes 10 s there, and up to a minute beside other tests. So draw no picture that nobody looks at.
// run-all: 132 s, 3.4 GB
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { LEVELS, MATERIALS } from '../src/core/material-table.js';
import { drawing, drawOnce, gameReady, screenshot, startUndrawn } from './lib/frames.mjs';
import { check, finish, out, page } from './lib/quality-page.mjs';

const [part, parts] = process.argv.find((a) => a.startsWith('--part='))?.slice(7).split('/').map(Number) ?? [0, 2]; // 0: everything
if (!(part >= 0 && part <= 2 && parts === 2)) throw new Error('--part: expected 1/2 or 2/2');

const files = (level) => Object.keys(MATERIALS).filter((n) => level === 'cinematic' || MATERIALS[n].standard !== false)
  .flatMap((n) => ['colour', 'relief'].map((w) => `public/${LEVELS[level].dir}/${n}-${w}.webp`));
for (const level of Object.keys(LEVELS)) {
  const missing = files(level).filter((f) => !existsSync(f));
  check(`every picture is there for ${level}`, !missing.length, missing.join(' '));
}
const megabytes = [...files('standard'), ...['rider', 'backpack', 'helmet'].map((n) => `public/models/${n}.glb`), 'public/sky/street.webp', 'public/sky/houses.webp', ...readdirSync('public/models/people').map((n) => `public/models/people/${n}`)].reduce((s, f) => s + statSync(f).size, 0) / 2 ** 20;
check('Standard fetches at most 8 MB', megabytes <= 8, `${megabytes.toFixed(2)} MB`);
const sources = readFileSync('public/materials/SOURCES.md', 'utf8'), credits = readFileSync('public/credits.html', 'utf8');
const unnamed = Object.entries(MATERIALS).map(([n, m]) => (m.own ? [`| ${n} | Photo of the ground`, `<code>${n}</code> (${m.own})`] : [`polyhaven.com/a/${m.source}`, `polyhaven.com/a/${m.source}`]))
  .filter(([a, b]) => !sources.includes(a) || !credits.includes(b)).map(([a]) => a);
check('every source is named', !unnamed.length, unnamed.join(' '));

// ---------- 1. Photographed materials.
const requests = [];
page.on('request', (r) => { if (/materials\/.*webp/.test(r.url())) requests.push(new URL(r.url()).pathname); });
await startUndrawn(page);
await page.addInitScript(() => {
  // A graphics card that loses the first photo on its way, the second one every time, and of the third the relief every time: only zeros arrive.
  const { texSubImage3D } = WebGL2RenderingContext.prototype, brought = (window.__brought = [0, 0, 0]);
  WebGL2RenderingContext.prototype.texSubImage3D = function (...a) {
    const layer = a[4], photo = a[5] === 512 && a[6] === 512 && a[7] === 1;
    if (photo && layer < 3) {
      const relief = a[10][3] !== 255; // the colour is opaque
      brought[layer]++;
      if (layer === 0 ? brought[0] <= 2 : layer === 1 || relief) a[10] = new Uint8Array(a[10].length);
    }
    return texSubImage3D.apply(this, a);
  };
  // Five walls of our own, asked for like any feature does: with those photos, without one, and with yellow brick.
  const { get, set } = Object.getOwnPropertyDescriptor(window, '__game'); // of startUndrawn
  Object.defineProperty(window, '__game', { get, set(g) {
    set(g);
    const { ctx } = g, { THREE } = ctx, wall = (m) => new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m);
    window.__walls = [wall(ctx.materials.cover(new THREE.MeshLambertMaterial({ color: '#808080' }), 'brick-red', { loose: false })), wall(new THREE.MeshLambertMaterial({ color: '#808080' })),
      wall(ctx.materials.cover(new THREE.MeshLambertMaterial({ color: '#808080' }), 'paint-peeling')),
      wall(ctx.materials.cover(new THREE.MeshLambertMaterial({ color: '#808080' }), 'brick-bare', { loose: false })),
      wall(ctx.materials.cover(new THREE.MeshLambertMaterial({ color: '#808080' }), 'brick-yellow', { loose: false }))];
    // Asphalt, as much of its grain as the table says and all of it, seen from above and at a low angle: 3 mm in a pixel, and 3 by 47 mm.
    window.__asphalt = [0.2, 3].map((high) => [true, false].map((grain) => {
      const photo = ctx.materials.use(['asphalt-new'], { grain });
      return wall(new THREE.ShaderMaterial({ uniforms: photo.uniforms, vertexShader: `varying vec2 at; void main() { at = position.xy * vec2(0.2, ${high.toFixed(1)}); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `varying vec2 at; ${photo.glsl} void main() { gl_FragColor = vec4(0.4 * asphaltNew(at, dFdx(at), dFdy(at)).tint, 1.0); }` }));
    }));
  } });
});
await page.goto(`${page.base}/?ride&x=0&z=0&t=13&quality=standard&only=environment,terrain,buildings,landmarks-buildings,landmarks-city,landmarks-river,sky-ridges`, { waitUntil: 'commit' });
await gameReady(page);
await page.waitForFunction(() => { const n = (window.__n = (window.__n ?? 0) + 1); return n > 40; }); // faded in
if (part !== 2) {
  const r = await page.evaluate(() => {
    const { ctx } = window.__game, { THREE, renderer, timings } = ctx, N = 128;
    /** Mean and spread of the light from a wall that fills the picture, and the light of its darkest row. */
    const look = (mesh) => {
      const s = new THREE.Scene().add(mesh, new THREE.AmbientLight('#fff', 7)), c = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10), t = new THREE.WebGLRenderTarget(N, N);
      c.position.z = 2;
      s.updateMatrixWorld(); c.updateMatrixWorld();
      const old = renderer.getRenderTarget(), px = new Uint8Array(4 * N * N);
      renderer.setRenderTarget(t); window.__render.call(renderer, s, c); renderer.setRenderTarget(old);
      renderer.readRenderTargetPixels(t, 0, 0, N, N, px);
      let sum = 0, sq = 0;
      const rows = new Array(N).fill(0);
      for (let i = 0; i < px.length; i += 4) { sum += px[i]; sq += px[i] ** 2; rows[Math.floor(i / 4 / N)] += px[i] / N; }
      const mean = sum / N / N;
      return { mean, spread: Math.sqrt(sq / N / N - mean * mean), darkest: Math.min(...rows) };
    };
    return { photo: look(window.__walls[0]), plain: look(window.__walls[1]), never: look(window.__walls[2]), flat: look(window.__walls[3]), yellow: look(window.__walls[4]), asphalt: window.__asphalt.map((pair) => pair.map(look)), brought: window.__brought, ready: timings.ready, materials: timings.materials, stats: ctx.stats.later };
  });
  check('the photos are there when the game is ready', r.materials < r.ready && r.stats.failed === 0, JSON.stringify([r.ready, r.materials, r.stats]));
  check('Standard fetches the small pictures only', requests.length > 2 && requests.every((p) => p.includes(`/${LEVELS.standard.dir}/`) && !p.includes('cinematic')), `${requests.length} files`);
  check('a covered wall shows bricks', r.photo.spread > 8 && r.plain.spread < 1, JSON.stringify([r.photo, r.plain]));
  check('and is on average as bright as before', Math.abs(r.photo.mean / r.plain.mean - 1) < 0.15);
  check('a photo that got lost on its way to the graphics card is brought again', r.brought[0] === 4, `${r.brought[0] / 2} times`);
  check('and where none arrives the wall keeps its own colour', r.brought[1] === 6 && r.never.spread < 1 && Math.abs(r.never.mean / r.plain.mean - 1) < 0.02, JSON.stringify([r.brought[1] / 2, r.never]));
  check('a photo without its relief is flat, not dark', r.brought[2] === 6 && r.flat.spread > 8 && Math.abs(r.flat.mean / r.plain.mean - 1) < 0.15, JSON.stringify([r.brought[2] / 2, r.flat]));
  check('the joints in yellow brick are no dark stripes', r.yellow.spread > 3 && r.yellow.darkest > 0.65 * r.yellow.mean, JSON.stringify(r.yellow));
  const [above, low] = r.asphalt.map(([some, all]) => some.spread / all.spread);
  check('asphalt has less grain than its photo, and less still at a low angle', above > 0.5 && above < 0.8 && low > 0.2 && low < 0.45, `${above.toFixed(2)} and ${low.toFixed(2)} of it`);
  check('and is as bright', r.asphalt.every(([some, all]) => Math.abs(some.mean / all.mean - 1) < 0.03), JSON.stringify(r.asphalt));
  // The forest floor is only fetched near a wood.
  const fetched = () => requests.filter((p) => p.includes('forest-floor')).length, before = fetched();
  await page.evaluate(() => window.__game.land(-1500, 2300)); // Slottsskogen
  await page.waitForFunction(() => window.__game.ctx.timings['later:material forest-floor'], null, { timeout: 60_000 }).catch(() => {});
  const failed = await page.evaluate(() => window.__game.ctx.stats.later.failed);
  check('a photo for few places comes when one is near', before === 0 && fetched() === 2 && failed === 0, JSON.stringify([before, fetched(), failed]));
  await page.evaluate(() => window.__game.land(0, 0));
  await page.evaluate(() => new Promise((r) => { let n = 0; window.__game.ctx.onUpdate(() => { if (++n === 3) r(); }); }));
  await drawOnce(page);
  await screenshot(page, { path: `${out}/materials.png`, style: '#hud-help { display: none }', timeout: 120_000 }); // the keys fade out later
}

// ---------- 2. Coarse houses far away, seen from the air.
await page.keyboard.press('KeyF');
check('F takes off', await page.evaluate(() => { window.__game.ctx.renderer.setAnimationLoop(null); return window.__game.ctx.mode; }) === 'fly');
await drawing(page, true); // from here on only `picture` draws
/** The game hears of a new size a moment later. Without waiting, section 3 drew nine times as many pixels as it should. */
const size = async (width, height) => {
  await page.setViewportSize({ width, height });
  await page.waitForFunction((w) => window.__game.ctx.renderer.domElement.width === w, width, { polling: 50 });
};
await size(960, 540);
if (part !== 1) {
  const far = await page.evaluate(async () => {
    const { ctx, land } = window.__game, { renderer, scene, camera } = ctx, gl = renderer.getContext();
    // Nothing is drawn while they are made: on CI a picture takes a second, and they get only a part of each frame.
    for (let last = -1, still = 0; still < 100; ctx._update(0.05)) {
      const n = ctx.stats.perf.farModels;
      still = n > 0 && n === last ? still + 1 : 0;
      last = n;
      if (still % 10 === 0) await new Promise((r) => setTimeout(r));
    }
    const settle = () => { for (let i = 0; i < 200; i++) ctx._update(0.05); };
    Object.assign(ctx.fly, { dist: 1500, yaw: 0.3, pitch: 0.2, still: true }); // over the centre
    ctx.fly.target.set(0, 5, 600);
    ctx.fly.place();
    settle();
    const far = scene.getObjectsByProperty('name', 'far version'), shown = far.filter((o) => o.layers.mask);
    const warm = () => { renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); renderer.render(scene, camera); renderer.setScissorTest(false); }; // see 3.
    const corners = (g) => g.index?.count ?? g.attributes.position.count;
    const sum = (list, of) => list.reduce((s, o) => s + corners(of(o)) / 3, 0);
    const out = {
      made: far.length, shown: shown.length, coarse: sum(shown, (o) => o.geometry), full: sum(shown, (o) => o.parent.geometry),
      both: far.filter((o) => o.layers.mask && o.parent.layers.mask).length,
    };
    const picture = () => {
      const px = new Uint8Array(gl.drawingBufferWidth * gl.drawingBufferHeight * 4);
      renderer.render(scene, camera);
      gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, px);
      return px;
    };
    warm();
    const now = picture();
    for (const o of shown) { o.layers.mask = 0; o.parent.layers.mask = 1; }
    const plain = picture();
    let n = 0;
    for (let i = 0; i < now.length; i += 4) if (Math.max(...[0, 1, 2].map((k) => Math.abs(now[i + k] - plain[i + k]))) > 24) n++;
    out.different = n / (now.length / 4);
    // Next to such a house its full model stands there.
    const house = far.find((o) => o.parent.name === 'Rådhuset'), { x, z } = house.parent.position;
    land(x, z);
    settle();
    out.near = [house.layers.mask, house.parent.layers.mask].join();
    // From Guldheden's hill the centre lies in the fog.
    land(30, 3010);
    settle();
    const beyond = far.flatMap((o) => [o, o.parent]).filter((o) => o.layers.mask && o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld).distanceTo(camera.position) - o.geometry.boundingSphere.radius > scene.fog.far + 20);
    out.fogged = beyond.filter((o) => !o.geometry.attributes.aTall).length;
    out.towers = beyond.filter((o) => o.geometry.attributes.aTall).map((o) => o.parent.name);
    // From the river in the centre the hills in the south stand beyond the fog, a little darker than the haze before them.
    Object.assign(ctx.fly, { dist: 200, yaw: 0, pitch: 0.2, still: true });
    land(0, 300);
    settle();
    const ridges = scene.getObjectByName('sky-ridges');
    camera.position.set(0, 120, 300);
    camera.lookAt(400, 100, 2600);
    camera.updateMatrixWorld();
    if (ridges) {
      const hills = picture();
      ridges.visible = false;
      const none = picture();
      let darker = 0, lighter = 0;
      for (let i = 0; i < hills.length; i += 4) {
        const d = hills[i] + hills[i + 1] + hills[i + 2] - none[i] - none[i + 1] - none[i + 2];
        if (d < -12) darker++; else if (d > 12) lighter++;
      }
      ridges.visible = true;
      out.hills = [darker, lighter].map((v) => v / (hills.length / 4));
    }
    return out;
  });
  check('hills beyond the fog stand darker against the sky', far.hills?.[0] > 0.002 && far.hills[1] < far.hills[0] / 10, far.hills ? far.hills.map((v) => `${(v * 100).toFixed(2)}%`).join(' darker, ') + ' lighter' : 'no hills');
  check('houses far away have a coarse version', far.made > 100 && far.shown > 30, `${far.made} made, ${far.shown} in use`);
  check('it has a third of the triangles at most', far.coarse < far.full / 3, `${Math.round(far.coarse)} instead of ${Math.round(far.full)}`);
  check('no house is drawn twice', far.both === 0, `${far.both} are`);
  check('towers stay in view beyond the fog', far.towers.includes('Karlatornet'), far.towers.join(', ') || 'none');
  check('the picture stays the same but for a few edges', far.different < 0.005, `${(far.different * 100).toFixed(3)}% of the pixels differ visibly`);
  check('close by the full model is drawn', far.near === '0,1', far.near);
  check('what the fog hides is not drawn', far.fogged === 0, `${far.fogged} houses are`);
}

// ---------- 3. Bare depth first, seen from the bike.
{
  await size(320, 180); // a wall that shows, shows all over: more pixels only take longer
  const first = await page.evaluate((part) => {
    const { ctx, land, player } = window.__game, { renderer, scene, camera } = ctx, gl = renderer.getContext();
    const size = gl.drawingBufferWidth * gl.drawingBufferHeight * 4;
    const picture = () => {
      const px = new Uint8Array(size);
      renderer.render(scene, camera);
      gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, px);
      return px;
    };
    const marks = [];
    scene.traverse((o) => { if (o.userData.depthFirst && /^landmarks-(buildings|city)/.test(o.parent.name)) marks.push(o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld)); });
    const some = marks.filter((_, i) => i % Math.ceil(marks.length / 12) === 0);
    const out = { places: 0, copies: 0, most: 0, different: [] };
    const places = [{ x: -900, z: 900 }, { x: 900, z: 500 }, { x: 458, z: 746 }, ...some].filter((_, i) => !part || i % 2 === part - 1);
    for (const { x, z } of places) {
      land(x, z);
      player.spawn(player.position.x, player.position.z, Math.atan2(x - player.position.x, z - player.position.z)); // look at it
      for (let i = 0; i < 40; i++) ctx._update(0.05);
      const copies = scene.getObjectsByProperty('name', 'depth-first');
      renderer.setScissorTest(true); // cascades and mirrors may take a frame to follow: one of a single pixel, as nobody looks at it
      renderer.setScissor(0, 0, 1, 1);
      renderer.render(scene, camera);
      renderer.setScissorTest(false);
      const now = picture();
      for (const c of copies) c.visible = false;
      const plain = picture();
      let n = 0;
      for (let i = 0; i < size; i++) if (now[i] !== plain[i]) n++;
      if (n) out.different.push([Math.round(x), Math.round(z), n]);
      out.places++; out.copies += copies.length > 0; out.most = Math.max(out.most, copies.length);
      for (const c of copies) c.visible = true;
    }
    return out;
  }, part);
  check('there are walls to draw first wherever there are houses', first.places > 5 && first.copies === first.places, `${first.copies} of ${first.places} places`);
  check('only what is close by is drawn twice', first.most <= 40, `at most ${first.most} meshes`);
  check('the picture is exactly the same without it', !first.different.length, JSON.stringify(first.different));
}
await finish();
