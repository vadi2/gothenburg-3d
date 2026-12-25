// "Tempel för tvivel och hopp" (Kent Karlsson, 1994): a church of expanded metal standing in the water of Lindholmen's old dock, 19 m high. You see the sky through its spire.
// The place is read off the city's aerial photo of 2025, the height is the city's own figure, the proportions are measured in a photo; the size of the openings is an estimate.
import { lowWater } from '../core/low-water.js';

const X = -1529.4, Z = 1.2, HEADING = Math.atan2(-0.92, 0.4); // the gable looks down the dock, along the quay
const RIDGE = 11.7, SPIRE = { core: [-2.7, 3, 0], r: 0.95, eave: 14.4, top: 19 };
/** The nave from back to front, and a lower porch: from u to u, half the width, eaves, ridge. */
const PARTS = [[-3.4, -1.6, 2.75, 5.1, RIDGE], [-1.6, 0.4, 2.5, 5.2, RIDGE], [0.4, 2.4, 2.25, 5.3, RIDGE], [2.4, 3.5, 1.6, 4.6, 8.2]];

export default {
  name: 'dock-temple',
  order: 41,
  init(ctx) {
    const { THREE } = ctx, pos = [], uv = [], shells = []; // shells: sheets of metal in line, counted into the ones in front, as only those are drawn
    /** A flat panel of the points [u, y, v], the first two along its lower edge; the pattern of the metal is laid on in metres, and its front faces away from the point `core`. */
    const panel = (core, ...ring) => {
      const q = ring.map((r) => new THREE.Vector3(...r)), [a, b] = q, along = b.clone().sub(a).normalize();
      const out = along.clone().cross(q[2].clone().sub(a)).dot(a.clone().sub(new THREE.Vector3(...core))) > 0;
      for (let i = 1; i + 1 < q.length; i++) for (const p of out ? [a, q[i], q[i + 1]] : [a, q[i + 1], q[i]]) {
        const d = p.clone().sub(a), s = d.dot(along);
        pos.push(p.x, p.y, p.z); uv.push(s, a.y + Math.sqrt(Math.max(0, d.lengthSq() - s * s)));
        shells.push(core === SPIRE.core ? 2 : 4);
      }
    };
    const gable = (core, u, w, eave, ridge) => panel(core, [u, -0.3, -w], [u, -0.3, w], [u, eave, w], [u, ridge, 0], [u, eave, -w]);
    for (const [u0, u1, w, eave, ridge] of PARTS) {
      const core = [(u0 + u1) / 2, 3, 0];
      for (const s of [-1, 1]) {
        panel(core, [u0, -0.3, s * w], [u1, -0.3, s * w], [u1, eave, s * w], [u0, eave, s * w]);
        panel(core, [u0, eave, s * w], [u1, eave, s * w], [u1, ridge, 0], [u0, ridge, 0]);
      }
      gable(core, u1, w, eave, ridge);
      if (u0 === PARTS[0][0]) gable(core, u0, w, eave, ridge);
    }
    const corner = (i) => [SPIRE.core[0] + Math.cos((i * Math.PI) / 3) * SPIRE.r, Math.sin((i * Math.PI) / 3) * SPIRE.r];
    for (let i = 0; i < 6; i++) {
      const [u, v] = corner(i), [p, q] = corner(i + 1);
      panel(SPIRE.core, [u, -0.3, v], [p, -0.3, q], [p, SPIRE.eave, q], [u, SPIRE.eave, v]);
      panel(SPIRE.core, [u, SPIRE.eave, v], [p, SPIRE.eave, q], [SPIRE.core[0], SPIRE.top, 0]);
    }

    const geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
      .setAttribute('shells', new THREE.Float32BufferAttribute(shells, 1));
    geometry.computeVertexNormals();
    const material = new THREE.MeshLambertMaterial({ name: 'expanded-metal', color: '#77756f', transparent: true });
    material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace('void main() {', 'attribute float shells;\nvarying vec2 vSheet;\nvarying float vShells;\nvoid main() {\nvSheet = uv; vShells = shells;');
      // Near: a net of diamonds. Farther off they melt into an even veil, thicker the more sideways you look. A frame runs behind the joints of the sheets.
      shader.fragmentShader = shader.fragmentShader.replace('void main() {', 'varying vec2 vSheet;\nvarying float vShells;\nvoid main() {').replace('#include <opaque_fragment>', `
vec2 net = vSheet / vec2(0.11, 0.05), turned = abs(fract(vec2(net.x + net.y, net.x - net.y)) - 0.5);
float wide = max(length(fwidth(net)), 0.001), strand = smoothstep(0.34 - wide, 0.34 + wide, max(turned.x, turned.y));
float far = smoothstep(0.25, 0.6, wide), veil = 1.0 - pow(0.6, vShells / max(0.3, abs(dot(normalize(vNormal), normalize(vViewPosition)))));
float joint = 1.0 - smoothstep(0.02, 0.02 + fwidth(vSheet.y), abs(mod(vSheet.y + 0.875, 1.75) - 0.875));
diffuseColor.a = max(mix(max(strand, 1.0 - 1.0 / vShells), veil, far), joint * 0.75);
outgoingLight *= (1.0 - 0.12 * joint) * mix(0.7 + 0.4 * strand, 1.0, far);
#include <opaque_fragment>`);
    };
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = 'dock-temple';
    mesh.position.set(X, lowWater(ctx.heightAt(X, Z)), Z);
    mesh.rotation.y = HEADING;
    mesh.castShadow = mesh.receiveShadow = true;
    ctx.scene.add(mesh);
    const c = Math.cos(HEADING), s = Math.sin(HEADING);
    ctx.addCollider(Float64Array.from([[-3.6, -2.8], [3.6, -2.8], [3.6, 2.8], [-3.6, 2.8]].flatMap(([u, v]) => [X + u * c + v * s, Z - u * s + v * c])), 'landmark');
  },
};
