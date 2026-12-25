// The ground beyond the reach of the fog, where perf.js no longer draws the city: one coarse mesh in the colour the haze has
// there (tall-fog.js), so that the real ground hands over to it without a step. From street level that is hills, a little
// darker than the sky. From high up the haze lets some of the land through, so the mesh carries a small map of the city:
// river, parks and roofs. Outside the height grid the ring of outskirts.js stays in view by itself.
import { COLORS } from '../core/landuse-mesh.js';

const CELL = 80;   // m
const WOOD = 7;    // m the trees add to the outline
const PIXEL = 10;  // m of the map
const STREETS = '#8f8a82', WATER = '#51636a', ROOFS = ['#8a5a4c', '#75706c', '#9a958c', '#7d4a3f'];
const AT_ONCE = 150; // shapes per step

export default {
  name: 'sky-ridges',
  order: 7, // after the terrain
  async init(ctx) {
    if (!ctx.terrain || !ctx.scene.fog) return; // without the sky feature the ground is in view all the way
    const { THREE, scene } = ctx, material = hazeOnly(ctx);
    const [{ water }, { landuse }, { buildings }] = await Promise.all(['water', 'landuse', 'buildings'].map((l) => ctx.load(l)));
    let work = steps();
    ctx.onUpdate(() => { if (work && ctx.spare(() => work.next().done)) work = null; });

    function* steps() {
      const { points, index } = yield* ground(ctx);
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(points), 3));
      geometry.setIndex(index);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = 'sky-ridges';
      mesh.userData.noTile = true;
      mesh.frustumCulled = false; // all round the rider
      mesh.matrixAutoUpdate = false;
      mesh.raycast = () => {};
      scene.add(mesh);
      ctx.stats.ridges = index.length / 3;
      const canvas = yield* map(ctx.terrain, water, landuse, buildings);
      const land = material.userData.land.value = new THREE.CanvasTexture(canvas);
      land.flipY = false;
      land.anisotropy = 4;
      land.needsUpdate = true;
    }
  },
};

/** Steps that return the corners and triangles of the whole height grid. */
function* ground({ terrain: T }) {
  const cols = Math.floor((T.cols - 1) * T.cell / CELL) + 1, rows = Math.floor((T.rows - 1) * T.cell / CELL) + 1, points = [], index = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = T.x0 + c * CELL, z = T.z0 + r * CELL, a = r * cols + c, d = a + cols;
      points.push(x, T.heightAt(x, z) + (T.woodAt?.(x, z) > 0.4 ? WOOD : 0), z);
      if (r < rows - 1 && c < cols - 1) index.push(a, d, a + 1, a + 1, d, d + 1);
    }
    yield;
  }
  return { points, index };
}

/** Steps that return the city seen from very far: a canvas over the height grid. */
function* map(T, water, landuse, buildings) {
  const canvas = document.createElement('canvas'), wide = (T.cols - 1) * T.cell, deep = (T.rows - 1) * T.cell;
  canvas.width = Math.round(wide / PIXEL); canvas.height = Math.round(deep / PIXEL);
  const g = canvas.getContext('2d'), sx = canvas.width / wide, sz = canvas.height / deep;
  g.fillStyle = STREETS;
  g.fillRect(0, 0, canvas.width, canvas.height);
  const draw = (rings, colour) => {
    g.beginPath();
    for (const r of rings) {
      for (let i = 0; i < r.length; i += 2) g.lineTo((r[i] / 10 - T.x0) * sx, (-r[i + 1] / 10 - T.z0) * sz); // dm, y north
      g.closePath();
    }
    g.fillStyle = colour;
    g.fill('evenodd');
  };
  let n = 0;
  for (const [list, colour] of [[landuse, (l) => l.c === 'bare' ? '#93847c' : COLORS[l.c]], [water, () => WATER], [buildings, (b, i) => ROOFS[i % ROOFS.length]]]) {
    for (const [i, item] of list.entries()) {
      const c = item.r && colour(item, i);
      if (c) draw(item.r, c);
      if (++n % AT_ONCE === 0) yield;
    }
  }
  return canvas;
}

/**
 * Haze, and only from where the fog is complete. The fog has one colour, that of the middle of the picture;
 * here each direction has its own, as `low` in the dome of environment.js, or valleys would show as pale bands before the sky.
 */
function hazeOnly({ THREE, sky, terrain: T }) {
  const material = new THREE.MeshBasicMaterial({ name: 'ridge haze' });
  const grey = new THREE.DataTexture(new Uint8Array([125, 125, 112, 255]), 1, 1); // until the map is drawn
  grey.needsUpdate = true;
  const own = material.userData = { land: { value: grey }, area: { value: new THREE.Vector4(T.x0, T.z0, 1 / ((T.cols - 1) * T.cell), 1 / ((T.rows - 1) * T.cell)) } };
  material.onBeforeCompile = (shader) => {
    const { horizon, glow, glowI, sunDir } = sky.uniforms;
    Object.assign(shader.uniforms, { horizon, glow, glowI, sunDir }, own);
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'uniform vec4 area;\nvarying vec3 vWay;\nvarying vec2 vPlace;\nvoid main() {')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvWay = mvPosition.xyz * mat3( viewMatrix );\nvPlace = ( position.xz - area.xy ) * area.zw;');
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', 'uniform vec3 horizon, glow, sunDir;\nuniform float glowI;\nuniform sampler2D land;\nvarying vec3 vWay;\nvarying vec2 vPlace;\nvoid main() {')
      .replace('#include <fog_fragment>', `
        #ifndef USE_FOG
          discard; // someone took the fog away: the ground is in view all the way
        #else
        if ( length( vWay ) < fogFar ) discard; // the distance perf.js goes by
        float toSun = max( 0.0, dot( normalize( vWay.xz ), normalize( sunDir.xz ) ) );
        vec3 low = mix( horizon, glow, glowI * 0.85 * toSun * toSun * toSun );
        vec3 lit = texture2D( land, vPlace ).rgb * dot( horizon, vec3( 0.4 ) ); // as light as the day is
        gl_FragColor.rgb = mix( lit, low * airShade(), airMost() );
        #endif`);
  };
  return material;
}
