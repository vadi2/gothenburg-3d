// Long fronts of the 1960s and 70s made of stretches side by side: open galleries from end to end, bands of windows with sheet or brick between them, loggias one
// above the other, a glazed ground floor. A look asks for them with `dress: { fronts: [ … ] }`. All of it is flat pieces in the mesh of the walls, so it costs no draw calls.
import { LAMELLA, WOOD, MODERN, PLAIN, F_BRICK, F_RAISED, DOOR_SHIFT, HOME } from '../styles.js';
import { hash01 } from '../../core/geo.js';

const LAMPLIT = F_RAISED | (HOME << DOOR_SHIFT), SLAB = '#b9b6ae', PARAPET = 1.05, PANE = 1.35; // PANE: width of a bay in the shader's offices
const WALL_WHITE = '#ece8df';
const FRAME = 0.28; // m, the stone round a gateway, see gateSurround() in openings.js
const WAY = 1.2; // m, the gap in a gallery's front where stairs end

const DEEP = 1.5, BOX = 1.25, LOGGIA = 0.7, TOWER = 2.5, STRIP = 1.7, BACK = -5; // m before the wall: galleries, balcony boxes, loggias, stairs; width of the tower's strips; how far its lift house goes back over the roof

/**
 * One wall: from (ax, ay) along the unit vector (ux, uy), `L` metres, seen from outside left to right; `ground(s)`: how high it lies at the part `s` of it; `doors`: the middles of its entrances, as parts of it; `gates`: its gateways, as wallOpenings() in passages.js gives them, with the height of their tops. Each entry of `rows` is for the walls
 * that face `to`, [east, north], if it has that, from `min` to `max` metres long and, with `near`, whose middle is within 6 m of this point [east, north], or, with `yards`, that one of these points lies before, at most `reach` (45) m away, or with `away: 1` none of them. Its `parts` go from `from` to `upto`,
 * parts of the length, or with `every` of a stretch of about so many metres that repeats. The bays with a door stay as they are on the ground floor.
 * `gallery`: colour of the fronts of open galleries on every floor above the ground, with uprights in `post` about every 6 metres, and brown doors, or with `doors: 0` without: long balconies.
 * With `screen`, a colour, every other stretch between them has a screen before the ground floor, as high as a man's chest, but not by the stairs. `ways`: where winding stairs end at it, parts of the stretch: gaps in the fronts.
 * `spiral`: winding stairs before a gallery, with a front of sheet in this colour that winds along and a round roof, one at each of `at`, parts of the stretch.
 * `hood`: colour of round hoods on the eaves, half a barrel that runs back into a roof which rises `slope` per metre, 5.5 m wide, one at each of `at`, as over stairs.
 * `bands`: a band of windows on every floor in `frame`, without it none, about `every` metres long and `gap` from the ends of its stretch, on a wall in this colour or, where it is 1, the house's own brick, 2 its own dark boards;
 * `above`: metres at the bottom that are left bare, for the foot of the house; `sill`: colour of a level panel of sheet under the windows of every floor; `low: 1`: no window over a door down at the ground (`lowDoors`, parts of the wall too); `line`: a thin level line at each floor; `only`: just on these floors, counted from 0 at the ground, and nothing on the others.
 * `loggias`: colour of the fronts of `n` stacks of loggias side by side.
 * `stairs`: colour of a tower with the stairs before the wall and a little higher than the roof, with a strip of windows in `edge` up both its sides.
 * `bare`: the house's own brick without windows, or with 2 its own dark boards, with `line` as above; `smooth`: 1 for no moulding along its top.
 * `panes`: windows of any size in `frame`, [middle as a part of the stretch, sill, width, height, metres it stands out] each; they may lie in the gable above the eaves.
 * `plates`: closed doors and hatches, [middle, foot, width, height, colour] each.
 * `boxes`: colour of loose balcony boxes on every floor above the ground, or from `first`, one before a window about every `every` metres, never over a door.
 * `props`: colour of slanting pillars before the ground floor, one about every 6 metres.
 * `ground`: colour of the band over a ground floor of glass; bands and loggias may stand above it with `first: 1`.
 */
export function dressFronts(t, rows, { ax, ay, ux, uy, L, base, eaves, floors, bays, doors: entrances, lowDoors = [], gates = [], seed, col, cap, ground }) {
  const nx = uy, ny = -ux, fh = eaves / floors, bw = L / Math.max(1, bays);
  let off = 0; // metres that everything is moved out, for the front of the tower
  const P = (u, y, o, a = 1, b = 1, l = 2, e = 9) => t.vert(ax + ux * u + nx * (o + off), base + y, -(ay + uy * u + ny * (o + off)), a, b, l, e);
  const paint = (hex, flags = F_RAISED) => { t.setColor(cap.set(hex)); t.setFac(PLAIN, seed, 1, flags); };
  const flat = (a, b, y0, y1, o) => { t.setNormal(nx, 0, -ny); P(a, y0, o); P(b, y0, o); P(b, y1, o); P(a, y1, o); t.quad(); };
  const inside = (a, b, y0, y1, o) => { t.setNormal(-nx, 0, ny); P(b, y0, o); P(a, y0, o); P(a, y1, o); P(b, y1, o); t.quad(); };
  /** An upright plate across the wall from `q` to `o` metres off it, seen from the right (`s` = 1) or the left. */
  const side = (u, y0, y1, o, s, q = 0) => { t.setNormal(ux * s, 0, -uy * s); const [c, d] = s > 0 ? [o, q] : [q, o]; P(u, y0, c); P(u, y0, d); P(u, y1, d); P(u, y1, c); t.quad(); };
  const level = (a, b, y, o, s, q = 0) => { t.setNormal(0, s, 0); const [c, d] = s > 0 ? [o, q] : [q, o]; P(a, y, c); P(b, y, c); P(b, y, d); P(a, y, d); t.quad(); };
  const post = (u, y0, y1, o) => { flat(u - 0.1, u + 0.1, y0, y1, o); side(u - 0.1, y0, y1, o, -1); side(u + 0.1, y0, y1, o, 1); };
  /** The floor and the front of a gallery or a box. */
  const tray = (a, b, y, o, hex, ways = []) => { // `ways`: the middles of gaps in its front, for stairs
    paint(SLAB); level(a, b, y - 0.2, o, -1); level(a, b, y, o, 1);
    paint(hex, 0); side(a, y - 0.2, y + PARAPET, o, -1); side(b, y - 0.2, y + PARAPET, o, 1);
    const ends = [a, ...ways.flatMap((u) => [u - WAY / 2, u + WAY / 2]), b];
    for (let i = 0; i < ends.length; i += 2) {
      const [l, r] = [ends[i], ends[i + 1]];
      if (i) flat(ends[i - 1], l, y - 0.2, y, o);
      flat(l, r, y - 0.2, y + PARAPET, o); inside(l, r, y, y + PARAPET, o - 0.08); level(l, r, y + PARAPET, o, 1, o - 0.08);
    }
  };
  const under = (a, b) => Math.min(...[a, (a + b) / 2, b].map((u) => ground(u / L))) - 0.3;
  const over = (a, b) => Math.max(...[a, (a + b) / 2, b].map((u) => ground(u / L)));

  const doors = entrances.map((s) => [s * L - bw / 2, s * L + bw / 2]).sort((p, q) => p[0] - q[0]);
  const arches = gates.map((o) => [o[0] * L - FRAME, o[1] * L + FRAME, o[3] - base + FRAME]);
  /** Draws `skin(a, b, y0, y1)`, but not over the bays with a door on the ground floor, nor over a gateway and its frame. */
  const cover = (a, b, y0, y1, skin) => {
    const levels = [y0, ...[...new Set([fh, ...arches.map((w) => w[2])])].filter((y) => y > y0 && y < y1).sort((p, q) => p - q), y1];
    for (let i = 0; i + 1 < levels.length; i++) {
      const [low, high] = [levels[i], levels[i + 1]], holes = [...(low < fh ? doors : []), ...arches.filter((w) => low < w[2])].sort((p, q) => p[0] - q[0]);
      let u = a;
      for (const [d0, d1] of holes) { if (d1 <= u || d0 >= b) continue; if (d0 > u) skin(u, d0, low, high); u = d1; }
      if (u < b) skin(u, b, low, high);
    }
  };
  const free = (a, b, f) => (f > 0 || !doors.some(([d0, d1]) => d1 > a && d0 < b)) && !arches.some(([w0, w1, top]) => w1 > a && w0 < b && f * fh + 0.9 < top); // 0.9: the sills
  const brick = (a, b, y0, y1, style = LAMELLA, high = eaves) => {
    t.setColor(col); t.setFac(style | (15 << 4), seed, floors, F_BRICK); t.setNormal(nx, 0, -ny);
    for (const [u, y] of [[a, y0], [b, y0], [b, y1], [a, y1]]) P(u, y, 0.012, u, y, L, high);
    t.quad();
  };
  const boards = (...at) => brick(...at, WOOD);
  const lines = (a, b, hex) => { paint(hex); for (let f = 1; f < floors; f++) flat(a, b, f * fh - 0.1, f * fh + 0.08, 0.025); };
  /** A window of a home with `n` panes in a frame. */
  const pane = (a, b, y0, y1, n, frame, f) => {
    const w = (b - a) / n, H = y1 - y0, wide = Math.max(2, n) * PANE, own = Math.floor(hash01((ax + ux * a) * 1.7 + (ay + uy * a) * 3.1 + f * 7.9) * 254);
    paint(frame); flat(a - 0.05, b + 0.05, y0 - 0.05, y1 + 0.05, 0.03);
    t.setColor(cap.set('#3a4144')); t.setFac(MODERN, own, 2, LAMPLIT);
    for (let k = 0; k < n; k++) {
      const l = a + k * w + 0.04, r = l + w - 0.08;
      P(l, y0, 0.04, k * PANE, H, wide, 2 * H); P(r, y0, 0.04, (k + 1) * PANE, H, wide, 2 * H); P(r, y1, 0.04, (k + 1) * PANE, 2 * H, wide, 2 * H); P(l, y1, 0.04, k * PANE, 2 * H, wide, 2 * H); t.quad();
    }
  };
  const windows = (a, b, y0, y1, frame, f) => pane(a, b, y0, y1, Math.max(1, Math.round((b - a) / 1.1)), frame, f);

  const KINDS = {
    gallery(p, a, b) {
      const n = Math.max(1, Math.round((b - a) / 6)), step = (b - a) / n, ways = p.ways?.map((m) => a + m * (b - a)).sort((u, v) => u - v) ?? [];
      for (let f = 1; f < floors; f++) {
        const y = f * fh;
        if (over(a, b) > y - 0.3) continue; // it would lie in the slope
        const shut = arches.filter(([w0, w1, top]) => w1 > a && w0 < b && y - 0.2 < top).sort((q, r) => q[0] - r[0]); // gateways as high as this floor
        if (p.doors !== 0) {
          paint('#6b4d3a');
          for (let i = Math.ceil(a / bw + 0.3); i * bw < b - 0.5; i += 2) if (!shut.some(([w0, w1]) => w1 > i * bw - 0.5 && w0 < i * bw + 0.5)) flat(i * bw - 0.45, i * bw + 0.45, y + 0.02, y + 2.1, 0.03); // between two of the shader's windows
        }
        const ends = [a, ...shut.flatMap(([w0, w1]) => [w0, w1]), b];
        for (let i = 0; i < ends.length; i += 2) {
          const [l, r] = [ends[i], ends[i + 1]];
          if (r - l > 0.6) tray(l, r, y, DEEP, p.gallery, ways.filter((u) => u > l && u < r));
        }
      }
      if (p.screen) {
        paint(p.screen, 0);
        for (let i = 0; i < n; i += 2) {
          const l = a + i * step, r = l + step, y = over(l, r) + 1.3;
          if (ways.some((u) => u > l - WAY && u < r + WAY)) continue; // one walks in there
          flat(l, r, under(l, r), y, DEEP); inside(l, r, under(l, r), y, DEEP - 0.05); side(l, under(l, r), y, DEEP, -1); side(r, under(l, r), y, DEEP, 1);
        }
      }
      if (p.post) { paint(p.post, 0); for (let i = 0; i <= n; i++) { const u = Math.min(b - 0.1, Math.max(a + 0.1, a + i * step)); post(u, under(u, u), eaves, DEEP + 0.1); } }
    },
    spiral(p, a, b) {
      const N = 14, R = 1.35, O = DEEP + 0.55, LID = 1.75, turnsTo = (th) => [-Math.sin(th), -Math.cos(th)]; // begins at the wall, and is there again at every floor
      for (const m of p.at) {
        const cu = a + m * (b - a), foot = ground(cu / L), top = (floors - 1) * fh;
        const spot = (th, r, y) => { const [s, c] = turnsTo(th); P(cu + r * s, y, O + r * c); };
        const face = (th, way) => { const [s, c] = turnsTo(th); t.setNormal(way * (ux * s + nx * c), 0, -way * (uy * s + ny * c)); };
        const ring = (th0, th1, r, y0, y1, h) => { face((th0 + th1) / 2, 1); spot(th0, r, y0); spot(th1, r, y1); spot(th1, r, y1 + h); spot(th0, r, y0 + h); t.quad(); };
        paint(p.spiral, 0);
        const turns = Math.max(1, floors - 1), y = (k) => foot + ((top - foot) * k) / (N * turns), open = (k) => k % N === 0 || k % N === N - 1; // where one steps on and off
        for (let k = 0; k < N * turns; k++) {
          const th0 = (k * 2 * Math.PI) / N, th1 = th0 + (2 * Math.PI) / N, y0 = y(k), y1 = y(k + 1);
          if (!open(k)) {
            ring(th0, th1, R, y0 - 0.25, y1 - 0.25, 0.25 + PARAPET);
            face((th0 + th1) / 2, -1); spot(th1, R - 0.06, y1); spot(th0, R - 0.06, y0); spot(th0, R - 0.06, y0 + PARAPET); spot(th1, R - 0.06, y1 + PARAPET); t.quad();
          }
          t.setNormal(0, 1, 0); spot(th0, 0.08, y1); spot(th0, R, y1); spot(th1, R, y1); spot(th1, 0.08, y1); t.quad();
          t.setNormal(0, -1, 0); spot(th1, 0.08, y1 - 0.2); spot(th1, R, y1 - 0.2); spot(th0, R, y0 - 0.2); spot(th0, 0.08, y0 - 0.2); t.quad();
        }
        for (let k = 0; k < 6; k++) ring((k * Math.PI) / 3, ((k + 1) * Math.PI) / 3, 0.1, foot - 0.3, foot - 0.3, eaves - foot + 0.4);
        paint(SLAB);
        for (let k = 0; k < N; k++) {
          const th0 = (k * 2 * Math.PI) / N, th1 = th0 + (2 * Math.PI) / N, y0 = eaves + 0.05;
          ring(th0, th1, LID, y0, y0, 0.22);
          t.setNormal(0, 1, 0); spot(th0, 0, y0 + 0.3); spot(th0, LID, y0 + 0.22); spot(th1, LID, y0 + 0.22); spot(th1, 0, y0 + 0.3); t.quad();
          t.setNormal(0, -1, 0); spot(th1, 0, y0); spot(th1, LID, y0); spot(th0, LID, y0); spot(th0, 0, y0); t.quad();
        }
      }
    },
    hood(p, a, b) {
      const N = 10, R = 2.75, OUT = 0.5, at = (k) => [-Math.cos((k * Math.PI) / N) * R, Math.sin((k * Math.PI) / N) * R];
      for (const m of p.at) {
        const cu = a + m * (b - a), y = eaves - 0.3, spot = ([u, h], o) => P(cu + u, y + h, o), back = ([, h]) => -h / p.slope - 0.6;
        paint(WALL_WHITE, 0); t.setNormal(nx, 0, -ny); // its front, a half round, in fans of two pieces each
        for (let k = 0; k < N; k += 2) { spot([0, 0], OUT); spot(at(k + 2), OUT); spot(at(k + 1), OUT); spot(at(k), OUT); t.quad(); }
        level(cu - R, cu + R, y, OUT, -1);
        paint(p.hood, 0);
        for (let k = 0; k < N; k++) {
          const [l, r] = [at(k), at(k + 1)], [c, s] = [Math.cos(((k + 0.5) * Math.PI) / N), Math.sin(((k + 0.5) * Math.PI) / N)];
          t.setNormal(-ux * c, s, uy * c); spot(l, OUT + 0.15); spot(r, OUT + 0.15); spot(r, back(r)); spot(l, back(l)); t.quad();
        }
      }
    },
    bands(p, a, b, first) {
      const n = Math.max(1, Math.round((b - a) / p.every)), step = (b - a) / n, gap = p.gap ?? 0.35;
      const skin = p.bands === 1 ? brick : p.bands === 2 ? boards : (...at) => { paint(p.bands, 0); flat(...at, 0.02); };
      if (p.only) for (const f of p.only) cover(a, b, f * fh, Math.min(eaves, (f + 1) * fh), skin);
      else cover(a, b, first * fh + (p.above ?? 0), eaves, skin);
      for (let f = first; f < floors; f++) for (let i = 0; i < n && p.frame && (!p.only || p.only.includes(f)); i++) {
        const l = a + i * step + gap, r = a + (i + 1) * step - gap;
        if (p.low && !f && lowDoors.some((s) => s * L + 1 > l && s * L - 1 < r)) continue;
        if (free(l, r, f) && over(l, r) < f * fh + 0.9) windows(l, r, f * fh + 0.95, f * fh + 2.25, p.frame, f);
      }
      if (p.sill) { paint(p.sill, 0); for (let f = Math.max(1, first); f < floors; f++) flat(a, b, f * fh - 0.45, f * fh + 0.86, 0.035); }
      if (p.line) lines(a, b, p.line);
    },
    loggias(p, a, b, first) {
      const n = p.n ?? 2, w = (b - a) / n, white = '#dcdad2';
      let low = first;
      while (over(a, b) > low * fh + 0.3) low++; // the lowest ones would lie in the slope
      cover(a, b, low * fh, eaves - 0.1, (...at) => { paint('#8d8778', 0); flat(...at, 0.02); });
      for (let f = low; f < floors; f++) {
        const y = f * fh;
        if (!free(a, b, f)) continue;
        for (let i = 0; i < n; i++) { const m = a + i * w; windows(m + 0.3, m + w - 1.4, y + 0.9, y + 2.2, white, f); pane(m + w - 1.15, m + w - 0.3, y + 0.1, y + 2.2, 1, white, f + 20); }
        paint(SLAB); level(a, b, y - 0.15, LOGGIA, -1); level(a, b, y + 0.02, LOGGIA, 1);
        paint(p.loggias, 0); flat(a, b, y - 0.15, y + PARAPET, LOGGIA);
      }
      paint(SLAB); level(a, b, eaves - 0.25, LOGGIA, -1); level(a, b, eaves - 0.05, LOGGIA, 1); flat(a, b, eaves - 0.25, eaves - 0.05, LOGGIA);
      paint(white, 0); for (let i = 0; i <= n; i++) post(a + i * w, (free(a, b, low) ? low : 1) * fh, eaves - 0.05, LOGGIA + 0.03);
    },
    bare(p, a, b) {
      let skin = brick;
      if (p.bare === 2) skin = boards;
      else if (p.smooth) skin = (...at) => brick(...at, LAMELLA, eaves + 3);
      cover(a, b, 0, eaves, skin);
      if (p.line) lines(a, b, p.line);
    },
    panes(p, a, b) {
      for (const [m, y, w, h, out = 0] of p.panes) {
        const l = a + m * (b - a) - w / 2, r = l + w;
        const taken = y < fh && doors.some(([d0, d1]) => r > (d0 + d1) / 2 - 0.75 && l < (d0 + d1) / 2 + 0.75); // by the door, which fills only the middle of its bay
        if (taken || over(l, r) > y - 0.1) continue;
        if (out) { paint(p.frame); side(l - 0.08, y - 0.1, y + h + 0.1, out, -1); side(r + 0.08, y - 0.1, y + h + 0.1, out, 1); level(l - 0.08, r + 0.08, y + h + 0.1, out, 1); level(l - 0.08, r + 0.08, y - 0.1, out, -1); flat(l - 0.08, r + 0.08, y - 0.1, y + h + 0.1, out); }
        off = out; windows(l, r, y, y + h, p.frame, y); off = 0;
      }
    },
    props(p, a, b) {
      const n = Math.max(1, Math.round((b - a) / 6)), step = (b - a) / n, o = 0.45;
      paint(p.props, 0);
      for (let i = 0; i < n; i++) {
        const u = a + (i + 0.5) * step, y = under(u - 0.5, u + 0.5);
        if (!free(u - 1.3, u + 1.3, 0)) continue;
        t.setNormal(nx, 0, -ny); P(u - 0.35, y, o); P(u + 0.35, y, o); P(u + 1.2, fh, o); P(u - 0.1, fh, o); t.quad();
        level(u - 0.1, u + 1.2, fh, o, 1);
        t.setNormal(-ux, 0, uy); P(u - 0.35, y, 0); P(u - 0.35, y, o); P(u - 0.1, fh, o); P(u - 0.1, fh, 0); t.quad();
        t.setNormal(ux, 0, -uy); P(u + 0.35, y, o); P(u + 0.35, y, 0); P(u + 1.2, fh, 0); P(u + 1.2, fh, o); t.quad();
      }
    },
    plates(p, a, b) { for (const [m, y, w, h, hex] of p.plates) { const u = a + m * (b - a); paint(hex); flat(u - w / 2, u + w / 2, y, y + h, 0.03); } },
    boxes(p, a, b) {
      const half = Math.min(1.5, bw / 2 + 0.1), n = Math.max(1, Math.round((b - a) / p.every));
      for (let i = 0; i < n; i++) {
        const at = Math.floor((a + ((i + 0.5) * (b - a)) / n) / bw);
        const m = [at, at + 1, at - 1].map((k) => (k + 0.5) * bw).find((c) => c - half > a && c + half < b && free(c - 0.5, c + 0.5, 0)); // beside a door, not over it
        if (!m) continue;
        for (let f = Math.max(p.first ?? 1, Math.ceil((over(m - half, m + half) + 1.6) / fh)); f < floors; f++) tray(m - half, m + half, f * fh, BOX, p.boxes);
      }
    },
    stairs(p, a, b) {
      const top = eaves + 1.8, foot = under(a, b), low = eaves - 1;
      paint(p.stairs, 0); flat(a, b, foot, top, TOWER); level(a, b, top, TOWER, 1, BACK); inside(a, b, low, top, BACK);
      for (const [u, s] of [[a, -1], [b, 1]]) { side(u, foot, top, TOWER, s); side(u, low, top, 0, s, BACK); }
      off = TOWER; // its front is a wall of its own
      for (const u of [a, b - STRIP]) {
        paint(p.edge, 0); flat(u, u + STRIP, foot, eaves, 0.02);
        for (let f = 0; f < floors; f++) windows(u + 0.35, u + STRIP - 0.35, f * fh + 1, f * fh + 2.1, p.stairs, f);
      }
      off = 0;
    },
    ground(p, a, b) {
      cover(a, b, 0, fh, (...at) => { paint(p.ground, 0); flat(...at, 0.02); });
      const n = Math.max(1, Math.round((b - a) / 4)), step = (b - a) / n;
      for (let i = 0; i < n; i++) { const l = a + i * step + 0.2, r = l + step - 0.4; if (free(l, r, 0) && over(l, r) < 1.5) windows(l, r, 0.15, fh - 0.55, '#4a4a48', 40); }
    },
  };
  /** Does this point lie before the wall, at most `reach` metres away? */
  const before = (reach) => ([x, y]) => { const u = (x - ax) * ux + (y - ay) * uy, o = (x - ax) * nx + (y - ay) * ny; return u > 0 && u < L && o > 0 && o < reach; };
  for (const r of rows) {
    if (r.to && nx * r.to[0] + ny * r.to[1] < 0.85 || L < (r.min ?? 0) || L > (r.max ?? Infinity)) continue;
    if (r.near && Math.hypot(ax + (ux * L) / 2 - r.near[0], ay + (uy * L) / 2 - r.near[1]) > 6) continue;
    if (r.yards && r.yards.some(before(r.reach ?? 45)) === !!r.away) continue;
    const times = r.every ? Math.max(1, Math.round(L / r.every)) : 1, M = L / times;
    for (let k = 0; k < times; k++) for (const p of r.parts) for (const kind in KINDS) if (p[kind]) KINDS[kind](p, (k + p.from) * M, (k + p.upto) * M, p.first ?? 0);
  }
  t.setNormal(nx, 0, -ny); t.setColor(col);
}
