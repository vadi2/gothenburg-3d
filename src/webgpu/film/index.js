// From linear light to the screen: exposure, smoothing over time with the step up in size, glare, tone curve. See docs/webgpu/sky-and-film.md.
import meterText from './meter.wgsl?raw';
import taaText from './taa.wgsl?raw';
import bloomText from './bloom.wgsl?raw';
import showText from './show.wgsl?raw';

const halton = (i, base) => { let f = 1, r = 0; while (i > 0) { f /= base; r += f * (i % base); i = Math.floor(i / base); } return r; };
/** The shake of picture `number`, in pixels of the light picture, x right and y down: the whole picture is moved by this much (see FRAME.gShake). */
export function shake(number) {
  const i = (number % 32) + 1;
  return [halton(i, 2) - 0.5, halton(i, 3) - 0.5];
}

export async function createFilm(device, { format, level = 'standard' } = {}) {
  const module = (label, code) => device.createShaderModule({ label, code });
  const meterM = module('film meter', meterText), bloomM = module('film bloom', bloomText), showM = module('film show', showText);
  const C = GPUShaderStage.COMPUTE;
  const taaLayout = device.createBindGroupLayout({
    label: 'film taa',
    entries: [
      { binding: 0, visibility: C, buffer: {} },
      { binding: 1, visibility: C, texture: {} },
      { binding: 2, visibility: C, texture: { sampleType: 'depth' } },
      { binding: 3, visibility: C, texture: {} },
      { binding: 4, visibility: C, texture: {} },
      { binding: 5, visibility: C, sampler: {} },
      { binding: 6, visibility: C, sampler: { type: 'non-filtering' } },
      { binding: 7, visibility: C, buffer: { type: 'read-only-storage' } },
      { binding: 8, visibility: C, storageTexture: { access: 'write-only', format: 'rgba16float' } },
    ],
  });
  const compute = (label, m, entryPoint, layout = 'auto') => device.createComputePipelineAsync({ label, layout, compute: { module: m, entryPoint } });
  const [collectP, settleP, taaP, firstP, downP, upP, showP] = await Promise.all([
    compute('film collect', meterM, 'collect'),
    compute('film settle', meterM, 'settle'),
    compute('film taa', module('film taa', taaText), 'main', device.createPipelineLayout({ bindGroupLayouts: [taaLayout] })),
    compute('film bloom first', bloomM, 'first'),
    compute('film bloom down', bloomM, 'down'),
    compute('film bloom up', bloomM, 'up'),
    device.createRenderPipelineAsync({
      label: 'film show', layout: 'auto', vertex: { module: showM },
      fragment: { module: showM, targets: [{ format }], constants: { encode: format.endsWith('-srgb') ? 0 : 1 } },
    }),
  ]);

  const uniform = device.createBuffer({ label: 'film numbers', size: 192, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const bins = device.createBuffer({ size: 512, usage: GPUBufferUsage.STORAGE });
  const meter = device.createBuffer({ label: 'film meter', size: 16, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC });
  const smooth = device.createSampler({ magFilter: 'linear', minFilter: 'linear' });
  const sharp = device.createSampler();
  const numbers = new Float32Array(48);

  let size = null, history, down, up, count = 0, frame = 0, before = null;
  const make = (label, w, h) => device.createTexture({ label, size: [w, h], format: 'rgba16float', usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.COPY_SRC });
  function free() { for (const t of [...history ?? [], ...down ?? [], ...up ?? []]) t.destroy(); }
  function resize(width, height) {
    free();
    size = [width, height];
    history = [make('film history 0', width, height), make('film history 1', width, height)];
    const levels = Math.max(2, Math.min(6, Math.floor(Math.log2(Math.min(width, height))) - 2));
    down = []; up = [];
    for (let i = 0; i < levels; i++) {
      const w = Math.max(1, width >> (i + 1)), h = Math.max(1, height >> (i + 1));
      down.push(make(`film glare down ${i}`, w, h));
      if (i < levels - 1) up.push(make(`film glare up ${i}`, w, h));
    }
    count = 0;
  }

  const bind = (pipeline, entries) => device.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries: entries.map(([binding, resource]) => ({ binding, resource })) });
  const run = (encoder, pipeline, group, x, y = 1) => {
    const pass = encoder.beginComputePass({ label: pipeline.label });
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, group);
    pass.dispatchWorkgroups(x, y);
    pass.end();
  };
  const over = (encoder, pipeline, group, t) => run(encoder, pipeline, group, Math.ceil(t.width / 8), Math.ceil(t.height / 8));

  return {
    level, shake,
    /** { now, was, average (log2 of the radiance) } as floats: for tests and for whoever wants to know the exposure. */
    meter,
    /**
     * light: rgba16float texture, linear radiance; depth: depth32float texture (near 1, far 0); way: the motion picture of SURFACE; all three of one size,
     * the canvas's or down to half of it. to: the canvas' view, width and height its size. shake: what FRAME.gShake.xy held for this picture
     * (without it, shake(n) for the n-th call is assumed). inverse, clipWas: clip -> city and city -> clip of the picture before (both as
     * FRAME's gInverse and gClipWas), so that the sky keeps still when the camera turns. bias: exposure in stops. white: white balance gains (sky.white). low: 0..1, the meter looks at the street rather than at the sky (sky.low). hurry: the eye follows at once.
     */
    draw(encoder, { light, depth, way, to, width, height, seconds = 0, night = 0, shake: jitter, inverse, clipWas, bias = 0, white = [1, 1, 1], low = 0, hurry = false }) {
      if (!size || size[0] !== width || size[1] !== height) resize(width, height);
      const dt = before === null || seconds === before ? 1 / 60 : Math.min(1, Math.max(0, seconds - before));
      before = seconds;
      numbers.set([light.width, light.height, width, height, ...(jitter ?? shake(frame)), hurry ? 1 : dt, count, night, frame % 1024, bias, inverse && clipWas ? 1 : 0]);
      if (inverse && clipWas) { numbers.set(clipWas, 12); numbers.set(inverse, 28); }
      numbers.set(white, 44); numbers[47] = low;
      device.queue.writeBuffer(uniform, 0, numbers);

      const lightView = light.createView(), next = history[frame & 1], prev = history[1 - (frame & 1)];
      run(encoder, collectP, bind(collectP, [[0, { buffer: uniform }], [1, lightView], [2, { buffer: bins }]]), 20, 12);
      run(encoder, settleP, bind(settleP, [[0, { buffer: uniform }], [2, { buffer: bins }], [3, { buffer: meter }]]), 1);
      const taaGroup = device.createBindGroup({
        layout: taaLayout,
        entries: [{ buffer: uniform }, lightView, depth.createView(), way.createView(), prev.createView(), smooth, sharp, { buffer: meter }, next.createView()].map((resource, binding) => ({ binding, resource })),
      });
      over(encoder, taaP, taaGroup, next);

      over(encoder, firstP, bind(firstP, [[0, next.createView()], [1, smooth], [2, down[0].createView()]]), down[0]);
      for (let i = 1; i < down.length; i++) over(encoder, downP, bind(downP, [[0, down[i - 1].createView()], [1, smooth], [2, down[i].createView()]]), down[i]);
      for (let i = up.length - 1; i >= 0; i--) {
        const coarse = i === up.length - 1 ? down[i + 1] : up[i + 1];
        over(encoder, upP, bind(upP, [[0, coarse.createView()], [1, smooth], [2, up[i].createView()], [3, down[i].createView()]]), up[i]);
      }

      const pass = encoder.beginRenderPass({ label: 'film show', colorAttachments: [{ view: to, loadOp: 'clear', storeOp: 'store' }] });
      pass.setPipeline(showP);
      pass.setBindGroup(0, bind(showP, [[0, { buffer: uniform }], [1, next.createView()], [2, up[0].createView()], [3, smooth]]));
      pass.draw(3);
      pass.end();
      count = Math.min(count + 1, 1000);
      frame++;
    },

    /** Forget the past: after a jump of the camera. */
    reset() { count = 0; before = null; },
    destroy() { free(); uniform.destroy(); bins.destroy(); meter.destroy(); size = null; },
  };
}
