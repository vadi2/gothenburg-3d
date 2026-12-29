// The light of one picture, from its surface pictures (surface.js), the rays (rays/) and the sky (sky/): sun, light from all round, mirrors. In the order in
// which it is made: trace.wgsl (few rays, much noise), gather.wgsl (with the pictures before), smooth.wgsl (with the neighbours), the same for the mirrors (mirror.wgsl, mirror-smooth.wgsl), finish.wgsl (times the surface).
import { frameWGSL } from '../layout.js';
import COMMON from './common.wgsl?raw';
import TRACE from './trace.wgsl?raw';
import GATHER from './gather.wgsl?raw';
import SMOOTH from './smooth.wgsl?raw';
import MIRROR from './mirror.wgsl?raw';
import MIRROR_SMOOTH from './mirror-smooth.wgsl?raw';
import FINISH from './finish.wgsl?raw';
import { createLamps } from './lamps.js';
import { createCount, PASSES } from '../rays/count.js';

const LIGHT = 'rgba16float';
const ROUNDS = [1, 2, 4, 8, 16], MIRROR_ROUNDS = 3;

/** frameLayout: group 0. rays: createRays(), sky: createSky(). counted: see rays/count.js. */
export async function createLight(device, { frameLayout, rays, sky, counted = false }) {
  const lamps = createLamps(device), count = counted ? createCount(device) : null, C = GPUShaderStage.COMPUTE, common = frameWGSL(0) + COMMON;
  const layoutOf = (label, kinds) => device.createBindGroupLayout({ label, entries: kinds.map((k, binding) => ({ binding, visibility: C, ...(k === 'counts' ? { buffer: { type: 'storage' } } : k === 'list' ? { buffer: { type: 'read-only-storage' } } : k === 'out' ? { storageTexture: { format: LIGHT } } : { texture: { sampleType: k === 'depth' ? 'depth' : 'unfilterable-float' } }) })) });
  const make = (label, code, layouts, constants, entryPoint = 'main', module = device.createShaderModule({ label, code })) => device.createComputePipelineAsync({ label, layout: device.createPipelineLayout({ bindGroupLayouts: layouts }), compute: { module, entryPoint, constants } });
  const layouts = {
    trace: layoutOf('trace', ['in', 'in', 'in', 'depth', 'in', 'out', 'out', 'out', 'list', 'list', ...(count ? ['counts'] : [])]),
    gather: layoutOf('gather', ['in', 'in', 'depth', 'in', 'in', 'in', 'in', 'in', 'out', 'out', 'out']),
    smooth: layoutOf('smooth', ['in', 'in', 'in', 'out']),
    mirror: layoutOf('mirror', ['in', 'in', 'in', 'in', 'depth', 'in', 'in', 'in', 'out']),
    mirrorSmooth: layoutOf('mirror smooth', ['in', 'in', 'in', 'out']),
    finish: layoutOf('finish', ['in', 'in', 'in', 'in', 'depth', 'in', 'in', 'out', 'out', 'list', 'list', 'counts']),
  };
  const roundLayout = device.createBindGroupLayout({ entries: [{ binding: 0, visibility: C, buffer: {} }] });
  const walk = rays.wgsl({ group: 3 }), rayCode = common + sky.wgsl({ group: 2 }) + (count?.wgsl(walk, 1, 10) ?? walk) + lamps.wgsl(1, 8) + TRACE, rayModule = device.createShaderModule({ label: 'rays', code: rayCode });
  const finishCode = common + sky.wgsl({ group: 2 }) + lamps.wgsl(1, 9) + FINISH, finishModule = device.createShaderModule({ label: 'finish', code: finishCode });
  const [sun, allRound, mirrors, gather, smooth, mirror, mirrorSmooth, finish, weigh] = await Promise.all([
    ...PASSES.map((name, i) => make(`rays: ${name}`, rayCode, [frameLayout, layouts.trace, sky.layout, rays.layout], { ...(name === 'sun' ? {} : { GLOW: sky.glowUnit }), ...(count && { RAYS_PASS: i }) }, name, rayModule)),
    make('gather', common + GATHER, [frameLayout, layouts.gather]),
    make('smooth', common + SMOOTH, [frameLayout, layouts.smooth, roundLayout]),
    make('mirror', common + MIRROR, [frameLayout, layouts.mirror]),
    make('mirror smooth', common + MIRROR_SMOOTH, [frameLayout, layouts.mirrorSmooth, roundLayout]),
    make('finish', finishCode, [frameLayout, layouts.finish, sky.layout], { GLOW: sky.glowUnit }, 'main', finishModule),
    make('weigh the light', finishCode, [frameLayout, layouts.finish, sky.layout], {}, 'weigh', finishModule),
  ]);
  const rounds = ROUNDS.map((step, i) => {
    const buffer = device.createBuffer({ size: 16, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
    const data = new DataView(new ArrayBuffer(16)); data.setInt32(0, step, true); data.setUint32(4, i ? 0 : 1, true); data.setFloat32(8, 0.6 ** i, true);
    device.queue.writeBuffer(buffer, 0, data);
    return { buffer, group: device.createBindGroup({ layout: roundLayout, entries: [{ binding: 0, resource: { buffer } }] }) };
  });

  const fallen = device.createBuffer({ label: 'light that falls', size: 24, usage: GPUBufferUsage.STORAGE });
  let made = null, kept = null, turn = 0, anew = false;
  /** The light's own pictures and what they are called. */
  function pictures(surface) {
    const { width, height } = surface, textures = [];
    const picture = (label) => { const t = device.createTexture({ label, size: [width, height], format: LIGHT, usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.COPY_SRC | GPUTextureUsage.RENDER_ATTACHMENT }); textures.push(t); return t.createView(); };
    const pair = (label) => [picture(`${label} 0`), picture(`${label} 1`)];
    const v = { around: picture('around'), sunny: picture('sunny'), mirrored: picture('mirrored'), lit: picture('lit'), kept: pair('lit without air'), aroundKept: pair('around kept'), sunnyKept: pair('sunny kept'), surfaceKept: pair('surface kept'), smoothed: pair('smoothed'), mirrorKept: pair('mirror kept'), mirrorSmoothed: pair('mirror smoothed') };
    return { of: surface.textures, textures, views: v, lit: textures[3] };
  }
  /** The groups for these surface pictures. When snow begins to lie only the views change: what has been gathered stays. */
  function room(surface) {
    if (made?.surface === surface && made.lamps === lamps.version) return made;
    if (kept?.of !== surface.textures) { kept?.textures.forEach((t) => t.destroy()); kept = pictures(surface); }
    const { width, height, views: s } = surface, { textures, views: v, lit } = kept, bind = (name, views) => device.createBindGroup({ label: name, layout: layouts[name], entries: views.map((resource, binding) => ({ binding, resource })) }), list = lamps.buffers.map((buffer) => ({ buffer }));
    const groups = [0, 1].map((now) => {
      const was = 1 - now;
      return {
        trace: bind('trace', [s.colour, s.shape, s.kind, s.depth, v.kept[was], v.around, v.sunny, v.mirrored, ...list, ...(count ? [{ buffer: count.buffer }] : [])]),
        gather: bind('gather', [s.shape, s.way, s.depth, v.around, v.sunny, v.aroundKept[was], v.sunnyKept[was], v.surfaceKept[was], v.aroundKept[now], v.sunnyKept[now], v.surfaceKept[now]]),
        smooth: ROUNDS.map((_, i) => bind('smooth', [v.surfaceKept[now], i ? v.smoothed[1 - (i & 1)] : v.aroundKept[now], v.sunnyKept[now], v.smoothed[i & 1]])),
        mirror: bind('mirror', [v.surfaceKept[now], v.surfaceKept[was], s.kind, s.way, s.depth, v.mirrored, v.mirrorKept[was], v.aroundKept[now], v.mirrorKept[now]]),
        mirrorSmooth: ROUNDS.slice(0, MIRROR_ROUNDS).map((_, i) => bind('mirrorSmooth', [v.surfaceKept[now], s.kind, i ? v.mirrorSmoothed[1 - (i & 1)] : v.mirrorKept[now], v.mirrorSmoothed[i & 1]])),
        finish: bind('finish', [s.colour, s.shape, s.kind, s.glow, s.depth, v.smoothed[(ROUNDS.length - 1) & 1], v.mirrorSmoothed[(MIRROR_ROUNDS - 1) & 1], v.lit, v.kept[now], ...list, { buffer: fallen }]),
      };
    });
    return (made = { surface, lamps: lamps.version, textures, lit, views: v, groups, x: Math.ceil(width / 8), y: Math.ceil(height / 8) });
  }

  return {
    /** Fills and returns the picture of the light. frame: group 0 of this picture; street, on, moving: see lamps.js. */
    draw(encoder, surface, frame, { street, on = 0, moving } = {}) {
      lamps.update(street, on, moving);
      const r = room(surface), g = r.groups[turn ^= 1];
      if (anew) encoder.beginRenderPass({ label: 'forget', colorAttachments: [...r.views.surfaceKept, ...r.views.kept].map((view) => ({ view, loadOp: 'clear', storeOp: 'store' })) }).end();
      anew = false;
      const pass = (x, y, label, pipeline, ...groups) => {
        const p = encoder.beginComputePass({ label });
        p.setPipeline(pipeline); p.setBindGroup(0, frame); groups.forEach((group, i) => p.setBindGroup(i + 1, group));
        p.dispatchWorkgroups(x, y); p.end();
      };
      const run = (...all) => pass(r.x, r.y, ...all);
      run('rays: sun', sun, g.trace, sky.bindGroup, rays.bindGroup);
      pass(Math.ceil(r.x / 2), r.y, 'rays: all round', allRound, g.trace, sky.bindGroup, rays.bindGroup);
      run('rays: mirrors', mirrors, g.trace, sky.bindGroup, rays.bindGroup);
      run('gather', gather, g.gather);
      rounds.forEach(({ group }, i) => run(`smooth ${i}`, smooth, g.smooth[i], group));
      run('mirror', mirror, g.mirror);
      g.mirrorSmooth.forEach((group, i) => run(`mirror smooth ${i}`, mirrorSmooth, group, rounds[i].group));
      run('finish', finish, g.finish, sky.bindGroup);
      pass(20, 12, 'weigh the light', weigh, g.finish, sky.bindGroup);
      return r.lit;
    },
    /** What was gathered before does not hold any more. Every step asks `surface kept` first whether a pixel has a past; `kept` is what bounces and mirrors see on the screen. */
    forget() { anew = true; },
    /** What light falls on what is in view, for film.draw, which empties it. */
    fallen,
    /** The lamps' grid and list, for weather/. */
    lamps,
    /** Of the rays' steps, if they are counted (rays/count.js), else null. */
    count,
    /** To look at while building: the views of all steps. */
    get views() { return made?.views; },
    destroy() { lamps.destroy(); fallen.destroy(); count?.destroy(); made?.textures.forEach((t) => t.destroy()); rounds.forEach(({ buffer }) => buffer.destroy()); made = null; },
  };
}
