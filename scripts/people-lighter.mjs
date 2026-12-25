// Makes simpler shapes of the photographed people without spoiling their faces, for scripts/people-standard.mjs and pipeline/people_shade.mjs.
import { compactPrimitive } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';

await MeshoptSimplifier.ready;
// How the two shapes are made, each from a finer one. body: triangles of body and hair, out of how many; face: triangles of the head. At an even 35% mouths
// tear and foreheads get corners. The weights say how much a corner of the surface and a place in the photo count against the outline, for body and face.
export const NEAR = { body: (n) => n * 0.4, face: 2000, weights: [[0.15, 1], [0.3, 1.5]] };
export const FAR = { body: () => 1000, face: 700, weights: [[0.05, 0.4], [0.3, 4]], solid: true }; // solid: without the inside of mouth, nose and eyelids, which would come through the face
const HIDDEN = 0.6; // share of the sky (people_shade.mjs) from which a corner of the head is inside

/** All numbers of an attribute as they are meant, not as they are packed. */
export const read = (a) => { const size = a.getElementSize(), out = new Float32Array(a.getCount() * size), e = []; for (let i = 0; i < a.getCount(); i++) out.set(a.getElement(i, e), i * size); return out; };

/** Makes one level anew from a finer one: first the body gets simpler with the face held still, then the face with the body held still. */
export function lighter(doc, source, target, { body, face: most, weights, solid }) {
  const root = doc.getRoot(), prim = (n) => root.listMeshes().find((m) => m.getName() === n).listPrimitives()[0], from = prim(source), to = prim(target);
  const keys = (solid ? to : from).listSemantics(); // only the nearest has a face that lives
  const pos = read(from.getAttribute('POSITION')), nor = read(from.getAttribute('NORMAL')), uv = read(from.getAttribute('TEXCOORD_0')), n = pos.length / 3;
  const face = Uint8Array.from({ length: n }, (_, i) => +(uv[i * 2] > 0.6667 && uv[i * 2 + 1] < 0.5)), rest = face.map((f) => 1 - f);
  const attrs = new Float32Array(n * 5);
  for (let i = 0; i < n; i++) { attrs.set(nor.subarray(i * 3, i * 3 + 3), i * 5); attrs.set(uv.subarray(i * 2, i * 2 + 2), i * 5 + 3); }
  let idx = new Uint32Array(from.getIndices().getArray());
  const faces = () => { let c = 0; for (let k = 0; k < idx.length; k += 3) c += face[idx[k]]; return c; };
  if (solid) {
    const jaw = from.getAttribute('_JAW'), e = [], inside = (i) => face[i] && jaw.getElement(i, e)[3] > HIDDEN;
    idx = idx.filter((_, k) => { const t = k - (k % 3); return !(inside(idx[t]) && inside(idx[t + 1]) && inside(idx[t + 2])); });
  }
  const [forBody, forFace] = weights.map(([way, spot]) => [way, way, way, spot, spot]), all = idx.length / 3, f0 = faces();
  idx = MeshoptSimplifier.simplifyWithAttributes(idx, pos, 3, attrs, 5, forBody, face, Math.floor(f0 + body(all - f0)) * 3, 0.1, [])[0];
  const others = idx.length / 3 - faces();
  idx = MeshoptSimplifier.simplifyWithAttributes(idx, pos, 3, attrs, 5, forFace, rest, (others + most) * 3, 0.1, [])[0];
  to.setIndices(from.getIndices().clone().setArray(idx));
  for (const key of to.listSemantics()) to.setAttribute(key, null);
  for (const key of keys) to.setAttribute(key, from.getAttribute(key));
  compactPrimitive(to);
  return `${idx.length / 3} triangles, ${faces()} of them the head`;
}
