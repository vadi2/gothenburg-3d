// The one picture that a feature makes for itself and that is needed here: the ground from straight above, for the colour, place and height of grass
// (features/terrain-grass.js). It is asked for once, so its programs cannot come later (`now`). Drawn with our own shaders into the textures that stand for three's render target.
import { DEPTH } from './layout.js';

const FLIP = /* wgsl */`
@group(0) @binding(0) var ours: texture_depth_2d;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f { return vec4f(vec2f(f32((i << 1u) & 2u), f32(i & 2u)) * 2.0 - 1.0, 0.0, 1.0); }
@fragment fn fs(@builtin(position) p: vec4f) -> @location(0) vec4f { return vec4f(1.0 - textureLoad(ours, vec2i(p.xy), 0), 0.0, 0.0, 1.0); }`; // three's depth: 0 near, 1 far

export function createGround(device, { THREE, raster, textures, listOf }) {
  const made = new WeakMap(), clip = new THREE.Matrix4(), black = new THREE.Color(0, 0, 0), up = new THREE.Vector3(0, 1, 0);
  let flip = null, eye = null;
  const formats = ['rgba16float'];
  function room(target) {
    let t = made.get(target);
    if (t) return t;
    const { width, height } = target, usage = GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING, size = [width, height];
    t = { colour: device.createTexture({ label: 'ground', size, format: formats[0], usage }), turned: device.createTexture({ label: 'ground depth', size, format: 'r32float', usage }), depth: device.createTexture({ size, format: DEPTH, usage }) };
    made.set(target, t);
    textures.adopt(target.texture, t.colour); textures.adopt(target.depthTexture, t.turned);
    return t;
  }
  return function draw(target, scene, camera, clear) {
    const t = room(target), { width, height } = target;
    eye ??= raster.frameOf('ground');
    const projection = camera.projectionMatrix.clone(); // rows from the bottom, as in WebGL: whoever reads this texture counts on it
    for (const k of [1, 5, 9, 13]) projection.elements[k] *= -1;
    clip.multiplyMatrices(projection, camera.matrixWorldInverse);
    raster.writeFrame(eye, {
      projection, view: camera.matrixWorldInverse, clipNow: clip, clipWas: clip, inverse: clip.clone().invert(), position: camera.position, size: [width, height], shake: [0, 0, 0, 0], orthographic: true,
      sun: { direction: up, color: black }, hemisphere: { direction: up, skyColor: black, groundColor: black }, ambient: black, exposure: 1,
    });
    const encoder = device.createCommandEncoder(), draws = raster.prepare(listOf(scene, camera).surface, scene, camera, { key: 'ground', formats, mirrored: true, now: true });
    const how = { loadOp: clear ? 'clear' : 'load', storeOp: 'store' };
    const pass = encoder.beginRenderPass({ label: 'ground', colorAttachments: [{ view: t.colour.createView(), ...how, clearValue: [0, 0, 0, 1] }], depthStencilAttachment: { view: t.depth.createView(), depthLoadOp: how.loadOp, depthStoreOp: 'store', depthClearValue: 0 } });
    pass.setBindGroup(0, eye.group); draws(pass); pass.end();
    if (!flip) { const module = device.createShaderModule({ code: FLIP }); flip = device.createRenderPipeline({ layout: 'auto', vertex: { module }, fragment: { module, targets: [{ format: 'r32float' }] } }); }
    const turn = encoder.beginRenderPass({ colorAttachments: [{ view: t.turned.createView(), loadOp: 'clear', storeOp: 'store' }] });
    turn.setPipeline(flip); turn.setBindGroup(0, device.createBindGroup({ layout: flip.getBindGroupLayout(0), entries: [{ binding: 0, resource: t.depth.createView() }] })); turn.draw(3); turn.end();
    device.queue.submit([encoder.finish()]);
  };
}
