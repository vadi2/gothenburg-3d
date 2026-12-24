// Heavy extras for the Cinematic level: big textures, dense models, geometry that takes long to build.
// They are fetched and built after the game is playable, one job at a time, so they never delay loading.
// In Standard nearly all jobs are dropped: nothing runs and nothing is downloaded.
//
//   ctx.later('cathedral', async ({ texture, model, add, pause }) => {
//     const stone = await texture('cinematic/stone.webp', { srgb: true, repeat: true });
//     const { scene } = await model('cinematic/cathedral.glb');
//     scene.traverse((o) => { if (o.isMesh) o.material.map = stone; });
//     await add(scene);        // drawn from now on
//     simple.visible = false;  // the Standard version makes way only once its successor is there
//   });
//
// A small extra that Standard needs too (core/materials.js, bike/rider.js) says so: ctx.later(name, job, { standard: true }).
// Something the player is waiting for, such as the sky for another time of day, need not queue: { first: true }. For small files only.
//
// Always draw the Standard version first: a job starts seconds after the city appears, and may fail.
// Files go in public/cinematic/. Textures: WebP or AVIF. Models: .glb, compressed with
//   npx @gltf-transform/cli optimize in.glb out.glb --compress meshopt --texture-compress webp
// What Standard loads too goes elsewhere (public/models/, public/materials/).
// List where they come from in credits/t##.html (CLAUDE.md, rule 5).
import { onePass } from './warm-programs.js';
const url = (path) => import.meta.env.BASE_URL + path;

/** Resolves when the browser has time to spare, at the latest after half a second. */
const pause = () => new Promise((r) => { if (window.requestIdleCallback) requestIdleCallback(() => r(), { timeout: 500 }); else setTimeout(r, 30); });
const frame = () => new Promise((r) => requestAnimationFrame(() => r()));

async function download(path) {
  const res = await fetch(url(path), { priority: 'low' });
  // A server may answer a wrong address with its start page.
  if (!res.ok || res.headers.get('content-type')?.startsWith('text/html')) throw new Error(`${path}: not found (${res.status})`);
  return res;
}

export function createLater(ctx) {
  const { THREE, renderer, scene, camera } = ctx;
  const queue = [], early = [], stats = { waiting: 0, done: 0, failed: 0 };
  let started = false, busy = false;

  /** An image for a material. srgb: true for colour, false for data such as normals and roughness. */
  async function texture(path, { srgb = false, repeat = false, anisotropy = 8 } = {}) {
    const blob = await (await download(path)).blob();
    // Decoded off the main thread. An ImageBitmap cannot be flipped at upload like an <img>, so flip it here.
    const t = new THREE.Texture(await createImageBitmap(blob, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }));
    t.flipY = false;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = Math.min(anisotropy, renderer.capabilities.getMaxAnisotropy());
    t.needsUpdate = true;
    return t;
  }

  /** A .glb file as three.js returns it: { scene, animations, ... }. */
  let loader;
  async function model(path) {
    const data = download(path).then((r) => r.arrayBuffer());
    data.catch(() => {}); // reported below
    loader ??= Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/libs/meshopt_decoder.module.js')])
      .then(([{ GLTFLoader }, { MeshoptDecoder }]) => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder));
    loader.catch(() => { loader = null; }); // the next model tries again
    return (await loader).parseAsync(await data, '');
  }

  /** Puts an object in the scene once its shaders and textures are on the graphics card, to avoid a stutter. */
  async function add(object, parent = scene) {
    const textures = new Set();
    object.traverse((o) => {
      for (const m of [o.material ?? []].flat()) for (const v of Object.values(m)) if (v?.isTexture && !v.isRenderTargetTexture) textures.add(v);
      if (o.material) onePass(o.material);
    });
    for (const t of textures) { await pause(); await frame(); renderer.initTexture(t); }
    await renderer.compileAsync(object, camera, scene);
    await frame();
    parent.add(object);
    return object;
  }

  async function one({ name, job }) {
    await pause();
    const t = performance.now();
    try {
      await job({ texture, model, add, pause });
      stats.done++;
    } catch (err) {
      // The Standard version is still there, so a lost extra is not an error of the game.
      console.warn(`[later ${name}]`, err);
      stats.failed++;
    }
    stats.waiting--;
    ctx.timings[`later:${name}`] = Math.round(performance.now() - t);
  }

  async function run() {
    if (busy || !started) return;
    busy = true;
    while (queue.length) await one(queue.shift());
    busy = false;
  }

  return {
    later(name, job, { standard = false, first = false } = {}) {
      if (ctx.quality !== 'cinematic' && !standard) return;
      ctx.stats.later = stats;
      stats.waiting++;
      // Beside whatever is running. Before the start too: one of these may itself wait for something else, and the sky must not wait with it.
      if (first) { if (started) one({ name, job }); else early.push({ name, job }); return; }
      queue.push({ name, job });
      run();
    },
    /** Called once by boot. The first frames are the slowest: let them pass. */
    async start() {
      await frame(); await frame();
      started = true;
      early.splice(0).forEach(one);
      run();
    },
  };
}
