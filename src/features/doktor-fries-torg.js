// Doktor Fries torg between its two rows of shops: dark and pale slabs of 0.71 m in a chequered pattern, set along the houses, plain paler slabs before the shops, and the basin with its
// pale floor. Measured in the city's aerial photo of 2025 (docs/reference/chalmers-and-guldheden.md). Guesses: how large the plain slabs are, and how deep the basin is.
// The sculpture in the basin is a work of art and left out.
import { onCardOnly } from '../core/let-go.js';
import { likeMesh } from '../core/warm-programs.js';
import { poolWaterGeometry, poolWaterMaterial } from '../yards/pools.js';
import { BASIN, at, U } from '../yards/doktor-fries-torg.js';

const SLAB = 0.7107, EDGE = 0.3; // m, a slab with its joint; the dark stones round the basin
const LENGTH = [0.59, 64.55], CHEQUERED = [5.07, 19.28], WALLS = [0.1, 25.2]; // m along the rows, and across the square: the chequered slabs, and the walls on both sides
const NEAR = 900, STEP = 1.5, LIFT = 0.045, TILE = 6; // slabs along the side of the picture, an even number
const DEEP = 0.35; // m, the water
const PALE = [152, 149, 141], DARK = [97, 97, 94], PLAIN = [138, 135, 129];

export default {
  name: 'doktor-fries-torg',
  order: 52, // after street-stone-map.js: streets and squares lie by then
  init(ctx) {
    const time = { value: 0 }, wet = poolWaterMaterial(ctx.THREE, time, true);
    wet.envMapIntensity = 0.5; // between the houses it mirrors half of the sky
    ctx.sky?.reflect(wet);
    ctx.prepare(likeMesh(wet));
    let group = null;
    ctx.onUpdate((dt) => {
      const c = ctx.camera.position, near = Math.hypot(c.x - 303, c.z - 2588) < NEAR;
      if (near && !group) ctx.scene.add((group = build(ctx, wet)));
      if (group) group.visible = near;
      if (near) time.value = (time.value + dt) % 628;
    });
  },
};

function build({ THREE, heightAt }, wet) {
  const group = new THREE.Group(), slabbed = new THREE.Group(), [u0, v0, u1, v1] = BASIN, [west, east] = LENGTH, [north, south] = CHEQUERED;
  group.name = 'doktor-fries-torg'; slabbed.name = 'doktor-fries-slabs'; // wet in the rain: sky-wet.js
  group.add(slabbed);
  /** Slabs on the ground. `strips`: [u0, u1, v0, v1] in m. */
  const pave = (strips, map, color = '#ffffff') => {
    const position = [], uv = [], index = [];
    for (const [a, b, c, d] of strips) {
      const n = Math.ceil((b - a) / STEP), m = Math.ceil((d - c) / STEP), first = position.length / 3;
      for (let k = 0; k <= m; k++) for (let i = 0; i <= n; i++) {
        const u = a + ((b - a) * i) / n, v = c + ((d - c) * k) / m, [x, z] = at(u, v);
        position.push(x, heightAt(x, z) + LIFT, z); uv.push((u - west) / (SLAB * TILE), (v - north) / (SLAB * TILE));
        if (i && k) { const q = first + k * (n + 1) + i, p = q - n - 2; index.push(p, p + 1, q - 1, p + 1, q, q - 1); }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(index);
    g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map, color, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    mesh.receiveShadow = true;
    slabbed.add(mesh);
  };
  const picture = (tone) => {
    const map = onCardOnly(new THREE.CanvasTexture(slabs(tone)));
    map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.anisotropy = 8; map.flipY = false;
    return map;
  };
  const plain = picture(() => PLAIN);
  pave([[west, u0, north, south], [u1, east, north, south], [u0, u1, north, v0], [u0, u1, v1, south]], picture((i, j) => ((i + j) % 2 ? PALE : DARK)));
  pave([[west, east, WALLS[0], north], [west, east, south, WALLS[1]]], plain);
  pave([[u0, u1, v0, v0 + EDGE], [u0, u1, v1 - EDGE, v1], [u0, u0 + EDGE, v0 + EDGE, v1 - EDGE], [u1 - EDGE, u1, v0 + EDGE, v1 - EDGE]], plain, '#6c6c6a');

  // The ground is level here.
  const [x, z] = at((u0 + u1) / 2, (v0 + v1) / 2), water = new THREE.Mesh(poolWaterGeometry(THREE, { half: [(u1 - u0) / 2 - EDGE, (v1 - v0) / 2 - EDGE], deep: DEEP, luck: 0 }), wet);
  water.position.set(x, heightAt(x, z) + LIFT - 0.01, z);
  water.rotation.y = -Math.atan2(U[1], U[0]);
  water.receiveShadow = true;
  group.add(water);
  return group;
}

/** TILE by TILE slabs of concrete, each a little different, with dark joints. `tone(i, j)`: [r, g, b]. */
function slabs(tone) {
  const PX = 384, s = PX / TILE, c = Object.assign(document.createElement('canvas'), { width: PX, height: PX }), g = c.getContext('2d');
  let seed = 1958;
  const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#5b5955'; g.fillRect(0, 0, PX, PX);
  for (let j = 0; j < TILE; j++) for (let i = 0; i < TILE; i++) {
    const x = i * s, y = j * s, d = 12 * (R() - 0.5);
    g.fillStyle = `rgb(${tone(i, j).map((v) => v + d)})`; g.fillRect(x + 0.5, y + 0.5, s - 1, s - 1);
    for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(${R() < 0.5 ? '50,48,45' : '210,206,198'},0.1)`; g.fillRect(x + 1 + R() * (s - 4), y + 1 + R() * (s - 4), 2, 2); }
  }
  return c;
}
