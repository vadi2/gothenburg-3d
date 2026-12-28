// three.js' textures on the graphics card. Sent at the first draw that needs them, and again when their version says so.
// Some textures of the game never exist as a whole in memory: they are put together on the card, strip by strip (core/upload-canvas.js) or layer by layer
// (core/materials.js), with renderer.copyTextureToTexture(). `copy` takes the place of that.
import MIPS from './mips.wgsl?raw';

const KIND = { 1009: '8', 1015: '32f', 1016: '16f', 1012: '16u', 1014: '32u', 1010: '8s' }; // three's names for the type of number
const CHANNELS = { 1023: 4, 1028: 1, 1030: 2, 1026: 1 };                                 // RGBA, Red, RG, depth
const WRAP = { 1000: 'repeat', 1001: 'clamp-to-edge', 1002: 'mirror-repeat' };
const NEAREST = 1003, NEAREST_MIPS = [1003, 1004, 1005], NEAREST_BETWEEN = [1004, 1007]; // 1004 nearest-mip-nearest, 1005 nearest-mip-linear, 1007 linear-mip-nearest, 1008 all linear

function formatOf(t) {
  const n = CHANNELS[t.format] ?? 4, kind = KIND[t.type] ?? '8', c = ['', 'r', 'rg', '', 'rgba'][n];
  if (kind === '32f') return `${c}32float`;
  if (kind === '16f') return `${c}16float`;
  if (kind === '8s') return `${c}8snorm`;
  return `${c}8unorm${t.colorSpace === 'srgb' && n === 4 ? '-srgb' : ''}`;
}
const wantsMips = (t) => ![NEAREST, 1006].includes(t.minFilter);
const levels = (w, h) => Math.floor(Math.log2(Math.max(w, h, 1))) + 1;

export function createTextures(device, features) {
  const kept = new WeakMap(), all = new Set(), samplers = new Map(), shrinkers = new Map();
  let bytes = 0, freed = 0;
  const count = (e) => { let b = 0; for (let l = 0; l < e.mips; l++) b += Math.max(1, e.width >> l) * Math.max(1, e.height >> l) * e.layers * e.wide; return b; };
  const U = GPUTextureUsage;

  function room(t, width, height, layers, dimension, format, mips) {
    const wide = (format.includes('32') ? 4 : format.includes('16') ? 2 : 1) * (format.startsWith('rgba') ? 4 : format.startsWith('rg') ? 2 : 1);
    const texture = device.createTexture({ label: t?.name || 'texture', size: [width, height, layers], format, mipLevelCount: mips, usage: U.TEXTURE_BINDING | U.COPY_DST | U.COPY_SRC | (/32float|snorm/.test(format) ? 0 : U.RENDER_ATTACHMENT) });
    const e = { texture, view: texture.createView({ dimension }), width, height, layers, dimension, format, mips, wide, version: -1 };
    bytes += e.size = count(e); all.add(e);
    return e;
  }
  const none = {};
  for (const [dimension, layers] of [['2d', 1], ['2d-array', 1], ['cube', 6], ['3d', 1]]) {
    const texture = device.createTexture({ size: [1, 1, layers], format: 'rgba8unorm', dimension: dimension === '3d' ? '3d' : '2d', usage: U.TEXTURE_BINDING | U.COPY_DST });
    none[dimension] = { texture, view: texture.createView({ dimension }) };
  }

  /** The smaller copies for the distance, each from the one above it. */
  function shrink(e) {
    if (e.mips < 2 || !(e.texture.usage & U.RENDER_ATTACHMENT)) return;
    let s = shrinkers.get(e.format);
    if (!s) {
      const module = device.createShaderModule({ code: MIPS });
      shrinkers.set(e.format, s = { pipeline: device.createRenderPipeline({ layout: 'auto', vertex: { module }, fragment: { module, targets: [{ format: e.format }] } }), sampler: device.createSampler({ minFilter: 'linear' }) });
    }
    const work = device.createCommandEncoder();
    for (let layer = 0; layer < e.layers; layer++) for (let l = 1; l < e.mips; l++) {
      const view = (level) => e.texture.createView({ dimension: '2d', baseMipLevel: level, mipLevelCount: 1, baseArrayLayer: layer, arrayLayerCount: 1 });
      const pass = work.beginRenderPass({ colorAttachments: [{ view: view(l), loadOp: 'clear', storeOp: 'store' }] });
      pass.setPipeline(s.pipeline);
      pass.setBindGroup(0, device.createBindGroup({ layout: s.pipeline.getBindGroupLayout(0), entries: [{ binding: 0, resource: view(l - 1) }, { binding: 1, resource: s.sampler }] }));
      pass.draw(3); pass.end();
    }
    device.queue.submit([work.finish()]);
  }

  /** Numbers in memory; flip: the last row first. */
  function write(to, { data, width, height, depth = 1 }, flip) {
    const n = data.length / (width * height * depth), row = width * n;
    if (flip) { const turned = new data.constructor(data.length); for (let r = 0; r < height; r++) turned.set(data.subarray(r * row, (r + 1) * row), (height - 1 - r) * row); data = turned; }
    device.queue.writeTexture(to, data, { bytesPerRow: row * data.BYTES_PER_ELEMENT, rowsPerImage: height }, [width, height, depth]);
  }

  let told = false;
  /** What the browser has drawn or decoded, straight from there. It may refuse that at once, with an error (a canvas that it keeps on the card in a way WebGPU cannot read): then through memory, which takes longer. */
  function take(e, to, source, flipY, premultipliedAlpha, width, height) {
    try { device.queue.copyExternalImageToTexture({ source, flipY }, { ...to, premultipliedAlpha }, [width, height]); } catch (err) {
      if (!told) { told = true; console.warn('[webgpu] pictures go to the card through memory:', err.message); }
      try {
        if (!e.format.startsWith('rgba8unorm')) throw new Error(`no way for ${e.format}`);
        const paper = new OffscreenCanvas(width, height).getContext('2d', { willReadFrequently: true });
        paper.drawImage(source, 0, 0);
        const { data } = paper.getImageData(0, 0, width, height);
        if (premultipliedAlpha) for (let i = 0; i < data.length; i++) if (i % 4 < 3) data[i] = data[i] * data[i | 3] / 255;
        write(to, { data, width, height }, flipY);
      } catch (why) { console.error(`[webgpu] the picture ${e.texture.label} is missing:`, why); }
    }
  }

  /** One picture into one layer and level: numbers in memory, or something that the browser has drawn or decoded. */
  function send(e, t, image, layer, level = 0, x = 0, y = 0) {
    const { width, height } = image;
    if (!width || !height) return;
    const to = { texture: e.texture, mipLevel: level, origin: [x, y, layer] };
    if (image.data) write(to, { data: image.data, width, height, depth: image.depth || 1 }, t.flipY);
    else if (image instanceof HTMLElement || image instanceof ImageBitmap || image instanceof OffscreenCanvas) { // else it is only a size, and will be filled in otherwise
      if (image instanceof HTMLImageElement && !image.complete) return;
      // As WebGL does: a decoded picture (ImageBitmap) is never turned over here.
      take(e, to, image, t.flipY && !(image instanceof ImageBitmap), t.premultiplyAlpha, width, height);
    }
  }

  function fill(t, e) {
    const { image } = t;
    if (t.isCubeTexture) image.forEach((side, k) => send(e, t, side.isDataTexture ? side.image : side, k));
    else if (t.mipmaps?.length && !t.isRenderTargetTexture) { t.mipmaps.forEach((m, l) => send(e, t, m, 0, l)); return; }
    else send(e, t, image, 0);
    if (e.mips > 1) shrink(e);
  }

  /** Makes room for a texture and sends it if there is something to send yet. */
  function upload(t) {
    let e = kept.get(t);
    const first = Array.isArray(t.image) ? t.image[0]?.image ?? t.image[0] : t.image;
    if (!first?.width || t.isRenderTargetTexture || t.isDepthTexture || t.isFramebufferTexture) return e ?? null;
    const width = first.width, height = first.height, layers = t.isCubeTexture ? 6 : t.isDataArrayTexture ? first.depth : 1, format = formatOf(t);
    const mips = t.mipmaps?.length || (wantsMips(t) && t.generateMipmaps && !/32float|snorm/.test(format) ? levels(width, height) : 1);
    if (e && (e.width !== width || e.height !== height || e.layers !== layers || e.format !== format || e.mips !== mips)) { free(e); e = null; }
    if (!e) {
      e = room(t, width, height, layers, t.isCubeTexture ? 'cube' : t.isDataArrayTexture ? '2d-array' : '2d', format, mips);
      kept.set(t, e);
      t.addEventListener('dispose', function gone() { t.removeEventListener('dispose', gone); const own = kept.get(t); if (own) { free(own); kept.delete(t); } });
    }
    if (t.source.dataReady !== false) fill(t, e);
    e.version = t.version;
    return e;
  }
  function free(e) { bytes -= e.size; all.delete(e); e.texture.destroy(); freed++; }

  return {
    /** The view of a texture for a shader that wants `dimension`; one empty pixel until there is something. */
    view(t, dimension) {
      let e = t && kept.get(t);
      if (t?.isTexture && (!e || (e.version !== t.version && !e.ours))) e = upload(t);
      return e && e.dimension === dimension ? e.view : none[dimension].view;
    },
    sampler(t) {
      const mips = t && wantsMips(t), soft = (f) => (NEAREST_MIPS.includes(f) ? 'nearest' : 'linear');
      const d = !t ? {} : {
        addressModeU: WRAP[t.wrapS], addressModeV: WRAP[t.wrapT], magFilter: t.magFilter === NEAREST ? 'nearest' : 'linear', minFilter: soft(t.minFilter),
        mipmapFilter: mips && !NEAREST_BETWEEN.includes(t.minFilter) ? 'linear' : 'nearest', maxAnisotropy: 1,
      };
      if (/32float/.test(kept.get(t)?.format ?? '') && !features.has('float32-filterable')) d.magFilter = d.minFilter = d.mipmapFilter = 'nearest';
      if (d.magFilter === 'linear' && d.minFilter === 'linear' && d.mipmapFilter === 'linear') d.maxAnisotropy = Math.max(1, Math.min(16, t.anisotropy || 1));
      const key = JSON.stringify(d);
      let s = samplers.get(key); if (!s) samplers.set(key, s = device.createSampler(d));
      return s;
    },
    /** For renderer.initTexture(). */
    upload,
    /** For renderer.copyTextureToTexture(): all of `from` into `to`, at x, y and layer z. */
    copy(from, to, at) {
      const e = kept.get(to) ?? upload(to);
      if (!e) return;
      send(e, from, from.image, at?.z ?? 0, 0, at?.x ?? 0, at?.y ?? 0);
      if (to.generateMipmaps && to.mipmapsAutoUpdate !== false) shrink(e);
    },
    /** A texture that this renderer draws itself, in place of one of three's render targets. */
    adopt(t, texture, dimension = '2d') { kept.set(t, { texture, view: texture.createView({ dimension }), dimension, format: texture.format, ours: true }); },
    /** Rises when a texture goes: whoever still has its view must ask again before the next picture. */
    get freed() { return freed; },
    get bytes() { return bytes; }, get count() { return all.size; },
    destroy() { for (const e of all) e.texture.destroy(); all.clear(); },
  };
}
