// The shader texts of a material as three.js puts them together, with our own ends: instead of adding up light they write down what the surface is
// (colour, normal, roughness, its own glow). See chunks.js for these ends, fake-gl.js for how the texts are caught.
import { fakeGL } from './fake-gl.js';
import { surfaceChunks } from './chunks.js';
import { patched, surfaceOf } from './kinds.js';

/** What a program depends on besides the material: as in core/warm-programs.js. */
const shape = (o) => {
  const { attributes: a, morphAttributes: m } = o.geometry;
  return [!!o.isInstancedMesh, !!o.instanceColor, !!o.isSkinnedMesh, !!o.isPoints, a.color?.itemSize, !!a.normal, !!a.tangent, !!a.uv1, !!m.position, !!m.normal].join();
};

/** THREE: the game's own copy of it, or the features' changes of its chunks are missed. */
export function createAssembler(THREE, canvas = document.createElement('canvas')) {
  const { ShaderChunk } = THREE;
  const renderer = new THREE.WebGLRenderer({ canvas, context: fakeGL() });
  renderer.debug.checkShaderErrors = false;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const { compile: compileAll } = renderer, camera = new THREE.PerspectiveCamera(), scene = new THREE.Scene(); // compileAll: stand-in.js puts another in its place
  const shapes = new WeakMap(); // material -> Map(shape -> { version, program })
  const surfaces = new WeakMap(); // material -> what it is (kinds.js), for those that do not say
  let chunks = null, lights = [];

  function compile(o, material) {
    chunks ??= surfaceChunks(ShaderChunk); // not before: features change them until the city is built
    const was = Object.fromEntries(Object.keys(chunks).map((k) => [k, ShaderChunk[k]]));
    Object.assign(ShaderChunk, chunks);
    const like = Object.create(o, { material: { value: material }, receiveShadow: { value: false } });
    try { compileAll.call(renderer, { traverse: (fn) => fn(like), traverseVisible() {} }, camera, scene); } finally { Object.assign(ShaderChunk, was); }
    const kept = renderer.properties.get(material), { program, cacheKey } = kept.currentProgram;
    const [vertex, fragment] = program.shaders.map((s) => s.text);
    return { key: cacheKey, vertex: patched(vertex), fragment: patched(fragment), id: kept.currentProgram.id };
  }

  return {
    renderer,
    /** The game's hemisphere light and sun: shaders ask for their directions and colours. No others: lamps are traced. */
    setLights(list) {
      scene.clear(); lights = list;
      for (const l of lights) { const own = l.clone(); own.castShadow = false; scene.add(own); }
    },
    /** { key, vertex, fragment } for drawing object `o` with `material` (one of its materials). Equal keys: equal texts. */
    program(o, material) {
      let own = shapes.get(material); if (!own) shapes.set(material, own = new Map());
      if (!surfaces.has(material)) surfaces.set(material, surfaceOf(o, material));
      const s = shape(o); let got = own.get(s);
      if (!got || got.version !== material.version) own.set(s, got = { version: material.version, ...compile(o, material) });
      return got;
    },
    /** The live uniforms of a material that program() has seen: { name: { value } }, the features' own among them. */
    uniforms(material) {
      const u = renderer.properties.get(material).uniforms ?? material.uniforms;
      u.gSurface ??= { value: new THREE.Vector4(...surfaces.get(material) ?? [0, 0, 0, 0]) };
      return u;
    },
  };
}
