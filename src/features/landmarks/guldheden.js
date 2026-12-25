// Guldheden's water tower of 1951, after photographs and the text in the city museum's book: a wide round tower of yellow brick, a tall
// arcade with rows of concrete columns inside, a closed band round the tank above it, and a small glazed room with a balcony on top.
// The plan is the map's. The city's base map has the edge of the roof 17.3 m above the ground there and the roof of the room on top 22.0 m; the crowns of the
// arches keep their share of the height from a photo.
import { paint } from '../../core/landmark-kit.js';
import { LIT } from './facade.js';

const BRICK = paint('#a59074', 'brick'), CONCRETE = paint('#b9b4a8', 'ochre'), FLOOR = paint('#8f8a7f', 'paving'), FELT = paint('#5d6b74', 'roofing'), IRON = paint('#2c3032', 0), EDGE = paint('#d2cdc0', 'step');

const R = 20, ARCHES = 24, HALF = 1.72, SPRING = 7.1, TOP = 17.1, DEEP = 1.1;

export default [
  { name: 'Guldheden water tower', at: [187, 2998], origin: [187, 2998], heading: 0, door: [0, 20], build: tower },
];

function tower(p, f, drop) {
  const P = (r, a, y) => [Math.cos(a) * r, y, Math.sin(a) * r], step = (Math.PI * 2) / ARCHES, open = HALF / R;
  const face = (hex, a0, a1, y0, y1) => { const m = (a0 + a1) / 2; f.quad(hex, P(R, a0, y0), P(R, a1, y0), P(R, a1, y1), P(R, a0, y1), [Math.cos(m), 0, Math.sin(m)]); };
  for (let i = 0; i < ARCHES; i++) {
    const c = i * step;
    face(BRICK, c + open, c + step - open, -drop - 0.5, SPRING);           // pier between two openings
    face(BRICK, c + open, c + step - open, SPRING, SPRING + HALF);
    for (const s of [-1, 1]) { // the sides of the opening
      const a = c + s * open, n = [Math.sin(a) * s, 0, -Math.cos(a) * s];
      f.quad(BRICK, P(R, a, -drop - 0.5), P(R - DEEP, a, -drop - 0.5), P(R - DEEP, a, SPRING), P(R, a, SPRING), n);
    }
    const N = 8;
    for (let k = 0; k < N; k++) { // the round head: wall above it, and its underside
      const [t0, t1] = [k, k + 1].map((q) => Math.PI * (1 - q / N)), [a0, a1] = [t0, t1].map((t) => c + Math.cos(t) * open), [y0, y1] = [t0, t1].map((t) => SPRING + Math.sin(t) * HALF);
      const m = (a0 + a1) / 2, tm = (t0 + t1) / 2;
      f.quad(BRICK, P(R, a0, y0), P(R, a1, y1), P(R, a1, SPRING + HALF), P(R, a0, SPRING + HALF), [Math.cos(m), 0, Math.sin(m)]);
      f.quad(BRICK, P(R, a0, y0), P(R, a1, y1), P(R - DEEP, a1, y1), P(R - DEEP, a0, y0), [Math.sin(m) * Math.cos(tm), -Math.sin(tm), -Math.cos(m) * Math.cos(tm)]);
    }
    for (const q of [0, 0.5]) face(BRICK, c + (q - 0.5) * step, c + q * step, SPRING + HALF, TOP);
    // Inside: the walk behind the arches, under the tank.
    const a = c + step / 2, b = c + step * 1.5, U = SPRING + HALF + 0.5, mid = [Math.cos(c + step), 0, Math.sin(c + step)];
    f.quad(CONCRETE, P(R - DEEP, a, U), P(R - DEEP, b, U), P(4, b, U), P(4, a, U), [0, -1, 0]);
    f.quad(FLOOR, P(R - 0.1, a, 0.06), P(R - 0.1, b, 0.06), P(4, b, 0.06), P(4, a, 0.06), [0, 1, 0]);
    f.quad(BRICK, P(R - DEEP, c + open, 0), P(R - DEEP, c + step - open, 0), P(R - DEEP, c + step - open, SPRING), P(R - DEEP, c + open, SPRING), [-Math.cos(a), 0, -Math.sin(a)]);
    f.quad(FELT, P(R + 0.35, a, TOP + 0.42), P(R + 0.35, b, TOP + 0.42), P(4, b, TOP + 1.1), P(4, a, TOP + 1.1), [mid[0] * 0.05, 1, mid[2] * 0.05]);
    for (const [r, n] of [[14.6, 1], [9.4, 2]]) if (i % n === 0) { const [x, , z] = P(r, a, 0); p.cyl(0.36, 0.36, U, 12, CONCRETE, x, U / 2, z); }
  }
  p.cyl(4, 4, SPRING + HALF + 1, 24, BRICK, 0, (SPRING + HALF + 1) / 2, 0);  // the stairs up the middle
  p.lathe([[R - 0.02, TOP - 0.45], [R + 0.18, TOP - 0.4], [R + 0.18, TOP - 0.05], [R + 0.42, TOP], [R + 0.42, TOP + 0.42], [R - 0.4, TOP + 0.46]], 72, EDGE, 0, 0, 0);
  // On the roof the room with a view: glass all round, a thin roof reaching out over a balcony.
  const Y = TOP + 0.9, G = 5.4;
  p.cyl(G + 1.7, G + 1.7, 0.3, 32, EDGE, 0, Y + 0.6, 0); p.cyl(G + 0.4, G + 0.4, 0.7, 32, EDGE, 0, Y + 0.2, 0);
  for (let i = 0; i < 20; i++) {
    const a0 = (i / 20) * Math.PI * 2, a1 = ((i + 1) / 20) * Math.PI * 2, m = (a0 + a1) / 2, [x, , z] = P(G, a0, 0), [u, , w] = P(G + 1.55, a0, 0);
    f.quad(LIT, P(G, a0, Y + 0.75), P(G, a1, Y + 0.75), P(G, a1, Y + 3.5), P(G, a0, Y + 3.5), [Math.cos(m), 0, Math.sin(m)]);
    f.block(x, z, Math.cos(a0), Math.sin(a0), 0.1, Y + 0.75, Y + 3.5, 0.12, EDGE); f.block(u, w, Math.cos(a0), Math.sin(a0), 0.05, Y + 0.75, Y + 1.8, 0.05, IRON);
    for (const y of [1.15, 1.45, 1.8]) p.limb(P(G + 1.55, a0, Y + y), P(G + 1.55, a1, Y + y), 0.025, 0.025, IRON, 5);
  }
  p.cyl(G + 1.1, G + 1.1, 0.28, 32, EDGE, 0, Y + 3.62, 0); p.cyl(0.4, G + 0.9, 0.5, 32, FELT, 0, Y + 4, 0); p.cyl(0.05, 0.08, 5, 6, IRON, 0, Y + 6.5, 0);
}
