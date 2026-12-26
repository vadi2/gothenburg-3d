// The lakes and ponds beyond the edge of the map, with the shores and islands they have (pipeline/beyond_lakes.py) and the water of the city.
// The ground map of outskirts.js has them only as patches of 8 m squares; what shows of those along a shore is its wet edge.
import { drape } from '../../core/drape.js';
import { flatToXZArray, pointInRing, triangulateRings } from '../../core/geo.js';

const NEAR = { lift: 0.12, tol: 0.1 }, FAR = { lift: 0.4, tol: 0.35 }; // m over the ground, and how much a triangle may miss it by: where the city's height grid lies, and beyond

/** Makes walls of the lakes for the bike, and gives a function: is there open water of any lake or river here? Not on an island. */
export function lakeWalls(ctx, lakes) {
  const islands = new Map(lakes.map((w) => [w, w.r.slice(1).map(flatToXZArray)]));
  ctx.addPassRule((x, z, c) => !!islands.get(c.data)?.some((ring) => pointInRing(x, z, ring)));
  ctx.farWater = new Set(lakes); // for bridges.js, which knows only the water in the city
  for (const w of lakes) ctx.addCollider(flatToXZArray(w.r[0]), 'water', w);
  return (x, z) => ctx.blockedAt(x, z)?.kind === 'water';
}

/** All lakes as one mesh. fieldAt(x, z): the height grid that is drawn there, with heightAt() as the ground is seen; `fine` where one can ride. */
export async function lakeMesh(ctx, lakes, fieldAt, pause) {
  const { THREE } = ctx, water = ctx.water.material, parts = [];
  for (const { r } of lakes) {
    const position = triangulateRings(r, 0);
    const field = fieldAt(r[0][0] / 10, -r[0][1] / 10);
    if (position.length) parts.push(drape({ position, lawns: false, ...(field.fine ? NEAR : FAR) }, field));
    await pause();
  }
  const join = (name) => { const a = new Float32Array(parts.reduce((n, p) => n + p[name].length, 0)); let at = 0; for (const p of parts) { a.set(p[name], at); at += p[name].length; } return a; };
  const position = join('position'), geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(join('normal'), 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(Float32Array.from(position, (_, i) => (i % 3 ? 0 : 1)), 3)); // still water: see water.js
  // The same shader and the same uniforms, but drawn before the ground it lies on: from the air the two are nearly as far away.
  const material = water.clone();
  material.onBeforeCompile = water.onBeforeCompile;
  material.customProgramCacheKey = water.customProgramCacheKey;
  Object.assign(material, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'outskirts-lakes';
  mesh.matrixAutoUpdate = false;
  mesh.userData.noTile = true;
  mesh.receiveShadow = false;
  return mesh;
}
