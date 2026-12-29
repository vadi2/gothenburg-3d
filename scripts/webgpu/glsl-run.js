// In the workbench's browser: draws a program with WebGL2 as it is and with WebGPU as to-wgsl.js translates it, and compares the pictures.
// Used by glsl-test.mjs, for the small programs of glsl-cases.js and for the city's own.
import { toWGSL } from '../../src/webgpu/glsl/to-wgsl.js';
import { FRAME, OBJECT, offsets } from '../../src/webgpu/layout.js';
import { CASES, HEAD, VERTEX, fragment } from './glsl-cases.js';

const FORMAT = { float: 'float32', vec2: 'float32x2', vec3: 'float32x3', vec4: 'float32x4', int: 'sint32', ivec2: 'sint32x2', ivec3: 'sint32x3', ivec4: 'sint32x4', uint: 'uint32', uvec2: 'uint32x2', uvec4: 'uint32x4' };

let seed = 1;
const random = () => (seed = (Math.imul(seed, 48271) >>> 0) % 2147483647) / 2147483647;
const bytes = (n, k) => { seed = k; return Uint8Array.from({ length: n }, () => Math.floor(random() * 256)); };

/** The textures of the small programs: what each one is, its levels of pixels, and how it is sampled. */
function testTextures() {
  const rgba = (size, k, mips, layers = 1) => Array.from({ length: mips }, (_, m) => bytes(4 * (size >> m) ** 2 * layers, k + 17 * m));
  const make = (kind, size, k, o = {}) => ({ kind, size, layers: o.layers ?? 1, levels: rgba(size, k, o.mips ?? 1, o.layers ?? 1), linear: o.linear ?? false, repeat: o.repeat ?? true });
  const depth = Float32Array.from({ length: 64 }, (_, i) => ((i * 37) % 64) / 64);
  return {
    uTex: make('2d', 8, 3, { mips: 4, linear: true }), uOther: make('2d', 4, 5), map: make('2d', 8, 7, { mips: 4, linear: true }), 'uPair[0]': make('2d', 4, 11), 'uPair[1]': make('2d', 4, 13),
    uArr: make('2d-array', 4, 19, { layers: 3 }), uCube: make('cube', 4, 23, { layers: 6, repeat: false }), uVol: make('3d', 4, 29, { layers: 4, linear: true }),
    uShadow: { kind: 'shadow', size: 8, layers: 1, levels: [depth] },
    uInt: { kind: 'int', size: 4, layers: 1, levels: [Int32Array.from({ length: 64 }, (_, i) => (i * 7) % 41 - 20)] },
    uUint: { kind: 'uint', size: 4, layers: 1, levels: [Uint32Array.from({ length: 64 }, (_, i) => (i * 13) % 101)] },
  };
}

// ------------------------------------------------------------------ WebGL2

export function glSide(width, height) {
  const canvas = new OffscreenCanvas(width, height);
  const gl = canvas.getContext('webgl2', { antialias: false });
  for (const e of ['EXT_color_buffer_float', 'OES_texture_float_linear']) if (!gl.getExtension(e) && e === 'EXT_color_buffer_float') throw new Error(`no ${e}`);
  const shader = (type, text) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, text);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`WebGL: ${gl.getShaderInfoLog(s)}`);
    return s;
  };
  return {
    gl,
    program(vertex, frag) {
      const p = gl.createProgram();
      gl.attachShader(p, shader(gl.VERTEX_SHADER, vertex));
      gl.attachShader(p, shader(gl.FRAGMENT_SHADER, frag));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`WebGL link: ${gl.getProgramInfoLog(p)}`);
      return p;
    },
    /** Set every uniform of the program that `value(name)` knows ('a', 'list[0]', 's.x'). */
    uniforms(p, value, texture) {
      let unit = 0;
      const count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < count; i++) {
        const info = gl.getActiveUniform(p, i);
        const base = info.name.replace(/\[0\]$/, '');
        for (let e = 0; e < info.size; e++) {
          const name = info.size > 1 || info.name.endsWith('[0]') ? `${base}[${e}]` : info.name;
          const at = gl.getUniformLocation(p, name);
          const t = info.type;
          if ([gl.SAMPLER_2D, gl.SAMPLER_2D_ARRAY, gl.SAMPLER_CUBE, gl.SAMPLER_3D, gl.SAMPLER_2D_SHADOW, gl.INT_SAMPLER_2D, gl.UNSIGNED_INT_SAMPLER_2D, gl.INT_SAMPLER_2D_ARRAY].includes(t)) {
            gl.activeTexture(gl.TEXTURE0 + unit);
            texture(name, t);
            gl.uniform1i(at, unit++);
            continue;
          }
          let v = value(name, base, e);
          if (v === undefined || v === null) continue;
          v = typeof v === 'number' || typeof v === 'boolean' ? [Number(v)] : Array.from(v, Number);
          if (t === gl.FLOAT) gl.uniform1fv(at, v); else if (t === gl.FLOAT_VEC2) gl.uniform2fv(at, v); else if (t === gl.FLOAT_VEC3) gl.uniform3fv(at, v); else if (t === gl.FLOAT_VEC4) gl.uniform4fv(at, v);
          else if (t === gl.INT || t === gl.BOOL) gl.uniform1iv(at, v); else if (t === gl.INT_VEC2 || t === gl.BOOL_VEC2) gl.uniform2iv(at, v); else if (t === gl.INT_VEC3 || t === gl.BOOL_VEC3) gl.uniform3iv(at, v);
          else if (t === gl.INT_VEC4 || t === gl.BOOL_VEC4) gl.uniform4iv(at, v); else if (t === gl.UNSIGNED_INT) gl.uniform1uiv(at, v); else if (t === gl.FLOAT_MAT2) gl.uniformMatrix2fv(at, false, v);
          else if (t === gl.FLOAT_MAT3) gl.uniformMatrix3fv(at, false, v); else if (t === gl.FLOAT_MAT4) gl.uniformMatrix4fv(at, false, v); else if (t === gl.FLOAT_MAT3x2) gl.uniformMatrix3x2fv(at, false, v);
          else throw new Error(`WebGL uniform ${name} of type ${t}`);
        }
      }
    },
  };
}

function glTexture(gl, t) {
  const tex = gl.createTexture();
  const target = t.kind === '2d-array' ? gl.TEXTURE_2D_ARRAY : t.kind === 'cube' ? gl.TEXTURE_CUBE_MAP : t.kind === '3d' ? gl.TEXTURE_3D : gl.TEXTURE_2D;
  gl.bindTexture(target, tex);
  t.levels.forEach((data, m) => {
    const s = t.size >> m;
    if (t.kind === '2d-array' || t.kind === '3d') gl.texImage3D(target, m, gl.RGBA8, s, s, t.layers, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    else if (t.kind === 'cube') for (let f = 0; f < 6; f++) gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + f, m, gl.RGBA8, s, s, 0, gl.RGBA, gl.UNSIGNED_BYTE, data.subarray(f * s * s * 4, (f + 1) * s * s * 4));
    else if (t.kind === 'shadow') gl.texImage2D(target, m, gl.DEPTH_COMPONENT32F, s, s, 0, gl.DEPTH_COMPONENT, gl.FLOAT, data);
    else if (t.kind === 'int') gl.texImage2D(target, m, gl.RGBA32I, s, s, 0, gl.RGBA_INTEGER, gl.INT, data);
    else if (t.kind === 'uint') gl.texImage2D(target, m, gl.RGBA32UI, s, s, 0, gl.RGBA_INTEGER, gl.UNSIGNED_INT, data);
    else gl.texImage2D(target, m, gl.RGBA8, s, s, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  });
  const fetched = t.kind === 'int' || t.kind === 'uint';
  const min = t.levels.length > 1 ? gl.LINEAR_MIPMAP_LINEAR : t.linear ? gl.LINEAR : gl.NEAREST;
  gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, fetched ? gl.NEAREST : min);
  gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, t.linear && !fetched ? gl.LINEAR : gl.NEAREST);
  for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(target, axis, t.repeat === false ? gl.CLAMP_TO_EDGE : gl.REPEAT);
  if (t.kind === 'shadow') { gl.texParameteri(target, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(target, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); }
  return { tex, target };
}

// ------------------------------------------------------------------ WebGPU

export async function gpuSide() {
  const adapter = await navigator.gpu.requestAdapter();
  const device = await adapter.requestDevice({ requiredLimits: { maxColorAttachmentBytesPerSample: adapter.limits.maxColorAttachmentBytesPerSample } });
  const lost = [];
  device.onuncapturederror = (e) => lost.push(e.error.message);
  return { device, errors: lost };
}

export async function gpuModule(device, code) {
  const module = device.createShaderModule({ code });
  const info = await module.getCompilationInfo();
  const bad = info.messages.find((m) => m.type === 'error');
  if (bad) throw new Error(`WGSL ${bad.lineNum}: ${bad.message} :: ${code.split('\n')[bad.lineNum - 1]}`);
  return module;
}

function gpuTexture(device, t) {
  const format = t.kind === 'shadow' ? 'depth32float' : t.kind === 'int' ? 'rgba32sint' : t.kind === 'uint' ? 'rgba32uint' : 'rgba8unorm';
  const texture = device.createTexture({
    size: [t.size, t.size, t.layers], mipLevelCount: t.levels.length, format, dimension: t.kind === '3d' ? '3d' : '2d',
    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | (t.kind === 'shadow' ? GPUTextureUsage.RENDER_ATTACHMENT : 0),
  });
  if (t.kind === 'shadow') { // a depth texture cannot be written into: draw it
    const module = device.createShaderModule({
      code: `@group(0) @binding(0) var<storage> d: array<f32>;
@vertex fn vs(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f { return vec4f(f32((i << 1u) & 2u) * 2.0 - 1.0, f32(i & 2u) * 2.0 - 1.0, 0.0, 1.0); }
@fragment fn fs(@builtin(position) p: vec4f) -> @builtin(frag_depth) f32 { return d[u32(p.y) * ${t.size}u + u32(p.x)]; }`,
    });
    const pipeline = device.createRenderPipeline({ layout: 'auto', vertex: { module }, fragment: { module, targets: [] }, depthStencil: { format, depthWriteEnabled: true, depthCompare: 'always' } });
    const buffer = device.createBuffer({ size: t.levels[0].byteLength, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
    device.queue.writeBuffer(buffer, 0, t.levels[0]);
    const encoder = device.createCommandEncoder();
    const pass = encoder.beginRenderPass({ colorAttachments: [], depthStencilAttachment: { view: texture.createView(), depthLoadOp: 'clear', depthClearValue: 0, depthStoreOp: 'store' } });
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, device.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer } }] }));
    pass.draw(3);
    pass.end();
    device.queue.submit([encoder.finish()]);
    return texture;
  }
  const texel = t.kind === 'int' || t.kind === 'uint' ? 16 : 4;
  t.levels.forEach((data, m) => {
    const s = t.size >> m;
    device.queue.writeTexture({ texture, mipLevel: m }, data, { bytesPerRow: s * texel, rowsPerImage: s }, [s, s, t.layers]);
  });
  return texture;
}

const gpuSampler = (device, t, depth) => device.createSampler({
  addressModeU: t.repeat === false ? 'clamp-to-edge' : 'repeat', addressModeV: t.repeat === false ? 'clamp-to-edge' : 'repeat',
  magFilter: t.linear ? 'linear' : 'nearest', minFilter: t.linear ? 'linear' : 'nearest', mipmapFilter: t.levels.length > 1 ? 'linear' : 'nearest',
  ...(depth ? { compare: 'less-equal' } : {}),
});

/** The bytes of a uniform buffer: entries of { offset, type, count, stride, value } */
function uniformBytes(size, entries) {
  const buffer = new ArrayBuffer(Math.max(size, 16));
  const f = new Float32Array(buffer), i = new Int32Array(buffer), u = new Uint32Array(buffer);
  for (const e of entries) {
    const base = e.type.replace(/\[.*$/, '');
    const view = /^u(int|vec)/.test(base) || /^b(ool|vec)/.test(base) ? u : /^i(nt|vec)/.test(base) ? i : f;
    for (let k = 0; k < e.count; k++) {
      let v = e.count > 1 || e.isArray ? e.value?.[k] : e.value;
      if (v === undefined || v === null) continue;
      v = typeof v === 'number' || typeof v === 'boolean' ? [Number(v)] : Array.from(v, Number);
      const at = (e.offset + k * e.stride) / 4;
      const m = /^mat(\d)(x(\d))?$/.exec(base);
      if (m) {
        const cols = +m[1], rows = +(m[3] ?? m[1]), step = rows === 2 ? 2 : 4;
        for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) view[at + c * step + r] = v[c * rows + r];
      } else view.set(v, at);
    }
  }
  return buffer;
}

/** A struct of layout.js (FRAME or OBJECT) as entries for uniformBytes; value(path) gives each number */
export function blockEntries(list, value) {
  const at = offsets(list), out = [];
  for (const [name, type] of list) {
    if (type === 'SunLight[1]') out.push({ type: 'vec3', offset: at[name], count: 1, stride: 16, value: value(`${name}[0].direction`) }, { type: 'vec3', offset: at[name] + 16, count: 1, stride: 16, value: value(`${name}[0].color`) });
    else if (type === 'HemisphereLight[1]') ['direction', 'skyColor', 'groundColor'].forEach((f, i) => out.push({ type: 'vec3', offset: at[name] + 16 * i, count: 1, stride: 16, value: value(`${name}[0].${f}`) }));
    else out.push({ type, offset: at[name], count: 1, stride: 16, value: value(name) });
  }
  return { size: at.size, entries: out };
}

/**
 * The pipeline and bind groups for a translated program. values: { frame(path), object(path), own(name) }; textureOf(entry) -> { view, sampler }
 */
export async function gpuProgram(device, r, { targets, depth, buffers, values, textureOf, cull = 'none', topology = 'triangle-list' }) {
  const module = await gpuModule(device, r.code);
  const visibility = GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT;
  const groups = [[{ binding: 0, visibility, buffer: {} }], [{ binding: 0, visibility, buffer: {} }], []];
  const resources = [[], [], []];
  const uniform = (size, entries) => {
    const data = uniformBytes(size, entries);
    const buffer = device.createBuffer({ size: data.byteLength, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
    device.queue.writeBuffer(buffer, 0, data);
    return { buffer };
  };
  const frame = blockEntries(FRAME, values.frame), object = blockEntries(OBJECT, values.object);
  resources[0].push({ binding: 0, resource: uniform(frame.size, frame.entries) });
  resources[1].push({ binding: 0, resource: uniform(object.size, object.entries) });
  if (r.uniformSize) {
    groups[2].push({ binding: 0, visibility, buffer: {} });
    resources[2].push({ binding: 0, resource: uniform(r.uniformSize, r.uniforms.map((u) => ({ ...u, isArray: u.count > 1, value: values.own(u.name, u) }))) });
  }
  for (const t of r.textures) {
    const where = t.stages.reduce((s, v) => s | (v === 'vertex' ? GPUShaderStage.VERTEX : GPUShaderStage.FRAGMENT), 0);
    const got = textureOf(t);
    const sampleType = t.sampleType !== 'float' ? t.sampleType : t.samplerBinding === null ? 'unfilterable-float' : got.filterable === false ? 'unfilterable-float' : 'float';
    groups[t.group].push({ binding: t.binding, visibility: where, texture: { sampleType, viewDimension: t.dimension } });
    resources[t.group].push({ binding: t.binding, resource: got.view });
    if (t.samplerBinding !== null) {
      groups[t.group].push({ binding: t.samplerBinding, visibility: where, sampler: { type: t.sampleType === 'depth' ? 'comparison' : sampleType === 'unfilterable-float' ? 'non-filtering' : 'filtering' } });
      resources[t.group].push({ binding: t.samplerBinding, resource: got.sampler });
    }
  }
  const layouts = groups.map((entries) => device.createBindGroupLayout({ entries }));
  const pipeline = await device.createRenderPipelineAsync({
    layout: device.createPipelineLayout({ bindGroupLayouts: layouts }),
    vertex: { module, entryPoint: 'vs', buffers },
    fragment: { module, entryPoint: 'fs', targets: targets.map((format, i) => ({ format, writeMask: r.outputs.includes(i) ? 15 : 0 })) },
    primitive: { cullMode: cull, frontFace: 'ccw', topology },
    ...(depth ? { depthStencil: { format: 'depth32float', depthWriteEnabled: true, depthCompare: 'greater-equal' } } : {}),
  });
  const bindGroups = layouts.map((layout, i) => device.createBindGroup({ layout, entries: resources[i] }));
  return { pipeline, bindGroups };
}

/** Reads a texture of 4, 8 or 16 bytes a pixel back: -> ArrayBuffer without padding */
export async function gpuRead(device, texture, width, height, texel) {
  const row = Math.ceil((width * texel) / 256) * 256;
  const buffer = device.createBuffer({ size: row * height, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
  const encoder = device.createCommandEncoder();
  encoder.copyTextureToBuffer({ texture }, { buffer, bytesPerRow: row }, [width, height]);
  device.queue.submit([encoder.finish()]);
  await buffer.mapAsync(GPUMapMode.READ);
  const all = new Uint8Array(buffer.getMappedRange()), out = new Uint8Array(width * height * texel);
  for (let y = 0; y < height; y++) out.set(all.subarray(y * row, y * row + width * texel), y * width * texel);
  buffer.destroy();
  return out.buffer;
}

// ------------------------------------------------------------------ the small programs

const SIZE = 32;

function glCase(side, c, textures, made) {
  const { gl } = side;
  const p = side.program(HEAD + (c.v ?? VERTEX), fragment(c));
  gl.useProgram(p);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const attribute = (name, size, data, instanced) => {
    const at = gl.getAttribLocation(p, name);
    if (at < 0) return;
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    const columns = size === 16 ? 4 : 1, each = size / columns;
    for (let k = 0; k < columns; k++) {
      gl.enableVertexAttribArray(at + k);
      gl.vertexAttribPointer(at + k, each, gl.FLOAT, false, size * 4, k * each * 4);
      if (instanced) gl.vertexAttribDivisor(at + k, 1);
    }
  };
  attribute('position', 3, c.positions ?? [-1, -1, 0, 3, -1, 0, -1, 3, 0], false);
  for (const [name, [size, data]] of Object.entries(c.attributes ?? {})) attribute(name, size, data, false);
  for (const [name, [size, data]] of Object.entries(c.instanced ?? {})) attribute(name, size, data, true);
  side.uniforms(p, (name, base, i) => c.u?.[name] ?? c.u?.[base]?.[i], (name) => {
    const t = made.get(name) ?? made.set(name, glTexture(gl, textures[name])).get(name);
    gl.bindTexture(t.target, t.tex);
  });
  const color = gl.createTexture();
  gl.activeTexture(gl.TEXTURE15);
  gl.bindTexture(gl.TEXTURE_2D, color);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, SIZE, SIZE);
  const frame = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, color, 0);
  if (c.depth) {
    const buffer = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, buffer);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT32F, SIZE, SIZE);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, buffer);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LESS);
  } else gl.disable(gl.DEPTH_TEST);
  gl.viewport(0, 0, SIZE, SIZE);
  gl.clearColor(0, 0, 0, 0);
  gl.clearDepth(1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.drawArraysInstanced(gl.TRIANGLES, 0, (c.positions?.length ?? 9) / 3, c.instances ?? 1);
  const out = new Float32Array(SIZE * SIZE * 4);
  gl.readPixels(0, 0, SIZE, SIZE, gl.RGBA, gl.FLOAT, out);
  const error = gl.getError();
  if (error) throw new Error(`WebGL error ${error}`);
  gl.bindVertexArray(null);
  gl.deleteProgram(p);
  gl.deleteFramebuffer(frame);
  gl.deleteTexture(color);
  return out;
}

async function gpuCase(gpu, c, textures, made) {
  const { device } = gpu;
  const r = toWGSL({ vertex: HEAD + (c.v ?? VERTEX), fragment: fragment(c) });
  const buffers = [], data = [];
  for (const a of r.attributes) {
    const instanced = c.instanced?.[a.name];
    const [size, values] = instanced ?? c.attributes?.[a.name] ?? [3, c.positions ?? [-1, -1, 0, 3, -1, 0, -1, 3, 0]];
    const columns = a.columns, each = size / columns;
    buffers.push({ arrayStride: size * 4, stepMode: instanced ? 'instance' : 'vertex', attributes: Array.from({ length: columns }, (_, k) => ({ shaderLocation: a.location + k, offset: k * each * 4, format: each === 1 ? 'float32' : `float32x${each}` })) });
    const array = new Float32Array(values);
    const buffer = device.createBuffer({ size: array.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST });
    device.queue.writeBuffer(buffer, 0, array);
    data.push(buffer);
  }
  const value = (name) => (name === 'gSize' ? [SIZE, SIZE, 1 / SIZE, 1 / SIZE] : c.u?.[name]);
  const textureOf = (t) => {
    const name = t.index === null ? t.name : `${t.name}[${t.index}]`;
    const own = textures[name];
    if (!made.has(name)) made.set(name, gpuTexture(device, own));
    return { view: made.get(name).createView({ dimension: t.dimension }), sampler: t.samplerBinding === null ? null : gpuSampler(device, own, t.sampleType === 'depth') };
  };
  const { pipeline, bindGroups } = await gpuProgram(device, r, {
    targets: ['rgba32float'], depth: c.depth, buffers, textureOf,
    values: { frame: value, object: value, own: (name, u) => c.u?.[name] ?? (u.count > 1 ? c.u?.[name] : undefined) },
  });
  const color = device.createTexture({ size: [SIZE, SIZE], format: 'rgba32float', usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC });
  const depth = c.depth ? device.createTexture({ size: [SIZE, SIZE], format: 'depth32float', usage: GPUTextureUsage.RENDER_ATTACHMENT }) : null;
  const encoder = device.createCommandEncoder();
  const pass = encoder.beginRenderPass({
    colorAttachments: [{ view: color.createView(), loadOp: 'clear', clearValue: [0, 0, 0, 0], storeOp: 'store' }],
    ...(depth ? { depthStencilAttachment: { view: depth.createView(), depthLoadOp: 'clear', depthClearValue: 0, depthStoreOp: 'store' } } : {}),
  });
  pass.setPipeline(pipeline);
  bindGroups.forEach((g, i) => pass.setBindGroup(i, g));
  data.forEach((b, i) => pass.setVertexBuffer(i, b));
  pass.draw((c.positions?.length ?? 9) / 3, c.instances ?? 1);
  pass.end();
  device.queue.submit([encoder.finish()]);
  const bytesBack = await gpuRead(device, color, SIZE, SIZE, 16);
  color.destroy();
  depth?.destroy();
  const all = new Float32Array(bytesBack), out = new Float32Array(all.length);
  // WebGPU counts rows from the top
  for (let y = 0; y < SIZE; y++) out.set(all.subarray((SIZE - 1 - y) * SIZE * 4, (SIZE - y) * SIZE * 4), y * SIZE * 4);
  return { out, code: r.code };
}

export async function runCases(from, to, only, limit = 50000) {
  const textures = testTextures(), gpu = await gpuSide(), side = glSide(SIZE, SIZE);
  const inGL = new Map(), inGPU = new Map(), failures = [], start = performance.now();
  let ran = 0, next = null;
  for (let n = from; n < Math.min(to, CASES.length); n++) {
    if (performance.now() - start > limit) { next = n; break; }
    const c = CASES[n];
    if (only && !c.name.includes(only)) continue;
    ran++;
    try {
      const a = glCase(side, c, textures, inGL);
      gpu.errors.length = 0;
      const { out: b, code } = await gpuCase(gpu, c, textures, inGPU);
      if (gpu.errors.length) throw new Error(gpu.errors[0]);
      const tol = c.tol ?? 1e-5;
      let bad = 0, first = null, lit = false;
      for (let i = 0; i < a.length; i++) {
        const x = a[i], y = b[i];
        if (x !== 0) lit = true;
        if (x === y || (Number.isNaN(x) && Number.isNaN(y)) || Math.abs(x - y) <= tol * Math.max(1, Math.abs(x))) continue;
        bad++;
        first ??= `pixel ${(i >> 2) % SIZE},${Math.floor((i >> 2) / SIZE)} ${'rgba'[i & 3]}: WebGL ${x}, WebGPU ${y}`;
      }
      if (!lit) throw new Error('the case draws nothing');
      if (bad) failures.push({ name: c.name, why: `${bad} of ${a.length} numbers differ; ${first}`, code });
    } catch (e) { failures.push({ name: c.name, why: String(e.message ?? e).slice(0, 700) }); }
  }
  gpu.device.destroy();
  side.gl.getExtension('WEBGL_lose_context')?.loseContext();
  return { ran, next, total: CASES.length, failures };
}
