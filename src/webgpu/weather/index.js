// Weather in the WebGPU renderer: changes that come over a few seconds, snow that lies (snow.wgsl, tracks.js), the light round lamps in thick air (mist.wgsl)
// and falling snow (flakes.wgsl). Fog itself and the grey sky are sky/'s; wet streets and rain come with the game's own shaders. docs/webgpu/weather.md.
import { DEPTH, frameWGSL } from '../layout.js';
import COMMON from '../light/common.wgsl?raw';
import LAMPS from '../light/lamps.wgsl?raw';
import SNOW from './snow.wgsl?raw';
import MIST from './mist.wgsl?raw';
import PUT from './put.wgsl?raw';
import FLAKES from './flakes.wgsl?raw';
import { createTracks } from './tracks.js';

const TAKES = { rain: 4, fog: 6, snow: 5, lies: 12 }; // s from nothing to all of it
const FLAKE_COUNT = { low: 9000, standard: 21000, high: 36000 };
const LIGHT = 'rgba16float';

/** How much the ground rises per m to x and z under the bike; no more than a steep street does, for beside a bridge or a wall it falls away. */
function slopeAt(at, ground) {
  if (!at || !ground) return [0, 0];
  const { x, y, z } = at, high = (dx, dz) => ground.heightAt(x + dx, z + dz, y);
  return [high(0.6, 0) - high(-0.6, 0), high(0, 0.6) - high(0, -0.6)].map((rise) => Math.max(-0.35, Math.min(0.35, rise / 1.2)));
}

/** rays: createRays(), sky: createSky(), light: createLight() (its lamps). */
export async function createWeather(device, { frameLayout, rays, sky, light, level = 'standard' }) {
  const C = GPUShaderStage.COMPUTE, V = GPUShaderStage.VERTEX, F = GPUShaderStage.FRAGMENT;
  const module = (label, code) => device.createShaderModule({ label, code });
  const layoutOf = (label, entries) => device.createBindGroupLayout({ label, entries: entries.map(([binding, visibility, what]) => ({ binding, visibility, ...what })) });
  const picture = { texture: { sampleType: 'unfilterable-float' } }, depthPicture = { texture: { sampleType: 'depth' } }, read = { buffer: { type: 'read-only-storage' } }, uniform = { buffer: {} };
  const out = (format) => ({ storageTexture: { format } });
  const lampText = (first) => `${LAMPS}\n@group(1) @binding(${first}) var<storage, read> lamps_u: Lamps;\n@group(1) @binding(${first + 1}) var<storage, read> lamps_list: array<Lamp>;\n`;

  const snowLayout = layoutOf('snow', [[0, C, picture], [1, C, picture], [2, C, picture], [3, C, picture], [4, C, depthPicture], [5, C, out(LIGHT)], [6, C, out(LIGHT)], [7, C, out('rgba8unorm')], [8, C, uniform], [9, C, read], [10, C, read]]);
  const mistLayout = layoutOf('mist', [[0, C, depthPicture], [1, C, out(LIGHT)], [2, C, read], [3, C, read], [4, C, uniform]]);
  const flakeLayout = layoutOf('flakes', [[0, V, uniform], [1, V, read], [2, V, read]]);
  const pipelineLayout = (...bindGroupLayouts) => device.createPipelineLayout({ bindGroupLayouts });
  const putModule = module('mist put', PUT), flakeModule = module('flakes', `${frameWGSL(0)}${COMMON}${sky.wgsl({ group: 2 })}${lampText(1)}${FLAKES}`);
  const add = { srcFactor: 'one', dstFactor: 'one' }, over = { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' }, keep = { srcFactor: 'zero', dstFactor: 'one' };
  const [snowP, mistP, putP, flakeP] = await Promise.all([
    device.createComputePipelineAsync({ label: 'snow', layout: pipelineLayout(frameLayout, snowLayout, rays.layout), compute: { module: module('snow', `${frameWGSL(0)}${COMMON}${rays.wgsl({ group: 2 })}${SNOW}`) } }),
    device.createComputePipelineAsync({ label: 'mist', layout: pipelineLayout(frameLayout, mistLayout, sky.layout), compute: { module: module('mist', `${frameWGSL(0)}${COMMON}${sky.wgsl({ group: 2 })}${lampText(2)}${MIST}`) } }),
    device.createRenderPipelineAsync({ label: 'mist put', layout: 'auto', vertex: { module: putModule }, fragment: { module: putModule, targets: [{ format: LIGHT, blend: { color: add, alpha: keep } }] } }),
    device.createRenderPipelineAsync({
      label: 'flakes', layout: pipelineLayout(frameLayout, flakeLayout, sky.layout),
      vertex: { module: flakeModule },
      fragment: { module: flakeModule, targets: [{ format: LIGHT, blend: { color: over, alpha: keep } }, { format: LIGHT, blend: { color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha' }, alpha: { srcFactor: 'constant', dstFactor: 'one' } } }] },
      depthStencil: { format: DEPTH, depthCompare: 'greater', depthWriteEnabled: false },
    }),
  ]);
  const buffer = (label, size) => device.createBuffer({ label, size, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const snowNumbers = buffer('snow', 32), mistNumbers = buffer('mist', 16), flakeNumbers = buffer('flakes', 32);
  const smooth = device.createSampler({ magFilter: 'linear', minFilter: 'linear' });
  const tracks = createTracks(device);
  const texture = (label, width, height, format) => device.createTexture({ label, size: [width, height], format, usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.STORAGE_BINDING });

  let white = null, fogged = null, flakeGroup = null, now = null;
  const was = [0, 0, 0], moving = [0, 0, 0];
  function snowRoom(pictures) {
    if (white?.of === pictures) return white;
    white?.textures.forEach((t) => t.destroy());
    const { width, height, views: s } = pictures;
    const textures = [texture('snow colour', width, height, LIGHT), texture('snow shape', width, height, LIGHT), texture('snow kind', width, height, 'rgba8unorm')];
    const [colour, shape, kind] = textures.map((t) => t.createView());
    const group = device.createBindGroup({ label: 'snow', layout: snowLayout, entries: [s.colour, s.shape, s.kind, s.way, s.depth, colour, shape, kind, { buffer: snowNumbers }, ...tracks.buffers.map((b) => ({ buffer: b }))].map((resource, binding) => ({ binding, resource })) });
    // (the light keeps its pictures for this object: the same one as long as the sizes are)
    return (white = { of: pictures, textures, group, out: { width, height, textures: pictures.textures, views: { ...s, colour, shape, kind } } });
  }
  function mistRoom(pictures, lampsVersion) {
    if (fogged?.of === pictures && fogged.lamps === lampsVersion) return fogged;
    fogged?.texture.destroy();
    const half = texture('mist', Math.ceil(pictures.width / 2), Math.ceil(pictures.height / 2), LIGHT), view = half.createView();
    const [grid, list] = light.lamps.buffers;
    return (fogged = {
      of: pictures, lamps: lampsVersion, texture: half,
      group: device.createBindGroup({ label: 'mist', layout: mistLayout, entries: [pictures.views.depth, view, { buffer: grid }, { buffer: list }, { buffer: mistNumbers }].map((resource, binding) => ({ binding, resource })) }),
      put: device.createBindGroup({ layout: putP.getBindGroupLayout(0), entries: [view, smooth].map((resource, binding) => ({ binding, resource })) }),
    });
  }

  return {
    tracks,
    /** hour: see stand-in.js (hour.weather); dt: s. Returns { rain, fog, snow, lies, skyRain, skyFog, bias } as they are now. */
    ease(hour, dt) {
      const goal = hour.weather ?? { rain: hour.rain, fog: hour.fog ?? 0, snow: 0, lies: 0 };
      if (!now) now = { rain: goal.rain, fog: goal.fog, snow: goal.snow, lies: goal.lies };
      for (const k in TAKES) { const step = Math.max(0, dt) / TAKES[k]; now[k] += Math.min(step, Math.max(-step, goal[k] - now[k])); }
      // Snow falls from a closed, grey sky and thickens the air a little; it is not wet.
      now.skyRain = Math.max(now.rain, now.snow);
      now.skyFog = Math.max(now.fog, 0.08 * now.snow);
      // A camera is opened up for snow and for bright fog, or both would come out grey.
      now.bias = (0.9 - 0.74 * hour.night) * now.lies + (0.35 - 0.21 * hour.night) * now.fog;
      now.rider = goal.rider; now.ground = goal.ground;
      return now;
    },
    /** Snow on the surface pictures: returns the pictures for the light (the same object as long as nothing changes), or `pictures` when none lies. */
    lie(encoder, pictures, frame, camera) {
      if (!(now.lies > 0)) { if (white) { white.textures.forEach((t) => t.destroy()); white = null; } return pictures; }
      tracks.update(now.ground, camera);
      const r = snowRoom(pictures), rider = now.rider;
      device.queue.writeBuffer(snowNumbers, 0, new Float32Array([rider?.x ?? 0, rider?.y ?? 0, rider?.z ?? 0, rider ? 1 : 0, now.lies, 0, ...slopeAt(rider, now.ground)]));
      const pass = encoder.beginComputePass({ label: 'snow' });
      pass.setPipeline(snowP); pass.setBindGroup(0, frame); pass.setBindGroup(1, r.group); pass.setBindGroup(2, rays.bindGroup);
      pass.dispatchWorkgroups(Math.ceil(pictures.width / 8), Math.ceil(pictures.height / 8));
      pass.end();
      return r.out;
    },
    /** After the light: the glow round lamps, onto `lit`. lamps: 0..1, are they on. */
    mist(encoder, { pictures, frame, lit, lamps }) {
      const sigma = 0.011 * now.fog + 0.0035 * now.snow + 0.0012 * now.rain;
      if (!(sigma > 2e-4) || !(lamps > 0)) return;
      const r = mistRoom(pictures, light.lamps.version);
      device.queue.writeBuffer(mistNumbers, 0, new Float32Array([sigma, 150, 0, 0]));
      const pass = encoder.beginComputePass({ label: 'mist' });
      pass.setPipeline(mistP); pass.setBindGroup(0, frame); pass.setBindGroup(1, r.group); pass.setBindGroup(2, sky.bindGroup);
      pass.dispatchWorkgroups(Math.ceil(r.texture.width / 8), Math.ceil(r.texture.height / 8));
      pass.end();
      const put = encoder.beginRenderPass({ label: 'mist put', colorAttachments: [{ view: lit.createView(), loadOp: 'load', storeOp: 'store' }] });
      put.setPipeline(putP); put.setBindGroup(0, r.put); put.draw(3); put.end();
    },
    /** Last: the flakes, onto `lit`. */
    fall(encoder, { pictures, frame, lit, camera, dt, seconds }) {
      const at = camera.position, step = Math.max(dt, 1e-3);
      [at.x, at.y, at.z].forEach((v, k) => { const speed = (v - was[k]) / step; moving[k] = Math.abs(speed) < 60 ? moving[k] + (speed - moving[k]) * Math.min(1, step * 8) : 0; was[k] = v; });
      const count = Math.round(FLAKE_COUNT[level] * now.snow);
      if (!count) return;
      const [grid, list] = light.lamps.buffers;
      if (flakeGroup?.lamps !== light.lamps.version) flakeGroup = { lamps: light.lamps.version, group: device.createBindGroup({ label: 'flakes', layout: flakeLayout, entries: [{ buffer: flakeNumbers }, { buffer: grid }, { buffer: list }].map((resource, binding) => ({ binding, resource })) }) };
      device.queue.writeBuffer(flakeNumbers, 0, new Float32Array([...moving, seconds % 3600, 0.55, -0.25, dt, count]));
      const pass = encoder.beginRenderPass({
        label: 'flakes',
        colorAttachments: [lit.createView(), pictures.views.way].map((view) => ({ view, loadOp: 'load', storeOp: 'store' })),
        depthStencilAttachment: { view: pictures.views.depth, depthReadOnly: true },
      });
      pass.setPipeline(flakeP); pass.setBindGroup(0, frame); pass.setBindGroup(1, flakeGroup.group); pass.setBindGroup(2, sky.bindGroup);
      pass.setBlendConstant([2, 2, 2, 2]);
      pass.draw(6, count);
      pass.end();
    },
    destroy() { tracks.destroy(); white?.textures.forEach((t) => t.destroy()); fogged?.texture.destroy(); snowNumbers.destroy(); mistNumbers.destroy(); flakeNumbers.destroy(); },
  };
}
