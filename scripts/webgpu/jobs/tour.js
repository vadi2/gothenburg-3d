// A job for the workbench: one picture each of several places, from the air or from the bike. Copy it and change what is in capitals. See look.js.
// PLACES: [name, x, height, z, towards x, height, z] a camera of its own, or [name, x, z, towards x, z] as one rides there. HOUR, RAIN: for all of them.
const NEW = [], [W, H] = [480, 270], PICTURES = 8, HOUR = 12, RAIN = false, PLACES = [['air', 700, 150, 1100, 300, 10, 300], ['quay', -420, 60, -500, 0]];
const { createRenderer } = await load('index.js'), { hourOf } = await load('stand-in.js'), { look } = await load('debug.js');
const { ctx } = game, { THREE, scene, camera, renderer, player } = ctx, { opened, ours } = renderer, { device } = opened;
const parts = { ...ours, film: null }; delete parts.light;
if (NEW.includes('raster')) parts.raster = parts.buffers = null;
if (NEW.includes('casters')) parts.casters = parts.rays = null;
if (NEW.includes('sky')) parts.sky = null;
const r = await createRenderer(opened, { THREE, assembler: ours.assembler, textures: ours.textures, parts });
const out = device.createTexture({ size: [W, H], format: 'rgba8unorm', usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING });
const wrong = new Set(), heard = device.onuncapturederror; device.onuncapturederror = ({ error }) => wrong.add(error.message.slice(0, 900));
ctx.sky.setTime(HOUR); ctx.sky.setRain(RAIN);
for (const [name, ...p] of PLACES) {
  if (p.length === 4) { ctx.mode = 'ride'; player.model.visible = true; player.spawn(p[0], p[1], Math.atan2(p[2] - p[0], p[3] - p[1])); } else { ctx.mode = 'fly'; player.model.visible = false; player.position.set(p[0], ctx.heightAt(p[0], p[2]), p[2]); camera.position.set(p[0], p[1], p[2]); camera.lookAt(p[3], p[4], p[5]); camera.updateMatrixWorld(); } // the trees and more are chosen by the game's own camera
  for (let i = 0; i < 60; i++) ctx._update(1 / 30);
  const cam = camera.clone(); cam.aspect = W / H;
  if (p.length === 6) { cam.position.set(p[0], p[1], p[2]); cam.lookAt(p[3], p[4], p[5]); }
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  scene.updateMatrixWorld(); scene.onBeforeRender(renderer, scene, cam, null);
  let last; const t0 = performance.now();
  const one = async () => { last = r.draw(scene, cam, { width: W, height: H, to: out.createView(), hour: hourOf(ctx, cam) }); await device.queue.onSubmittedWorkDone(); };
  const settle = async () => { for (const t = performance.now(); r.busy() && performance.now() - t < 40000;) { r.rays.update(); await new Promise((f) => { setTimeout(f, 30); }); } };
  await one(); await settle(); await one(); await settle();
  const t1 = performance.now();
  for (let i = 0; i < PICTURES; i++) await one();
  await picture(name, await look(device, { light: out.createView() }, W, H, 'return textureLoad(light, p, 0).rgb;'));
  scene.onAfterRender(renderer, scene, cam);
  log(name, last.drawn, 'drawn', last.over, 'over', JSON.stringify(last.counts ?? {}), Math.round(t1 - t0), 'ms to get ready', JSON.stringify(r.casters.stats));
}
for (const [k, e] of [...r.raster.failed].slice(0, 12)) log('FAILED', k, String(e).slice(0, 400));
for (const e of wrong) log('WRONG', e);
device.onuncapturederror = heard; r.light.destroy(); r.film.destroy(); out.destroy();
for (const k of ['raster', 'buffers', 'rays', 'sky']) if (r[k] !== ours[k]) r[k].destroy();
return game.errors;
