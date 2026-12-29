// A job for the workbench: are there pixels whose normal is not a number? From such a pixel a ray goes nowhere, and held up the card for 17 ms (docs/webgpu/rays.md). Draws only the surfaces, in full size,
// along Avenyn; about 7 minutes. Says in which picture, how many, and for the first few [x, y, 1: the normal, 2: the flat one, 3: both].
const [W, H] = [1920, 1080], PICTURES = 45, FROM = [411, 650], TO = [338, 556];
const { createRenderer } = await load('index.js'), { hourOf } = await load('stand-in.js'), { ctx } = game, { THREE, scene, camera, renderer, player } = ctx, { opened, ours } = renderer, { device } = opened;
const makeTexture = device.createTexture.bind(device), caught = {}; device.createTexture = (d) => { const t = makeTexture(d); if (d.size[0] === W) caught[d.label] = t; return t; };
const parts = { ...ours, film: null }; delete parts.light; const r = await createRenderer(opened, { THREE, assembler: ours.assembler, textures: ours.textures, parts });
const out = makeTexture({ size: [W, H], format: 'rgba8unorm', usage: 17 | 4 });
const code = `@group(0) @binding(0) var shape: texture_2d<f32>; @group(0) @binding(1) var<storage, read_write> bad: array<atomic<u32>>; @group(0) @binding(2) var depth: texture_depth_2d;
fn odd(v: vec4f) -> bool { let b = bitcast<vec4u>(v) & vec4u(0x7fffffffu); return any(b >= vec4u(0x7f800000u)); }
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) { if (textureLoad(depth, id.xy, 0) <= 0.0) { return; } atomicAdd(&bad[1], 1u); let s = textureLoad(shape, id.xy, 0);
  if (odd(s)) { let i = atomicAdd(&bad[0], 1u); if (i < 60u) { atomicStore(&bad[2u + i], id.x | (id.y << 12u) | (select(0u, 1u, odd(vec4f(s.xy, 0.0, 0.0))) << 30u) | (select(0u, 1u, odd(vec4f(s.zw, 0.0, 0.0))) << 31u)); } } }`;
const pipe = await device.createComputePipelineAsync({ layout: 'auto', compute: { module: device.createShaderModule({ code }), entryPoint: 'main' } }), store = device.createBuffer({ size: 256, usage: 128 | 4 | 8 }), back = device.createBuffer({ size: 256, usage: 9 });
const proto = GPUComputePassEncoder.prototype, go = proto.dispatchWorkgroups;
const check = async () => { device.queue.writeBuffer(store, 0, new Uint32Array(64)); const e = device.createCommandEncoder(), p = e.beginComputePass(); p.setPipeline(pipe); p.setBindGroup(0, device.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [caught.shape.createView(), { buffer: store }, caught.depth.createView()].map((resource, binding) => ({ binding, resource })) })); go.call(p, W / 8, H / 8); p.end(); e.copyBufferToBuffer(store, 0, back, 0, 256); device.queue.submit([e.finish()]); await back.mapAsync(1); const u = new Uint32Array(back.getMappedRange().slice(0)); back.unmap(); return u; };
camera.aspect = W / H; camera.updateProjectionMatrix(); ctx.sky.setTime(12); ctx.sky.setRain(false); ctx.mode = 'ride';
player.spawn(...FROM, Math.atan2(TO[0] - FROM[0], TO[1] - FROM[1])); player.autopilot = { throttle: 1 }; for (let i = 0; i < 40; i++) ctx._update(1 / 30);
const t0 = performance.now(); let all = 0, n = 0; const found = [];
try { proto.dispatchWorkgroups = () => {};
  for (; n < PICTURES && performance.now() - t0 < 400000; n++) {
    ctx._update(1 / 20); scene.updateMatrixWorld(); camera.updateMatrixWorld(); scene.onBeforeRender(renderer, scene, camera, null);
    r.draw(scene, camera, { width: W, height: H, share: 1, dt: 1 / 60, to: out.createView(), hour: hourOf(ctx) }); scene.onAfterRender(renderer, scene, camera);
    const u = await check(); all += u[1];
    if (u[0]) { const hits = []; for (let i = 0; i < Math.min(4, u[0]); i++) { const w = u[2 + i], x = w & 4095, y = w >> 12 & 4095; hits.push([x, y, w >>> 30]); } found.push([n, u[0], ...hits]); }
  }
} finally { proto.dispatchWorkgroups = go; delete device.createTexture; }
log(n, 'pictures', ((performance.now() - t0) / 1000).toFixed(0), 's', all, 'pixels; pictures with a pixel without a normal:', found.length, 'at', player.position.x.toFixed(0), player.position.z.toFixed(0), JSON.stringify(found.slice(0, 20)));
player.autopilot = null; return 'reload';
