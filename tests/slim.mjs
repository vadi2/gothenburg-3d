// src/yards/slim.js keeps the picture: every triangle stays, with its corners, normals, colours and the rest, in half the memory. Without a browser.
// run-all: 5 s
import * as THREE from 'three';
import { slim } from '../src/yards/slim.js';

let bad = 0;
const check = (ok, text) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${text}`); if (!ok) bad++; };
const COLOURS = ['#1c1a18', '#7d7a70', '#efeee9', '#7a2a20'].map((c) => new THREE.Color(c));

/** Boxes strewn over so many metres, three corners of its own to each triangle, as model() of street-models.js makes them. */
function boxes(many, wide, kinds) {
  const parts = Array.from({ length: many }, (_, i) => new THREE.BoxGeometry(1 + i % 3, 2, 3).rotateY(i * 0.7).toNonIndexed().translate(((i * 37) % 101) / 101 * wide, i % 5, ((i * 53) % 97) / 97 * wide));
  const g = new THREE.BufferGeometry(), join = (of) => new THREE.Float32BufferAttribute(parts.flatMap(of), 3);
  g.setAttribute('position', join((p) => [...p.attributes.position.array]));
  g.setAttribute('normal', join((p) => [...p.attributes.normal.array]));
  g.setAttribute('color', join((p, i) => Array.from({ length: 36 }, () => COLOURS[i % 4].toArray()).flat()));
  if (kinds) g.setAttribute('aKind', new THREE.Float32BufferAttribute(parts.flatMap((p, i) => Array(36).fill(i % 40)), 1));
  const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial());
  mesh.name = 'boxes'; mesh.castShadow = true;
  return mesh;
}
const meshes = (o) => { const out = []; o.traverse((m) => { if (m.isMesh) out.push(m); }); return out; };
const size = (o) => meshes(o).reduce((sum, { geometry: g }) => sum + [...Object.values(g.attributes), g.index].reduce((s, a) => s + (a?.array.byteLength ?? 0), 0), 0);
/** Each triangle: where it is, as a key, and all its other numbers. */
function triangles(o) {
  const out = new Map();
  for (const { geometry: g } of meshes(o)) {
    const n = g.index?.count ?? g.attributes.position.count, all = Object.entries(g.attributes).filter(([name]) => name !== 'position');
    for (let i = 0; i < n; i += 3) {
      const at = [0, 1, 2].map((k) => (g.index ? g.index.getX(i + k) : i + k)), p = g.attributes.position;
      out.set(at.map((v) => [p.getX(v), p.getY(v), p.getZ(v)].join()).join(), all.flatMap(([name, a]) => at.map((v) => [name, a.getX(v), ...(name === 'aKind' ? [] : [a.getY(v), a.getZ(v)])])));
    }
  }
  return out;
}
/** The largest difference of a number of that name; Infinity where a triangle is missing. */
function off(was, is, name) {
  if (was.size !== is.size) return Infinity;
  let most = 0;
  for (const [key, a] of was) {
    const b = is.get(key);
    if (!b) return Infinity;
    a.forEach((v, i) => { if (v[0] === name) for (let k = 1; k < v.length; k++) most = Math.max(most, Math.abs(v[k] - b[i][k])); });
  }
  return most;
}

for (const [what, many, wide, kinds, normal] of [['in one place', 60, 50, false, 0.004], ['with a pattern of bricks', 60, 50, true, 0.00002], ['all over the city', 700, 3000, false, 0.004]]) {
  const mesh = boxes(many, wide, kinds), was = triangles(mesh), before = size(mesh), after = slim(mesh), is = triangles(after), parts = meshes(after);
  check(is.size === many * 12 && off(was, is, 'normal') <= normal && off(was, is, 'aKind') === 0 && off(was, is, 'color') <= 0.002, `boxes ${what}: each of ${was.size} triangles is there, its normals within ${off(was, is, 'normal').toFixed(5)}, its colours within ${off(was, is, 'color').toFixed(5)}`);
  check(size(after) < before * 0.55, `${Math.round(before / 1000)} kB before, ${Math.round(size(after) / 1000)} after`);
  check(wide < 800 ? after === mesh : parts.length > 20 && parts.every((m) => m.name === 'boxes' && m.castShadow && m.geometry.boundingSphere.radius < 320), `in ${parts.length} ${parts.length > 1 ? 'squares, each with its name and shadow' : 'mesh, the same one'}`);
}
const small = meshes(slim(boxes(700, 30000))); // few to a square
check(small.length > 300 && small.every((m) => m.geometry.boundingSphere.radius > 50 || m.userData.maxDist < Infinity), 'small squares too go in the fog (see adopt() in perf.js)');
const dark = boxes(4, 10), tone = dark.geometry.attributes.color.getX(0);
slim(dark);
check(dark.geometry.attributes.color.array instanceof Uint16Array && Math.abs(dark.geometry.attributes.color.getX(0) - tone) < 1e-5, 'dark colours keep two bytes');
const shared = dark.geometry.attributes.position;
slim(dark);
check(dark.geometry.attributes.position === shared, 'a second time changes nothing');
process.exit(bad ? 1 : 0);
