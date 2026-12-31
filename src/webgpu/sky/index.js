// The sky of the WebGPU renderer: air, sun, moon, stars, the city's glow and clouds, for any hour the game's clock gives. See docs/webgpu/sky-and-film.md.
import shared from './shared.wgsl?raw';
import publicText from './public.wgsl?raw';
import atmosphere from './atmosphere.wgsl?raw';
import transText from './trans.wgsl?raw';
import multiText from './multi.wgsl?raw';
import viewText from './view.wgsl?raw';
import noiseText from './noise.wgsl?raw';
import cloudText from './clouds.wgsl?raw';
import mergeText from './merge.wgsl?raw';
import aroundText from './around.wgsl?raw';

const SOLAR = [3.7, 3.59, 3.44]; // the sun above the air: with the air's toll a white surface facing a high sun gets radiance about 1
const RG = 6360, RT = 6460;
const UNIFORM = 336, SH_AT = 192;
// Light on level ground from a clear sky and sun, lux, by the sun's height in degrees: for the closed lid and for how bright the hour is.
const LUX = [[-18, 0.002], [-12, 0.02], [-9, 0.35], [-6, 5], [-3, 80], [0, 750], [5, 6000], [10, 14000], [20, 35000], [30, 55000], [46, 80000], [90, 105000]];
// A camera's balance on a dry day by the sun's height: gains for red, green, blue. At night it leaves the lamps warm; round sunset three wavelengths alone make the light in the streets purple (measured there: 1.43, 0.77, 0.80
// at half a degree), and what is left here is a warm grey, then a blue one; before that it is set for the shade, so that the streets are not blue and the sun is golden.
const WHITE = [[-7, 1.01, 0.97, 0.95], [-4.6, 0.84, 1.08, 1.14], [-3, 0.82, 1.09, 1.14], [-1.2, 0.82, 1.15, 1.08], [0.5, 0.8, 1.22, 1.14], [2.4, 0.83, 1.13, 1.14], [4.2, 0.91, 1.07, 1.06], [8, 1, 1.01, 0.98], [12, 1.03, 1, 0.95], [25, 1, 1, 1]];
const BLOCK = 8; // of BLOCK x BLOCK texels of the dome of clouds each picture makes one (clouds.wgsl, merge.wgsl)
/** The how-many-th texel of a block, spread evenly (Bayer's pattern): bits of x and y turned round and woven. */
const spread = (i) => { let x = 0, y = 0; for (let b = 0; b < 3; b++) { const two = (i >> (2 * b)) & 3; x |= ((two ^ (two >> 1)) & 1) << (2 - b); y |= (two & 1) << (2 - b); } return [x, y]; };

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
function lux(el) {
  if (el <= LUX[0][0]) return LUX[0][1];
  for (let i = 1; i < LUX.length; i++) if (el <= LUX[i][0]) { const [e0, a] = LUX[i - 1], [e1, b] = LUX[i]; return a * (b / a) ** ((el - e0) / (e1 - e0)); }
  return LUX.at(-1)[1];
}

function balance(el) {
  const i = WHITE.findIndex(([h]) => h >= el);
  if (i < 1) return (i ? WHITE.at(-1) : WHITE[0]).slice(1);
  const [low, high] = [WHITE[i - 1], WHITE[i]], k = (el - low[0]) / (high[0] - low[0]);
  return [1, 2, 3].map((c) => mix(low[c], high[c], k));
}

/** How much of the sun gets to `h` km above the ground when it stands at cosine mu from overhead: the same air as atmosphere.wgsl. */
export function sunTransmittance(h, mu, haze = 1) {
  const r = RG + h, dip = -Math.sqrt(Math.max(0, 1 - (RG / r) ** 2));
  const seen = smooth(-0.005, 0.005, mu - dip);
  const m = Math.max(mu, dip + 1e-3), d = -r * m + Math.sqrt(Math.max(0, r * r * (m * m - 1) + RT * RT)), N = 64;
  const tau = [0, 0, 0];
  let before = 0;
  for (let i = 1; i <= N; i++) {
    const t = d * (i / N) ** 2, dt = t - before, at = (t + before) / 2;
    before = t;
    const y = Math.max(0, Math.sqrt(at * at + 2 * r * m * at + r * r) - RG);
    const dr = Math.exp(-y / 8), dm = Math.exp(-y / 1.2) * haze, o = Math.max(0, 1 - Math.abs(y - 25) / 15);
    [[5.802e-3, 1.6e-3], [13.558e-3, 1.881e-3], [33.1e-3, 0.085e-3]].forEach(([ray, ozone], c) => { tau[c] += (ray * dr + 4.4e-3 * dm + ozone * o) * dt; });
  }
  return tau.map((v) => Math.exp(-v) * seen);
}

const list = (v) => (Array.isArray(v) || ArrayBuffer.isView(v) ? v : [v.x, v.y, v.z]); // three's vectors will do
const module = (device, label, code) => device.createShaderModule({ label, code });

export async function createSky(device, { level = 'standard' } = {}) {
  const texture = (label, size, format, usage, dimension = '2d') => device.createTexture({ label, size, format, usage, dimension });
  const { TEXTURE_BINDING: T, STORAGE_BINDING: S, RENDER_ATTACHMENT: R } = GPUTextureUsage;
  const tex = {
    trans: texture('sky transmittance', [256, 64], 'rgba16float', T | S),
    multi: texture('sky multiple', [32, 32], 'rgba16float', T | S),
    view: texture('sky view', [192, 108], 'rgba16float', T | S),
    dome: texture('sky dome', [1024, 1024], 'rgba16float', T | R),
    fresh: texture('sky fresh', [128, 128], 'rgba16float', T | S),
    noise: texture('sky noise', [64, 64, 64], 'rgba8unorm', T | S, '3d'),
  };
  const views = Object.fromEntries(Object.entries(tex).map(([k, t]) => [k, t.createView()]));
  const uniform = device.createBuffer({ label: 'sky numbers', size: UNIFORM, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const sh = device.createBuffer({ label: 'sky all round', size: 144, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC });
  const sampler = device.createSampler({ magFilter: 'linear', minFilter: 'linear' });
  const tiled = device.createSampler({ magFilter: 'linear', minFilter: 'linear', addressModeU: 'repeat', addressModeV: 'repeat', addressModeW: 'repeat' });

  const stages = GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT | GPUShaderStage.COMPUTE;
  const layout = device.createBindGroupLayout({
    label: 'sky',
    entries: [
      { binding: 0, visibility: stages, buffer: {} },
      { binding: 1, visibility: stages, sampler: {} },
      { binding: 2, visibility: stages, texture: {} },
      { binding: 3, visibility: stages, texture: {} },
      { binding: 4, visibility: stages, texture: {} },
    ],
  });
  const resources = [{ buffer: uniform }, sampler, views.view, views.dome, views.trans]; // bindings 0.. of wgsl(); for who puts them into a group of its own (over/)
  const bindGroup = device.createBindGroup({ label: 'sky', layout, entries: resources.map((resource, binding) => ({ binding, resource })) });
  const wgsl = ({ group = 0 } = {}) => `${shared}\n${publicText.replaceAll('GROUP', String(group))}`;

  const compute = (label, code, more = {}) => device.createComputePipelineAsync({ label, layout: 'auto', compute: { module: module(device, label, code) }, ...more });
  const outLayout = device.createBindGroupLayout({ entries: [{ binding: 0, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'storage' } }] });
  const merge = module(device, 'sky merge', mergeText);
  const [transP, multiP, viewP, noiseP, cloudP, aroundP, mergeP] = await Promise.all([
    compute('sky transmittance', `${shared}\n${atmosphere}\n${transText}`),
    compute('sky multiple', `${shared}\n${atmosphere}\n${multiText}`),
    compute('sky view', `${shared}\n${atmosphere}\n${viewText}`),
    compute('sky noise', noiseText),
    compute('sky clouds', `${shared}\n${cloudText}`),
    compute('sky all round', `${wgsl({ group: 0 })}\n${aroundText}`, { layout: device.createPipelineLayout({ bindGroupLayouts: [layout, outLayout] }) }),
    device.createRenderPipelineAsync({
      label: 'sky merge', layout: 'auto', vertex: { module: merge },
      fragment: { module: merge, targets: [{ format: 'rgba16float', blend: { color: { srcFactor: 'constant', dstFactor: 'one-minus-constant' }, alpha: { srcFactor: 'constant', dstFactor: 'one-minus-constant' } } }] },
    }),
  ]);

  // The bind groups of our own programs: each takes what its program reads, by binding number.
  const group = (pipeline, index, entries) => device.createBindGroup({
    layout: pipeline.getBindGroupLayout(index),
    entries: Object.entries(entries).map(([binding, r]) => ({ binding: +binding, resource: r === uniform ? { buffer: r } : r })),
  });
  const transG = group(transP, 0, { 0: uniform, 2: views.trans });
  const multiG = group(multiP, 0, { 0: uniform, 1: sampler, 2: views.trans, 3: views.multi });
  const viewG = group(viewP, 0, { 0: uniform, 1: sampler, 2: views.trans, 3: views.multi, 4: views.view });
  const noiseG = group(noiseP, 0, { 0: views.noise });
  const cloudG = group(cloudP, 0, { 0: uniform, 1: sampler, 2: views.view, 3: views.noise, 4: tiled, 5: views.fresh });
  const mergeG = group(mergeP, 0, { 0: views.fresh });
  const outG = device.createBindGroup({ layout: outLayout, entries: [{ binding: 0, resource: { buffer: sh } }] });
  const slice = (i, mask) => {
    const b = device.createBuffer({ size: 16, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
    device.queue.writeBuffer(b, 0, new Uint32Array([...spread(i), mask, 0]));
    return { buffer: b, march: group(cloudP, 1, { 0: { buffer: b } }), put: group(mergeP, 1, { 0: { buffer: b } }) };
  };
  const slices = Array.from({ length: BLOCK * BLOCK }, (_, i) => slice(i, 7));
  const coarse = Array.from({ length: slices.length / 4 }, (_, i) => slice(i, 6)); // the first quarter are the even texels: the whole dome at half its sharpness

  const run = (encoder, pipeline, groups, x, y = 1, z = 1) => {
    const pass = encoder.beginComputePass();
    pass.setPipeline(pipeline);
    groups.forEach((g, i) => pass.setBindGroup(i, g));
    pass.dispatchWorkgroups(x, y, z);
    pass.end();
  };
  const clouds = (encoder, slice, keep) => {
    run(encoder, cloudP, [cloudG, slice.march], 16, 16);
    const pass = encoder.beginRenderPass({ colorAttachments: [{ view: views.dome, loadOp: 'load', storeOp: 'store' }] });
    pass.setPipeline(mergeP);
    pass.setBindGroup(0, mergeG);
    pass.setBindGroup(1, slice.put);
    pass.setBlendConstant([keep, keep, keep, keep]);
    pass.draw(3);
    pass.end();
  };

  const numbers = new Float32Array(SH_AT / 4);
  let frame = 0, built = false, last = null;

  const sky = {
    layout, bindGroup, resources, wgsl, level,
    textures: tex,
    /** Linear light of the sun on a surface facing it, on the ground, after air and haze; the clouds' shade is not in it. */
    sunColour: [0, 0, 0],
    /** The radiance that a glow of 1.0 in the game's materials (a lit window) should have in this renderer. */
    glowUnit: 5e-4,
    /** Times this while it is light, and the lamps too: shops are lit more brightly by day, and an eye used to daylight would not see them otherwise. */
    lit: 1,
    /** A camera's white balance for this light, as gains for film.draw. */
    white: [1, 1, 1],
    /** And its exposure, in stops more. */
    bias: 0,
    /** 0..1: its meter looks at the street rather than at the sky. */
    low: 0,
    /** 0..1: how far its white balance follows the light on what is in view, how much less the sky counts for the meter, and where shade begins to darken: by day, in dry weather. Lower down the sun's height gives it (WHITE). */
    adapt: 0,
    /** 0..1: how far its exposure does: until sunset, in dry weather. */
    shady: 0,
    /** 0..1: how far it spares what would be white: the same, and by day over snow. */
    guard: 0,

    /** Once a picture, before whatever reads the sky. See docs/webgpu/sky-and-film.md. */
    update(encoder, { sunDir: toSun, rain = 0, night = 0, fog = 0, flakes = 0, snow = 0, seconds = 0, camera: eye = [0, 2, 0], moonDir = [-0.35, 0.55, 0.75], drift, end = 0, cover = 1 }) {
      const sunDir = list(toSun), camera = list(eye);
      moonDir = list(moonDir);
      const len = Math.hypot(...sunDir), s = sunDir.map((v) => v / len);
      const moonLen = Math.hypot(...moonDir), moon = moonDir.map((v) => v / moonLen);
      const el = Math.asin(clamp(s[1], -1, 1)) * 180 / Math.PI;
      const dry = (1 - rain) * (1 - fog), golden = (1 - smooth(10, 25, el)) * smooth(0, 10, el) * dry; // the hours before sunset
      const haze = mix(mix(2.4 + golden, 3, rain), 4, fog); // a summer evening is hazier: a horizon nearly white, a golden sun
      const hazeBeta = Math.exp(mix(mix(Math.log(1.1e-4), mix(Math.log(5.5e-4), Math.log(9e-4), flakes), rain), Math.log(0.012), fog)); // one sees 7 km in rain, half as far in falling snow (flakes)
      const hazeHeight = mix(mix(700, 1500, rain), 90, fog);
      const viewR = RG + clamp(camera[1], 2, 2000) / 1000;
      const clearLux = lux(el);
      const unit = clamp((clearLux / 1e5) * 0.5, 5e-5, 1);
      const murk = Math.exp(-fog * hazeBeta * hazeHeight / Math.max(s[1], 0.1)); // the sun through the fog above the eye
      const through = sunTransmittance(0.02, s[1], haze);
      const disc = smooth(-0.3, 0.3, el) * (1 - 0.975 * rain) * murk;
      sky.sunColour = through.map((t, i) => t * SOLAR[i] * disc);
      const aloft = sunTransmittance(1.9, s[1], haze).map((t, i) => t * SOLAR[i]);
      sky.lit = clamp((clearLux / 1.5) ** 0.7, 1, 16);
      const evening = balance(el);
      sky.white = WHITE[0].slice(1).map((late, i) => mix(mix(1, late, night), evening[i], dry));
      sky.bias = 0.35 * golden; // and a little brighter: the shade is most of what one sees then
      sky.low = dry * (1 - smooth(10, 25, el)) * (1 - night); // the meter looks at the street rather than at a sky that is far brighter
      sky.adapt = dry * smooth(8, 20, el) * (1 - night);
      sky.shady = dry * smooth(0, 5, el) * (1 - night);
      sky.guard = Math.max(sky.shady, snow * smooth(0, 5, el) * (1 - night));
      const lid = (clearLux * 0.22 * 9) / (7 * 1e5);
      const lamps = mix(0.3, 1, night), glow = lamps * (1 + 1.6 * snow + 1.5 * fog); // a snowy city throws much more of its light back up, and fog keeps it over the streets
      const away = drift ?? [5.5 * seconds, -2.5 * seconds]; // the wind of sky-cloud-shade.js
      const shade = rain ? 0 : 0.88 * smooth(9, 22, el) * (1 - fog) * cover;
      numbers.set([
        ...s, night,
        ...moon, rain,
        ...camera, seconds,
        ...sky.sunColour, fog,
        ...aloft, unit,
        1.35e-5 * glow, 1.1e-5 * glow, 1.0e-5 * glow, shade, // lit by the city: brown-black overhead, browner to the horizon
        5.4e-5 * glow, 3.6e-5 * glow, 2.4e-5 * glow, viewR,
        0.95 * lid, 0.99 * lid, 1.06 * lid, haze,
        ...away, hazeBeta, hazeHeight,
        end, frame % 1021, cover, snow,
        ...SOLAR, sky.lit,
        ...sky.white.map((now, i) => (sky.lit * WHITE[0][i + 1]) / now), 0,
      ]);
      device.queue.writeBuffer(uniform, 0, numbers);

      const jumped = !last || Math.hypot(s[0] - last.s[0], s[1] - last.s[1], s[2] - last.s[2]) > 0.01 || Math.abs(rain - last.rain) > 0.1 || Math.abs(fog - last.fog) > 0.1 || Math.abs(snow - last.snow) > 0.1
        || Math.hypot(camera[0] - last.camera[0], camera[1] - last.camera[1], camera[2] - last.camera[2]) > 60 || Math.abs(cover - last.cover) > 0.1;
      if (!built) run(encoder, noiseP, [noiseG], 16, 16, 16);
      const hazeChanged = !built || Math.abs(haze - last.haze) > 0.02;
      if (hazeChanged) {
        run(encoder, transP, [transG], 32, 8);
        run(encoder, multiP, [multiG], 4, 4);
      }
      const viewChanged = hazeChanged || jumped || Math.abs(el - last.el) > 0.03 || Math.abs(viewR - last.viewR) > 0.02 || s[0] !== last.s[0] || Math.abs(unit / last.unit - 1) > 0.01;
      if (viewChanged) run(encoder, viewP, [viewG], 24, 14);
      if (jumped) { for (const part of coarse) clouds(encoder, part, 1); } // the whole dome at once, sharp within the next 64 pictures
      else clouds(encoder, slices[frame % slices.length], 0.65);
      if (jumped || frame % 8 === 0) {
        run(encoder, aroundP, [bindGroup, outG], 1);
        encoder.copyBufferToBuffer(sh, 0, uniform, SH_AT, 144);
      }
      built = true;
      frame++;
      // The view table holds what it was made with: remember that, not what has drifted since.
      last = { s, rain, fog, snow, camera: [...camera], cover, haze: hazeChanged ? haze : last.haze, el: viewChanged ? el : last.el, viewR: viewChanged ? viewR : last.viewR, unit: viewChanged ? unit : last.unit };
    },

    destroy() {
      for (const t of Object.values(tex)) t.destroy();
      uniform.destroy(); sh.destroy();
      for (const s of [...slices, ...coarse]) s.buffer.destroy();
    },
  };
  return sky;
}
