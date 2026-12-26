// A job for the workbench: rides and draws, as the game does, picture after picture; shows the last one. Copy it and change what is in capitals. See look.js.
const NEW = [], [W, H] = [480, 270], SHARE = 1, START = [420, 662], TO = [383, 614], SECONDS = 0.4, HOUR = 12, RAIN = false;
const { createRenderer } = await load('index.js'), { hourOf } = await load('stand-in.js'), { ctx } = game, { THREE, scene, camera, renderer, player } = ctx, { opened, ours } = renderer, { device } = opened;
const parts = { ...ours, film: null }; delete parts.light;
if (NEW.includes('raster')) parts.raster = parts.buffers = null;
if (NEW.includes('casters')) parts.casters = parts.rays = null;
if (NEW.includes('sky')) parts.sky = null;
const r = await createRenderer(opened, { THREE, assembler: ours.assembler, textures: ours.textures, parts });
const out = device.createTexture({ size: [W, H], format: 'rgba8unorm', usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING }), { look } = await load('debug.js');
ctx.sky.setTime(HOUR); ctx.sky.setRain(RAIN);
ctx.mode = 'ride'; player.spawn(...START, Math.atan2(TO[0] - START[0], TO[1] - START[1])); player.autopilot = { throttle: 1 };
for (let i = 0; i < 60; i++) ctx._update(1 / 30); // up to speed, and what is built near the rider
camera.aspect = W / H; camera.updateProjectionMatrix();
const step = (dt) => {
  ctx._update(dt); scene.updateMatrixWorld(); camera.updateMatrixWorld(); scene.onBeforeRender(renderer, scene, camera, null);
  const t = performance.now(), d = r.draw(scene, camera, { width: W, height: H, share: SHARE, dt, to: out.createView(), hour: hourOf(ctx) }); scene.onAfterRender(renderer, scene, camera);
  return [performance.now() - t, d];
};
step(1e-3); for (const t0 = performance.now(); r.busy() && performance.now() - t0 < 60000;) { r.rays.update(); await new Promise((f) => { setTimeout(f, 30); }); }
const took = []; let last;
for (let i = 0; i < SECONDS * 30; i++) { const [ms, d] = step(1 / 30); took.push(ms); last = d; await device.queue.onSubmittedWorkDone(); }
await picture('ride', await look(device, { light: out.createView() }, W, H, 'return textureLoad(light, p, 0).rgb;'));
took.sort((a, b) => a - b);
log(last.drawn, 'drawn', last.over, 'over; ms of the page: middle', took[took.length >> 1].toFixed(1), 'longest', took.at(-1).toFixed(1), JSON.stringify(r.casters.stats));
player.autopilot = null; r.light.destroy(); r.film.destroy(); out.destroy();
for (const k of ['raster', 'buffers', 'rays', 'sky']) if (r[k] !== ours[k]) r[k].destroy();
return game.errors;
