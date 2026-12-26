// In the workbench's browser: the city's own programs, each drawn on a real mesh of the scene with its own uniforms, with WebGL2 (the five pictures at
// once) and with WebGPU (translated), and compared. Textures are read out once and given to both the same way (no mipmaps: their choice differs by maker).
import { createAssembler } from '../../src/webgpu/glsl/assemble.js';
import { toWGSL } from '../../src/webgpu/glsl/to-wgsl.js';
import { SURFACE } from '../../src/webgpu/layout.js';
import { glSide, gpuSide, gpuProgram, gpuRead } from './glsl-run.js';

const W = 240, H = 136; // even: derivatives are taken over blocks of 2x2, which WebGL counts from below and WebGPU from above
// looked at first: what fills the picture of a street
const FIRST = ['building', 'terrain', 'road', 'tree', 'people', 'ped', 'street', 'path', 'vehicle', 'shopfront', 'water', 'grass', 'sky', 'bridge', 'roof', 'rail'];

export function programs(ctx) {
  const { THREE, scene } = ctx;
  const assembler = createAssembler(THREE);
  const lights = [];
  scene.traverse((o) => { if (o.isLight && !o.isPointLight) lights.push(o); });
  assembler.setLights(lights);
  const list = new Map();
  scene.traverse((o) => {
    if (!(o.isMesh || o.isPoints || o.isLine) || !o.geometry?.attributes?.position) return;
    for (const [index, material] of [].concat(o.material).entries()) {
      const p = assembler.program(o, material);
      let got = list.get(p.key);
      if (!got) list.set(p.key, got = { ...p, n: 0, o, material, index, name: `${material.type.replace(/Material$/, '')} ${material.name || o.name || o.parent?.name || ''}` });
      got.n++;
      if (got.o.isInstancedMesh && !got.o.count && o.count) Object.assign(got, { o, material, index });
    }
  });
  const rank = (p) => { const i = FIRST.findIndex((w) => `${p.name} ${p.o.name} ${p.o.parent?.name}`.toLowerCase().includes(w)); return i < 0 ? FIRST.length : i; };
  // one of each name of FIRST in turn, then by how often a program is used
  const sorted = [...list.values()].sort((a, b) => b.n - a.n), seen = new Map();
  for (const p of sorted) { const r = rank(p), k = seen.get(r) ?? 0; seen.set(r, k + 1); p.turn = r < FIRST.length && k < 4 ? k * FIRST.length + r : 1000 + sorted.indexOf(p); }
  return { assembler, lights, list: sorted.sort((a, b) => a.turn - b.turn) };
}

/** A part of the object's mesh, as plain arrays: the triangles near the player (up to 600), and up to 24 instances. */
function sample(ctx, p, names) {
  const { THREE } = ctx, { o, index } = p;
  const g = o.geometry, pos = g.attributes.position, idx = g.index;
  o.updateWorldMatrix(true, false);
  const here = new THREE.Vector3(ctx.player?.position?.x ?? 640, 2, ctx.player?.position?.z ?? 950);
  const v = new THREE.Vector3(), matrix = new THREE.Matrix4();
  const instancedAttributes = Object.values(g.attributes).filter((a) => a.isInstancedBufferAttribute || a.data?.isInstancedInterleavedBuffer);
  const total = o.isInstancedMesh ? o.count : g.isInstancedBufferGeometry ? Math.min(g.instanceCount, ...instancedAttributes.map((a) => a.count)) : 1;
  if (!total) return null;
  let instances = [0];
  if (o.isInstancedMesh) {
    const near = [];
    for (let i = 0; i < total; i += 1) {
      o.getMatrixAt(i, matrix);
      if (matrix.determinant() !== 0) near.push([v.setFromMatrixPosition(matrix).applyMatrix4(o.matrixWorld).distanceToSquared(here), i]);
    }
    if (!near.length) return null;
    near.sort((a, b) => a[0] - b[0]);
    instances = near.slice(0, 16).map((e) => e[1]).concat(Array.from({ length: Math.min(8, Math.max(0, near.length - 16)) }, (_, i) => near[16 + Math.floor((i * (near.length - 16)) / 8)][1]));
  } else if (g.isInstancedBufferGeometry) instances = Array.from({ length: Math.min(24, total) }, (_, i) => Math.floor((i * total) / Math.min(24, total)));
  const range = g.groups.length && Array.isArray(o.material) ? g.groups.filter((x) => x.materialIndex === index) : [{ start: g.drawRange.start, count: g.drawRange.count }];
  const corner = o.isPoints ? 1 : o.isLine ? 2 : 3;
  const end = idx ? idx.count : pos.count;
  const each = o.isLine && !o.isLineSegments ? 1 : corner;
  const spans = range.map((r) => ({ from: r.start, n: Math.max(0, Math.floor((Math.min(end, r.start + r.count) - r.start - corner) / each) + 1) }));
  const all = spans.reduce((n, x) => n + x.n, 0);
  if (!all) return null;
  const triangle = (n) => {
    let s = 0;
    while (n >= spans[s].n) n -= spans[s++].n;
    return Array.from({ length: corner }, (_, k) => (idx ? idx.getX(spans[s].from + n * each + k) : spans[s].from + n * each + k));
  };
  if (o.isInstancedMesh) o.getMatrixAt(instances[0], matrix);
  const place = (t) => { v.set(0, 0, 0); for (const i of t) v.x += pos.getX(i) / t.length, v.y += pos.getY(i) / t.length, v.z += pos.getZ(i) / t.length; if (o.isInstancedMesh) v.applyMatrix4(matrix); return v.applyMatrix4(o.matrixWorld); };
  // the triangles near the player, among those that are near the nearest one in the mesh: neighbours in space are mostly neighbours there
  const step = Math.max(1, Math.floor(all / 4000));
  let best = Infinity, first = 0;
  for (let i = 0; i < all; i += step) { const d = place(triangle(i)).distanceToSquared(here); if (d < best) { best = d; first = i; } }
  const target = place(triangle(first)).clone(), keyed = [];
  for (let i = Math.max(0, first - 10000); i < Math.min(all, first + 10000); i++) { const t = triangle(i); keyed.push([place(t).distanceToSquared(target), t]); }
  const vertices = keyed.sort((a, b) => a[0] - b[0]).slice(0, 600).flatMap((e) => e[1]);
  const attributes = {};
  for (const name of names) {
    const a = name === 'instanceMatrix' ? o.instanceMatrix : name === 'instanceColor' ? o.instanceColor : g.attributes[name];
    if (!a) continue;
    const instanced = name === 'instanceMatrix' || name === 'instanceColor' || !!a.isInstancedBufferAttribute || !!a.data?.isInstancedInterleavedBuffer;
    const list = instanced ? instances : vertices;
    const size = a.itemSize, data = new Float32Array(list.length * size);
    list.forEach((i, n) => { for (let k = 0; k < size; k++) data[n * size + k] = size <= 4 ? a.getComponent(i, k) : a.array[i * size + k]; });
    attributes[name] = { data, size, instanced };
  }
  return { attributes, count: vertices.length, instances: instances.length, corner, topology: corner === 3 ? 'triangle-list' : corner === 2 ? 'line-list' : 'point-list', here };
}

/** Where the vertex shader puts the corners, in city metres: with no view and no projection, gl_Position is the place in the city (transform feedback). */
function places(side, p, s, vals, textures) {
  const { gl } = side;
  const program = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, p.vertex], [gl.FRAGMENT_SHADER, p.fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.transformFeedbackVaryings(program, ['gl_Position'], gl.INTERLEAVED_ATTRIBS);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(`WebGL link: ${gl.getProgramInfoLog(program)}`);
  gl.useProgram(program);
  const free = bind(side, program, s, vals, textures);
  const out = new Float32Array(s.count * s.instances * 4);
  const buffer = gl.createBuffer(), feedback = gl.createTransformFeedback();
  gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, feedback);
  gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, buffer);
  gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER, out.byteLength, gl.STATIC_READ);
  gl.enable(gl.RASTERIZER_DISCARD);
  gl.beginTransformFeedback(gl.POINTS);
  gl.drawArraysInstanced(gl.POINTS, 0, s.count, s.instances);
  gl.endTransformFeedback();
  gl.disable(gl.RASTERIZER_DISCARD);
  gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER, 0, out);
  gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null);
  gl.deleteTransformFeedback(feedback);
  gl.deleteBuffer(buffer);
  free();
  gl.deleteProgram(program);
  return out;
}

/** A camera that looks at the corners near the player. */
function aim(ctx, p, s, at) {
  const { THREE } = ctx;
  const found = [];
  for (let t = 0; t + s.corner <= at.length / 4; t += s.corner) {
    const c = new THREE.Vector3(), q = Array.from({ length: s.corner }, (_, k) => { const i = (t + k) * 4; return new THREE.Vector3(at[i] / at[i + 3], at[i + 1] / at[i + 3], at[i + 2] / at[i + 3]); });
    q.forEach((x) => c.addScaledVector(x, 1 / s.corner));
    const area = s.corner < 3 ? 1 : new THREE.Vector3().subVectors(q[1], q[0]).cross(new THREE.Vector3().subVectors(q[2], q[0])).length();
    if (Number.isFinite(c.x + c.y + c.z) && area > 1e-8) found.push([c.distanceToSquared(s.here), c, q, area]);
  }
  const target = new THREE.Vector3(), box = new THREE.Box3();
  let size = 10, normal = new THREE.Vector3(0, 1, 0);
  if (found.length) {
    found.sort((a, b) => a[0] - b[0]);
    const nearest = found[0][1], patch = found.filter((f) => f[1].distanceTo(nearest) < 25).slice(0, 200);
    patch.forEach((f) => f[2].forEach((x) => box.expandByPoint(x)));
    size = Math.min(30, Math.max(0.8, box.getSize(new THREE.Vector3()).length()));
    box.getCenter(target);
    // look at the front of the largest of them
    const big = patch.reduce((a, b) => (b[3] > a[3] ? b : a));
    if (s.corner === 3) normal = new THREE.Vector3().subVectors(big[2][1], big[2][0]).cross(new THREE.Vector3().subVectors(big[2][2], big[2][0])).normalize();
  }
  if (p.name.toLowerCase().includes('sky')) target.copy(s.here).add(new THREE.Vector3(0, 30, -100));
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.05, 6000);
  const from = normal.clone().multiplyScalar(p.material.side === 1 ? -1 : 1).add(new THREE.Vector3(0.3, 0.5, 0.4)).normalize();
  camera.position.copy(target).addScaledVector(from, size * 0.9);
  camera.lookAt(target);
  camera.updateMatrixWorld(true);
  camera.placed = found.length;
  return camera;
}

// ------------------------------------------------------------------ textures

/** A three.js texture as plain pixels: { kind, w, h, layers, data (Uint8Array or Float32Array), srgb, linear, wrapS, wrapT } */
function pixels(ctx, texture, kind) {
  const { THREE } = ctx;
  const blank = () => ({ kind, w: 1, h: 1, layers: kind === 'cube' ? 6 : 1, data: new Uint8Array(kind === 'cube' ? 24 : 4).fill(180), linear: false });
  if (!texture?.isTexture) return blank();
  const out = { kind, linear: texture.magFilter !== THREE.NearestFilter, srgb: texture.colorSpace === THREE.SRGBColorSpace, wrapS: texture.wrapS, wrapT: texture.wrapT };
  const image = texture.image;
  if (image?.data) { // numbers: a DataTexture or an array of them
    const { data, width: W0, height: H0, depth } = image;
    const layers = depth ?? 1, channels = data.length / (W0 * H0 * layers);
    if (!Number.isInteger(channels) || channels > 4) return blank();
    const bytes = data instanceof Uint8Array || data instanceof Uint8ClampedArray;
    // huge ones are made small: the browser is shared. Others stay exact, for what a shader reads by number (bones, heights)
    const shrink = W0 * H0 * layers > 4e6 ? Math.ceil(Math.sqrt((W0 * H0 * layers) / 4e6)) : 1, w = Math.ceil(W0 / shrink), h = Math.ceil(H0 / shrink);
    const all = bytes ? new Uint8Array(w * h * layers * 4) : new Float32Array(w * h * layers * 4);
    const half = texture.type === THREE.HalfFloatType;
    for (let l = 0; l < layers; l++) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const from = ((l * H0 + y * shrink) * W0 + x * shrink) * channels, to = ((l * h + y) * w + x) * 4;
      for (let k = 0; k < 4; k++) all[to + k] = k < channels ? (half ? THREE.DataUtils.fromHalfFloat(data[from + k]) : data[from + k]) : k === 3 ? (bytes ? 255 : 1) : 0;
    }
    return { ...out, w, h, layers, data: all, linear: out.linear && bytes, srgb: out.srgb && bytes };
  }
  const faces = Array.isArray(image) ? image : [image];
  if (!faces[0] || !faces[0].width) return blank();
  const max = 256, w = Math.min(max, faces[0].width), h = Math.min(max, faces[0].height);
  const canvas = new OffscreenCanvas(w, h), c = canvas.getContext('2d', { willReadFrequently: true });
  const all = new Uint8Array(w * h * 4 * faces.length);
  try {
    faces.forEach((face, f) => {
      c.save();
      c.clearRect(0, 0, w, h);
      // flipY, as three uploads it (ImageBitmaps are never turned)
      if (texture.flipY && !(face instanceof ImageBitmap)) { c.translate(0, h); c.scale(1, -1); }
      c.drawImage(face, 0, 0, w, h);
      c.restore();
      all.set(c.getImageData(0, 0, w, h).data, f * w * h * 4);
    });
  } catch { return blank(); }
  return { ...out, w, h, layers: faces.length, data: all };
}

function glUpload(gl, t) {
  const tex = gl.createTexture();
  const target = t.kind === '2d-array' ? gl.TEXTURE_2D_ARRAY : t.kind === 'cube' ? gl.TEXTURE_CUBE_MAP : t.kind === '3d' ? gl.TEXTURE_3D : gl.TEXTURE_2D;
  gl.bindTexture(target, tex);
  const float = t.data instanceof Float32Array;
  const internal = float ? gl.RGBA32F : t.srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, type = float ? gl.FLOAT : gl.UNSIGNED_BYTE;
  if (target === gl.TEXTURE_2D_ARRAY || target === gl.TEXTURE_3D) gl.texImage3D(target, 0, internal, t.w, t.h, t.layers, 0, gl.RGBA, type, t.data);
  else if (target === gl.TEXTURE_CUBE_MAP) for (let f = 0; f < 6; f++) gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + f, 0, internal, t.w, t.h, 0, gl.RGBA, type, t.data.subarray((f % t.layers) * t.w * t.h * 4));
  else gl.texImage2D(target, 0, internal, t.w, t.h, 0, gl.RGBA, type, t.data);
  const filter = t.linear ? gl.LINEAR : gl.NEAREST;
  const wrap = (w) => (w === 1000 ? gl.REPEAT : w === 1002 ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE);
  gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(target, gl.TEXTURE_WRAP_S, wrap(t.wrapS));
  gl.texParameteri(target, gl.TEXTURE_WRAP_T, wrap(t.wrapT));
  return { tex, target };
}

function gpuUpload(device, t, view) {
  const float = t.data instanceof Float32Array;
  const layers = t.kind === 'cube' ? 6 : t.layers;
  const texture = device.createTexture({ size: [t.w, t.h, layers], format: float ? 'rgba32float' : t.srgb ? 'rgba8unorm-srgb' : 'rgba8unorm', dimension: t.kind === '3d' ? '3d' : '2d', usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST });
  for (let l = 0; l < layers; l++) device.queue.writeTexture({ texture, origin: [0, 0, l] }, t.data, { offset: (l % t.layers) * t.w * t.h * 4 * (float ? 4 : 1), bytesPerRow: t.w * 4 * (float ? 4 : 1), rowsPerImage: t.h }, [t.w, t.h, 1]);
  const mode = (w) => (w === 1000 ? 'repeat' : w === 1002 ? 'mirror-repeat' : 'clamp-to-edge');
  const filter = t.linear ? 'linear' : 'nearest';
  return {
    texture, view: texture.createView({ dimension: view }), filterable: !float,
    sampler: device.createSampler({ magFilter: filter, minFilter: filter, addressModeU: mode(t.wrapS), addressModeV: mode(t.wrapT) }),
  };
}

// ------------------------------------------------------------------ uniforms

/** 'name', 'name[2]', 'a.b', 'list[1].x' -> the numbers, from three's uniform objects */
function lookup(sources, path) {
  const parts = path.match(/[A-Za-z_]\w*|\d+/g);
  let v;
  for (const source of sources) if (source && parts[0] in source) { v = source[parts[0]]; break; }
  for (let i = 1; i < parts.length && v !== undefined && v !== null; i++) v = v[parts[i]];
  if (v === null || v === undefined) return undefined;
  if (typeof v === 'number' || typeof v === 'boolean') return Number(v);
  if (v.isColor) return [v.r, v.g, v.b];
  if (v.isMatrix3 || v.isMatrix4) return v.elements;
  if (v.isVector2) return [v.x, v.y];
  if (v.isVector3) return [v.x, v.y, v.z];
  if (v.isVector4 || v.isQuaternion) return [v.x, v.y, v.z, v.w];
  return v.length !== undefined ? v : undefined;
}

function values(ctx, p, assembler, lights, camera) {
  const { THREE } = ctx, { o, material } = p;
  const view = camera.matrixWorldInverse, clip = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, view);
  const modelView = new THREE.Matrix4().multiplyMatrices(view, o.matrixWorld);
  const sun = lights.find((l) => l.isDirectionalLight), sky = lights.find((l) => l.isHemisphereLight);
  const towards = (a, b) => new THREE.Vector3().setFromMatrixPosition(a.matrixWorld).sub(b ? new THREE.Vector3().setFromMatrixPosition(b.matrixWorld) : new THREE.Vector3()).transformDirection(view);
  const times = (c, k) => c.clone().multiplyScalar(k);
  const frame = {
    projectionMatrix: camera.projectionMatrix, viewMatrix: view, gClipNow: clip, gClipWas: clip, gInverse: clip.clone().invert(), cameraPosition: camera.position, isOrthographic: false,
    gSize: [W, H, 1 / W, 1 / H], gShake: [0, 0, 0, 0], toneMappingExposure: 1, ambientLightColor: [0, 0, 0],
    sunLights: [{ direction: sun ? towards(sun, sun.target) : new THREE.Vector3(0, 1, 0), color: sun ? times(sun.color, sun.intensity) : new THREE.Color(1, 1, 1) }],
    hemisphereLights: [{ direction: sky ? towards(sky) : new THREE.Vector3(0, 1, 0), skyColor: sky ? times(sky.color, sky.intensity) : new THREE.Color(1, 1, 1), groundColor: sky ? times(sky.groundColor, sky.intensity) : new THREE.Color(0, 0, 0) }],
  };
  const object = {
    modelMatrix: o.matrixWorld, modelViewMatrix: modelView, normalMatrix: new THREE.Matrix3().getNormalMatrix(modelView), gModelWas: o.matrixWorld,
    bindMatrix: o.bindMatrix, bindMatrixInverse: o.bindMatrixInverse, gUnlit: 0, gMoves: 0, receiveShadow: false,
    boneTexture: o.skeleton?.boneTexture,
  };
  const own = assembler.uniforms(material) ?? {};
  const wrapped = new Proxy(own, { get: (u, k) => u[k]?.value, has: (u, k) => k in u });
  o.skeleton?.computeBoneTexture && !o.skeleton.boneTexture && o.skeleton.computeBoneTexture();
  o.skeleton?.update();
  if (material.isMeshStandardMaterial || material.isMeshLambertMaterial || material.isMeshPhongMaterial || material.isMeshBasicMaterial) {
    // what three.js would refresh before drawing
    const set = (name, v) => { if (own[name] && v !== undefined && v !== null) own[name].value = v; };
    if (material.color) set('diffuse', material.color);
    if (material.emissive) set('emissive', times(material.emissive, material.emissiveIntensity));
    for (const k of ['opacity', 'roughness', 'metalness', 'shininess', 'specular', 'alphaTest', 'normalScale']) set(k, material[k]);
    for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'alphaMap', 'emissiveMap', 'aoMap', 'bumpMap']) {
      const t = material[k];
      if (!t) continue;
      set(k, t);
      t.updateMatrix?.();
      set(`${k}Transform`, t.matrix);
    }
  }
  return { frame: (path) => lookup([frame], path), object: (path) => lookup([object], path), own: (path) => lookup([frame, object, wrapped], path), raw: (name) => object[name] ?? own[name]?.value ?? (/\[(\d+)\]$/.test(name) ? own[name.replace(/\[.*/, '')]?.value?.[+RegExp.$1] : name.split(/[.[\]]+/).filter(Boolean).reduce((v, k, i) => (i ? v?.[k] : own[k]?.value), undefined)) };
}

// ------------------------------------------------------------------ drawing

const GLF = { 'rgba8unorm-srgb': 'SRGB8_ALPHA8', rgba16float: 'RGBA16F', rgba8unorm: 'RGBA8' };
const half = (h) => { const e = (h >> 10) & 31, f = h & 1023, s = h & 0x8000 ? -1 : 1; return e === 0 ? s * f * 2 ** -24 : e === 31 ? (f ? NaN : s * Infinity) : s * (1 + f / 1024) * 2 ** (e - 15); };

function bind(side, program, s, vals, textures) {
  const { gl } = side;
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buffers = [];
  for (const [name, a] of Object.entries(s.attributes)) {
    const at = gl.getAttribLocation(program, name);
    if (at < 0) continue;
    const buffer = gl.createBuffer();
    buffers.push(buffer);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, a.data, gl.STATIC_DRAW);
    const columns = a.size === 16 ? 4 : 1, each = a.size / columns;
    for (let k = 0; k < columns; k++) {
      gl.enableVertexAttribArray(at + k);
      gl.vertexAttribPointer(at + k, each, gl.FLOAT, false, a.size * 4, k * each * 4);
      if (a.instanced) gl.vertexAttribDivisor(at + k, 1);
    }
  }
  side.uniforms(program, (name) => vals.own(name), (name, type) => {
    const got = textures.gl(name, type);
    gl.bindTexture(got.target, got.tex);
  });
  return () => {
    gl.bindVertexArray(null);
    gl.deleteVertexArray(vao);
    buffers.forEach((b) => gl.deleteBuffer(b));
  };
}

function drawGL(side, p, s, vals, textures, outputs) {
  const { gl } = side;
  const check = (where) => { const e = gl.getError(); if (e) throw new Error(`WebGL error ${e} ${where}`); };
  while (gl.getError());
  const program = side.program(p.vertex, p.fragment);
  gl.useProgram(program);
  const free = bind(side, program, s, vals, textures);
  check('at uniforms and attributes');
  const frame = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
  const colours = SURFACE.map((surface, i) => {
    const t = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, t);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl[GLF[surface.format]], W, H);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.RENDERBUFFER, t);
    return t;
  });
  const depth = gl.createRenderbuffer();
  gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
  gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT32F, W, H);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
  gl.drawBuffers(SURFACE.map((_, i) => (outputs.includes(i) ? gl.COLOR_ATTACHMENT0 + i : gl.NONE)));
  gl.viewport(0, 0, W, H);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.depthMask(true);
  gl.clearColor(0, 0, 0, 0);
  gl.clearDepth(1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const m = p.material;
  if (m.side === 2 || p.o.matrixWorld.determinant() < 0) gl.disable(gl.CULL_FACE); else { gl.enable(gl.CULL_FACE); gl.cullFace(m.side === 1 ? gl.FRONT : gl.BACK); }
  const topology = s.topology === 'triangle-list' ? gl.TRIANGLES : s.topology === 'line-list' ? gl.LINES : gl.POINTS;
  check('at state');
  gl.drawArraysInstanced(topology, 0, s.count, s.instances);
  let error = gl.getError();
  if (error === gl.INVALID_OPERATION && /^\s*discard;$/m.test(p.fragment)) error = 0; // a shader that always discards has no outputs left for WebGL, which then refuses the draw: nothing is drawn either way
  const out = SURFACE.map((surface, i) => {
    gl.readBuffer(gl.COLOR_ATTACHMENT0 + i);
    const float = surface.format === 'rgba16float';
    const data = float ? new Float32Array(W * H * 4) : new Uint8Array(W * H * 4);
    gl.readPixels(0, 0, W, H, gl.RGBA, float ? gl.FLOAT : gl.UNSIGNED_BYTE, data);
    return data;
  });
  const why = error ? (gl.validateProgram(program), gl.getProgramInfoLog(program)) : '';
  free();
  colours.forEach((c) => gl.deleteRenderbuffer(c));
  gl.deleteRenderbuffer(depth);
  gl.deleteFramebuffer(frame);
  gl.deleteProgram(program);
  if (error) throw new Error(`WebGL error ${error} at the draw ${why}`);
  return out;
}

async function drawGPU(gpu, p, s, r, vals, textures) {
  const { device } = gpu;
  // all per-vertex numbers in one buffer and all per-instance ones in another: a device takes 8 buffers, and the people have 12 attributes
  const inputs = r.attributes.map((a) => {
    let got = s.attributes[a.name];
    if (!got) { // WebGL gives 0, 0, 0, 1 where there is nothing
      const size = a.columns > 1 ? 16 : a.type === 'float' || a.type === 'int' ? 1 : +a.type.at(-1);
      const fill = new Float32Array(s.count * size);
      if (size === 4) for (let i = 3; i < fill.length; i += 4) fill[i] = 1;
      got = { data: fill, size, instanced: false };
    }
    return { ...a, got };
  });
  const buffers = [], data = [];
  for (const instanced of [false, true]) {
    const mine = inputs.filter((a) => a.got.instanced === instanced);
    if (!mine.length) continue;
    const stride = mine.reduce((n, a) => n + a.got.size, 0), count = mine[0].got.data.length / mine[0].got.size;
    const all = new Float32Array(stride * count), attributes = [];
    let at = 0;
    for (const a of mine) {
      for (let i = 0; i < count; i++) all.set(a.got.data.subarray(i * a.got.size, (i + 1) * a.got.size), i * stride + at);
      const each = a.got.size / a.columns;
      for (let k = 0; k < a.columns; k++) attributes.push({ shaderLocation: a.location + k, offset: (at + k * each) * 4, format: each === 1 ? 'float32' : `float32x${each}` });
      at += a.got.size;
    }
    buffers.push({ arrayStride: stride * 4, stepMode: instanced ? 'instance' : 'vertex', attributes });
    const buffer = device.createBuffer({ size: all.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST });
    device.queue.writeBuffer(buffer, 0, all);
    data.push(buffer);
  }
  const side = p.material.side === 2 || p.o.matrixWorld.determinant() < 0 ? 'none' : p.material.side === 1 ? 'front' : 'back';
  const module = device.createShaderModule({ code: r.code });
  const info = await module.getCompilationInfo();
  const bad = info.messages.find((m) => m.type === 'error');
  if (bad) throw new Error(`WGSL ${bad.lineNum}: ${bad.message}`);
  const { pipeline, bindGroups } = await gpuProgram(device, r, {
    targets: SURFACE.map((x) => x.format), depth: true, buffers, cull: s.topology === 'triangle-list' ? side : 'none', topology: s.topology,
    values: { frame: vals.frame, object: vals.object, own: (name, u) => (u.count > 1 ? Array.from({ length: u.count }, (_, i) => vals.own(`${name}[${i}]`)) : vals.own(name)) },
    textureOf: (t) => textures.gpu(t),
  });
  const colours = SURFACE.map((surface) => device.createTexture({ size: [W, H], format: surface.format, usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC }));
  const depth = device.createTexture({ size: [W, H], format: 'depth32float', usage: GPUTextureUsage.RENDER_ATTACHMENT });
  const encoder = device.createCommandEncoder();
  const pass = encoder.beginRenderPass({
    colorAttachments: colours.map((c) => ({ view: c.createView(), loadOp: 'clear', clearValue: [0, 0, 0, 0], storeOp: 'store' })),
    depthStencilAttachment: { view: depth.createView(), depthLoadOp: 'clear', depthClearValue: 0, depthStoreOp: 'store' },
  });
  pass.setPipeline(pipeline);
  bindGroups.forEach((g, i) => pass.setBindGroup(i, g));
  data.forEach((b, i) => pass.setVertexBuffer(i, b));
  pass.draw(s.count, s.instances);
  pass.end();
  device.queue.submit([encoder.finish()]);
  const out = [];
  for (const [i, surface] of SURFACE.entries()) {
    const float = surface.format === 'rgba16float';
    const bytes = await gpuRead(device, colours[i], W, H, float ? 8 : 4);
    const all = float ? Float32Array.from(new Uint16Array(bytes), half) : new Uint8Array(bytes);
    const flipped = new all.constructor(all.length);
    for (let y = 0; y < H; y++) flipped.set(all.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
    out.push(flipped);
    colours[i].destroy();
  }
  depth.destroy();
  data.forEach((b) => b.destroy());
  if (gpu.errors.length) throw new Error(gpu.errors.shift());
  return out;
}

const unfolded = (d, k) => [0, 2].flatMap((o) => {
  let x = d[k + o], z = d[k + o + 1];
  const y = 1 - Math.abs(x) - Math.abs(z);
  if (y < 0) [x, z] = [(1 - Math.abs(z)) * (x >= 0 ? 1 : -1), (1 - Math.abs(x)) * (z >= 0 ? 1 : -1)];
  const n = Math.hypot(x, y, z) || 1;
  return [x / n, y / n, z / n];
});

/** share of the drawn pixels that differ, for each picture; and of those that only one side draws */
function compare(a, b, outputs) {
  let drawn = 0, edge = 0;
  const seen = [];
  const bad = SURFACE.map(() => 0);
  for (let p = 0; p < W * H; p++) {
    const k = p * 4;
    let inA = false, inB = false;
    for (const i of outputs) for (let c = 0; c < 4; c++) { if (a[i][k + c] !== 0) inA = true; if (b[i][k + c] !== 0) inB = true; }
    if (!inA && !inB) continue;
    drawn++;
    if (inA !== inB) { edge++; continue; }
    for (const i of outputs) {
      const float = SURFACE[i].format === 'rgba16float';
      // the second picture holds two folded directions (chunks.js): at the folds several pairs of numbers mean the same direction
      const x_ = i === 1 ? unfolded(a[i], k) : a[i].subarray(k, k + 4), y_ = i === 1 ? unfolded(b[i], k) : b[i].subarray(k, k + 4);
      for (let c = 0; c < x_.length; c++) {
        const x = x_[c], y = y_[c];
        if (float ? Math.abs(x - y) > 0.02 * Math.max(1, Math.abs(x)) : Math.abs(x - y) > 4) {
          if (!bad[i]++) seen.push(`picture ${i} at ${p % W},${(p / W) | 0}: ${Array.from(a[i].subarray(k, k + 4), (n) => +n.toFixed(3))} / ${Array.from(b[i].subarray(k, k + 4), (n) => +n.toFixed(3))}`);
          break;
        }
      }
    }
  }
  return { drawn, seen, edge: drawn ? edge / drawn : 0, bad: bad.map((n) => (drawn ? n / drawn : 0)) };
}

function side3(a, b) {
  const canvas = new OffscreenCanvas(W * 3, H), c = canvas.getContext('2d');
  const put = (data, x, f) => {
    const img = c.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) {
      const from = ((H - 1 - y) * W + i) * 4, to = (y * W + i) * 4;
      for (let k = 0; k < 3; k++) img.data[to + k] = f(data, from + k);
      img.data[to + 3] = 255;
    }
    c.putImageData(img, x, 0);
  };
  put(a[0], 0, (d, i) => d[i]);
  put(b[0], W, (d, i) => d[i]);
  put(a[0], W * 2, (d, i) => Math.min(255, Math.abs(d[i] - b[0][i]) * 10));
  return canvas;
}

export async function runCity(game, from, to, only, picture, patch = '') {
  const { ctx } = game;
  const { assembler, lights, list } = programs(ctx);
  const gpu = await gpuSide(), side = glSide(W, H);
  const failures = [], rows = [], start = performance.now();
  let ran = 0, next = null;
  const end = Math.min(to, list.length);
  for (let n = from; n < end; n++) {
    if (performance.now() - start > 30000) { next = n; break; }
    let p = list[n];
    if (only && !p.name.toLowerCase().includes(only.toLowerCase())) continue;
    const label = `#${n} ${p.name} (${p.n})`;
    if (patch) p = { ...p, fragment: p.fragment.replace(...patch.split('=>')) };
    try {
      gpu.errors.length = 0;
      const r = toWGSL(p);
      if (p.o.isPoints) { rows.push(`${label}: points, not compared`); continue; }
      const s = sample(ctx, p, r.attributes.map((a) => a.name));
      if (!s) { rows.push(`${label}: nothing to draw`); continue; }
      let vals;
      const cache = new Map(), sent = [];
      const loaded = (name, kind) => {
        const t = vals.raw(name);
        let byKind = cache.get(t ?? kind);
        if (!byKind) cache.set(t ?? kind, byKind = {});
        return byKind[kind] ??= pixels(ctx, t, kind);
      };
      const made = [];
      const textures = {
        gl: (name, type) => { const gl = side.gl; const got = glUpload(gl, loaded(name, type === gl.SAMPLER_CUBE ? 'cube' : type === gl.SAMPLER_2D_ARRAY ? '2d-array' : type === gl.SAMPLER_3D ? '3d' : '2d')); made.push(got.tex); return got; },
        gpu: (t) => { const got = gpuUpload(gpu.device, loaded(t.index === null ? t.name : `${t.name}[${t.index}]`, t.dimension), t.dimension); sent.push(got.texture); return got; },
      };
      const none = new ctx.THREE.PerspectiveCamera();
      none.projectionMatrix.identity();
      none.position.copy(s.here); // for what fades with the distance to the camera
      vals = values(ctx, p, assembler, lights, none);
      const camera = aim(ctx, p, s, places(side, p, s, vals, textures));
      vals = values(ctx, p, assembler, lights, camera);
      const a = drawGL(side, p, s, vals, textures, r.outputs);
      made.forEach((t) => side.gl.deleteTexture(t));
      const b = await drawGPU(gpu, p, s, r, vals, textures);
      sent.forEach((t) => t.destroy());
      const d = compare(a, b, r.outputs);
      ran++;
      const worst = Math.max(...d.bad);
      rows.push(`${label}: ${d.drawn} px, differ ${d.bad.map((x) => (100 * x).toFixed(1)).join(' ')} %, coverage ${(100 * d.edge).toFixed(1)} %`);
      if (d.drawn < 50) rows.push(`${label}: hardly seen, ${camera.placed} triangles placed of ${(s.count / s.corner) * s.instances}, at ${camera.position.toArray().map(Math.round)}`);
      if (worst > 0.03 || d.edge > 0.03) {
        failures.push({ name: label, why: `differs ${d.bad.map((x) => (100 * x).toFixed(1)).join(' ')} %, coverage ${(100 * d.edge).toFixed(1)} %; WebGL / WebGPU: ${d.seen.join('; ')}` });
        await picture(`diff-${n}`, await dataUrl(side3(a, b)));
      } else if (n < 24) await picture(`same-${n}`, await dataUrl(side3(a, b)));
    } catch (e) {
      ran++;
      failures.push({ name: label, why: String(e.stack ?? e).slice(0, 3000) });
    }
  }
  gpu.device.destroy();
  side.gl.getExtension('WEBGL_lose_context')?.loseContext();
  return { ran, next, total: list.length, failures, rows };
}

async function dataUrl(canvas) {
  const blob = await canvas.convertToBlob({ type: 'image/png' });
  return new Promise((ok) => { const reader = new FileReader(); reader.onload = () => ok(reader.result); reader.readAsDataURL(blob); });
}
