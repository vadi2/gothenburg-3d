// The pass that draws what is seen through or against the finished light: glass, nets, wires, halos of lamps, spray and rain.
// Each is drawn with its own translated program; a second entry point of ours lights what the program has written down (over.wgsl).
import TEXT from './over.wgsl?raw';
import { DEPTH } from '../layout.js';

const LIGHT = 'rgba16float';
const LAMPS = /glow|lamp|bulb/i, PANES = /glass|pane/i, FLEETING = / rain$/; // sky-rain.js's group

/** A translated program with the entry `over` added: its fragment shader becomes a plain function, and we light the result. */
export function withOver(code) {
  const at = code.indexOf('@fragment\nfn fs(');
  const struct = /struct Pictures \{([\s\S]*?)\n\}/.exec(code);
  if (at < 0 || !struct) throw new Error('over/: a translated program is not of the form that is expected');
  const end = code.indexOf('\n', at + 10), front = code.slice(at, end).includes('frontFacing: bool');
  const names = [...struct[1].matchAll(/@location\((\d)\) (\w+):/g)].map((m) => [+m[1], m[2]]);
  const name = (k) => names.find((n) => n[0] === k)?.[1];
  const inner = code.slice(0, at) + code.slice(at).replace('@fragment\nfn fs(', 'fn over_inner(').replace('@builtin(front_facing) ', '');
  const result = name(1) ? `over_surface(s.${name(0)}, s.${name(1)}, s.${name(2)}, s.${name(3)}, i.gl_Position)` : `over_painted(s.${name(0)}, i.gl_Position)`;
  return `${inner}
@fragment
fn over(i: Varyings${front ? ', @builtin(front_facing) frontFacing: bool' : ''}) -> OverOut {
  let s = over_inner(i${front ? ', frontFacing' : ''});
  return ${result};
}
`;
}

/** The numbers of over.wgsl that depend on the material. */
function lookOf(o, m, glow) {
  const names = `${m.name} ${o.name || o.parent?.name}`;
  const additive = m.blending === 2 || (m.blending === 5 && m.blendDst === 201);
  const premultiplied = m.premultipliedAlpha || (m.blending === 5 && m.blendSrc === 201 && m.blendDst === 205);
  const glass = !additive && PANES.test(names);
  // Brighter than a lit window: halos and points of lamps, and the small flames of bulbs.
  const gain = /lamp-glow|traffic-glow/.test(names) ? 0.4 // the film's glare does it, but far off these halos are all there is of a lamp
    : additive ? (o.isPoints || LAMPS.test(names) ? 3 : 1) : m.isPointsMaterial ? 6 : premultiplied ? 4 : 1;
  return { GLOW: glow, GAIN: gain, GLASS: +glass, PANE: +(glass && !!m.isMeshBasicMaterial), ADDITIVE: +additive, PREMULTIPLIED: +premultiplied, FLEETING: +FLEETING.test(names) };
}

export function createOver(device, { raster, rays, sky }) {
  const F = GPUShaderStage.FRAGMENT, texture = { texture: {} }, stored = { buffer: { type: 'read-only-storage' } };
  // Sky (sky.resources) and rays (rays.resources) in one group: a translated program has taken the other three.
  const layout = device.createBindGroupLayout({ label: 'over', entries: [{ buffer: {} }, { sampler: {} }, texture, texture, texture, stored, stored, stored, stored, stored].map((e, binding) => ({ binding, visibility: F, ...e })) });
  const shared = [sky.wgsl({ group: 3 }), rays.wgsl({ group: 3 }).replace(/@binding\((\d)\)/g, (_, n) => `@binding(${+n + sky.resources.length})`), TEXT].join('\n');
  const modules = new Map(), pipelineLayouts = new Map(), lits = new WeakMap(), variants = new WeakMap();
  let group = null, of = null;

  const target = {
    key: 'over', formats: [LIGHT, LIGHT],
    variant(o, m) { // asked for every draw of every picture
      let v = variants.get(m);
      if (v === undefined) variants.set(m, v = Object.values(lookOf(o, m, 0)).join());
      return v;
    },
    describe(wanted, p, o, m) {
      let module = modules.get(p.id);
      if (!module) modules.set(p.id, module = device.createShaderModule({ label: `${p.name}, over`, code: `${withOver(p.w.code)}\n${shared}` }));
      let whole = pipelineLayouts.get(p.id);
      if (!whole) pipelineLayouts.set(p.id, whole = device.createPipelineLayout({ bindGroupLayouts: [raster.frameLayout, p.objectLayout, p.layout, layout] }));
      const look = lookOf(o, m, sky.glowUnit);
      return {
        ...wanted, layout: whole,
        vertex: { ...wanted.vertex, module },
        fragment: {
          module, entryPoint: 'over', constants: look,
          targets: [
            { format: LIGHT, blend: { color: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' }, alpha: { srcFactor: 'zero', dstFactor: 'one' } } },
            // The motion: taken over where this is what is seen (w = 1 from the shader), and marked by adding 2 to w. Drops only mark, by 128.
            { format: LIGHT, blend: { color: look.FLEETING ? { srcFactor: 'zero', dstFactor: 'one' } : { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha' }, alpha: { srcFactor: 'constant', dstFactor: 'one' } } },
          ],
        },
        depthStencil: { ...wanted.depthStencil, depthWriteEnabled: false },
      };
    },
  };

  return {
    target, // for raster.warm: pipelines made ahead
    /** Draws `list` (listOf().over, sorted far to near) over `lit`, with the depth and the motion of `pictures`. Returns how many draws. */
    draw(encoder, { list, scene, camera, frame, pictures, lit }) {
      if (!list.length) return 0;
      let draw;
      try { draw = raster.prepare(list, scene, camera, target); } catch (err) { raster.fail('over', err); return 0; }
      const traced = rays.bindGroup; // made anew when the buffers of the rays have grown
      if (of !== traced) {
        of = traced;
        group = device.createBindGroup({ label: 'over', layout, entries: [...sky.resources, ...rays.resources].map((resource, binding) => ({ binding, resource })) });
      }
      let view = lits.get(lit);
      if (!view) lits.set(lit, view = lit.createView());
      const pass = encoder.beginRenderPass({
        label: 'over',
        colorAttachments: [view, pictures.views.way].map((v) => ({ view: v, loadOp: 'load', storeOp: 'store' })),
        depthStencilAttachment: { view: pictures.views.depth, depthReadOnly: true },
      });
      pass.setBindGroup(0, frame);
      pass.setBindGroup(3, group);
      pass.setBlendConstant([2, 2, 2, 2]);
      const drawn = draw(pass);
      pass.end();
      return drawn;
    },
  };
}
