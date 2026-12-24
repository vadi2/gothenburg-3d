// What physically based materials reflect: the sky of the moment above a soft skyline and the ground.
//
// Every MeshStandardMaterial / MeshPhysicalMaterial that is in the scene when its feature has loaded gets it by
// itself (main.js). For one made later, call ctx.sky.reflect(material) before it is first drawn.
//   - Matte materials (Lambert, Phong) do not change. That is why this is not scene.environment: three gives that to them too.
//   - It adds reflections only. The even light from the sky is the hemisphere light, as for matte materials, so a wall
//     keeps its brightness when its material becomes physically based with metalness 0 and roughness 1.
//   - Nothing is made until the first material asks, and it is made again only when the time or the weather changes: while the
//     clock runs every EVERY seconds, a small part in each frame: all of it at once would be a hitch on a weak graphics card.
import * as THREE from 'three';

THREE.ShaderChunk.lights_fragment_maps = THREE.ShaderChunk.lights_fragment_maps
  .replace('#if defined( STANDARD ) || defined( LAMBERT )', '#if defined( LAMBERT )') + `
// Something rough mirrors light from all around. In a street that is mostly the houses, not the open sky, which would turn asphalt blue.
#if defined( RE_IndirectSpecular ) && defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
  radiance *= 1.0 - 0.6 * smoothstep( 0.55, 0.95, material.roughness );
#endif
`;
// three lets the hemisphere light shine in reflections as well. With the map it would be the sky a second time.
THREE.ShaderChunk.lights_fragment_begin += `
#if defined( RE_IndirectSpecular ) && defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
  radiance = vec3( 0.0 ); clearcoatRadiance = vec3( 0.0 );
#endif
`;

const SIZE = 256; // pixels, each side of the cube; the least that three blurs well
const EVERY = 2;  // s

export function addReflections(ctx, dome, lights) {
  const { renderer } = ctx, { sky } = ctx;
  const uniforms = { ...sky.uniforms, groundLight: { value: new THREE.Color() }, wallLight: { value: new THREE.Color() } };
  let blurred = null, cube, camera, scene, pmrem, stale = false, wait = 0, last = null, jumped = false;
  const parts = []; // what is left to draw of the new map

  const light = () => {
    stale = jumped = false; parts.length = 0;
    // What the ground and the walls send back, from the same lights that shine on them in the scene.
    const { hemi, sun } = lights, up = Math.max(0, sky.sunDir.y);
    const even = hemi.color.clone().lerp(hemi.groundColor, 0.5).multiplyScalar(hemi.intensity);
    uniforms.groundLight.value.copy(hemi.color).multiplyScalar(hemi.intensity)
      .add(sun.color.clone().multiplyScalar(sun.intensity * up)).multiplyScalar(0.22 / Math.PI);
    uniforms.wallLight.value.copy(even).add(sun.color.clone().multiplyScalar(sun.intensity * 0.25)).multiplyScalar(0.32 / Math.PI);
  };
  const draw = () => { light(); camera.update(renderer, scene); blurred = pmrem.fromCubemap(cube.texture, blurred); };

  /** Draws `what` into one side of a cube. */
  const side = (target, i, eye, what, lod = 0) => {
    const before = renderer.getRenderTarget(), size = target.width >> lod;
    target.viewport.set(0, 0, size, size);
    renderer.setRenderTarget(target, i, lod);
    renderer.render(what, eye);
    renderer.setRenderTarget(before);
    target.viewport.set(0, 0, target.width, target.height);
  };
  /** The same as draw(), but as a list of parts. three has the blur worked out as usual; its drawings are only noted down. */
  const drawInParts = () => {
    light();
    for (let i = 0; i < 6; i++) parts.push(() => side(cube, i, camera.children[i], scene));
    parts.push(() => {
      const maker = pmrem._cubeMapGenerator, now = maker.render;
      maker.render = (target, lod, material) => {
        if (target !== blurred) { now.call(maker, target, lod, material); return; } // a copy to blur from, with its smaller sizes
        const values = Object.entries(material.uniforms).map(([k, u]) => [k, u.value]);
        for (let i = 0; i < 6; i++) parts.push(() => {
          for (const [k, v] of values) material.uniforms[k].value = v;
          maker._boxMesh.material = material;
          side(target, i, maker._cubeCamera.children[i], maker._boxMesh, lod);
        });
      };
      try { pmrem.fromCubemap(cube.texture, blurred); } finally { maker.render = now; }
    });
  };

  const start = () => {
    cube = new THREE.WebGLCubeRenderTarget(SIZE, { type: THREE.HalfFloatType, depthBuffer: false });
    camera = new THREE.CubeCamera(0.1, 10, cube);
    pmrem = new THREE.PMREMGenerator(renderer);
    const { vertexShader, fragmentShader } = dome.material;
    const mesh = new THREE.Mesh(dome.geometry, new THREE.ShaderMaterial({
      name: 'sky-reflection', uniforms, vertexShader, fragmentShader: surroundings(fragmentShader), side: THREE.DoubleSide, depthWrite: false,
      depthTest: false, fog: false, toneMapped: false,
    }));
    mesh.frustumCulled = false;
    scene = new THREE.Scene().add(mesh);
    sky.onChange(() => { // calls back at once, so before the first draw
      const now = sky.time + 100 * sky.rain, jump = last === null || Math.abs(now - last) > 0.1;
      last = now;
      if (!sky.running || jump) { wait = 0.25; jumped = true; } // once the time slider rests, not at every step
      else if (!stale) wait = EVERY;
      stale = true;
    });
    draw();
    ctx.onUpdate((dt) => {
      wait -= dt;
      const all = jumped || !sky.running;
      if (stale && wait <= 0 && (all || !parts.length)) { if (all) draw(); else drawInParts(); } else parts.shift()?.();
    });
  };

  sky.reflect = (material) => {
    for (const m of [].concat(material)) {
      if (!m?.isMeshStandardMaterial || m.envMap) continue;
      if (!blurred) start();
      m.envMap = blurred.texture;
      m.needsUpdate = true;
    }
  };
}

/** The sky shader, with houses and ground below, in linear light. */
function surroundings(sky) {
  return sky
    .replace('void main() {', /* glsl */`
      uniform vec3 groundLight, wallLight;
      // The sky's colours are finished screen colours. This is the light that three's ACES tone mapping turns into them.
      vec3 toLight(vec3 c) {
        const mat3 IN = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777);
        const mat3 OUT = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602);
        c = mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
        c = clamp(inverse(OUT) * min(c, vec3(0.9)), 0.0, 0.9); // nearer to white it would be endlessly bright
        vec3 a = 1.0 - 0.983729 * c, b = 0.0245786 - 0.4329510 * c, d = 0.000090537 + 0.238081 * c;
        return max(inverse(IN) * ((sqrt(b * b + 4.0 * a * d) - b) / (2.0 * a)) * 0.6, 0.0);
      }
      void main() {`)
    .replace(/col \+= \(hash\(gl_FragCoord[^\n]*\n\s*gl_FragColor = vec4\(col, 1\.0\);/, /* glsl */`
        col = toLight(clamp(col, 0.0, 1.0));
        // Houses all around, some higher than others, with a soft edge: this is only ever seen in reflections.
        float round = atan(d.z, d.x) * 5.0929582; // 32 of them
        float a = floor(round), roof = mix(hash(vec2(mod(a, 32.0), 3.0)), hash(vec2(mod(a + 1.0, 32.0), 3.0)), smoothstep(0.42, 0.58, fract(round)));
        roof = 0.10 + 0.16 * roof;
        vec3 wall = wallLight * (0.75 + 0.5 * hash(vec2(mod(floor(round + 0.5), 32.0), 9.0))) + night * vec3(0.030, 0.020, 0.010);
        col = mix(wall, col, smoothstep(-0.02, 0.02, d.y - roof));
        col = mix(groundLight, col, smoothstep(-0.05, 0.01, d.y));
        gl_FragColor = vec4(col, 1.0);`);
}
