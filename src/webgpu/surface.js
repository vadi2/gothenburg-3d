// The pictures that a surface is written into (layout.js: SURFACE) and their depth, at the size of the drawing.
import { DEPTH, SURFACE } from './layout.js';

export function createSurface(device) {
  let now = null;
  const formats = SURFACE.map((s) => s.format);
  return {
    target: { key: 'surface', formats },
    /** { views: { colour, shape, kind, glow, way, depth }, width, height } */
    size(width, height) {
      if (now?.width === width && now.height === height) return now;
      now?.textures.forEach((t) => t.destroy());
      const usage = GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_SRC, views = {}, textures = [];
      for (const { name, format } of [...SURFACE, { name: 'depth', format: DEPTH }]) {
        const t = device.createTexture({ label: name, size: [width, height], format, usage });
        textures.push(t); views[name] = t.createView();
      }
      return (now = { width, height, views, textures });
    },
    /** Opens the pass that draws into them. */
    pass(encoder) {
      return encoder.beginRenderPass({
        label: 'surface',
        colorAttachments: SURFACE.map(({ name }) => ({ view: now.views[name], loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 0] })),
        depthStencilAttachment: { view: now.views.depth, depthLoadOp: 'clear', depthStoreOp: 'store', depthClearValue: 0 },
      });
    },
    destroy() { now?.textures.forEach((t) => t.destroy()); now = null; },
  };
}
