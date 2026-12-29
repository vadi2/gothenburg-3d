// Prepares shader programs before they are needed. main.js compiles what exists when the game starts; this does the
// rest, one new program per frame while the player is still looking down at the city: meshes added later, and the
// programs that draw shadows. Without it, landing builds some twenty programs within a few frames, and the game stands still.
// A browser that links programs in the background (most do) then has them ready in time.
import * as THREE from 'three';

const SHADOW_SIDE = { [THREE.FrontSide]: THREE.BackSide, [THREE.BackSide]: THREE.FrontSide, [THREE.DoubleSide]: THREE.DoubleSide };

/** A stand-in for a mesh that does not exist yet. `colour`: numbers per vertex colour. */
export function likeMesh(material, colour = 3) {
  const g = new THREE.BufferGeometry();
  for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2], ['color', colour]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(3 * n), n));
  return new THREE.Mesh(g, material);
}

/**
 * three.js draws a transparent two-sided thing twice, first its backs and then its fronts, and looks up its program anew each time.
 * What leaves no depth behind (nets, wires, panes) shows all of both anyway: once will do.
 */
export function onePass(material) {
  for (const m of list(material)) if (m.transparent && !m.depthWrite && m.side === THREE.DoubleSide) m.forceSinglePass = true;
}

/** What a program depends on besides the material. */
export const shape = (o) => [!!o.isInstancedMesh, !!o.instanceColor, !!o.isSkinnedMesh, o.geometry.attributes.color?.itemSize, !!o.geometry.attributes.normal].join();

const list = (m) => (Array.isArray(m) ? m : [m]);

export function warmPrograms(ctx) {
  const { renderer, scene, camera } = ctx;
  const queue = [], known = new Map(); // what a program is for -> the program, once it is being built
  const held = []; // { object, keys }: hidden until the programs of these keys are ready
  const depths = new Map(); // three.js keeps its own depth materials to itself; programs are shared between equal ones
  const lit = [], perProgram = new Set(); // { o, material, look }: what has other programs when the lamps are lit, see sky-warm.js; one for each program is enough
  let target = null; // stands in for the shadow map, which comes with the first frame

  // renderer.compile() does not note which version of a material it has compiled, so the first draw asks for the program anew. The number of
  // lights is part of what it asks for, also where no light counts: what was compiled by day and is first drawn when the lamps are lit
  // (their pools, glows and beams) was then built a second time, in the middle of the ride. Only where light does not count: there the
  // stand-in needs to be like the real thing in all that three.js compares.
  const compileAll = renderer.compile;
  renderer.compile = function (...what) {
    const materials = compileAll.apply(this, what);
    for (const m of materials) { const kept = renderer.properties.get(m); if (!kept.needsLights) kept.__version = m.version; }
    return materials;
  };

  /** What WebGLShadowMap copies from the visible material before it draws a shadow. */
  const shadowLook = (m) => ({ side: m.shadowSide ?? SHADOW_SIDE[m.side], alphaTest: m.alphaToCoverage ? 0.5 : m.alphaTest, map: m.map, alphaMap: m.alphaMap });
  function depthMaterial(look) {
    const key = [look.side, look.alphaTest > 0, !!look.map, !!look.alphaMap].join();
    if (!depths.has(key)) depths.set(key, new THREE.MeshDepthMaterial());
    return depths.get(key);
  }
  /** As much of a mesh as its programs depend on: keeps nothing alive. */
  const outline = ({ isInstancedMesh, instanceColor, isSkinnedMesh, geometry: { attributes: { position, normal, uv, color }, morphAttributes } }) => ({
    isMesh: true, isInstancedMesh, instanceColor: instanceColor && true, morphTexture: null, isSkinnedMesh,
    geometry: { attributes: Object.fromEntries(Object.entries({ position, normal, uv, color }).filter(([, a]) => a).map(([k, a]) => [k, { itemSize: a.itemSize }])), morphAttributes },
  });
  function want(o, material, look = null) {
    const key = `${material.uuid},${look ? [look.side, !!look.map] : ''},${shape(o)}`;
    if (!known.has(key)) {
      known.set(key, null);
      queue.push(() => {
        const program = compile(o, material, look);
        known.set(key, program);
        if (perProgram.has(program) || !(look || renderer.properties.get(material).needsLights)) return;
        perProgram.add(program);
        lit.push({ o: outline(o), material, look });
      });
    }
    return key;
  }

  /** `look`: for a shadow. */
  function compile(o, material, look) {
    const { fog, environment } = scene, was = renderer.getRenderTarget();
    if (look) { // as WebGLShadowMap draws: into a texture, and without the scene's air
      scene.fog = scene.environment = null;
      renderer.setRenderTarget(target ??= new THREE.WebGLRenderTarget(1, 1));
      Object.assign(material, look);
    }
    const like = Object.create(o, { material: { value: material } });
    try {
      renderer.compile({ traverse: (fn) => fn(like), traverseVisible() {} }, camera, scene);
    } finally {
      Object.assign(scene, { fog, environment });
      renderer.setRenderTarget(was);
    }
    return renderer.properties.get(material).currentProgram;
  }
  ctx._warmed = { lit, compile: ({ o, material, look }) => compile(o, material, look) };
  const ready = (key) => known.get(key)?.isReady();

  ctx.waitFor('shaders', () => held.length > 0);
  const age = new WeakMap(); // program -> frames since it was built; Infinity: asked
  /**
   * A linked program still makes the page wait for the driver the first time it is drawn with: three.js then asks for its
   * messages, uniforms and attributes. Landing draws with some forty for the first time at once, so ask for one per frame before that.
   * Not in its first second: not every browser can say whether a program is linked (isReady() is always true then), and asking waits for it.
   */
  function askOne() {
    const end = performance.now() + 0.5;
    let asking = true;
    for (const p of renderer.info.programs) {
      const frames = age.get(p) ?? 0;
      if (frames === Infinity) continue;
      if (!asking || frames < 60 || !p.isReady()) { age.set(p, frames + 1); continue; }
      age.set(p, Infinity);
      p.getUniforms(); // takes no time if it has been drawn with
      asking = performance.now() < end;
    }
  }

  return {
    /** Resolves when the graphics card has everything that was handed to it, so that nothing is waited for at first sight. */
    async ready() {
      this.flush();
      for (const p of [...renderer.info.programs]) {
        for (let i = 0; !p.isReady() && i < 500; i++) { await new Promise((r) => { setTimeout(r, 10); }); ctx.loading.stir(); }
        p.getUniforms(); // see askOne
        age.set(p, Infinity);
        await ctx.loading.breath();
      }
    },
    /**
     * `what` is a mesh that will be drawn some time (it need not be in the scene), or a function that compiles one
     * program by itself. `compiled`: only the shadow of the mesh is new. Returns the keys of its programs.
     */
    add(what, compiled = false) {
      if (typeof what === 'function') queue.push(what);
      const keys = [];
      if (!what.geometry || !what.material) return keys;
      onePass(what.material);
      for (const m of list(what.material)) {
        if (!compiled) keys.push(want(what, m));
        if (!what.castShadow || !ctx.sun?.castShadow) continue;
        const look = shadowLook(m);
        keys.push(want(what, what.customDepthMaterial ?? depthMaterial(look), look));
      }
      return keys;
    },
    /** While loading: hand everything to the driver at once, so that it links while the next feature is built. */
    flush() {
      while (queue.length) queue.shift()();
    },
    /** Once per frame. Behind the loading screen: everything at once. */
    step() {
      const { loading } = ctx, t = performance.now(), many = loading.active;
      for (const [what, hold] of ctx._prepare.splice(0)) {
        const keys = [];
        if (what.traverse) what.traverse((o) => keys.push(...this.add(o)));
        else this.add(what);
        if (hold && what.visible && !keys.every(ready)) { what.visible = false; held.push({ object: what, keys }); }
      }
      const { programs } = renderer.info, before = programs.length, end = performance.now() + 2;
      while (queue.length && (many ? performance.now() < end + 50 : programs.length === before && performance.now() < end)) queue.shift()(); // most turn out to exist
      if (many) loading.did('Mixing the colours', performance.now() - t, !queue.length);
      else if (programs.length === before) askOne();
      for (let i = held.length; i-- > 0;) if (held[i].keys.every(ready)) { held[i].object.visible = true; held.splice(i, 1); }
    },
  };
}
