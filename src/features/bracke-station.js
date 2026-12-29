// What stands round the electricity station by the wood in Bräcke, west of the old edge of the map (T51): the apparatus in its yard, and the lattice mast for telephones above it.
// Read off the city's aerial photo of 2025: places, and the mast's height after how far it leans in the picture. The insulators' colour and the antennas are guessed.
// The house is in buildings/districts/bracke-villas.js, its fence in yards/traced-fences.js, its asphalt in pipeline/asphalt_yards.py. See docs/reference/bracke-villas.md.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const STEEL = '#98a1a5', BROWN = '#4e3a31', WHITE = '#dfe2e2';
const MAST = { x: -4115.8, z: 987, high: 42, foot: 1.25, top: 0.55, bay: 2.6 }; // m; foot, top: half as wide as it is there
const APPARATUS = [[-4093.6, 1038], [-4092.2, 1037.2], [-4090.6, 1037], [-4093.4, 1040.8], [-4090.8, 1040.8], [-4093, 1043.3], [-4088.2, 1037.8], [-4086.1, 1038.1], [-4086.3, 1033.3], [-4084.2, 1037]]; // x, z

export default {
  name: 'bracke-station',
  order: 45,
  init(ctx) {
    const parts = [], from = new THREE.Vector3(), to = new THREE.Vector3(), turn = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
    /** A straight bar between two points. */
    const bar = (a, b, wide, colour, deep = wide) => {
      from.set(...a); to.set(...b).sub(from);
      const long = to.length(), g = new THREE.BoxGeometry(wide, long, deep).translate(0, long / 2, 0).applyQuaternion(turn.setFromUnitVectors(UP, to.normalize())).translate(...a), c = new THREE.Color(colour).toArray();
      g.deleteAttribute('uv');
      g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => c).flat(), 3));
      parts.push(g);
    };

    const { x, z, high, foot, top, bay } = MAST, ground = ctx.heightAt(x, z), n = Math.round(high / bay);
    const corner = (i, k) => { const t = i / n, r = foot + (top - foot) * t; return [x + (k % 3 ? r : -r), ground - 0.3 + high * t, z + (k > 1 ? r : -r)]; }; // k: 0 to 3, round the mast
    for (let k = 0; k < 4; k++) {
      bar(corner(0, k), corner(n, k), 0.13, STEEL);
      for (let i = 0; i < n; i++) {
        const next = (k + 1) % 4;
        bar(corner(i, i % 2 ? k : next), corner(i + 1, i % 2 ? next : k), 0.06, STEEL);
        bar(corner(i + 1, k), corner(i + 1, next), 0.06, STEEL);
      }
    }
    for (const y of [high - 2.6, high - 7]) for (const [dx, dz] of [[1, 0.2], [-0.6, 0.9], [-0.5, -0.9]]) { // three antennas round the mast at two heights
      const at = [x + dx * 1.15, ground + y, z + dz * 1.15];
      bar([x, ground + y + 1, z], [at[0], at[1] + 1, at[2]], 0.06, STEEL);
      bar(at, [at[0], at[1] + 2, at[2]], 0.3, WHITE, 0.16);
    }
    ctx.addCollider(Float64Array.of(x - foot, z - foot, x + foot, z - foot, x + foot, z + foot, x - foot, z + foot), 'landmark');

    for (const [px, pz] of APPARATUS) { // steel below, the insulator on it
      const y = ctx.heightAt(px, pz);
      bar([px, y - 0.2, pz], [px, y + 0.15, pz], 0.7, WHITE);
      bar([px, y + 0.15, pz], [px, y + 1.5, pz], 0.2, STEEL);
      bar([px, y + 1.5, pz], [px, y + 2.7, pz], 0.32, BROWN);
    }

    const mesh = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshLambertMaterial({ vertexColors: true }));
    mesh.name = 'bracke-station';
    mesh.castShadow = mesh.receiveShadow = true;
    ctx.scene.add(mesh);
  },
};
