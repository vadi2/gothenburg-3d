// The fronts of the shipyards' wooden houses on Lindholmen, after the photos in the city's report of 2024 (docs/reference/lindholmen-wooden-streets.md):
// tall windows of six panes, mostly in pairs, in painted frames, and close under the eaves a row of low ones for the attic that was lived in. The boards behind are the shader's.
import { MODERN, PLAIN, F_RAISED, DOOR_SHIFT, HOME } from '../styles.js';

const LAMPLIT = F_RAISED | (HOME << DOOR_SHIFT);
const STEP = '#75695d', EDGE = 0.35, DOOR = [0, 0.95, 1.3], HIGH = 2.1, FRAME = 0.07, TRIM = 0.1, BAR = 0.035, TREAD = 0.27; // m: free of windows at a corner; a door by its leaves, and its height; widths of the wood; a step of a porch
const OUT = { trim: 0.02, frame: 0.04, pane: 0.055, bar: 0.07 }; // m off the boards

/**
 * One wall: from (ax, ay) along the unit vector (ux, uy), `L` metres; up0, up1, upm: how far it rises above the eaves at its ends and in the middle. The look says with `casements`:
 * { frame: colour of the sashes, trim: of the wood round them, or that of the wall, door: colour, leaves: 1 or 2, every: metres from pair to pair, pair: half the way between the two, 0 for single windows,
 *   w, h: size, with w: 0 no windows, sill: metres over the floor, knee: metres of wall above the storeys for the low windows, lift: metres from the ground to the lowest floor, foot: colour of the wall below it, at most 0.8 m of it, boards: [m of the foot that show above the ground, m above the foot of the wall up to which boards hide the rest], doors then stand on the ground,
 *   cross: one bar across, at this part of the height, instead of two, 0: none, attic: [w, h] of the only window on a wall under a gable, in the middle and above the eaves, canopy: colour of the roof of a porch, with steps up to the door }.
 * `deep`: metres that a porch stands out; `solid` gets the outline [x, z, ...] of each with steps.
 */
export function dressCasements(t, { frame, trim, door: leaf = '#5a2023', leaves = 2, every = 4.6, pair = 0.68, w = 0.95, h = 1.5, sill = 0.85, knee = 0, lift = 0, foot, boards, cross, attic, canopy }, { ax, ay, ux, uy, L, base, eaves, floors, bays, door, mapped, seed, col, cap, up0, up1, upm, ground, deep = 1.45, solid }) {
  if (L < 1.6) return;
  const nx = uy, nz = ux, gable = upm - Math.max(up0, up1) > (attic ? 2 : 0.8), // with `attic` a front may have a small gable of its own in its middle, up to 2 m high
     fh = (eaves - lift - knee) / floors, wall = '#' + col.getHexString();
  const P = (u, y, out, a = 1, b = 1, l = 2, e = 9) => t.vert(ax + ux * u + nx * out, base + y, -ay - uy * u + nz * out, a, b, l, e);
  const flat = (u0, u1, y0, y1, out) => { t.setNormal(nx, 0, nz); P(u0, y0, out); P(u1, y0, out); P(u1, y1, out); P(u0, y1, out); t.quad(); };
  const paint = (hex) => { t.setColor(cap.set(hex)); t.setFac(PLAIN, seed, 1, F_RAISED); };
  const luck = (u, y) => { const v = Math.sin((ax + ux * u) * 127.1 + (ay + uy * u) * 311.7 + y * 74.7) * 43758.5453; return Math.floor((v - Math.floor(v)) * 255); };
  t.setDepth(0);

  /** A pane with a room behind it, `high` the whole window. */
  const glass = (u0, u1, y0, y1, high, chance) => {
    t.setColor(cap.set(frame)); t.setFac(MODERN, chance, 2, LAMPLIT); t.setNormal(nx, 0, nz);
    for (const [x, y, s, r] of [[u0, y0, 0, 1], [u1, y0, 1, 1], [u1, y1, 1, 2], [u0, y1, 0, 2]]) P(x, y, OUT.pane, 1.35 * s, high * r, 2.7, 2 * high);
    t.quad();
  };

  /** A window around `u`, `y0` its lower edge; `bars` across. */
  const casement = (u, y0, wide, high, bars) => {
    if (ground(Math.min(1, Math.max(0, u / L))) > y0 - 0.1) return; // the ground reaches over its sill
    const a = u - wide / 2, b = u + wide / 2, y1 = y0 + high;
    paint(trim ?? wall); flat(a - TRIM, b + TRIM, y0 - TRIM, y1 + TRIM, OUT.trim);
    paint(frame); flat(a, b, y0, y1, OUT.frame);
    glass(a + FRAME, b - FRAME, y0 + FRAME, y1 - FRAME, high, luck(u, y0));
    paint(frame); flat(u - BAR, u + BAR, y0 + FRAME, y1 - FRAME, OUT.bar);
    for (let q = 1; q <= bars; q++) { const y = y0 + high * (cross ?? q / (bars + 1)); flat(a + FRAME, b - FRAME, y - BAR / 2, y + BAR / 2, OUT.bar + 0.012); }
  };

  const doors = mapped.map((o) => o.m * L);
  if (door) doors.push(((door - 0.5) / bays) * L);
  const clear = (u, r) => u - r > EDGE && u + r < L - EDGE;
  if (foot) { // on a slope its top falls with the ground, and the boards go down to it
    const n = Math.max(1, Math.round(L / 2)), [show, over] = boards ?? [0.8, lift - 0.12], high = (k) => (boards ? Math.max(over, ground(k / n) + 0.6) : over), top = (k) => Math.min(high(k), ground(k / n) + show), low = Math.min(...Array.from({ length: n + 1 }, (_, k) => ground(k / n))) - 0.3;
    const strip = (hex, from, to, planks) => {
      paint(hex); t.setNormal(nx, 0, nz);
      for (let k = 0; k < n; k++) { const [u0, u1] = [(L * k) / n, (L * (k + 1)) / n]; if (to(k) - from(k) + to(k + 1) - from(k + 1) > 0.01) { for (const [u, y] of [[u0, from(k)], [u1, from(k + 1)], [u1, to(k + 1)], [u0, to(k)]]) P(u, y, 0.015, ...(planks ? [u, y, L, eaves + 9] : [])); t.quad(); } }
    };
    strip(foot, () => low, top); strip(wall, top, high, true);
  }
  const middles = [];
  if (gable && attic) casement(L / 2, eaves + 0.3, ...attic, 0);
  else if (gable) middles.push(...(L > 5 ? [L * 0.3, L * 0.7] : [L / 2]));
  else if (L < 3.4) middles.push(L / 2);
  else { const n = Math.max(1, Math.round(L / every)); for (let k = 0; k < n; k++) for (const s of pair ? [-pair, pair] : [0]) middles.push((L * (k + 0.5)) / n + s); }
  if (w) for (const u of middles) {
    if (!clear(u, w / 2)) continue;
    for (let f = 0; f < floors; f++) if (f || doors.every((at) => Math.abs(u - at) > (w + DOOR[leaves]) / 2 + 0.2)) casement(u, lift + f * fh + Math.min(sill, fh - h - 0.3), w, h, cross === 0 ? 0 : cross ? 1 : 2);
    if (knee && !gable) casement(u, eaves - knee + 0.12, w * 0.85, knee - 0.62, 0);
  }
  if (w && gable && !attic && upm > 2.3) for (const s of L > 7 ? [-0.8, 0.8] : [0]) casement(L / 2 + s, eaves + (knee ? 0.1 : 0.3), 0.8, 1.1, 1);

  for (const at of doors) {
    const wide = DOOR[leaves], a = at - wide / 2, b = at + wide / 2, y = boards ? ground(Math.min(1, Math.max(0, at / L))) + 0.05 : lift, top = boards ? Math.min(y + HIGH, eaves - TRIM - 0.05) : y + HIGH; // boards down to the ground: the door too, and no higher than the wall
    paint(trim ?? wall); flat(a - TRIM, b + TRIM, y, top + TRIM, OUT.trim);
    paint(leaf);
    if (boards) { // the leaf is of upright boards itself
      for (const [u, v] of [[a, y + 0.02], [b, y + 0.02], [b, top], [a, top]]) P(u, v, OUT.frame, u - a, v, wide, eaves + 9);
      t.quad(); glass(at - 0.17, at + 0.17, top - 0.8, top - 0.25, 0.55, luck(at, y));
    } else {
      flat(a, b, y + 0.02, top, OUT.frame);
      paint('#22292b'); for (const m of leaves > 1 ? [-1, 1] : [0]) flat(at + m * 0.32 - 0.17, at + m * 0.32 + 0.17, top - 0.8, top - 0.25, OUT.pane);
    }
    if (leaves > 1) paint(frame), flat(at - 0.02, at + 0.02, y + 0.02, top, OUT.pane);
    if (canopy) porch(at, y);
  }

  /** Steps up along the wall to a landing with closed sides, and over it a small roof of sheet that falls three ways, on two posts. */
  function porch(at, y) {
    const face = (n, pts) => { t.setNormal(...n); for (const p of pts) P(...p); t.quad(); }, wood = trim ?? wall;
    const box = (u0, u1, y0, y1, o0, o1) => {
      flat(u0, u1, y0, y1, o1); face([0, 1, 0], [[u0, y1, o1], [u1, y1, o1], [u1, y1, o0], [u0, y1, o0]]); face([0, -1, 0], [[u1, y0, o1], [u0, y0, o1], [u0, y0, o0], [u1, y0, o0]]);
      face([-ux, 0, uy], [[u0, y0, o0], [u0, y0, o1], [u0, y1, o1], [u0, y1, o0]]); face([ux, 0, -uy], [[u1, y0, o1], [u1, y0, o0], [u1, y1, o0], [u1, y1, o1]]);
      if (o0) { t.setNormal(-nx, 0, -nz); P(u1, y0, o0); P(u0, y0, o0); P(u0, y1, o0); P(u1, y1, o0); t.quad(); }
    };
    const R = 0.85, D = deep, low = ground(at / L), top = y + 2.4; // m: half the landing, how far it stands out
    // The steps go down along the wall, where there is more of it if they fit on neither side; there they are steeper.
    const need = Math.min(9, Math.ceil((y - low) / 0.19)), way = at + R + need * TREAD < L || at < L / 2 ? 1 : -1, room = (way > 0 ? L - at : at) - R, n = Math.min(need, Math.max(2, Math.floor(room / 0.2)));
    const tread = Math.min(TREAD, room / n), under = Math.min(low, ground(Math.min(1, Math.max(0, (at + way * (R + n * tread)) / L)))) - 0.3;
    if (n > 1) {
      paint(foot ?? wood); box(at - R, at + R, Math.min(low, 0) - 0.4, y - 0.06, 0, D - 0.06);
      paint(STEP); box(at - R, at + R, y - 0.06, y, 0, D);
      const span = (d0, d1) => (way > 0 ? [at + R + d0, at + R + d1] : [at - R - d1, at - R - d0]);
      for (let k = 1; k < n; k++) box(...span((k - 1) * tread, k * tread), under, y - (k * (y - low)) / n, 0.1, D - 0.1);
      paint(wood); box(at - R, at + R, y, y + 0.95, D - 0.05, D); box(at - way * R - 0.025, at - way * R + 0.025, y, y + 0.95, 0.02, D - 0.05);
      // The side of the steps, boarded, with a rail that falls along with them.
      const [s0, s1] = [at + way * (R + 0.03), at + way * (R + (n - 1) * tread)], end = y - ((n - 1) * (y - low)) / n;
      for (const [o, s] of [[D, 1], [D - 0.05, -1]]) { const q = [[s0, y - 0.3, o], [s1, end - 0.25, o], [s1, end + 0.85, o], [s0, y + 0.95, o]]; face([nx * s, 0, nz * s], way * s > 0 ? q : q.reverse()); }
      box(Math.min(s1, s1 + way * 0.08), Math.max(s1, s1 + way * 0.08), under, end + 0.95, D - 0.08, D + 0.01);
      const far = at + way * (R + (n - 1) * tread);
      solid?.push([[at - way * R, 0], [far, 0], [far, D], [at - way * R, D]].flatMap(([u, o]) => [ax + ux * u + nx * o, -ay - uy * u + nz * o]));
    }
    paint(wood); for (const s of [-1, 1]) box(at + s * (R - 0.06) - 0.055, at + s * (R - 0.06) + 0.055, n > 1 ? y : low, top, D - 0.12, D - 0.01);
    const r = R + 0.3, d = D + 0.25, y1 = top + 0.55;
    box(at - r, at + r, top - 0.02, top + 0.1, 0, d);
    paint(canopy);
    const e = top + 0.115, slope = (y1 - e) / 0.7;
    face([nx * slope * 0.6, 0.9, nz * slope * 0.6], [[at - r - 0.04, e, d + 0.04], [at + r + 0.04, e, d + 0.04], [at + r - 0.7, y1, 0], [at - r + 0.7, y1, 0]]);
    face([-ux * 0.6, 0.8, uy * 0.6], [[at - r - 0.04, e, 0], [at - r - 0.04, e, d + 0.04], [at - r + 0.7, y1, 0], [at - r + 0.7, y1, 0]]);
    face([ux * 0.6, 0.8, -uy * 0.6], [[at + r + 0.04, e, d + 0.04], [at + r + 0.04, e, 0], [at + r - 0.7, y1, 0], [at + r - 0.7, y1, 0]]);
  }
  t.setNormal(nx, 0, nz); t.setColor(col);
}
