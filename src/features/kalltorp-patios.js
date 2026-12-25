// The timber screens between the patios behind the long slabs on Björcksgatan (T68). Where: src/yards/kalltorp-patios.js; the paving is laid by pitches.js.
import { PATIOS, frame } from '../yards/kalltorp-patios.js';

const NEAR = 350, PLANK = 0.14, THICK = 0.05, HIGH = 1.8, LOW = 1.1, OUT = 0.68; // m; OUT: how much of the depth of a patio a screen takes
const WOODS = [[0.17, 0.115, 0.075], [0.23, 0.2, 0.17], [0.11, 0.07, 0.045], [0.3, 0.27, 0.22]]; // linear: stained, weathered grey, dark, pale
const CENTRE = [3320, -1640], RADIUS = 160;

/** The screens as [row, m along the wall]. */
const screens = () => PATIOS.flatMap((row) => {
  const { long } = frame(row);
  return Array.from({ length: row.homes - 1 }, (_, i) => [row, ((i + 1) * long) / row.homes]).filter(([, s]) => !row.gap || s <= row.gap[0] || s >= row.gap[1]);
});

export default {
  name: 'kalltorp-patios',
  order: 45,
  init(ctx) {
    const all = screens();
    for (const [row, s] of all) {
      const { at } = frame(row), d = row.deep * OUT, t = THICK;
      ctx.addCollider([at(s - t, 0), at(s + t, 0), at(s + t, d), at(s - t, d)].flat(), 'fence');
    }
    let mesh = null;
    ctx.onUpdate(() => {
      const c = ctx.camera.position, near = Math.hypot(c.x - CENTRE[0], c.z - CENTRE[1]) < NEAR + RADIUS;
      if (near && !mesh) ctx.scene.add((mesh = build(ctx, all)));
      if (mesh) mesh.visible = near;
    });
  },
};

function build({ THREE, heightAt }, all) {
  const position = [], normal = [], colour = [];
  const quad = (a, b, c, d, n, tone) => { for (const p of [a, b, c, a, c, d]) { position.push(...p); normal.push(...n); colour.push(...tone); } };
  all.forEach(([row, s], k) => {
    const { ux, uz, at } = frame(row), many = Math.round((row.deep * OUT) / PLANK), wood = WOODS[(k * 7 + PATIOS.indexOf(row)) % WOODS.length];
    for (let i = 0; i < many; i++) {
      const t = (i + 0.5) / many, h = row.arch ? LOW + (HIGH + 0.2 - LOW) * Math.sqrt(1 - (2 * t - 1) ** 2) : t < 0.6 ? HIGH : LOW;
      const d0 = i * PLANK, d1 = d0 + PLANK - 0.012, tone = wood.map((v) => v * (0.82 + 0.36 * ((i * 0.618 + k * 0.37) % 1)));
      const y0 = heightAt(...at(s, d0)) - 0.1, y1 = y0 + h + 0.1, P = (side, d, y) => { const [x, z] = at(s + (side * THICK) / 2, d); return [x, y, z]; };
      for (const e of [-1, 1]) {
        const p = [P(e, d0, y0), P(e, d1, y0), P(e, d1, y1), P(e, d0, y1)];
        quad(...(e > 0 ? p : p.reverse()), [e * ux, 0, e * uz], tone);
      }
      quad(P(-1, d0, y1), P(1, d0, y1), P(1, d1, y1), P(-1, d1, y1), [0, 1, 0], tone);
      quad(P(-1, d1, y0), P(-1, d1, y1), P(1, d1, y1), P(1, d1, y0), [uz, 0, -ux], tone);
    }
  });
  const g = new THREE.BufferGeometry();
  for (const [name, list] of [['position', position], ['normal', normal], ['color', colour]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
  const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.name = 'kalltorp-patios';
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
