// (The inside of a function, see workbench.mjs: so not for tests/types.mjs.) A job for the workbench: the city as the game stands, drawn with the code of your worktree. Copy it and change what is in capitals.
//   node scripts/webgpu/job.mjs look.js --root <worktree> --out <folder>
// NEW: the parts to take from your worktree; the others are those of the running game, already filled: that saves half a minute. 'raster' (with buffers) for whatever
// changes shaders or draws, 'casters' (with rays) for what the rays see, 'sky', 'film'. The light is always yours.
const NEW = [], [W, H] = [480, 270], PICTURES = 10, SHOW = ['film'];
const { createRenderer } = await load('index.js'), { hourOf } = await load('stand-in.js'), { look, FILM } = await load('debug.js');
const { ctx } = game, { THREE, scene, camera, renderer } = ctx, { opened, ours } = renderer, { device } = opened;
const parts = { ...ours, film: null }; delete parts.light;
if (NEW.includes('raster')) parts.raster = parts.buffers = null;
if (NEW.includes('casters')) parts.casters = parts.rays = null;
if (NEW.includes('sky')) parts.sky = null;
const cam = camera.clone(); cam.aspect = W / H;
// cam.position.set(X, Y, Z); cam.lookAt(X, Y, Z);
// ctx.sky.setTime(12); ctx.sky.setRain(false);
cam.updateProjectionMatrix(); cam.updateMatrixWorld();
scene.updateMatrixWorld(); scene.onBeforeRender(renderer, scene, cam, null); // as renderer.render does: the game picks what is near enough to draw
const r = await createRenderer(opened, { THREE, assembler: ours.assembler, textures: ours.textures, parts });
const out = device.createTexture({ size: [W, H], format: 'rgba8unorm', usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING });
let last; const t0 = performance.now(), wrong = new Set(), heard = device.onuncapturederror;
device.onuncapturederror = ({ error }) => wrong.add(error.message.slice(0, 900));
const one = async () => { last = r.draw(scene, cam, { width: W, height: H, to: out.createView(), hour: hourOf(ctx, cam) }); await device.queue.onSubmittedWorkDone(); };
const settle = async () => { while (r.busy() && performance.now() - t0 < 60000) { r.rays.update(); await new Promise((f) => { setTimeout(f, 30); }); } };
await one(); await settle(); await one(); await settle();
const t1 = performance.now();
for (let i = 0; i < PICTURES; i++) await one();
const s = last.pictures.views, l = r.light.views, looks = {
  film: [{ light: out.createView() }, 'return textureLoad(light, p, 0).rgb;'],
  colour: [{ colour: s.colour }, 'return pow(textureLoad(colour, p, 0).rgb, vec3f(1.0 / 2.2));'],
  shape: [{ shape: s.shape }, 'return textureLoad(shape, p, 0).xyz * 0.5 + 0.5;'],
  kind: [{ kind: s.kind }, 'return textureLoad(kind, p, 0).rgb;'],
  around: [{ light: l.smoothed[0] }, FILM],
  sun: [{ light: l.smoothed[0] }, 'return vec3f(textureLoad(light, p, 0).a);'],
  mirror: [{ light: l.mirrored }, FILM],
  lit: [{ light: last.lit.createView() }, FILM],
};
for (const k of SHOW) await picture(k, await look(device, looks[k][0], W, H, looks[k][1]));
log(last.drawn, 'drawn', last.over, 'over', Math.round(t1 - t0), 'ms to get ready,', Math.round((performance.now() - t1) / PICTURES), 'ms a picture', JSON.stringify(r.casters.stats));
for (const [k, e] of [...r.raster.failed].slice(0, 12)) log('FAILED', k, String(e).slice(0, 400));
for (const e of wrong) log('WRONG', e);
device.onuncapturederror = heard; r.light.destroy(); r.film.destroy(); out.destroy();
for (const k of ['raster', 'buffers', 'rays', 'sky']) if (r[k] !== ours[k]) r[k].destroy();
return 'ok';
