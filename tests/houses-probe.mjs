import { drawing, startUndrawn } from './lib/frames.mjs';
import { finish, page } from './lib/quality-page.mjs';
page.on('console', (m) => { if (m.text().startsWith('@@')) console.log(m.text()); });
await startUndrawn(page);
await page.goto(`${page.base}/?ride&x=0&z=0&t=13&quality=standard&only=environment,terrain,buildings,landmarks-buildings,landmarks-city,landmarks-river,sky-ridges`);
await page.waitForFunction(() => window.__game?.ready, null, { timeout: 180_000 });
await page.keyboard.press('KeyF');
await page.evaluate(() => { window.__game.ctx.renderer.setAnimationLoop(null); });
await drawing(page, true);
await page.setViewportSize({ width: 480, height: 270 });

await page.evaluate(() => {
  const { ctx, land } = window.__game, { THREE, renderer, scene, camera } = ctx, gl = renderer.getContext(), px = new Uint8Array(4);
  const log = (...a) => console.log('@@ ' + a.join(' '));
  const time = () => { const t = performance.now(); renderer.render(scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return Math.round(performance.now() - t); };
  land(0, 0);
  for (let i = 0; i < 40; i++) ctx._update(0.05);
  log('torg', time(), time());
  renderer.shadowMap.autoUpdate = false;
  const all = [];
  scene.traverseVisible((o) => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.layers.test(camera.layers)) all.push(o); });
  const masks = new Map(all.map((o) => [o, o.layers.mask]));
  const only = (set) => { for (const o of all) o.layers.mask = set.has(o) ? masks.get(o) : 0; return time(); };
  only(new Set()); log('nothing', only(new Set()));
  const list = [], t0 = Date.now();
  for (const o of all) { if (Date.now() - t0 > 90_000) break; const ms = only(new Set([o])); if (renderer.info.render.calls) list.push([ms, o]); }
  list.sort((a, b) => b[0] - a[0]);
  const box = new THREE.Box3(), size = new THREE.Vector3();
  const tell = ([ms, o]) => { const path = []; for (let p = o; p; p = p.parent) path.push(p.name || p.type); const m = [o.material].flat()[0]; o.geometry.boundingSphere ?? (o.geometry.boundingSphere = new THREE.Sphere()); const c = o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld);
    log(ms, 'ms', path.slice(0, 3).join('<'), String(m.customProgramCacheKey?.()).slice(0, 40), 'vertices', o.geometry.attributes.position?.count, 'triangles', (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3, 'distance', Math.round(c.distanceTo(camera.position)), 'radius', Math.round(o.geometry.boundingSphere.radius), 'groups', o.geometry.groups.length, 'side', m.side); };
  list.slice(0, 14).forEach(tell); log('...'); list.slice(-5).forEach(tell); log('sum', list.reduce((s, [m]) => s + m, 0), 'of', list.length);
  const o = list[0][1], set = new Set([o]), m0 = o.material;
  const variant = (name, on, off) => { on(); only(set); log('variant', name, only(set)); off(); };
  variant('as it is', () => {}, () => {});
  variant('basic', () => { o.material = new THREE.MeshBasicMaterial(); }, () => { o.material = m0; });
  variant('lambert', () => { o.material = new THREE.MeshLambertMaterial(); }, () => { o.material = m0; });
  variant('no shadows received', () => { o.receiveShadow = false; [m0].flat()[0].needsUpdate = true; }, () => { o.receiveShadow = true; [m0].flat()[0].needsUpdate = true; });
  variant('lambert no shadows', () => { o.receiveShadow = false; o.material = new THREE.MeshLambertMaterial(); }, () => { o.receiveShadow = true; o.material = m0; });
  const fog = scene.fog; variant('lambert no fog', () => { scene.fog = null; o.material = new THREE.MeshLambertMaterial(); }, () => { scene.fog = fog; o.material = m0; });
  const old = new THREE.Vector4(); renderer.getScissor(old);
  variant('scissor 1 pixel', () => { renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); }, () => { renderer.setScissorTest(false); renderer.setScissor(old); });
  for (const [k, v] of masks) k.layers.mask = v;
  window.__loop = async (ms) => { const t = Date.now(); let n = 0; while (Date.now() - t < ms) { time(); n++; await new Promise((r) => setTimeout(r)); } return n; };
});
// Where the processor is meanwhile.
const { execSync, spawn } = await import('node:child_process');
const sh = (c) => { try { return execSync(c, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1e9 }); } catch (e) { return 'failed: ' + String(e.stderr ?? e).slice(0, 300); } };
if (process.env.PERF) {
  const loop = page.evaluate(() => window.__loop(45_000));
  await new Promise((r) => setTimeout(r, 12_000));
  console.log(sh(`sudo ${process.env.PERF} record -a -e cpu-clock -F 499 -o /tmp/perf.data -- sleep 8`));
  console.log(sh(`sudo ${process.env.PERF} report -i /tmp/perf.data --sort comm,dso --stdio 2>/dev/null | grep -v '^#' | head -12`));
  require2(sh(`sudo ${process.env.PERF} script -i /tmp/perf.data -F pid,ip 2>/dev/null`));
  console.log('frames', await loop);
}
function require2(text) {
  const n = new Map();
  for (const l of text.split('\n')) { const k = l.trim().replace(/\s+/g, ' '); if (k) n.set(k, (n.get(k) ?? 0) + 1); }
  const top = [...n].sort((a, b) => b[1] - a[1]);
  console.log('samples', top.reduce((s, [, c]) => s + c, 0), 'places', top.length);
  for (const [k, c] of top.slice(0, 25)) console.log(c, k);
  for (const [k] of top.slice(0, 3)) {
    const [pid, ip] = k.split(' ');
    console.log(`== around ${ip}\n` + sh(`sudo python3 -c "
import sys
f=open('/proc/${pid}/mem','rb',0); f.seek(0x${ip}-160); open('/tmp/code.bin','wb').write(f.read(260))
" && objdump -D -b binary -m i386:x86-64 --adjust-vma=$(python3 -c "print(hex(0x${ip}-160))") /tmp/code.bin | tail -n +8 | cut -c1-120; sudo grep -E "xp" /proc/${pid}/maps | head -0`));
  }
}
await finish();
