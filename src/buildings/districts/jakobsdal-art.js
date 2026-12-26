// What Jakobsdalsgatan's blocks of 1928 to 1932 carry on their fronts: bay windows clad in copper, iron balconies one above the other, portals of stone. The city museum's
// book names all three; where the bays and balconies are is seen on the city's aerial photo of 2025 (docs/reference/skar.md). A look asks for them with `art`, see wall-art.js.
import { MODERN, F_RAISED, DOOR_SHIFT, HOME } from '../styles.js';
import { hash01 } from '../../core/geo.js';

const OUT = 0.9, SLANT = 0.62, FOOT = 0.3, UP = 0.35; // m: how far a bay stands out, how much narrower its front is at each side, the height of its sloping underside, and how far over the floor it begins, clear of the portal below
const WINDOW = 1.45, SILL = 0.95;           // m: height of its windows, and of the panel under them
const DEEP = 1.05, RAIL = 0.95, GAP = 0.16; // m: a balcony's depth, the height of its rail and the space from one bar to the next
const DOOR = 0.72, HEAD = 2.36;             // m: half the width and the height of the shader's door in a post-war wall
const LANDING = [-0.35, 0.95];              // m from the floor: the windows of a stairwell, over the door, lie between these
const SOIL = 1.9;                           // m: a balcony hangs at least this far above the ground

/** The middle and the width in metres of what covers `n` windows, from the `k`-th on, 0 the leftmost seen from the street. */
const place = ({ k, n = 1 }, { L, bays }, one, more) => { const bw = L / bays; return [(k + n / 2) * bw, one + (n - 1) * (bw + more)]; };

export const JAKOBSDAL = {
  /** A bay window over `n` windows from the `k`-th on, from the first floor to the eaves: sheet of `hex` with upright seams, white windows, a lid of `lid`. */
  sheetbay({ t, at, nx, ny, ux, uy, paint, brick, flat }, { hex, lid, k, n }, { ax, ay, L, bays, eaves, floors, doors, col, cap }) {
    const [m, w] = place({ k, n }, { L, bays }, 3, -1.2), fh = eaves / floors, half = w / 2, top = eaves + 0.05, from = fh + UP;
    // Its plan, `s` times its size: along the wall and out of it.
    const plan = (s) => [[m - half * s, 0], [m - (half - SLANT) * s, OUT * s], [m + (half - SLANT) * s, OUT * s], [m + half * s, 0]];
    const outer = plan(1), low = plan(0.72), wide = plan(1.07);
    const facing = (i, tilt = 0) => { const [a, b] = [outer[i], outer[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), s = (b[0] - a[0]) / l, o = (b[1] - a[1]) / l, h = Math.sqrt(1 - tilt * tilt); t.setNormal((nx * s - ux * o) * h, tilt, -(ny * s - uy * o) * h); return { l, s, o }; };
    /** The part of side `i` from `u0` to `u1` metres along it, `off` metres before it; `glass`: as a window of so many lights on an upper floor. */
    const face = (i, u0, u1, y0, y1, off = 0, glass = 0) => {
      const [a, p] = outer[i], { s, o } = facing(i), H = y1 - y0;
      const spot = (u, y, x, v) => (glass ? at(a + s * u - o * off, y, p + o * u + s * off, x * glass * 1.35, H * (1 + v), Math.max(2.7, glass * 1.35), 2 * H) : at(a + s * u - o * off, y, p + o * u + s * off));
      spot(u0, y0, 0, 0); spot(u1, y0, 1, 0); spot(u1, y1, 1, 1); spot(u0, y1, 0, 1); t.quad();
    };
    /** All round between two outlines: a slope that looks down (`tilt` below 0) or an upright edge. */
    const ring = (p, y0, q, y1, tilt) => { for (let i = 0; i < 3; i++) { facing(i, tilt); at(p[i][0], y0, p[i][1]); at(p[i + 1][0], y0, p[i + 1][1]); at(q[i + 1][0], y1, q[i + 1][1]); at(q[i][0], y1, q[i][1]); t.quad(); } };
    const level = (p, y, up) => { t.setNormal(0, up, 0); for (const i of up > 0 ? [1, 2, 3, 0] : [2, 1, 0, 3]) at(p[i][0], y, p[i][1]); t.quad(); };

    // The window on the landing over a door would show below the bay.
    for (const d of doors) if (Math.abs(d * L - m) < half) { brick(`#${col.getHexString()}`); flat(d * L - 0.75, d * L + 0.75, HEAD + 0.4, from, 0.025); }
    paint(hex); ring(outer, from, outer, top); ring(low, from - FOOT, outer, from, -0.55); level(low, from - FOOT, -1);
    for (let i = 0; i < 3; i++) {
      const l = Math.hypot(outer[i + 1][0] - outer[i][0], outer[i + 1][1] - outer[i][1]), lights = i === 1 ? Math.round(l / 0.85) : 1, edge = i === 1 ? 0.12 : 0.1, seams = Math.round(l / 0.45);
      paint(hex); t.setColor(cap.multiplyScalar(0.72)); // the upright seams, a shade darker than the sheet, below, between and above the windows
      for (let f = 1; f <= floors; f++) for (let c = 1; c < seams; c++) { const u = (l * c) / seams; face(i, u - 0.015, u + 0.015, f === 1 ? from : (f - 1) * fh + SILL + WINDOW, f === floors ? top : f * fh + SILL, 0.012); }
      for (let f = 1; f < floors; f++) {
        const y0 = f * fh + SILL, y1 = y0 + WINDOW, step = (l - 2 * edge) / lights;
        paint('#e6e2d8'); face(i, edge, l - edge, y0, y1, 0.02);
        for (let c = 0; c < lights; c++) {
          paint('#3a4144'); t.setFac(MODERN, Math.floor(hash01((ax + ux * m) * 1.7 + (ay + uy * m) * 3.1 + f * 7.9) * 254), 2, F_RAISED | (HOME << DOOR_SHIFT));
          face(i, edge + c * step + 0.05, edge + (c + 1) * step - 0.05, y0 + 0.06, y1 - 0.06, 0.03, 1);
        }
      }
    }
    paint(lid); ring(wide, top, wide, top + 0.12); level(wide, top, -1);
    // The lid falls outwards from the slope of the roof.
    t.setNormal(nx * 0.35, 0.93, -ny * 0.35); at(wide[1][0], top + 0.12, wide[1][1]); at(wide[2][0], top + 0.12, wide[2][1]); at(wide[3][0], top + 0.55, -0.6); at(wide[0][0], top + 0.55, -0.6); t.quad();
    for (const [i, j, e] of [[0, 1, -1], [3, 2, 1]]) { t.setNormal(ux * e * 0.6 + nx * 0.4, 0.7, -(uy * e * 0.6 + ny * 0.4)); const p = [[wide[i][0], top + 0.12, 0], [wide[j][0], top + 0.12, wide[j][1]], [wide[i][0], top + 0.55, -0.6]]; for (const c of e < 0 ? [p[0], p[1], p[2], p[2]] : [p[1], p[0], p[2], p[2]]) at(...c); t.quad(); }
  },

  /** Iron balconies before `n` windows from the `k`-th on, one over the other on every floor above the first that is clear of the ground: a thin slab, a rail and round bars, a glazed door behind. */
  ironstack({ t, at, nx, ny, ux, uy, paint, brick, box, flat }, { hex, k, n = 1 }, { ax, ay, L, bays, eaves, floors, doors, col, ground }) {
    const [m, w] = place({ k, n }, { L, bays }, 2.7, -0.9), fh = eaves / floors, head = Math.min(1.75, fh * 0.56) + 0.74, a = m - w / 2, b = m + w / 2, soil = ground(m / L), T = 0.022;
    /** A bar or rail from both sides, along the front (`along`) or along a side, at `p`. */
    const front = (u0, u1, y0, y1) => { for (const d of [1, -1]) { t.setNormal(nx * d, 0, -ny * d); const c = d > 0 ? [u0, u1] : [u1, u0]; at(c[0], y0, DEEP); at(c[1], y0, DEEP); at(c[1], y1, DEEP); at(c[0], y1, DEEP); t.quad(); } };
    const side = (u, o0, o1, y0, y1) => { for (const d of [1, -1]) { t.setNormal(ux * d, 0, -uy * d); const c = d > 0 ? [o1, o0] : [o0, o1]; at(u, y0, c[0]); at(u, y0, c[1]); at(u, y1, c[1]); at(u, y1, c[0]); t.quad(); } };
    const wall = `#${col.getHexString()}`, bars = Math.round(w / GAP), short = Math.round(DEEP / GAP);
    for (let f = 1; f < floors; f++) {
      const y = f * fh + 0.05;
      if (y - soil < SOIL) continue;
      for (let c = 0; c < n; c++) { // a door of wood and glass over the right half of each window, as high as that; in place of the windows of a stairwell
        const mid = (k + c + 0.5) * (L / bays), stairs = doors.some((d) => Math.abs(d * L - mid) < L / bays / 2), u = mid + (stairs ? 0 : 0.46);
        if (stairs) { brick(wall); flat(mid - 0.7, mid + 0.7, f * fh + LANDING[0], f * fh + LANDING[1], 0.025); }
        paint('#e6e2d8'); flat(u - 0.44, u + 0.44, y, f * fh + head, 0.05);
        paint('#3a4144'); t.setFac(MODERN, Math.floor(hash01((ax + ux * u) * 2.3 + (ay + uy * u) * 1.9 + f * 5.3) * 254), 2, F_RAISED | (HOME << DOOR_SHIFT));
        t.setNormal(nx, 0, -ny); for (const [p, q, i, j] of [[-0.34, 0.62, 0, 1], [0.34, 0.62, 1, 1], [0.34, head - 0.14, 1, 2], [-0.34, head - 0.14, 0, 2]]) at(u + p, y + q, 0.06, i * 1.35, j * 1.41, 2.7, 2.82);
        t.quad();
      }
      paint('#8d8a83'); box(a, b, y - 0.12, y, DEEP);
      paint(hex); front(a, b, y + RAIL, y + RAIL + 0.05); front(a, b, y + 0.07, y + 0.1);
      for (let i = 0; i <= bars; i++) { const u = a + ((w - T) * i) / bars; front(u, u + T, y, y + RAIL); }
      for (const u of [a, b]) { side(u, 0, DEEP, y + RAIL, y + RAIL + 0.05); side(u, 0, DEEP, y + 0.07, y + 0.1); for (let i = 0; i < short; i++) { const o = (DEEP * i) / short; side(u, o, o + T, y, y + RAIL); } }
    }
  },

  /** A frame of `stone` round every door of the wall, with a cornice over it. */
  stoneportal({ paint, plaster, box }, { stone }, { L, doors, sunk }) {
    for (const m of doors) {
      const u = m * L, a = u - DOOR, b = u + DOOR, y = -sunk(m);
      plaster(stone);
      box(a - 0.36, a, y - 0.5, y + HEAD, 0.1); box(b, b + 0.36, y - 0.5, y + HEAD, 0.1); box(a - 0.36, b + 0.36, y + HEAD, y + HEAD + 0.42, 0.1);
      paint(stone); box(a - 0.48, b + 0.48, y + HEAD + 0.42, y + HEAD + 0.54, 0.22);
    }
  },
};
