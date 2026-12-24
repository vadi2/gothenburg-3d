// The city's hills beyond the reach of the fog, where perf.js no longer draws the ground: one coarse mesh in the flat
// colour the haze has at that height (tall-fog.js), so real ground hands over to it without a step. Outside the
// height grid the ring of outskirts.js stays in view by itself.
const CELL = 80;  // m
const LOW = 20;   // m above the sea; lower ground has the colour of the haze anyway
const WOOD = 7;   // m the trees add to the outline

export default {
  name: 'sky-ridges',
  order: 7, // after the terrain
  async init(ctx) {
    if (!ctx.terrain || !ctx.scene.fog) return; // without the sky feature the ground is in view all the way
    const { THREE, scene } = ctx, work = build(ctx);
    let mesh = null, step = null;
    ctx.onUpdate(() => {
      if (mesh || !ctx.spare(() => (step = work.next()).done)) return;
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(step.value.points), 3));
      geometry.setIndex(step.value.index);
      mesh = new THREE.Mesh(geometry, hazeOnly(ctx));
      mesh.name = 'sky-ridges';
      mesh.userData.noTile = true;
      mesh.frustumCulled = false; // all round the rider
      mesh.matrixAutoUpdate = false;
      mesh.raycast = () => {};
      scene.add(mesh);
      ctx.stats.ridges = step.value.index.length / 3;
    });
  },
};

/** Steps that return the corners and triangles of all high ground. */
function* build({ terrain: T }) {
  const cols = Math.floor((T.cols - 1) * T.cell / CELL) + 1, rows = Math.floor((T.rows - 1) * T.cell / CELL) + 1;
  const h = new Float32Array(cols * rows), number = new Int32Array(cols * rows).fill(-1), points = [], index = [];
  for (let r = 0, i = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++, i++) {
      const x = T.x0 + c * CELL, z = T.z0 + r * CELL;
      h[i] = T.heightAt(x, z) + (T.woodAt?.(x, z) > 0.4 ? WOOD : 0);
    }
    yield;
  }
  const corner = (i) => {
    if (number[i] < 0) { number[i] = points.length / 3; points.push(T.x0 + (i % cols) * CELL, h[i], T.z0 + Math.floor(i / cols) * CELL); }
    return number[i];
  };
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const a = r * cols + c, b = a + 1, d = a + cols, e = d + 1;
      if (Math.max(h[a], h[b], h[d], h[e]) < LOW) continue;
      index.push(corner(a), corner(d), corner(b), corner(b), corner(d), corner(e));
    }
    yield;
  }
  return { points, index };
}

/**
 * Nothing but haze, and only from where the fog is complete. The fog has one colour, that of the middle of the picture;
 * here each direction has its own, as `low` in the dome of environment.js, or valleys would show as pale bands before the sky.
 */
function hazeOnly({ THREE, sky }) {
  const material = new THREE.MeshBasicMaterial({ name: 'ridge haze' });
  material.onBeforeCompile = (shader) => {
    const { horizon, glow, glowI, sunDir } = sky.uniforms;
    Object.assign(shader.uniforms, { horizon, glow, glowI, sunDir });
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'varying vec3 vWay;\nvoid main() {')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvWay = mvPosition.xyz * mat3( viewMatrix );');
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', 'uniform vec3 horizon, glow, sunDir;\nuniform float glowI;\nvarying vec3 vWay;\nvoid main() {')
      .replace('#include <fog_fragment>', `
        #ifndef USE_FOG
          discard; // someone took the fog away: the ground is in view all the way
        #else
        if ( vFogDepth < fogFar ) discard;
        float toSun = max( 0.0, dot( normalize( vWay.xz ), normalize( sunDir.xz ) ) );
        gl_FragColor.rgb = mix( horizon, glow, glowI * 0.85 * toSun * toSun * toSun ) * hillShade();
        #endif`);
  };
  return material;
}
