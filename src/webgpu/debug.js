// Pictures of what lies on the graphics card, to look at while building this renderer. Not part of the game.
/** views: { name: GPUTextureView }; code: WGSL that gives a vec3f (0..1, as shown on a screen) from `p` (vec2i). depth views are named depth. Returns a data URL. */
export async function look(device, views, width, height, code) {
  const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
  const context = canvas.getContext('webgpu'), names = Object.keys(views);
  context.configure({ device, format: 'rgba8unorm', alphaMode: 'opaque' });
  const module = device.createShaderModule({ code: `
${names.map((n, i) => `@group(0) @binding(${i}) var ${n}: ${n === 'depth' ? 'texture_depth_2d' : 'texture_2d<f32>'};`).join('\n')}
fn at(p: vec2i) -> vec3f { ${code} }
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f { return vec4f(vec2f(f32((i << 1u) & 2u), f32(i & 2u)) * 2.0 - 1.0, 0.0, 1.0); }
@fragment fn fs(@builtin(position) c: vec4f) -> @location(0) vec4f { return vec4f(at(vec2i(c.xy)), 1.0); }` });
  const layout = device.createBindGroupLayout({ entries: names.map((n, binding) => ({ binding, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: n === 'depth' ? 'depth' : 'unfilterable-float' } })) });
  const pipeline = await device.createRenderPipelineAsync({ layout: device.createPipelineLayout({ bindGroupLayouts: [layout] }), vertex: { module }, fragment: { module, targets: [{ format: 'rgba8unorm' }] } });
  const encoder = device.createCommandEncoder(), pass = encoder.beginRenderPass({ colorAttachments: [{ view: context.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store' }] });
  pass.setPipeline(pipeline); pass.setBindGroup(0, device.createBindGroup({ layout, entries: names.map((n, binding) => ({ binding, resource: views[n] })) })); pass.draw(3); pass.end();
  device.queue.submit([encoder.finish()]);
  return canvas.toDataURL('image/png');
}
/** As on a screen: a simple film for light that is not finished. */
export const FILM = 'let c = textureLoad(light, p, 0).rgb * 0.8; return pow(c / (c + 0.6) * 1.3, vec3f(1.0 / 2.2));';
