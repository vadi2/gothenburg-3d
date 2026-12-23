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

const list = (m) => (Array.isArray(m) ? m : [m]);

export function warmPrograms(ctx, shadow) {
  const { renderer, scene, camera } = ctx;
  const queue = [], known = new Set();
  const depths = new Map(); // three.js keeps its own depth materials to itself; programs are shared between equal ones

  /** What WebGLShadowMap copies from the visible material before it draws a shadow. */
  const shadowLook = (m) => ({ side: m.shadowSide ?? SHADOW_SIDE[m.side], alphaTest: m.alphaToCoverage ? 0.5 : m.alphaTest, map: m.map, alphaMap: m.alphaMap });
  function depthMaterial(look) {
    const key = [look.side, look.alphaTest > 0, !!look.map, !!look.alphaMap].join();
    if (!depths.has(key)) depths.set(key, new THREE.MeshDepthMaterial());
    return depths.get(key);
  }
  /** What a program depends on besides the material. */
  const shape = (o) => [!!o.isInstancedMesh, !!o.instanceColor, !!o.isSkinnedMesh, o.geometry.attributes.color?.itemSize, !!o.geometry.attributes.normal].join();
  function add(o, material, look = null) {
    const key = `${material.uuid},${look ? [look.side, !!look.map] : ''},${shape(o)}`;
    if (known.has(key)) return;
    known.add(key);
    queue.push(() => compile(o, material, look));
  }

  /** `look`: for a shadow. */
  function compile(o, material, look) {
    const { fog, environment } = scene, was = renderer.getRenderTarget();
    if (look) { // as WebGLShadowMap draws: into the map, and without the scene's air
      scene.fog = scene.environment = null;
      renderer.setRenderTarget(shadow.map);
      Object.assign(material, look);
    }
    const like = Object.create(o, { material: { value: material } });
    try {
      renderer.compile({ traverse: (fn) => fn(like), traverseVisible() {} }, camera, scene);
    } finally {
      Object.assign(scene, { fog, environment });
      renderer.setRenderTarget(was);
    }
  }

  return {
    /**
     * `what` is a mesh that will be drawn some time (it need not be in the scene), or a function that compiles one
     * program by itself. `compiled`: only the shadow of the mesh is new.
     */
    add(what, compiled = false) {
      if (typeof what === 'function') queue.push(what);
      if (!what.geometry || !what.material) return;
      for (const m of list(what.material)) {
        if (!compiled) add(what, m);
        if (!what.castShadow || !shadow) continue;
        const look = shadowLook(m);
        add(what, what.customDepthMaterial ?? depthMaterial(look), look);
      }
    },
    /** Once per frame. */
    step() {
      for (const what of ctx._prepare.splice(0)) this.add(what);
      if (shadow && !shadow.map) return; // it comes with the first frame
      const { programs } = renderer.info, before = programs.length, end = performance.now() + 2;
      while (queue.length && programs.length === before && performance.now() < end) queue.shift()(); // most turn out to exist
    },
  };
}
