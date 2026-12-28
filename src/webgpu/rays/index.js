// Rays through the city around the rider, for compute and fragment shaders. Every mesh gets a tree of its own, built in a web worker and uploaded a few megabytes a
// picture; over all instances stand two trees: one for what stands still (built in a worker when it changes) and one for what moves (built on the page each time, it is
// small). See docs/webgpu/rays.md; the words in the buffers are explained in bvh.js.
import text from './rays.wgsl?raw';
import { buildTop, INSTANCE_WORDS, NODE_WORDS, refitMesh, runJob, TRI_WORDS } from './bvh.js';
import { Room } from './alloc.js';
import { pick } from './pick.js';

const NODE = NODE_WORDS * 4, TRI = TRI_WORDS * 4, INSTANCE = INSTANCE_WORDS * 4;
// room: triangles that the buffers hold from the start, and NODES as many nodes. Growing, or closing holes, makes a new buffer, and that is to be avoided during a ride (docs/webgpu/rays.md).
const LEVELS = { low: { triangles: 1.5e6, upload: 4 * 2 ** 20, room: 9e5 }, standard: { triangles: 1.5e6, upload: 4 * 2 ** 20, room: 1.6e6 }, high: { triangles: 6e6, upload: 8 * 2 ** 20, room: 2e6 } };
const NODES = 0.2; // for each triangle; along Avenyn it is 0.14
const STEPS = 6000; // through the trees, before a ray gives up; the longest usual one takes about 300
const GREY = 0x808080;
const NORMALIZED = { Int8Array: 127, Uint8Array: 255, Int16Array: 32767, Uint16Array: 65535 };

/** The corners of all triangles, 9 floats each: only the vertices that are used are copied. */
function gather({ positions, stride = 3, offset = 0, index = null, scale = 1, normalized = false }, into) {
  const n = Math.floor((index ? index.length : Math.floor((positions.length - offset + stride - 3) / stride)) / 3);
  const out = into ?? new Float32Array(n * 9), unit = normalized ? 1 / (NORMALIZED[positions.constructor.name] ?? 1) : 1;
  const sx = typeof scale === 'number' ? scale : scale[0], sy = typeof scale === 'number' ? scale : scale[1], sz = typeof scale === 'number' ? scale : scale[2];
  const low = normalized ? -1 : -Infinity; // the lowest signed number is a hair below -1
  for (let i = 0; i < n * 3; i++) {
    const v = offset + (index ? index[i] : i) * stride;
    out[i * 3] = Math.max(low, positions[v] * unit) * sx; out[i * 3 + 1] = Math.max(low, positions[v + 1] * unit) * sy; out[i * 3 + 2] = Math.max(low, positions[v + 2] * unit) * sz;
  }
  return out;
}

const HELD = 6; // meshes that a worker is given at a time
// Workers that build. Without them (Node, or when they fail to start) the page builds, one job after the other.
function makeBuilders(wanted) {
  const queue = [], workers = [], running = new Map();
  let next = 1, inline = false, stopped = false;
  const later = () => {
    if (stopped) return;
    if (inline) {
      if (!running.size && queue.length) { const job = queue.shift(); running.set(job.id, job); setTimeout(() => { running.delete(job.id); if (!stopped) { try { job.done(runJob(job.data)[0]); } catch (e) { job.fail(e); } later(); } }, 0); }
      return;
    }
    // Each has the next few at hand: most meshes are small, and a worker with nothing to do would wait until the page is free.
    for (let k = 0; k < HELD; k++) for (const w of workers) {
      if (w.jobs.length > k || !queue.length) continue;
      const job = queue.shift(); w.jobs.push(job);
      w.worker.postMessage({ id: job.id, job: job.data }, job.hand);
    }
  };
  const fallBack = (why) => {
    if (inline) return;
    console.warn(`rays: no workers (${why}), building on the page`);
    inline = true;
    for (const w of workers) { for (const job of w.jobs) job.fail(new Error('rays: its worker is gone')); w.worker.terminate(); }
    workers.length = 0;
    later();
  };
  if (typeof Worker === 'function' && wanted > 0) {
    try {
      for (let i = 0; i < wanted; i++) {
        const w = { worker: new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }), jobs: [] };
        w.worker.onmessage = ({ data }) => { const job = w.jobs.shift(); /* they answer in turn */ if (job) { if (data.error) job.fail(new Error(data.error)); else job.done(data.out); } later(); };
        w.worker.onerror = (e) => fallBack(e.message ?? 'error');
        workers.push(w);
      }
    } catch (e) { fallBack(e.message); }
  } else inline = true;
  return {
    /** first: before everything that waits; more important jobs before less important ones. */
    add(data, hand, importance, done, fail) {
      const job = { id: next++, data, hand, importance, done, fail };
      let i = queue.length;
      while (i > 0 && queue[i - 1].importance < importance) i--;
      queue.splice(i, 0, job);
      later();
      return job;
    },
    drop(job) { const i = queue.indexOf(job); if (i >= 0) queue.splice(i, 1); },
    stop() { stopped = true; queue.length = 0; for (const w of workers) w.worker.terminate(); },
  };
}

/**
 * opts: level 'low' | 'standard' | 'high'; steps: see STEPS; room: see LEVELS; maxTriangles; maxInstances; uploadBytes per picture; workers (0: build on the page); pick: true keeps a copy of everything here so that
 * pick() works (for tests); onEvict(id): a mesh made room for a more important one.
 */
export function createRays(device, opts = {}) {
  const level = LEVELS[opts.level] ?? LEVELS.standard, steps = opts.steps ?? STEPS;
  const binding = Math.min(device.limits.maxStorageBufferBindingSize, device.limits.maxBufferSize);
  const maxTriangles = Math.min(Math.round(opts.maxTriangles ?? level.triangles), Math.floor(binding / TRI));
  const maxInstances = Math.min(opts.maxInstances ?? 65536, Math.floor(binding / INSTANCE / 3));
  const maxMoving = Math.min(maxInstances, 8192), uploadBytes = opts.uploadBytes ?? level.upload, keepAll = !!opts.pick;
  const triMost = Math.min(maxTriangles + 65536, Math.floor(binding / TRI)); // a mesh that is replaced is there twice for a moment
  const nodeMost = Math.min(Math.ceil(triMost * 0.45) + 4096, Math.floor(binding / NODE));
  const topNodes = Math.ceil(maxInstances * 0.6) + 8, movingNodes = Math.ceil(maxMoving * 0.6) + 8; // more than eight-wide nodes over n things can ever be
  const STORAGE = GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC;
  const create = (label, size) => device.createBuffer({ label: `rays ${label}`, size, usage: STORAGE });

  // Meshes. A version is one build of a mesh: `live` is on the card and can be hit, `next` is on its way.
  const meshes = new Map(), slots = [], freeSlots = [], waiting = []; // waiting: meshes whose next version is built and waits for upload
  let reserved = 0;
  const room = opts.room ?? level.room, triRoom = new Room(Math.min(triMost, room)), nodeRoom = new Room(Math.min(nodeMost, Math.ceil(room * NODES)));
  let relocated = 0;
  let triBuffer = create('triangles', triRoom.size * TRI), nodeBuffer = create('nodes', nodeRoom.size * NODE);
  let table = new Uint32Array(4 + 8 * 16384), tableBuffer = create('meshes', table.byteLength), tableFrom = 0, tableTo = table.length; // [from, to): words to write

  // Instances: what the caller gave last, and the trees over it. The still tree has two places on the card, so that a new one can arrive over several pictures.
  const instanceBuffer = create('instances', (2 * maxInstances + maxMoving) * INSTANCE), topBuffer = create('top', (2 * topNodes + movingNodes) * NODE);
  let count = 0, transforms = new Float32Array(0), meshOf = new Int32Array(0), tints = new Uint32Array(0), flags = new Uint32Array(0);
  let moving = new Int32Array(64), movingCount = 0, movingDirty = false, movingTree = null, movingNew = false;
  let still = null, stillSide = 0, stillDirty = false, stillJob = null, stillUpload = null, stillStarted = 0, stillUses = new Set(), movingUses = new Set(), stillMs = 0, movingMs = 0, stillNumber = 0;

  const builders = makeBuilders(opts.workers ?? Math.max(1, Math.min(3, (globalThis.navigator?.hardwareConcurrency ?? 2) - 1)));
  const layout = device.createBindGroupLayout({ label: 'rays', entries: [0, 1, 2, 3, 4].map((i) => ({ binding: i, visibility: GPUShaderStage.COMPUTE | GPUShaderStage.FRAGMENT, buffer: { type: 'read-only-storage' } })) });
  let group = null, dead = false;

  /** Bindings 0.. of wgsl(): for who puts them into a group of its own (over/). Ask again each picture: buffers grow. */
  const resources = () => [tableBuffer, instanceBuffer, topBuffer, nodeBuffer, triBuffer].map((buffer) => ({ buffer }));
  const setTable = (word, values) => { table.set(values, word); tableFrom = Math.min(tableFrom, word); tableTo = Math.max(tableTo, word + values.length); };
  setTable(0, [0, 2 * topNodes, 0, 0]);
  const entry = (m) => 4 + 8 * m.slot;
  // Also what the trees over the instances need of each slot: the box of its mesh (centre, half) and what an instance record says for it.
  let meshBox = new Float32Array(6 * 1024), words = new Uint32Array(1024), slotOf = new Int32Array(0);
  const writeEntry = (m) => {
    const v = m.live;
    setTable(entry(m), [v ? v.node : 0, v ? v.tri : 0, m.gen, 0, ...new Uint32Array(m.glow.buffer), 0]);
    if (v) { meshBox.set(v.data.centre, m.slot * 6); meshBox.set(v.data.half, m.slot * 6 + 3); words[m.slot] = (m.slot | m.gen << 20) >>> 0; }
  };

  function newSlot(m) {
    m.slot = freeSlots.length ? freeSlots.pop() : slots.length;
    m.gen = ((slots[m.slot]?.gen ?? 0) + 1) & 0xfff || 1;
    slots[m.slot] = m;
    if (4 + 8 * (m.slot + 1) > table.length) { const more = new Uint32Array(table.length * 2); more.set(table); table = more; } // its buffer grows in update()
    if (m.slot >= words.length) {
      const b = new Float32Array(meshBox.length * 2), w = new Uint32Array(words.length * 2); b.set(meshBox); w.set(words); meshBox = b; words = w;
    }
  }

  const freeVersion = (v) => { if (!v) return; if (v.tri >= 0) triRoom.give(v.tri, v.triCount); if (v.node >= 0) nodeRoom.give(v.node, v.nodeCount); v.tri = v.node = -1; };
  const dropNext = (m) => {
    const v = m.next;
    if (!v) return;
    m.next = null;
    if (v.job) builders.drop(v.job);
    const i = waiting.indexOf(m); if (i >= 0) waiting.splice(i, 1);
    freeVersion(v);
    v.resolve(false);
  };
  const size = (m) => (m.next ?? m.live)?.asked ?? 0;

  function removeMesh(id) {
    const m = meshes.get(id);
    if (!m) return false;
    reserved -= size(m);
    dropNext(m);
    freeVersion(m.live);
    m.live = null;
    m.gen = (m.gen + 1) & 0xfff; // instances that still name it are passed over
    writeEntry(m);
    meshes.delete(id);
    freeSlots.push(m.slot);
    if (stillUses.has(id)) stillDirty = true;
    if (movingUses.has(id)) movingDirty = true;
    return true;
  }

  function setMesh(id, spec) {
    if (dead) return Promise.resolve(false);
    const { index = null, positions, stride = 3, offset = 0 } = spec;
    const n = Math.floor((index ? index.length : Math.floor((positions.length - offset + stride - 3) / stride)) / 3);
    const importance = spec.importance ?? 0;
    let m = meshes.get(id);
    let over = reserved - (m ? size(m) : 0) + n - maxTriangles;
    if (over > 0) { // the least important go, but only for something more important than each of them
      const lesser = [...meshes.values()].filter((o) => o !== m && o.importance < importance).sort((a, b) => a.importance - b.importance);
      if (lesser.reduce((sum, o) => sum + size(o), 0) < over) return Promise.resolve(false);
      for (const o of lesser) { if (over <= 0) break; over -= size(o); removeMesh(o.id); opts.onEvict?.(o.id); }
    }
    if (n <= 0) { if (m) removeMesh(id); return Promise.resolve(false); }
    const soup = gather(spec), colours = new Uint32Array(n);
    if (spec.colours) { colours.set(spec.colours.length > n ? spec.colours.subarray(0, n) : spec.colours); colours.fill(GREY, spec.colours.length); } else colours.fill(GREY);
    if (!m) { m = { id, live: null, next: null, glow: new Float32Array(3) }; newSlot(m); meshes.set(id, m); writeEntry(m); }
    reserved -= size(m);
    dropNext(m);
    reserved += n;
    m.importance = importance;
    const glow = new Float32Array(3); if (spec.glow) glow.set(spec.glow);
    const v = { asked: n, glow, tri: -1, node: -1, triCount: 0, nodeCount: 0, data: null, done: 0, job: null, resolve: null };
    // Only a mesh that may change shape keeps what a refit needs.
    v.shape = spec.dynamic || n <= 512 ? { stride, offset, scale: spec.scale ?? 1, normalized: !!spec.normalized, index: index ? index.slice() : null } : null;
    const ready = new Promise((ok) => { v.resolve = ok; });
    m.next = v;
    v.job = builders.add({ type: 'mesh', soup, colours }, [soup.buffer, colours.buffer], importance,
      (out) => { if (m.next !== v) return; v.job = null; v.data = out; v.triCount = out.count; v.nodeCount = out.nodes.length / NODE_WORDS; waiting.push(m); },
      (e) => { console.error(e); if (m.next === v) removeMesh(id); });
    return ready;
  }

  /** Another glow for a mesh, without sending it again (lamps that come on at dusk). */
  function setGlow(id, glow) {
    const m = meshes.get(id);
    if (!m) return false;
    m.glow.set(glow); m.next?.glow.set(glow);
    writeEntry(m);
    return true;
  }

  function updateMesh(id, positions) {
    const m = meshes.get(id), v = m?.live;
    if (!v?.shape || m.next || !v.data) return false;
    const soup = gather({ ...v.shape, positions });
    const before = v.data.half, half = refitMesh(v.data, soup);
    v.data.half = half;
    writeEntry(m); // the trees over the instances are built from it
    device.queue.writeBuffer(nodeBuffer, v.node * NODE, v.data.nodes);
    device.queue.writeBuffer(triBuffer, v.tri * TRI, v.data.tris);
    if (stillUses.has(id) && half.some((h, k) => h > before[k] + 0.01)) stillDirty = true;
    if (movingUses.has(id)) movingDirty = true;
    return true;
  }

  // Makes room for `n` records: a larger buffer, or the same with the holes closed. The blocks are copied on the card.
  function relocate(kind, n) {
    const tri = kind === 'tri', room = tri ? triRoom : nodeRoom, most = tri ? triMost : nodeMost, stride = tri ? TRI : NODE, at = tri ? 'tri' : 'node', len = tri ? 'triCount' : 'nodeCount';
    if (room.used + n > most) return false;
    const blocks = [];
    for (const m of meshes.values()) for (const v of [m.live, m.next]) if (v && v[at] >= 0 && v[len]) blocks.push({ at: v[at], n: v[len], v, m });
    // Grown by a quarter or so: slack counts against the bytes per triangle.
    const wanted = Math.min(most, Math.max(room.size, room.used + n > room.size * 0.9 ? Math.ceil(Math.max(room.size * 1.25, (room.used + n) * 1.1)) : room.size));
    const old = tri ? triBuffer : nodeBuffer, buffer = create(tri ? 'triangles' : 'nodes', wanted * stride), encoder = device.createCommandEncoder();
    for (const [from, to, length] of room.pack(blocks, wanted)) encoder.copyBufferToBuffer(old, from * stride, buffer, to * stride, length * stride);
    device.queue.submit([encoder.finish()]);
    old.destroy();
    if (tri) triBuffer = buffer; else nodeBuffer = buffer;
    for (const b of blocks) { b.v[at] = b.at; if (b.m.live === b.v) writeEntry(b.m); }
    group = null; relocated++;
    return true;
  }
  const take = (kind, n) => {
    const room = kind === 'tri' ? triRoom : nodeRoom;
    let at = room.take(n);
    if (at < 0 && relocate(kind, n)) at = (kind === 'tri' ? triRoom : nodeRoom).take(n);
    return at;
  };

  // Uploads waiting meshes, at most `budget` bytes, and makes each one live when all of it is there.
  function upload(budget) {
    while (waiting.length && budget > 0) {
      const m = waiting[0], v = m.next, { nodes, tris } = v.data;
      if (v.node < 0 && v.triCount) {
        v.tri = take('tri', v.triCount);
        v.node = v.tri < 0 ? -1 : take('node', v.nodeCount);
        if (v.node < 0) freeVersion(v);
        if (v.node < 0 && m.live) { freeVersion(m.live); m.live = null; writeEntry(m); continue; } // no room for both: the old one goes first
        if (v.node < 0) { console.warn(`rays: no room for mesh ${m.id} (${v.triCount} triangles)`); removeMesh(m.id); continue; }
      }
      const total = v.triCount ? nodes.byteLength + tris.byteLength : 0;
      while (v.done < total && budget > 0) {
        const inNodes = v.done < nodes.byteLength, source = inNodes ? nodes : tris, from = inNodes ? v.done : v.done - nodes.byteLength;
        const bytes = Math.min(source.byteLength - from, Math.max(4, budget & ~3));
        device.queue.writeBuffer(inNodes ? nodeBuffer : triBuffer, (inNodes ? v.node * NODE : v.tri * TRI) + from, source.buffer, source.byteOffset + from, bytes);
        v.done += bytes; budget -= bytes;
      }
      if (v.done < total) break;
      waiting.shift();
      const had = m.live;
      freeVersion(had);
      m.live = v; m.next = null; m.glow = v.glow;
      if (!v.triCount) m.live = null;
      else if (!keepAll && !v.shape) v.data = { centre: v.data.centre, half: v.data.half };
      writeEntry(m);
      if (stillUses.has(m.id)) stillDirty = true;
      if (movingUses.has(m.id)) movingDirty = true;
      v.resolve(!!v.triCount);
    }
    return budget;
  }

  // Which slot each of the listed instances is in, -1 while its mesh is not there; and which meshes they name.
  function slotsOf(list, n) {
    if (slotOf.length < count) slotOf = new Int32Array(transforms.length / 12);
    const uses = new Set();
    for (let j = 0; j < n; j++) {
      const i = list[j], id = meshOf[i];
      uses.add(id);
      const m = meshes.get(id);
      slotOf[i] = m?.live ? m.slot : -1;
    }
    return uses;
  }

  function buildMoving() {
    const t0 = performance.now(), n = Math.min(movingCount, maxMoving);
    movingUses = slotsOf(moving, n);
    movingTree = buildTop({ transforms, slot: slotOf, meshBox, word: words, tints, flags, list: moving, n, before: movingTree });
    movingDirty = false; movingNew = true;
    movingMs = performance.now() - t0;
  }

  /** -> the number that the still tree will have which holds them all (see `now`): until then, what has just stopped moving is in neither. */
  function setInstances(s) {
    const n = Math.min(s.count, maxInstances);
    if (s.count > maxInstances) console.warn(`rays: ${s.count} instances, room for ${maxInstances}`);
    if (n * 12 > transforms.length) {
      const room = Math.min(maxInstances, Math.max(1024, Math.ceil(n * 1.5))), grow = (a, Type, per) => { const b = new Type(room * per); b.set(a); return b; };
      transforms = grow(transforms, Float32Array, 12); meshOf = grow(meshOf, Int32Array, 1); tints = grow(tints, Uint32Array, 1); flags = grow(flags, Uint32Array, 1);
    }
    const from = Math.max(0, Math.min(s.still ?? 0, count, n));
    let kept = 0;
    while (kept < movingCount && moving[kept] < from) kept++;
    movingCount = kept;
    for (let i = from; i < n; i++) {
      const f = s.flags ? s.flags[i] : 0, t = s.tints ? s.tints[i] : 0xffffff, mesh = s.meshes[i], wasStill = i < count && !(flags[i] & 2);
      if (f & 2) {
        if (wasStill) stillDirty = true;
        if (movingCount === moving.length) { const more = new Int32Array(moving.length * 2); more.set(moving); moving = more; }
        moving[movingCount++] = i;
      } else if (!stillDirty) {
        if (!wasStill || meshOf[i] !== mesh || tints[i] !== t || flags[i] !== f) stillDirty = true;
        else for (let k = i * 12; k < i * 12 + 12; k++) if (transforms[k] !== s.transforms[k]) { stillDirty = true; break; }
      }
      meshOf[i] = mesh; tints[i] = t; flags[i] = f;
      for (let k = i * 12; k < i * 12 + 12; k++) transforms[k] = s.transforms[k];
    }
    for (let i = n; i < count; i++) if (!(flags[i] & 2)) { stillDirty = true; break; }
    count = n;
    if (movingCount > maxMoving) console.warn(`rays: ${movingCount} moving instances, room for ${maxMoving}`);
    buildMoving();
    if (stillDirty) { // so that a mesh that becomes ready later is noticed
      stillUses = new Set();
      for (let i = 0; i < count; i++) if (!(flags[i] & 2)) stillUses.add(meshOf[i]);
    }
    return stillNumber + (stillDirty ? 1 + !!(stillJob || stillUpload) : 0);
  }

  function startStill() {
    const list = new Int32Array(count);
    let n = 0;
    for (let i = 0; i < count; i++) if (!(flags[i] & 2)) list[n++] = i;
    stillUses = slotsOf(list, n); stillDirty = false; stillStarted = performance.now();
    const data = { type: 'top', transforms: transforms.slice(0, count * 12), slot: slotOf.slice(0, count), meshBox: meshBox.slice(0, slots.length * 6), word: words.slice(0, slots.length), tints: tints.slice(0, count), flags: flags.slice(0, count), list, n };
    stillJob = builders.add(data, Object.values(data).filter(ArrayBuffer.isView).map((a) => a.buffer), Infinity,
      (out) => { stillJob = null; stillMs = out.ms; stillUpload = { tree: out, nodes: placed(out.nodes, (1 - stillSide) * topNodes, (1 - stillSide) * maxInstances), done: 0 }; },
      (e) => { console.error(e); stillJob = null; });
  }

  // A tree's numbers count from its own start: moved to its place in the buffers.
  function placed(nodes, node, record) {
    const out = nodes.slice();
    for (let w = 0; w < out.length; w += NODE_WORDS) { out[w + 4] += node; out[w + 5] += record; }
    return out;
  }

  /** most: bytes to send at once, when no picture waits. */
  function update(most) {
    if (dead) return;
    let budget = most ?? uploadBytes;
    if (stillUpload) {
      const u = stillUpload, side = 1 - stillSide, { records } = u.tree, total = u.nodes.byteLength + records.byteLength;
      while (u.done < total && budget > 0) {
        const inNodes = u.done < u.nodes.byteLength, source = inNodes ? u.nodes : records, from = inNodes ? u.done : u.done - u.nodes.byteLength;
        const bytes = Math.min(source.byteLength - from, Math.max(4, budget & ~3));
        device.queue.writeBuffer(inNodes ? topBuffer : instanceBuffer, (inNodes ? side * topNodes * NODE : side * maxInstances * INSTANCE) + from, source.buffer, source.byteOffset + from, bytes);
        u.done += bytes; budget -= bytes;
      }
      if (u.done >= total) { stillSide = side; still = u.tree; stillNumber++; stillUpload = null; setTable(0, [side * topNodes]); }
    }
    upload(budget);
    if (movingDirty) buildMoving();
    if (movingNew) {
      device.queue.writeBuffer(topBuffer, 2 * topNodes * NODE, placed(movingTree.nodes, 2 * topNodes, 2 * maxInstances));
      if (movingTree.count) device.queue.writeBuffer(instanceBuffer, 2 * maxInstances * INSTANCE, movingTree.records);
      movingNew = false;
    }
    // While meshes are still arriving, not again at once for each of them.
    if (stillDirty && !stillJob && !stillUpload && (performance.now() - stillStarted > 250 || ![...meshes.values()].some((m) => m.next))) startStill();
    if (tableBuffer.size < table.byteLength) { tableBuffer.destroy(); tableBuffer = create('meshes', table.byteLength); group = null; tableFrom = 0; tableTo = table.length; relocated++; }
    if (tableTo > tableFrom) { device.queue.writeBuffer(tableBuffer, tableFrom * 4, table, tableFrom, tableTo - tableFrom); tableFrom = Infinity; tableTo = 0; }
  }

  return {
    setMesh, updateMesh, setGlow, removeMesh, setInstances, update, layout,
    has: (id) => !!meshes.get(id)?.live,
    get resources() { return resources(); },
    get bindGroup() {
      group ??= device.createBindGroup({ label: 'rays', layout, entries: resources().map((resource, binding) => ({ binding, resource })) });
      return group;
    },
    steps,
    /** How many still trees there have been. */
    get stillNumber() { return stillNumber; },
    wgsl: ({ group: g }) => text.replaceAll('RAYS_GROUP', String(g)).replace('RAYS_STEPS;', `${steps}u;`),
    /** Something is still on its way: keep calling update(). */
    get busy() { return !dead && ([...meshes.values()].some((m) => m.next) || stillDirty || !!stillJob || !!stillUpload || movingDirty || movingNew); },
    /** For the speed test, in every picture: { moving: things, age: how often their tree has been fitted since it was made, surface: half of that of all its nodes, in m2, still: things, number: how many trees of them there have been, triangles: room taken, sending: is a new tree of them under way, relocated: how often the triangles, the nodes or the list of meshes have gone to a new buffer } */
    get now() {
      const { count: moving = 0, age = 0, surface = 0 } = movingTree ?? {};
      return { moving, age, surface: Math.round(surface), still: still?.count ?? 0, number: stillNumber, triangles: triRoom.used, sending: !!stillJob || !!stillUpload, relocated };
    },
    get stats() {
      let triangles = 0, nodes = 0, waitingMeshes = 0, memory = transforms.byteLength + meshOf.byteLength * 3 + table.byteLength;
      for (const m of meshes.values()) {
        if (m.live) { triangles += m.live.triCount; nodes += m.live.nodeCount; }
        if (m.next) waitingMeshes++;
        for (const v of [m.live, m.next]) if (v) { memory += (v.data?.nodes?.byteLength ?? 0) + (v.data?.tris?.byteLength ?? 0) + (v.shape?.index?.byteLength ?? 0); }
      }
      for (const t of [still, movingTree]) if (t) memory += t.nodes.byteLength + t.records.byteLength;
      return {
        triangles, nodes, instances: (still?.count ?? 0) + (movingTree?.count ?? 0), meshes: meshes.size, waiting: waitingMeshes,
        cardBytes: triBuffer.size + nodeBuffer.size + tableBuffer.size + instanceBuffer.size + topBuffer.size,
        usedBytes: triangles * TRI + nodes * NODE, memoryBytes: memory, topMs: movingMs, stillMs, maxTriangles, maxInstances,
      };
    },
    pick(origin, direction, most = 1e30, seed = -1, any = false) {
      if (!keepAll) throw new Error('rays: pick() needs createRays(device, { pick: true })');
      return pick({
        tops: [still, movingTree].filter(Boolean),
        mesh: (w) => { const m = slots[w & 0xfffff]; return m && meshes.get(m.id) === m && m.gen === w >>> 20 && m.live ? { nodes: m.live.data.nodes, tris: m.live.data.tris, glow: [...m.glow] } : null; },
      }, origin, direction, most, seed, any);
    },
    destroy() {
      if (dead) return;
      for (const m of meshes.values()) m.next?.resolve(false);
      dead = true;
      builders.stop();
      for (const b of [triBuffer, nodeBuffer, tableBuffer, instanceBuffer, topBuffer]) b.destroy();
    },
  };
}
