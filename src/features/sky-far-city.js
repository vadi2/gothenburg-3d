// The houses beyond the reach of the fog, where perf.js no longer draws the city. Air does not end at a wall: across the river one sees the hills
// with their houses for kilometres, only paler. The real houses would cost far too much there, so each is one or a few plain boxes
// with a roof, a few pixels high. They stand on the coarse ground of sky-ridges.js, and tall-fog.js says how much of both the haze lets through.
import { rng } from '../core/geo.js';
import { late } from '../core/near-pieces.js';
import { waiting } from '../core/spare-time.js';
import { TALL } from '../core/tall-fog.js';
import { tileOf } from '../buildings/extrude.js';

const CELL = 900;        // m, what is hidden or shown as a whole
const END = 5200;        // m: from there the haze leaves almost nothing, see airMost in tall-fog.js
const LEAST = 90;        // m², what is smaller is lost at this distance
const SOLID = 0.72;      // share of the box round a house that it must fill to be that box. Else it has a yard, and is a row of boxes along its outline
const WING = 12;         // m, how deep those are
const INSET = 0.8;       // m, so that it stays inside the real house where both are drawn
const LOW = new Set(['detached', 'house', 'semidetached_house', 'terrace', 'allotment_house', 'annexe']);
const WALLS = ['#d8d0bd', '#cfc3a4', '#a5694c', '#c9b48a', '#dcd8ce', '#8f5340', '#b9b3a6'], ROOFS = ['#8a5a4c', '#75706c', '#6a6662', '#7d4a3f'], FLAT = ['#75706c', '#8b8882', '#5f5d5b'];
const DARK = 0.66;       // walls have windows and roofs their shadows: so much of their colour is left from afar
const GLOW = 0.8;        // of a lit window
const AT_ONCE = 60;      // houses per step
const OPEN = 60;          // dm, the least height of an open landmark that is a house

export default {
  name: 'sky-far-city',
  order: 8, // after the ground beyond the fog
  init(ctx) {
    const { THREE, scene, camera } = ctx;
    if (!ctx.terrain || !scene.fog) return;
    const group = new THREE.Group(), cells = [], shape = house(THREE);
    group.name = 'sky-far-city';
    scene.add(group);
    const { lamps } = ctx.sky.uniforms, material = farMaterial(THREE, lamps, 1), whole = farMaterial(THREE, lamps, 0);
    const squares = new Map(), instead = new Map(); // of eastern-estates.js and buildings.js: key of the square -> its boxes, and the mesh of them that stands in for it
    let work = steps();
    ctx.onUpdate(() => { if (work && ctx.spare(() => work.next().done)) work = null; });
    ctx.onUpdate(() => {
      // In three.js' rain nothing of them is left; the WebGPU renderer's rain lets one see further.
      const far = scene.fog?.isFog && (!ctx.sky.rain || ctx.renderer.weathers) ? scene.fog.far : Infinity, { x, z } = camera.position;
      for (const { mesh, x: cx, z: cz } of cells) {
        const dx = Math.abs(cx - x), dz = Math.abs(cz - z), half = CELL / 2 + 60;
        mesh.visible = Math.hypot(dx + half, dz + half) > far && Math.hypot(Math.max(0, dx - half), Math.max(0, dz - half)) < END;
      }
      // Who flies fast, or up high, gets ahead of the real houses: until a square of them has come, its boxes are drawn at any distance.
      for (const mesh of instead.values()) mesh.visible = false;
      if (work) return; // the squares are not full yet, and the loading screen is still up
      for (const { key } of late) {
        if (squares.has(key) && !instead.has(key)) {
          const mesh = build(THREE, shape, whole, squares.get(key), ctx.bareAt);
          mesh.name = 'instead of a square';
          group.add(mesh);
          instead.set(key, mesh);
        }
        if (instead.has(key)) instead.get(key).visible = true;
      }
    });

    function* steps() {
      const tiles = new Map(), random = rng(5);
      let n = 0, beyond = null;
      (ctx.farHouses ?? Promise.resolve([])).then((houses) => { beyond = houses; }, () => { beyond = []; });
      while (!beyond || ctx.outskirtsBuilding) { waiting(); yield; } // the ground beyond the map comes late
      if (!ctx.terrain.beyond) beyond = []; // no ground there: eastern-estates.js builds none of them either
      // With those that are models of their own: they too are only drawn up to the fog. Of the open ones no decks, no roofs over pumps and no stadiums.
      const later = new Set(beyond), city = new Set(ctx.buildings?.near ? ctx.buildings.data : []), open = (ctx.openSites ?? []).filter((b) => b.h >= OPEN && !b.hollow);
      for (const b of new Set([...ctx.buildings?.data ?? [], ...ctx.modelled ?? [], ...open, ...later])) {
        for (const box of boxes(b)) {
          const key = `${Math.floor(box.x / CELL)},${Math.floor(box.z / CELL)}`, list = tiles.get(key);
          Object.assign(box, look(b, random));
          if (list) list.push(box); else tiles.set(key, [box]);
          const beyondMap = later.has(b);
          if (!beyondMap && !city.has(b)) continue;
          const square = beyondMap ? tileOf(b) : `city ${tileOf(b)}`;
          if (squares.has(square)) squares.get(square).push(box); else squares.set(square, [box]);
        }
        if (++n % AT_ONCE === 0) yield;
      }
      for (const [key, list] of tiles) {
        const mesh = build(THREE, shape, material, list, ctx.bareAt), [cx, cz] = key.split(',');
        group.add(mesh);
        cells.push({ mesh, x: (+cx + 0.5) * CELL, z: (+cz + 0.5) * CELL });
        yield;
      }
    }
  },
};

/** A house as boxes: middle x, z, half sizes along (ux, uz) and across it, height, all in m. */
function boxes({ r: [ring], h, open }) {
  const high = h / 10, p = [];
  if (open || high >= TALL || high < 2.5) return []; // what is tall stays in view by itself
  for (let i = 0; i < ring.length; i += 2) p.push([ring[i] / 10, -ring[i + 1] / 10]);
  let area = 0, best = null;
  const edges = p.map((a, i) => {
    const b = p[(i + 1) % p.length], long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6;
    area += (a[0] * b[1] - b[0] * a[1]) / 2;
    return { a, b, long, ux: (b[0] - a[0]) / long, uz: (b[1] - a[1]) / long };
  });
  if (Math.abs(area) < LEAST) return [];
  for (const { long, ux, uz } of edges) {
    if (long < 0.1) continue; // a corner given twice
    let s0 = Infinity, s1 = -Infinity, t0 = Infinity, t1 = -Infinity;
    for (const [x, z] of p) { const s = x * ux + z * uz, t = z * ux - x * uz; s0 = Math.min(s0, s); s1 = Math.max(s1, s); t0 = Math.min(t0, t); t1 = Math.max(t1, t); }
    const size = (s1 - s0) * (t1 - t0);
    if (!best || size < best.size) best = { size, ux, uz, s: (s0 + s1) / 2, t: (t0 + t1) / 2, along: (s1 - s0) / 2, across: (t1 - t0) / 2 };
  }
  if (Math.abs(area) > SOLID * best.size) {
    const { ux, uz, s, t, along, across } = best, turn = across > along;
    return [{ x: s * ux - t * uz, z: s * uz + t * ux, ux: turn ? -uz : ux, uz: turn ? ux : uz, along: Math.max(along, across), across: Math.min(along, across), high }];
  }
  const wing = Math.min(WING, 2 * Math.abs(area) / edges.reduce((sum, e) => sum + e.long, 0)) / 2, inward = Math.sign(area) * wing;
  return edges.filter((e) => e.long > 8).map(({ a, b, long, ux, uz }) => ({ x: (a[0] + b[0]) / 2 - uz * inward, z: (a[1] + b[1]) / 2 + ux * inward, ux, uz, along: long / 2, across: wing, high }));
}

function look(b, random) {
  const pitched = b.ro ? b.ro !== 'flat' : LOW.has(b.c) || (b.c === 'apartments' && b.h < 180), any = (list) => list[Math.floor(random() * list.length)];
  return { pitched, wall: any(WALLS), roof: /^#/.test(b.rc) ? b.rc : any(pitched ? ROOFS : FLAT) };
}

/** A box of 1 with a saddle roof on it. Of its corners `aPart` says what they are: wall (0), eaves (1), ridge (2) or the top of a gable (3). */
function house(THREE) {
  const at = [], normal = [], part = [], wall = [0, 3], roof = [1, 2]; // the part below, and at the ridge (y = 2)
  const face = (n, [below, ridge], ...corners) => {
    for (const i of corners.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]) {
      const [x, y, z] = corners[i];
      at.push(x, Math.min(y, 1), z); normal.push(...n); part.push(y > 1 ? ridge : below);
    }
  };
  for (const s of [1, -1]) {
    face([0, 0, s], wall, [-s, 0, s], [s, 0, s], [s, 1, s], [-s, 1, s]);
    face([s, 0, 0], wall, [s, 0, s], [s, 0, -s], [s, 1, -s], [s, 1, s]);
    face([s, 0, 0], wall, [s, 1, s], [s, 1, -s], [s, 2, 0]);
    face([0, 0.85, 0.5 * s], roof, [-s, 1, s], [s, 1, s], [s, 2, 0], [-s, 2, 0]);
  }
  return { at: new THREE.Float32BufferAttribute(at, 3), normal: new THREE.Float32BufferAttribute(normal, 3), part: new THREE.Float32BufferAttribute(part, 1) };
}

function build(THREE, shape, material, list, groundAt) {
  const g = new THREE.InstancedBufferGeometry(), place = new Float32Array(4 * list.length), size = new Float32Array(4 * list.length), wall = new Uint8Array(4 * list.length), roof = new Uint8Array(4 * list.length);
  const box = new THREE.Box3(), c = new THREE.Color(), v = new THREE.Vector3();
  list.forEach(({ x, z, ux, uz, along, across, high, pitched, wall: w, roof: r }, i) => {
    const y = groundAt(x, z), rise = pitched ? Math.min(0.35 * high, 0.7 * across) : 0;
    place.set([x, y, z, Math.atan2(uz, ux)], 4 * i);
    size.set([Math.max(1, along - INSET), high - rise - INSET, Math.max(1, across - INSET), rise], 4 * i);
    for (const [to, hex] of [[wall, w], [roof, r]]) { c.set(hex).multiplyScalar(DARK); to.set([c.r * 255, c.g * 255, c.b * 255, 255], 4 * i); }
    box.expandByPoint(v.set(x - along - across, y - 5, z - along - across)).expandByPoint(v.set(x + along + across, y + high, z + along + across));
  });
  g.setAttribute('position', shape.at); g.setAttribute('normal', shape.normal); g.setAttribute('aPart', shape.part);
  for (const [name, array, normalized] of [['aPlace', place], ['aSize', size], ['aWall', wall, true], ['aRoof', roof, true]]) g.setAttribute(name, new THREE.InstancedBufferAttribute(array, 4, normalized));
  g.instanceCount = list.length;
  g.boundingBox = box; g.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
  const mesh = new THREE.Mesh(g, material);
  mesh.name = 'far houses';
  mesh.userData.noTile = true;
  mesh.matrixAutoUpdate = mesh.visible = false;
  mesh.raycast = () => {};
  return mesh;
}

/** Plain walls and roofs. At night some windows are lit. lamps: 0..1, the uniform. from: 1 = only from where the fog would be complete, 0 = at any distance (one shader for both, so that none has to be prepared in flight). */
function farMaterial(THREE, lamps, from) {
  // Pushed back a little: where a tower keeps its neighbours in view, both are drawn, and depth is coarse out there.
  const material = new THREE.MeshLambertMaterial({ name: 'far houses', polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 4 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.lamps = lamps;
    shader.uniforms.farFrom = { value: from };
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', `attribute float aPart;
        attribute vec4 aPlace, aSize, aWall, aRoof;
        varying vec3 vPaint;
        varying vec4 vWall; // m along it and up, which house, 1 on a wall
        void main() {
        float turnC = cos( aPlace.w ), turnS = sin( aPlace.w );
        vPaint = aPart > 0.5 && aPart < 2.5 ? aRoof.rgb : aWall.rgb;
        vWall = vec4( abs( normal.x ) > 0.5 ? position.z * aSize.z : position.x * aSize.x, position.y * aSize.y, fract( dot( aPlace.xz, vec2( 0.137, 0.271 ) ) ), aPart < 0.5 );`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3( normal.x * turnC - normal.z * turnS, normal.y, normal.x * turnS + normal.z * turnC );')
      .replace('#include <begin_vertex>', `vec2 spot = position.xz * aSize.xz;
        float up = position.y > 0.0 ? aSize.y + ( aPart > 1.5 ? aSize.w : 0.0 ) : -5.0; // its foot is in the ground
        vec3 transformed = vec3( spot.x * turnC - spot.y * turnS, up, spot.x * turnS + spot.y * turnC ) + aPlace.xyz;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `varying vec3 vPaint;\nvarying vec4 vWall;\nuniform float lamps;\nuniform float farFrom;\nvoid main() {
        #ifndef USE_FOG
          discard;
        #else
          if ( length( vAirWay ) < farFrom * fogFar ) discard; // the distance perf.js goes by
        #endif`)
      .replace('#include <color_fragment>', 'diffuseColor.rgb = vPaint;')
      .replace('#include <emissivemap_fragment>', `
        if ( lamps > 0.0 && vWall.w > 0.5 ) {
          vec2 room = floor( vWall.xy / vec2( 6.0, 3.0 ) );
          float lot = fract( sin( dot( vec3( room, vWall.z * 97.0 ), vec3( 12.9898, 78.233, 37.719 ) ) ) * 43758.5453 );
          totalEmissiveRadiance += vec3( 1.0, 0.58, 0.26 ) * ( step( mix( 0.86, 0.99, vWall.z ), lot ) * fract( lot * 91.0 ) * ${GLOW.toFixed(1)} * lamps );
        }`);
  };
  return material;
}
