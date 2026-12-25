// The glazed porches on the garden side of four rows of homes in Änggården (T61): a low foot of white boards, panes between white posts, a roof of glass or white sheet.
// Outline, height and slope of the roofs are measured (the city's base map), what the roofs are made of is seen in its aerial photo of 2025.
// The walls, the floor's height and which bay is the door are guesses: docs/reference/anggarden.md.
import * as THREE from 'three';
import { createSites, paint } from '../core/landmark-kit.js';

const FRAME = '#e2e1da', BOARDS = paint('#dcdad1', 'wood'), PANE = paint('#3a4a52', 'pane'), DOOR = paint('#3b4b54', 'pane'), OVERHEAD = paint('#8fa6a6', 'pane'), SHEET = '#dcdcd8';
const FLOOR = 0.42, SILL = 0.7, LIGHT = 0.62, POST = 0.045, PLATE = 0.14, BAY = 0.85, BAR = 0.62, EAVE = 0.12; // m; FLOOR: over the garden; LIGHT: the row of small panes on top

/** Each row: a point near its middle, `turn` of its walls, and its porches: from and to along the wall, the house's wall and the front, measured out from the
 * point, and the height of the roof over the ground at the wall and at the front, all in metres. `sheet`: a white roof, not a glass one;
 * `last`: the door is in the last bay, not the first, as a shed stands there; `end`: the door is in the end wall, by the house, as a path runs
 * along the front; `back`: it reaches past the corner of the house and has a fourth wall. */
const ROWS = [
  { x: -1042.1, z: 3064.3, turn: 0.9476, porches: [[9.2, 12.7, -0.73, 1.4, 3.4, 3.4], [1.8, 5.2, -0.73, 1.3, 3.5, 3.5], [-5.1, -1.8, -0.73, 1.3, 3.5, 3.5], [-12.7, -9.4, -0.77, 1.4, 3.5, 3.5]] },
  { x: -1084.8, z: 3123.4, turn: 0.9522, porches: [[6.1, 9.5, -1.66, 1.7, 3.4, 3.4, { sheet: 1 }], [-9.4, -5.9, -1.71, 0.9, 3.2, 3]] },
  { x: -995.9, z: 3116.9, turn: -1.6717, porches: [[-19, -16, -1.61, 0.9, 4, 4, { end: 1 }], [-9.7, -6.2, -1.58, 1, 3.9, 3.6], [-1.7, 1.9, -1.52, 0.7, 4.1, 3.9], [6.1, 9.6, -1.52, 0.8, 3.8, 3.6], [16.3, 19.1, -1.5, 1.8, 3.7, 3.7, { last: 1 }]] },
  { x: -999.8, z: 3172.9, turn: -0.0788, porches: [[-1.7, 1.6, -1.28, 1.1, 3.4, 3.3, { back: 1 }]] },
];

export default {
  name: 'anggarden-porches',
  order: 13, // before the gardens and the doors of the homes, which keep clear of what stands there
  async init(ctx) {
    const { site, noGrass } = await createSites(ctx, 'anggarden-porches', { closed: true, flood: 0 });
    for (const { x, z, turn, porches } of ROWS) {
      const c = Math.cos(turn), s = Math.sin(turn), rings = porches.map(([u0, u1, wall, front]) => [[u0, wall], [u1, wall], [u1, front], [u0, front]].flatMap(([u, v]) => [x + u * c + v * s, z - u * s + v * c]));
      for (const ring of rings) ctx.addCollider(ring, 'building');
      site('anggarden-porches', x, z, turn, rings.flat(), (p) => porches.forEach((porch) => build(p, porch)));
    }
    noGrass();
  },
};

const baysOf = (long) => Math.max(2, Math.round(long / BAY));

function build(p, [u0, u1, wall, front, high, low, { sheet, last, end, back } = {}]) {
  const ground = p.ground((u0 + u1) / 2, (wall + front) / 2), top = ground + low, floor = ground + FLOOR, inner = ground + high, sill = floor + SILL;
  const foot = Math.min(...[[u0, front], [u1, front], [u0, wall], [u1, wall]].map((q) => p.ground(...q))) - 0.3;
  const roofAt = (v) => inner + ((top - inner) * (v - wall)) / (front - wall);
  /** One wall, `long` from `a` along (dx, dz), its outside towards (nx, nz). `door`: number of the bay that is one. */
  const side = ([ax, az], [dx, dz], [nx, nz], long, door = -1) => {
    const bays = baysOf(long), wide = long / bays, turned = Math.atan2(nx, nz);
    const part = (s0, s1, y0, y1, thick, out, hex) => {
      const s = (s0 + s1) / 2;
      p.add(new THREE.BoxGeometry(s1 - s0, y1 - y0, thick), hex, new THREE.Matrix4().makeRotationY(turned).setPosition(ax + dx * s + nx * out, (y0 + y1) / 2, az + dz * s + nz * out));
    };
    const roof = (s) => roofAt(az + dz * s) - PLATE - 0.02;
    part(0, long, foot, floor, 0.1, -0.05, BOARDS);
    for (let i = 0; i < bays; i++) {
      const s0 = i * wide, s1 = s0 + wide, up = Math.max(roof(s0), roof(s1)), from = i === door ? floor + 0.25 : sill;
      part(s0, s1, floor, from, 0.08, -0.05, BOARDS);
      part(s0, s1, from, up, 0.02, -0.06, i === door ? DOOR : PANE);
      part(s0, s1, from, from + 0.05, 0.1, -0.04, FRAME);
      part(s0, s1, up - LIGHT - 0.04, up - LIGHT, 0.07, -0.045, FRAME);
      if (i === door) part(s0 + 0.12, s0 + 0.15, floor + 1, floor + 1.14, 0.06, 0.02, '#26282b');
    }
    for (let i = 0; i <= bays; i++) { const s = Math.min(long - POST, Math.max(POST, i * wide)); part(s - POST, s + POST, foot, roof(s), 0.1, -0.04, FRAME); }
  };
  const wide = u1 - u0, deep = front - wall, bays = baysOf(end ? deep : wide), door = last || end ? bays - 1 : 0;
  side([u0, front], [1, 0], [0, 1], wide, end ? -1 : door);
  side([u1, front], [0, -1], [1, 0], deep, end ? door : -1);
  side([u0, wall], [0, 1], [-1, 0], deep);
  if (back) side([u1, wall], [-1, 0], [0, -1], wide);
  if (back) p.box(wide, PLATE, 0.1, FRAME, (u0 + u1) / 2, inner - PLATE / 2 - 0.02, wall + 0.05);
  // The roof: a slab along the slope, with a bar over every joint of the glass
  const fall = Math.atan2(inner - top, deep), slope = Math.hypot(deep, inner - top) + EAVE, tilt = (u, w, thick, lift, hex) =>
    p.add(new THREE.BoxGeometry(w, thick, slope), hex, new THREE.Matrix4().makeRotationX(fall).setPosition(u, (inner + top) / 2 - (EAVE / 2) * Math.tan(fall) + lift, (wall + front + EAVE) / 2));
  tilt((u0 + u1) / 2, wide + 2 * EAVE, 0.03, 0, sheet ? SHEET : OVERHEAD);
  const bars = Math.round(wide / BAR);
  for (let i = 0; i <= bars; i++) tilt(u0 + (wide * i) / bars, 0.05, 0.05, 0.02, FRAME);
  p.box(wide, PLATE, 0.1, FRAME, (u0 + u1) / 2, top - PLATE / 2 - 0.02, front - 0.05);
  p.box(wide + 2 * EAVE, 0.09, 0.09, FRAME, (u0 + u1) / 2, top - 0.03 - EAVE * Math.tan(fall), front + EAVE);
  for (const u of [u0 + 0.05, u1 - 0.05]) p.add(new THREE.BoxGeometry(0.1, PLATE, slope - EAVE), FRAME, new THREE.Matrix4().makeRotationX(fall).setPosition(u, (inner + top) / 2 - PLATE / 2 - 0.02, (wall + front) / 2));
  const bay = (end ? deep : wide) / bays;
  if (end) p.steps(u1, front - (door + 0.5) * bay, 1, 0, bay + 0.1, floor, 0.5);
  else p.steps(u0 + (door + 0.5) * bay, front, 0, 1, bay + 0.1, floor, 0.5);
}
