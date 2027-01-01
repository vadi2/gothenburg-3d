// The ground beyond the reach of the fog, where perf.js no longer draws the city: one coarse mesh in the colour the haze has
// there (tall-fog.js), so that the real ground hands over to it without a step. From street level that is hills, a little
// darker than the sky. From high up the haze lets some of the land through, so the mesh carries a small map of the city:
// river, parks and roofs. Outside the height grid the ring of outskirts.js stays in view by itself.
import { COLORS } from '../core/landuse-mesh.js';
import { roadWidth } from '../core/road-width.js';
import { waiting } from '../core/spare-time.js';
import { carParks } from '../traffic/car-park-ground.js';
import { onCardOnly } from '../core/let-go.js';

const CELL = 80;   // m
const WOOD = 7;    // m the trees add to the outline
const PIXEL = 10;  // m of the map
const STREETS = '#8f8a82', GRASS = '#6a7744', TREES = '#4c5a38', WATER = '#51636a', ROOFS = ['#8a5a4c', '#75706c', '#9a958c', '#7d4a3f'];
const WIDE = new Set(['motorway', 'trunk', 'primary']); // the streets that show from there
const AT_ONCE = 150; // shapes per step

export default {
  name: 'sky-ridges',
  order: 7, // after the terrain
  async init(ctx) {
    if (!ctx.terrain || !ctx.scene.fog) return; // without the sky feature the ground is in view all the way
    const { THREE, scene } = ctx, material = hazeOnly(ctx);
    const [{ water }, { landuse }, { buildings }, { segments }] = await Promise.all(['water', 'landuse', 'buildings', 'roads'].map((l) => ctx.load(l)));
    let work = steps(), asphalt = null;
    // Car parks and the map of the woods come later than the layers, or not at all: then without them.
    Promise.all([carParks(landuse).catch(() => ({ areas: [], hard: [] })), ctx.terrain.woodsMapped]).then(([{ areas, hard }]) => { asphalt = [...areas, ...hard]; });
    ctx.onUpdate(() => { if (work && ctx.spare(() => work.next().done)) work = null; });

    function* steps() {
      while (!asphalt) { waiting(); yield; }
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
      const canvas = yield* map(ctx.terrain, { water, landuse, buildings, asphalt, streets: segments.filter((s) => WIDE.has(s.c) && !s.tu) });
      const land = material.userData.land.value = onCardOnly(new THREE.CanvasTexture(canvas));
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
function* map(T, { water, landuse, buildings, asphalt, streets }) {
  const canvas = document.createElement('canvas'), wide = (T.cols - 1) * T.cell, deep = (T.rows - 1) * T.cell;
  canvas.width = Math.round(wide / PIXEL); canvas.height = Math.round(deep / PIXEL);
  const g = canvas.getContext('2d'), sx = canvas.width / wide, sz = canvas.height / deep;
  g.fillStyle = STREETS;
  g.fillRect(0, 0, canvas.width, canvas.height);
  /** Steps that colour every square of two pixels whose middle is such ground. */
  function* where(is, colour) {
    for (let y = 0; y < canvas.height; y += 2) {
      g.fillStyle = colour;
      for (let x = 0; x < canvas.width; x += 2) if (is(T.x0 + (x + 1) / sx, T.z0 + (y + 1) / sz)) g.fillRect(x, y, 2, 2);
      if (y % 40 === 0) yield;
    }
  }
  yield* where((x, z) => T.pavedAt(x, z) < 0.5, GRASS); // gardens and slopes that no layer names
  // In dm, y north. Without the moveTo a hole hangs on the ring before it.
  const outline = (r) => { for (let i = 0; i < r.length; i += 2) g[i ? 'lineTo' : 'moveTo']((r[i] / 10 - T.x0) * sx, (-r[i + 1] / 10 - T.z0) * sz); };
  let n = 0;
  function* fill(list, ringsOf, colour) {
    for (const [i, item] of list.entries()) {
      const c = ringsOf(item) && colour(item, i);
      if (c) {
        g.beginPath();
        for (const r of ringsOf(item)) { outline(r); g.closePath(); }
        g.fillStyle = c;
        g.fill('evenodd');
      }
      if (++n % AT_ONCE === 0) yield;
    }
  }
  const rings = (item) => item.r;
  yield* fill(landuse, rings, (l) => (l.c === 'bare' ? '#93847c' : COLORS[l.c]));
  if (T.woodAt) yield* where((x, z) => T.woodAt(x, z) > 0.4, TREES);
  yield* fill(asphalt, (r) => r, () => STREETS);
  yield* fill(water, rings, () => WATER);
  g.strokeStyle = STREETS;
  for (const s of streets) {
    g.beginPath();
    outline(s.p);
    g.lineWidth = roadWidth(s) * sx;
    g.stroke();
    if (++n % AT_ONCE === 0) yield;
  }
  yield* fill(buildings, rings, (b, i) => ROOFS[i % ROOFS.length]);
  return canvas;
}

/**
 * Haze, and only from where the fog is complete.
 */
function hazeOnly({ THREE, terrain: T }) {
  const material = new THREE.MeshBasicMaterial({ name: 'ridge haze' });
  const grey = new THREE.DataTexture(new Uint8Array([125, 125, 112, 255]), 1, 1); // until the map is drawn
  grey.needsUpdate = true;
  const own = material.userData = { land: { value: grey }, area: { value: new THREE.Vector4(T.x0, T.z0, 1 / ((T.cols - 1) * T.cell), 1 / ((T.rows - 1) * T.cell)) } };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, own);
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'uniform vec4 area;\nvarying vec2 vPlace;\nvoid main() {')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\nvPlace = ( position.xz - area.xy ) * area.zw;');
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', 'uniform sampler2D land;\nvarying vec2 vPlace;\nvoid main() {')
      .replace('#include <fog_fragment>', `
        #ifndef USE_FOG
          discard; // someone took the fog away: the ground is in view all the way
        #else
        if ( length( vAirWay ) < fogFar ) discard; // the distance perf.js goes by
        vec3 lit = texture2D( land, vPlace ).rgb * dot( fogColor, vec3( 0.4 ) ); // as light as the day is
        gl_FragColor.rgb = mix( lit, airColor( vAirWay ) * airShade(), airMost() );
        #endif`);
  };
  return material;
}
