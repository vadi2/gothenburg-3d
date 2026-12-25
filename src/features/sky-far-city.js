// The houses beyond the reach of the fog, where perf.js no longer draws the city. Air does not end at a wall: across the river one sees the hills
// with their houses for kilometres, only paler. The real houses would cost far too much there, so each is one or a few plain boxes
// with a roof, a few pixels high. They stand on the coarse ground of sky-ridges.js, and tall-fog.js says how much of both the haze lets through.
import { rng } from '../core/geo.js';

const CELL = 900;        // m, what is hidden or shown as a whole
const END = 5200;        // m: from there the haze leaves almost nothing, see airMost in tall-fog.js
const LEAST = 90;        // m², what is smaller is lost at this distance
const TALL = 46;         // m: these stay in view by themselves (tall-fog.js)
const SOLID = 0.72;      // share of the box round a house that it must fill to be that box. Else it has a yard, and is a row of boxes along its outline
const WING = 12;         // m, how deep those are
const INSET = 0.8;       // m, or it would flicker through the real house where both are drawn
const LOW = new Set(['detached', 'house', 'semidetached_house', 'terrace', 'allotment_house', 'annexe']);
const WALLS = ['#d8d0bd', '#cfc3a4', '#a5694c', '#c9b48a', '#dcd8ce', '#8f5340', '#b9b3a6'], ROOFS = ['#8a5a4c', '#75706c', '#6a6662', '#7d4a3f'], FLAT = ['#75706c', '#8b8882', '#5f5d5b'];
const DARK = 0.66;       // walls have windows and roofs their shadows: so much of their colour is left from afar
const GLOW = 0.8;        // of a lit window
const AT_ONCE = 60;      // houses per step

export default {
  name: 'sky-far-city',
  order: 8, // after the ground beyond the fog
  init(ctx) {
    const { THREE, scene, camera } = ctx;
    if (!ctx.terrain || !scene.fog) return;
    const group = new THREE.Group(), cells = [];
    group.name = 'sky-far-city';
    scene.add(group);
    let work = steps();
    ctx.onUpdate(() => { if (work && ctx.spare(() => work.next().done)) work = null; });
    ctx.onUpdate(() => {
      const far = scene.fog?.isFog && !ctx.sky.rain ? scene.fog.far : Infinity, { x, z } = camera.position;
      for (const { mesh, x: cx, z: cz } of cells) {
        const dx = Math.abs(cx - x), dz = Math.abs(cz - z), half = CELL / 2 + 60;
        mesh.visible = Math.hypot(dx + half, dz + half) > far && Math.hypot(Math.max(0, dx - half), Math.max(0, dz - half)) < END;
      }
    });

    function* steps() {
      const tiles = new Map(), random = rng(5);
      let n = 0;
      for (const b of ctx.buildings?.data ?? []) {
        for (const box of boxes(b)) {
          const key = `${Math.floor(box.x / CELL)},${Math.floor(box.z / CELL)}`, list = tiles.get(key);
          Object.assign(box, look(b, random));
          if (list) list.push(box); else tiles.set(key, [box]);
        }
        if (++n % AT_ONCE === 0) yield;
      }
      const shape = house(THREE), material = farMaterial(THREE, ctx.sky.uniforms.lamps);
      for (const [key, list] of tiles) {
        const mesh = build(THREE, shape, material, list, ctx.terrain), [cx, cz] = key.split(',');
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
  if (open || high > TALL || high < 2.5) return [];
  for (let i = 0; i < ring.length; i += 2) p.push([ring[i] / 10, -ring[i + 1] / 10]);
  let area = 0, best = null;
  const edges = p.map((a, i) => {
    const b = p[(i + 1) % p.length], long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6;
    area += (a[0] * b[1] - b[0] * a[1]) / 2;
    return { a, b, long, ux: (b[0] - a[0]) / long, uz: (b[1] - a[1]) / long };
  });
  if (Math.abs(area) < LEAST) return [];
  for (const { ux, uz } of edges) {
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

/** A box of 1 with a saddle roof on it. Of its corners `aPart` says whether they are wall (0), eaves (1) or ridge (2). */
function house(THREE) {
  const at = [], normal = [], part = [];
  const face = (n, kind, ...corners) => {
    for (const i of corners.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]) {
      const [x, y, z] = corners[i];
      at.push(x, Math.min(y, 1), z); normal.push(...n); part.push(kind === 'roof' ? (y > 1 ? 2 : 1) : y > 1 ? 3 : 0);
    }
  };
  for (const s of [1, -1]) {
    face([0, 0, s], 'wall', [-s, 0, s], [s, 0, s], [s, 1, s], [-s, 1, s]);
    face([s, 0, 0], 'wall', [s, 0, s], [s, 0, -s], [s, 1, -s], [s, 1, s]);
    face([s, 0, 0], 'wall', [s, 1, s], [s, 1, -s], [s, 2, 0]);
    face([0, 0.85, 0.5 * s], 'roof', [-s, 1, s], [s, 1, s], [s, 2, 0], [-s, 2, 0]);
  }
  return { at: new THREE.Float32BufferAttribute(at, 3), normal: new THREE.Float32BufferAttribute(normal, 3), part: new THREE.Float32BufferAttribute(part, 1) };
}

function build(THREE, shape, material, list, terrain) {
  const g = new THREE.InstancedBufferGeometry(), place = new Float32Array(4 * list.length), size = new Float32Array(4 * list.length), wall = new Uint8Array(4 * list.length), roof = new Uint8Array(4 * list.length);
  const box = new THREE.Box3(), c = new THREE.Color(), v = new THREE.Vector3();
  list.forEach(({ x, z, ux, uz, along, across, high, pitched, wall: w, roof: r }, i) => {
    const y = terrain.heightAt(x, z), rise = pitched ? Math.min(0.35 * high, 0.7 * across) : 0;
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

/** Plain walls and roofs, only from where the fog would be complete. At night some windows are lit. lamps: 0..1, the uniform. */
function farMaterial(THREE, lamps) {
  const material = new THREE.MeshLambertMaterial({ name: 'far houses' });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.lamps = lamps;
    shader.vertexShader = shader.vertexShader
      .replace('void main() {', 'attribute float aPart;\nattribute vec4 aPlace, aSize, aWall, aRoof;\nvarying vec3 vPaint;\nvarying vec4 vWall; // m along it and up, which house, 1 on a wall\nvoid main() {\nfloat turnC = cos( aPlace.w ), turnS = sin( aPlace.w );\nvPaint = aPart > 0.5 && aPart < 2.5 ? aRoof.rgb : aWall.rgb;\nvWall = vec4( abs( normal.x ) > 0.5 ? position.z * aSize.z : position.x * aSize.x, position.y * aSize.y, fract( dot( aPlace.xz, vec2( 0.137, 0.271 ) ) ), aPart < 0.5 );')
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3( normal.x * turnC - normal.z * turnS, normal.y, normal.x * turnS + normal.z * turnC );')
      .replace('#include <begin_vertex>', `vec3 transformed = vec3( position.x, 0.0, aPart > 1.5 ? 0.0 : position.z ) * aSize.xyz;
        transformed = vec3( transformed.x * turnC - transformed.z * turnS, position.y > 0.0 ? aSize.y + ( aPart > 1.5 ? aSize.w : 0.0 ) : -5.0, transformed.x * turnS + transformed.z * turnC ) + aPlace.xyz;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', `varying vec3 vPaint;\nvarying vec4 vWall;\nuniform float lamps;\nvoid main() {
        #ifndef USE_FOG
          discard;
        #else
          if ( length( vAirWay ) < fogFar ) discard; // the distance perf.js goes by
        #endif`)
      .replace('#include <color_fragment>', 'diffuseColor.rgb = vPaint;')
      .replace('#include <emissivemap_fragment>', `
        if ( lamps > 0.0 && vWall.w > 0.5 ) {
          vec2 room = floor( vWall.xy / vec2( 6.0, 3.0 ) );
          float lot = fract( sin( dot( vec3( room, vWall.z * 97.0 ), vec3( 12.9898, 78.233, 37.719 ) ) ) * 43758.5453 );
          totalEmissiveRadiance += vec3( 1.0, 0.58, 0.26 ) * ( step( mix( 0.86, 0.99, vWall.z ), lot ) * fract( lot * 91.0 ) * GLOW * lamps );
        }`.replace('GLOW', GLOW.toFixed(1)));
  };
  return material;
}
