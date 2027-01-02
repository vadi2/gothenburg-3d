// The map of Gothenburg in 1644 that lies in the paving of Gustaf Adolfs torg: pale slabs for the blocks, dark stone
// for the streets, small setts for the water. The outline follows the moat as the city has it today (public/data/water.json);
// the ramparts in the north and west, long gone, and the blocks are drawn from memory of old plans, not copied from one.
import { onCardOnly } from '../core/let-go.js';
const AT = [-24, 28], SIZE = 18, SPAN = 1300, MID = [-105, 195]; // metres on the square; metres of the city it shows, and their middle
const NEAR = 160, PX = 1024;
const RAMPART = [433, -17, 468, 62, 366, 154, 395, 235, 335, 300, 345, 372, 242, 355, 177, 407, 200, 500, 137, 536, 60, 505, -27, 521, -50, 600, -112, 667, -190, 660, -343, 755,
  -404, 720, -498, 724, -578, 696, -624, 675, -684, 587, -640, 480, -690, 400, -610, 290, -640, 180, -540, 90, -555, -30, -440, -110, -430, -240, -300, -255, -230, -370, -110, -310, 0, -385, 90, -290,
  215, -310, 250, -200, 360, -200, 365, -95];
const CANALS = [[-620, 105, -476, 78, -250, 142, 50, 62, 296, -25, 460, -20], [62, 62, 20, -90, -40, -330], [-185, 125, -130, 330, -75, 590]];
const TURN = -0.28; // rad: how the streets lie

export default {
  name: 'street-stone-map',
  order: 51,
  init(ctx) {
    let mesh = null;
    ctx.onUpdate(() => {
      const c = ctx.camera.position, near = Math.hypot(c.x - AT[0], c.z - AT[1]) < NEAR;
      if (near && !mesh) ctx.scene.add((mesh = build(ctx)));
      if (mesh) mesh.visible = near;
    });
  },
};

function build({ THREE, heightAt }) {
  const g = new THREE.PlaneGeometry(SIZE, SIZE, 18, 18).rotateX(-Math.PI / 2).translate(AT[0], 0, AT[1]), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, heightAt(p.getX(i), p.getZ(i)) + 0.045);
  g.computeVertexNormals();
  const map = onCardOnly(new THREE.CanvasTexture(draw()));
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  mesh.name = 'stone-map-1644';
  mesh.receiveShadow = true;
  return mesh;
}

function draw() {
  const c = Object.assign(document.createElement('canvas'), { width: PX, height: PX }), g = c.getContext('2d'), k = PX / SPAN;
  let seed = 1644;
  const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const line = (pts) => { g.beginPath(); for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); };
  const grey = (v, warm = 0) => `rgb(${Math.round(v + warm)},${Math.round(v)},${Math.round(v - warm)})`;
  /** Small setts, one by one, in the current clip. */
  const setts = () => {
    const s = 7.2; // m of the city = 10 cm on the square
    g.fillStyle = '#4d4a45'; g.fillRect(-1e3, -1e3, 2e3, 2e3);
    for (let z = MID[1] - SPAN / 2, r = 0; z < MID[1] + SPAN / 2; z += s, r++) for (let x = MID[0] - SPAN / 2 - (r % 2) * s * 0.5; x < MID[0] + SPAN / 2; x += s) {
      g.fillStyle = grey(92 + 34 * R(), 5 * R() - 4); g.fillRect(x + 0.6, z + 0.6, s - 1.4, s - 1.4);
    }
  };
  g.setTransform(k, 0, 0, k, -(MID[0] - SPAN / 2) * k, -(MID[1] - SPAN / 2) * k);
  g.lineJoin = 'miter';
  // The moat: a wide band of setts around the ramparts.
  line(RAMPART); g.closePath(); g.lineWidth = 88; g.strokeStyle = '#000'; g.stroke(); g.fill();
  g.globalCompositeOperation = 'source-atop'; setts();
  // The city: dark stone in slabs, with a pale line as rampart.
  g.save(); line(RAMPART); g.closePath(); g.clip();
  g.fillStyle = '#5b5650'; g.fillRect(-1e3, -1e3, 2e3, 2e3);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '20,18,16' : '130,124,116'},0.10)`; g.fillRect(MID[0] - 650 + R() * SPAN, MID[1] - 650 + R() * SPAN, 40, 22); }
  line(RAMPART); g.closePath(); g.lineWidth = 34; g.strokeStyle = '#8a847a'; g.stroke();
  // Blocks, each of a few slabs, inside the ramparts.
  const inside = new Path2D(); for (let i = 0; i < RAMPART.length; i += 2) inside.lineTo(MID[0] + (RAMPART[i] - MID[0]) * 0.86, MID[1] + (RAMPART[i + 1] - MID[1]) * 0.86);
  inside.closePath(); g.clip(inside);
  g.translate(MID[0], MID[1]); g.rotate(TURN);
  for (let z = -700; z < 700; z += 74) for (let x = -700; x < 700; x += 104) {
    const w = 88, d = 58, n = 2 + Math.floor(R() * 2);
    for (let i = 0; i < n; i++) { const v = 140 + 24 * R(); g.fillStyle = grey(v, 5); g.fillRect(x + (i * w) / n, z, w / n - 1, d); }
  }
  g.rotate(-TURN); g.translate(-MID[0], -MID[1]);
  g.restore();
  // Canals from the river and the moat into the city.
  const banks = new Path2D();
  for (const pts of CANALS) for (let i = 0; i < pts.length - 2; i += 2) {
    const [x, z, X, Z] = pts.slice(i, i + 4), l = Math.hypot(X - x, Z - z), nx = (-(Z - z) / l) * 17, nz = ((X - x) / l) * 17;
    const q = new Path2D(); q.moveTo(x + nx, z + nz); q.lineTo(X + nx, Z + nz); q.lineTo(X - nx, Z - nz); q.lineTo(x - nx, z - nz); q.closePath(); banks.addPath(q);
  }
  g.lineWidth = 9; g.strokeStyle = '#5b5650'; g.stroke(banks);
  g.save(); g.clip(banks); setts(); g.restore();
  // Dirt trodden in.
  for (let i = 0; i < 60; i++) {
    const x = MID[0] - 650 + R() * SPAN, z = MID[1] - 650 + R() * SPAN, r = 40 + 120 * R(), f = g.createRadialGradient(x, z, 0, x, z, r);
    f.addColorStop(0, 'rgba(40,34,28,0.13)'); f.addColorStop(1, 'rgba(40,34,28,0)');
    g.fillStyle = f; g.fillRect(x - r, z - r, 2 * r, 2 * r);
  }
  return c;
}
