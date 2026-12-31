// Draws a list of the scene's objects with their own, translated shaders: into the surface pictures (layout.js), or over the finished light.
import { DEPTH, FRAME, OBJECT, OBJECT_TEXTURES, SURFACE, offsets } from '../layout.js';
import { packer, refresh } from './materials.js';
import { createMorphs } from './morphs.js';
import { hasNoHeight, roleOf, shines } from './roles.js';

const STEP = 512, F = offsets(FRAME), O = offsets(OBJECT), SAME = O.bindMatrix / 4; // bytes; STEP: objects lie at multiples of 256; SAME: the first numbers of an object, alike for all that stand at the origin
if (O.size > STEP) throw new Error('scene/raster.js: an object needs more than STEP');
const UNIT = 200; // one unit of polygonOffset. Our depth is a float that is as fine far away as near; three.js' depth is 60 to 600 times coarser at 50 to 500 m, which the features have counted on

const FACTORS = { 200: 'zero', 201: 'one', 202: 'src', 203: 'one-minus-src', 204: 'src-alpha', 205: 'one-minus-src-alpha', 206: 'dst-alpha', 207: 'one-minus-dst-alpha', 208: 'dst', 209: 'one-minus-dst', 210: 'src-alpha-saturated' };
const mix = (src, dst, a = ['one', 'one-minus-src-alpha']) => ({ color: { operation: 'add', srcFactor: src, dstFactor: dst }, alpha: { operation: 'add', srcFactor: a[0], dstFactor: a[1] } });
/** How a material goes together with what is there. */
export function blendOf(m) {
  if (m.blending === 5) { const s = FACTORS[m.blendSrc], d = FACTORS[m.blendDst]; return mix(s, d, [FACTORS[m.blendSrcAlpha] ?? s.replace(/src$/, 'src-alpha').replace(/dst$/, 'dst-alpha'), FACTORS[m.blendDstAlpha] ?? d.replace(/src$/, 'src-alpha').replace(/dst$/, 'dst-alpha')]); }
  if (m.blending === 2) return mix(m.premultipliedAlpha ? 'one' : 'src-alpha', 'one', ['zero', 'one']);
  if (m.blending === 4) return mix('dst', 'one-minus-src-alpha', ['zero', 'one']);
  if (m.blending === 0 || !m.transparent) return undefined;
  return mix(m.premultipliedAlpha ? 'one' : 'src-alpha', 'one-minus-src-alpha');
}
const COMPARE = ['never', 'always', 'greater', 'greater-equal', 'equal', 'less-equal', 'less', 'not-equal']; // three's depthFunc, turned round as near is 1 here

const SURFACED = new Set(['solid', 'laid', 'depth']);

export function createRaster(device, { THREE, assembler, buffers, textures, toWGSL }) {
  const S = GPUShaderStage, programs = new Map(), records = new WeakMap(), states = new WeakMap(), ways = new WeakMap(), failed = new Map();
  const morphs = createMorphs(THREE);
  let waiting = 0, frame = 0;
  const nothing = device.createShaderModule({ label: 'nothing', code: '@fragment fn fs() {}' }); // for a depth without colours

  // ---------- What all draws share
  const frameLayout = device.createBindGroupLayout({ label: 'frame', entries: [{ binding: 0, visibility: S.VERTEX | S.FRAGMENT | S.COMPUTE, buffer: {} }] });
  const plain = { binding: 0, visibility: S.VERTEX | S.FRAGMENT, buffer: { hasDynamicOffset: true, minBindingSize: O.size } };
  const objectLayout = device.createBindGroupLayout({ label: 'object', entries: [plain] });
  let room = 0, taken = 0, objects = null, objectGroup = null, numbers = null; const old = [];
  /** For n more objects in this picture. Lists prepared before keep their buffer until it is drawn. */
  function makeRoom(n) {
    if (taken + n <= room) return;
    room = Math.ceil((taken + n) * 1.3 / 256) * 256; taken = 0;
    if (objects) old.push(objects);
    objects = device.createBuffer({ label: 'objects', size: room * STEP, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
    objectGroup = device.createBindGroup({ layout: objectLayout, entries: [{ binding: 0, resource: { buffer: objects, size: O.size } }] });
    numbers = new Float32Array(room * STEP / 4); // receiveShadow stays 0
    skinned = new WeakMap();
  }
  let skinned = new WeakMap(); // bone texture -> bind group

  /** What cannot be drawn is missing from the city: say so, once. */
  function fail(name, err) {
    if (!failed.has(name)) console.error(`[webgpu] cannot be drawn: ${name}:`, err);
    failed.set(name, String(err.message ?? err));
  }

  // ---------- Shaders and pipelines
  function programOf(o, material) {
    const made = assembler.program(o, material);
    let p = programs.get(made.key);
    if (p) return p;
    programs.set(made.key, p = { id: programs.size, name: material.name || material.type, pipelines: new Map(), ok: false });
    try {
      const w = toWGSL(made), stage = (s) => (s?.includes?.('vertex') ? S.VERTEX : 0) | (s?.includes?.('fragment') ? S.FRAGMENT : 0) || S.VERTEX | S.FRAGMENT;
      const own = (group) => w.textures.filter((t) => t.group === group), taken = new Set();
      const entry = (t) => [
        { binding: t.binding, visibility: stage(t.stages), texture: { sampleType: t.sampleType ?? 'float', viewDimension: t.dimension } },
        ...(t.samplerBinding == null || taken.has(`${t.group}/${t.samplerBinding}`) ? [] : (taken.add(`${t.group}/${t.samplerBinding}`), [{ binding: t.samplerBinding, visibility: stage(t.stages), sampler: {} }])),
      ];
      p.w = w; p.module = device.createShaderModule({ label: p.name, code: w.code });
      p.objectTextures = own(1).filter((t) => OBJECT_TEXTURES.includes(t.name));
      p.objectLayout = p.objectTextures.length ? device.createBindGroupLayout({ entries: [plain, ...own(1).flatMap(entry)] }) : objectLayout;
      p.textures = own(2);
      p.layout = device.createBindGroupLayout({ label: p.name, entries: [...(w.uniformSize ? [{ binding: 0, visibility: S.VERTEX | S.FRAGMENT, buffer: {} }] : []), ...p.textures.flatMap(entry)] });
      p.pipelineLayout = device.createPipelineLayout({ bindGroupLayouts: [frameLayout, p.objectLayout, p.layout] });
      p.ok = true;
    } catch (err) { fail(p.name, err); }
    return p;
  }

  const topology = (o) => (o.isPoints ? 'point-list' : o.isLineSegments ? 'line-list' : o.isLine ? 'line-strip' : 'triangle-list');
  function pipelineOf(p, plan, o, m, role, to, turned, strip) {
    const { key: target, formats } = to, cull = ['back', 'front', 'none'][m.side];
    const variant = to.variant?.(o, m) ?? '', squares = o.isPoints && p.w.pointSize; // squares: see glsl/to-wgsl.js
    const high = role === 'height', offset = m.polygonOffset && !high ? [Math.round(-m.polygonOffsetUnits * UNIT), -m.polygonOffsetFactor] : [0, 0];
    const key = [target, variant, role, plan.key, topology(o), squares, strip, cull, turned, m.blending, m.transparent, m.premultipliedAlpha, m.blending === 5 ? [m.blendSrc, m.blendDst, m.blendSrcAlpha, m.blendDstAlpha] : '', m.depthTest, m.depthWrite, m.depthFunc, m.colorWrite, offset].join();
    let made = p.pipelines.get(key);
    if (made) return made;
    p.pipelines.set(key, made = { ready: null, done: null });
    const blend = blendOf(m), all = GPUColorWrite.ALL, laid = role === 'laid';
    const targets = formats.map((format, k) => {
      if (role === 'depth' || high) return { format, writeMask: 0 };
      if (target !== 'surface') return { format, blend };
      const { name } = SURFACE[k];
      if (laid && name !== 'colour' && name !== 'glow') return { format, writeMask: 0 };
      return { format, blend: laid ? blend : undefined, writeMask: all };
    }).map((t, k) => (p.w.outputs === undefined || p.w.outputs.length > k || p.w.outputs > k ? t : { format: t.format, writeMask: 0 }));
    const kind = squares ? 'triangle-strip' : topology(o), lines = kind !== 'triangle-list' && !squares;
    const wanted = {
      label: p.name, layout: p.pipelineLayout,
      vertex: { module: p.module, entryPoint: 'vs', buffers: squares ? plan.layout.map((b) => ({ ...b, stepMode: 'instance' })) : plan.layout },
      fragment: { module: high ? nothing : p.module, entryPoint: 'fs', targets },
      primitive: { topology: kind, cullMode: lines || squares ? 'none' : cull, frontFace: turned ? 'cw' : 'ccw', ...(kind === 'line-strip' ? { stripIndexFormat: strip } : {}) },
      depthStencil: { format: DEPTH, depthCompare: m.depthTest ? COMPARE[m.depthFunc] : 'always', depthWriteEnabled: (m.depthWrite || high) && m.depthTest, ...(lines ? {} : { depthBias: offset[0], depthBiasSlopeScale: offset[1] }) },
    };
    const whole = to.describe?.(wanted, p, o, m) ?? wanted;
    if (to.now) { made.ready = device.createRenderPipeline(whole); return made; }
    waiting++;
    made.done = device.createRenderPipelineAsync(whole).then((pipeline) => { made.ready = pipeline; }, (err) => fail(`${p.name} (${o.name || o.parent?.name || o.type})`, err)).finally(() => { waiting--; });
    return made;
  }

  /** The same, without putting the long key together for each object of each picture: only when something in it has changed. */
  function pipelineFor(r, o, m, role, to, turned, strip) {
    const c = r.made[role];
    if (c && c.to === to.key && c.turned === turned && c.strip === strip && c.side === m.side && c.blending === m.blending && c.transparent === m.transparent && c.depthTest === m.depthTest && c.depthWrite === m.depthWrite
      && c.depthFunc === m.depthFunc && c.colorWrite === m.colorWrite && c.lifted === m.polygonOffset && c.units === m.polygonOffsetUnits && c.factor === m.polygonOffsetFactor) return c.pipeline;
    const pipeline = pipelineOf(r.program, r.plan, o, m, role, to, turned, strip);
    r.made[role] = { pipeline, to: to.key, turned, strip, side: m.side, blending: m.blending, transparent: m.transparent, depthTest: m.depthTest, depthWrite: m.depthWrite, depthFunc: m.depthFunc, colorWrite: m.colorWrite, lifted: m.polygonOffset, units: m.polygonOffsetUnits, factor: m.polygonOffsetFactor };
    return pipeline;
  }

  // ---------- Materials
  const STILL = 30, LOOK = 4; // a material whose numbers have not changed for STILL pictures is looked at in every LOOK-th: most never change, and there are hundreds
  /** The numbers and textures of a material for one program, up to date for this picture. */
  function stateOf(r, m, scene, o) {
    const p = r.program, known = r.state;
    if (known?.used === frame && !known.gone) return known;
    const morph = morphs.has(o), whose = morph ? r : m; // how far a shape is blended differs from object to object
    let own = states.get(whose); if (!own) states.set(whose, own = new Map());
    let s = own.get(p);
    if (!s) {
      own.set(p, s = { gone: false, used: -1, still: 0, turn: own.size + p.id, views: [], group: null, uniforms: null, packer: null, buffer: null });
      if (p.w.uniformSize) {
        s.packer = packer(p.w.uniforms, p.w.uniformSize);
        s.buffer = device.createBuffer({ label: p.name, size: s.packer.data.byteLength, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
        m.addEventListener('dispose', () => { s.buffer?.destroy(); s.buffer = null; s.gone = true; own.delete(p); });
      }
    }
    r.state = s;
    if (s.used === frame) return s;
    s.used = frame;
    if (s.group && s.still > STILL && s.freed === textures.freed && (frame + s.turn) % LOOK) return s;
    s.freed = textures.freed;
    const uniforms = assembler.uniforms(m);
    refresh(uniforms, m, scene);
    if (s.packer?.pack(morph ? morphs.uniforms(uniforms, o) : uniforms)) { device.queue.writeBuffer(s.buffer, 0, s.packer.data); s.still = 0; } else s.still++;
    let changed = !s.group;
    p.textures.forEach((t, k) => {
      let v = uniforms[t.name]?.value; if (Array.isArray(v)) v = v[t.index ?? 0];
      const view = textures.view(v, t.dimension);
      if (s.views[k] !== view) { s.views[k] = view; changed = true; }
      t.now = v;
    });
    if (!changed) return s;
    const entries = s.buffer ? [{ binding: 0, resource: { buffer: s.buffer } }] : [], taken = new Set();
    p.textures.forEach((t, k) => {
      entries.push({ binding: t.binding, resource: s.views[k] });
      if (t.samplerBinding != null && !taken.has(t.samplerBinding)) { taken.add(t.samplerBinding); entries.push({ binding: t.samplerBinding, resource: textures.sampler(t.now) }); }
    });
    s.group = device.createBindGroup({ layout: p.layout, entries });
    return s;
  }

  // ---------- Objects
  const eye = new THREE.Matrix4(), turn = new THREE.Matrix3();
  const HOME = new THREE.Matrix4();
  /** Where it was in the picture before. home: at the origin and unturned, now and then, as most merged shapes of the city are. */
  function wayOf(o) {
    let w = ways.get(o);
    if (!w) ways.set(o, w = { now: o.matrixWorld.clone(), was: o.matrixWorld.clone(), frame, turned: o.matrixWorld.determinant() < 0, still: true, home: o.matrixWorld.equals(HOME) });
    return w;
  }
  /** Is it round about an axis through its own middle, as a wheel is? */
  function isRound(geometry) {
    if (!geometry.boundingBox) geometry.computeBoundingBox();
    const { min, max } = geometry.boundingBox, r = [max.x, max.y, max.z], near = (a, b) => Math.abs(a - b) < 0.03 * Math.max(a, b);
    const own = [near(max.x, -min.x), near(max.y, -min.y), near(max.z, -min.z)];
    return [[0, 1], [1, 2], [2, 0]].some(([i, k]) => own[i] && own[k] && near(r[i], r[k]));
  }
  /**
   * A wheel is taken for one that does not turn: it looks the same, and its spokes run into each other, as on a photo. If each point were followed round the hub, its past would be looked for behind the mudguard, and the
   * street beside the rim would be torn along.
   */
  function unspun(w, geometry) {
    const a = w.now.elements, b = w.was.elements, turned = (i) => a[i] * b[i] + a[i + 1] * b[i + 1] + a[i + 2] * b[i + 2] < 0.999 * Math.hypot(a[i], a[i + 1], a[i + 2]) * Math.hypot(b[i], b[i + 1], b[i + 2]);
    if (!turned(0) && !turned(4) && !turned(8)) return;
    if (w.round ??= isRound(geometry)) { const [x, y, z] = b.slice(12); w.was.copy(w.now).setPosition(x, y, z); }
  }
  function follow(w, { matrixWorld, geometry }) {
    if (w.frame === frame) return;
    const same = w.now.equals(matrixWorld);
    if (!same || !w.still) {
      w.was.copy(w.frame === frame - 1 ? w.now : matrixWorld);
      if (!same) { w.now.copy(matrixWorld); w.turned = matrixWorld.determinant() < 0; unspun(w, geometry); }
      w.still = same; w.home = same && matrixWorld.equals(HOME);
    }
    w.frame = frame;
  }
  function recordOf(o, geometry, m) {
    let own = records.get(o); if (!own) records.set(o, own = new Map());
    let r = own.get(m);
    if (r && r.version === m.version && r.geometry === geometry && r.colours === !!o.instanceColor && r.toneMapped === m.toneMapped && r.plan.same()) return r;
    const program = programOf(o, m);
    r = { version: m.version, geometry, colours: !!o.instanceColor, program, plan: program.ok ? buffers.corners(o, geometry, program.w.attributes) : { same: () => true }, way: null, state: null, made: {}, toneMapped: m.toneMapped, unlit: shines(m, o) };
    own.set(m, r);
    return r;
  }
  const stripOf = ({ index }) => (index ? (index.array.BYTES_PER_ELEMENT === 4 ? 'uint32' : 'uint16') : undefined);
  /**
   * Does it move by itself? People and what drives are written anew in every picture. Most other instances may change, too, but are only laid out anew now and then as one rides (hedges, trees, parked cars, benches):
   * they keep their light, are smoothed for longer, and snow lies on them.
   */
  const rewritten = new WeakMap();
  function moves(o) {
    if (o.isSkinnedMesh) return true;
    if (!o.isInstancedMesh) return false;
    if (o.parent?.isInstancedMesh && o.parent.material === o.material) o = o.parent; // a copy of those in view, chosen anew whenever one looks round (core/perf-instances.js)
    const { version } = o.instanceMatrix; // not its usage: the cabins of the big wheel and the trains of the coasters are said to stand still
    let r = rewritten.get(o); if (!r) rewritten.set(o, r = { version, frame: -9, times: 0 });
    if (r.version !== version) { r.times = frame - r.frame < 3 ? r.times + 1 : 1; r.version = version; r.frame = frame; }
    return r.times > 30 || frame - r.frame < 3; // after 30 pictures in a row for good: a car stays one while the game waits
  }

  /** The numbers of OBJECT, as number k. home: the number of one in this list that stands at the origin, to copy from, or -1. */
  function writeObject(k, o, { way, unlit }, camera, home) {
    const at = k * STEP / 4;
    numbers[at + O.gUnlit / 4] = unlit; numbers[at + O.gMoves / 4] = +!!moves(o);
    if (home >= 0) { const from = home * STEP / 4; numbers.copyWithin(at, from, from + SAME); return; }
    eye.multiplyMatrices(camera.matrixWorldInverse, o.matrixWorld); turn.getNormalMatrix(eye);
    numbers.set(o.matrixWorld.elements, at + O.modelMatrix / 4);
    numbers.set(eye.elements, at + O.modelViewMatrix / 4);
    const e = turn.elements, n = at + O.normalMatrix / 4;
    for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) numbers[n + 4 * c + r] = e[3 * c + r];
    numbers.set(way.was.elements, at + O.gModelWas / 4);
    if (o.isSkinnedMesh) { numbers.set(o.bindMatrix.elements, at + O.bindMatrix / 4); numbers.set(o.bindMatrixInverse.elements, at + O.bindMatrixInverse / 4); }
  }
  function objectGroupOf(p, o) {
    if (!p.objectTextures.length) return objectGroup;
    const bones = o.skeleton; if (bones && !bones.boneTexture) bones.computeBoneTexture();
    const morph = morphs.has(o), key = morph ? o : bones?.boneTexture ?? o; let g = skinned.get(key);
    if (g?.layout !== p.objectLayout) {
      skinned.set(key, g = { layout: p.objectLayout, group: device.createBindGroup({ layout: p.objectLayout, entries: [{ binding: 0, resource: { buffer: objects, size: O.size } }, ...p.objectTextures.flatMap((t) => {
        const value = t.name === 'boneTexture' ? bones?.boneTexture : morph ? morphs.texture(o) : null;
        return [{ binding: t.binding, resource: textures.view(value, t.dimension) }, ...(t.samplerBinding == null ? [] : [{ binding: t.samplerBinding, resource: textures.sampler(value) }])];
      })] }) });
    } else if (bones?.boneTexture) textures.view(bones.boneTexture, '2d'); // sends what has changed
    return g.group;
  }

  // ---------- One picture
  const frameNumbers = new Float32Array(F.size / 4), frameWhole = new Uint32Array(frameNumbers.buffer);
  return {
    frameLayout,
    /** Before the first draw of a picture. */
    begin() { frame++; taken = 0; buffers.begin(); for (const b of old.splice(0)) b.destroy(); },
    /** A buffer with the numbers of FRAME, for one camera. */
    frameOf(label = 'frame') {
      const buffer = device.createBuffer({ label, size: F.size, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
      return { buffer, group: device.createBindGroup({ layout: frameLayout, entries: [{ binding: 0, resource: { buffer } }] }) };
    },
    /** v: { projection, view, clipNow, clipWas, inverse: Matrix4; position, size: [w, h], shake: [x, y, number, seconds], orthographic, sun: {direction, color}, hemisphere: {direction, skyColor, groundColor}, ambient, exposure } */
    writeFrame({ buffer }, v) {
      const put = (name, list, more = 0) => frameNumbers.set(list, F[name] / 4 + more), rgb = (c) => [c.r, c.g, c.b], xyz = (d) => [d.x, d.y, d.z];
      put('projectionMatrix', v.projection.elements); put('viewMatrix', v.view.elements); put('gClipNow', v.clipNow.elements); put('gClipWas', v.clipWas.elements); put('gInverse', v.inverse.elements);
      put('cameraPosition', xyz(v.position)); frameWhole[F.isOrthographic / 4] = +!!v.orthographic;
      put('gSize', [v.size[0], v.size[1], 1 / v.size[0], 1 / v.size[1]]); put('gShake', v.shake);
      put('sunLights', xyz(v.sun.direction)); put('sunLights', rgb(v.sun.color), 4);
      put('hemisphereLights', xyz(v.hemisphere.direction)); put('hemisphereLights', rgb(v.hemisphere.skyColor), 4); put('hemisphereLights', rgb(v.hemisphere.groundColor), 8);
      put('ambientLightColor', rgb(v.ambient)); frameNumbers[F.toneMappingExposure / 4] = v.exposure;
      device.queue.writeBuffer(buffer, 0, frameNumbers);
    },
    /**
     * Prepares `list` (from list.js) for a picture: to = { key: 'surface' | ..., formats, mirrored: drawn upside down }. Returns draw(pass), to be called inside a render pass whose group 0 is set.
     * What is not ready yet (its pipeline is still being made) is left out; busy() tells how many.
     */
    prepare(list, scene, camera, to) {
      makeRoom(list.length);
      const draws = [], first = taken; let home = -1;
      for (const item of list) {
        const { o, geometry, material: m, role } = item, r = recordOf(o, geometry, m), p = r.program;
        if (!p.ok) continue;
        const instances = o.isInstancedMesh ? o.count : geometry.isInstancedBufferGeometry ? geometry.instanceCount : 1;
        if (!instances) continue;
        const k = first + draws.length, way = r.way ??= wayOf(o), { index } = geometry; // not before the first draw: what is only warmed up may have no place yet
        follow(way, o);
        const pipeline = pipelineFor(r, o, m, role, to, way.turned !== !!to.mirrored, stripOf(geometry));
        const state = stateOf(r, m, scene, o);
        if (!pipeline.ready) continue;
        const range = geometry.drawRange, squares = o.isPoints && p.w.pointSize, most = index && !squares ? index.count : geometry.attributes.position?.count ?? 0;
        const from = Math.max(range.start, item.group?.start ?? 0), till = Math.min(most, range.start + range.count, item.group ? item.group.start + item.group.count : Infinity);
        if (till <= from) continue;
        const plain = way.home && !o.isSkinnedMesh;
        writeObject(k, o, r, camera, plain ? home : -1);
        if (plain) home = k;
        draws.push({ pipeline: pipeline.ready, object: objectGroupOf(p, o), material: state.group, corners: r.plan.buffers.map((get) => get(instances)), index: !squares && index && buffers.index(index), from, count: till - from, instances: instances === Infinity ? 1 : instances, squares });
      }
      if (draws.length) device.queue.writeBuffer(objects, first * STEP, numbers.buffer, first * STEP, draws.length * STEP);
      taken += draws.length;
      return (pass) => {
        let pipeline = null, material = null, index = null; const corners = [];
        draws.forEach((d, k) => {
          if (d.pipeline !== pipeline) pass.setPipeline(pipeline = d.pipeline);
          pass.setBindGroup(1, d.object, [(first + k) * STEP]);
          if (d.material !== material) pass.setBindGroup(2, material = d.material);
          for (let i = 0; i < d.corners.length; i++) if (corners[i] !== d.corners[i]) pass.setVertexBuffer(i, corners[i] = d.corners[i]);
          if (d.squares) { pass.draw(4, d.count, 0, d.from); return; }
          if (!d.index) { pass.draw(d.count, d.instances, d.from); return; }
          if (d.index.buffer !== index) pass.setIndexBuffer(index = d.index.buffer, d.index.format);
          pass.drawIndexed(d.count, d.instances, d.from);
        });
        return draws.length;
      };
    },
    /** Has the pipeline for something made that will be drawn later on: into the surface pictures (to), or over the finished light (through). Returns a promise, or nothing if there is nothing to wait for. */
    warm(o, m, to, through) {
      const role = roleOf(m, o), target = SURFACED.has(role) ? to : role && through;
      if (!target) { assembler.program(o, m); return; }
      const { program: p, plan } = recordOf(o, o.geometry, m);
      if (!p.ok) return;
      const make = (as) => pipelineOf(p, plan, o, m, as, target, o.matrixWorld?.determinant() < 0, stripOf(o.geometry)).done;
      return hasNoHeight(role, m) ? Promise.all([make(role), make('height')]) : make(role);
    },
    busy: () => waiting,
    /** name -> what is wrong, of the shaders that could not be made. */
    failed, fail,
    get programs() { return programs.size; },
    destroy() { objects?.destroy(); },
  };
}
