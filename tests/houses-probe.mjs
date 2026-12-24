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

await page.evaluate(([w, n]) => { window.__which = w; window.__most = n; }, [Number(process.env.WHICH ?? 0), Number(process.env.MOST ?? 99)]);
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

  const big = [all.filter((o) => String(o.material.customProgramCacheKey?.()) === 'gothenburg-facade').map((o) => [only(new Set([o])), o]).sort((a, b) => b[0] - a[0])[0],
    all.filter((o) => String(o.material.customProgramCacheKey?.()) === 'landmark-surface').map((o) => [only(new Set([o])), o]).sort((a, b) => b[0] - a[0])[0]];
  const V = {
    'as it is': '', 'pow': '#define pow(a, b) (a)', 'exp': '#define exp(a) (a)', 'textureLod': '#define textureLod(a, b, c) vec4(0.5)', 'textureGrad': '#define textureGrad(a, b, c, d) vec4(0.5)',
    'sin cos': '#define sin(a) (a)\n#define cos(a) (a)', 'log2': '#define log2(a) (a)', 'atan': '#define atan(a, b) (a)', 'smoothstep': '#define smoothstep(a, b, c) clamp((c) - (a), 0.0, 1.0)', 'dFdx dFdy': '#define dFdx(a) ((a) * 0.01)\n#define dFdy(a) ((a) * 0.01)',
    'fwidth': '#define fwidth(a) ((a) * 0.01)', 'normalize': '#define normalize(a) (a)', 'texture': '#define texture(a, b) vec4(0.5)', 'fract floor': '#define fract(a) (a)\n#define floor(a) (a)', 'mod': '#define mod(a, b) (a)', 'texelFetch': '#define texelFetch(a, b, c) vec4(0.5)', 'sqrt length': '#define length(a) dot(a, a)', 'exp2 inversesqrt': '#define exp2(a) (a)',
  };
  for (const [ms, o] of big.slice(window.__which, window.__which + 1)) {
    log('MESH', ms, o.name || o.parent.name);
    const m0 = o.material, set = new Set([o]);
    for (const [name, def] of Object.entries(V).slice(0, window.__most)) {
      const m = m0.clone(); m.defines = { ...m0.defines }; m.shadowSide = m0.shadowSide;
      m.onBeforeCompile = (s, r) => { m0.onBeforeCompile(s, r); s.fragmentShader = def + '\n' + s.fragmentShader; };
      m.customProgramCacheKey = () => 'probe ' + name + m0.customProgramCacheKey();
      o.material = m; only(set); const ms = Math.min(only(set), only(set));
      log('  without', name, ms, m.program || true ? (gl.getError() || '') : '');
    }
    o.material = m0;
  }
  for (const [k, v] of masks) k.layers.mask = v;
  window.__loop = async (ms) => { const t = Date.now(); let n = 0; while (Date.now() - t < ms) { time(); n++; await new Promise((r) => setTimeout(r)); } return n; };
});
// Where the processor is meanwhile.
const { execSync, spawn } = await import('node:child_process');
const sh = (c) => { try { return execSync(c, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1e9 }); } catch (e) { return 'failed: ' + String(e.stderr ?? e).slice(0, 300); } };

if (process.env.GDB) {
  const loop = page.evaluate(() => window.__loop(40_000));
  await new Promise((r) => setTimeout(r, 12_000));
  const pid = sh('ps -eo pcpu,pid,args | grep type=gpu-process | grep -v grep | sort -rn | head -1').trim().split(/\s+/)[1];
  console.log('gpu process', pid);
  const n = new Map();
  for (let i = 0; i < 14; i++) {
    const text = sh(`sudo gdb -p ${pid} -batch -nx -ex 'thread apply all -q x/3i $pc' 2>/dev/null | grep -A2 '^=>'`);
    for (const one of text.split('=>').slice(1)) { const k = one.replace(/0x[0-9a-f]{8,}/g, '').replace(/\s+/g, ' ').slice(0, 170); if (!/syscall|futex|cancellation|epoll|poll\+/.test(k)) n.set(k, (n.get(k) ?? 0) + 1); }
  }
  [...n].sort((a, b) => b[1] - a[1]).slice(0, 40).forEach(([k, c]) => console.log(c, k));
  console.log('frames', await loop);
}
await finish();
