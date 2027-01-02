// What stands on flat roofs: north-lights in rows, long low ridges, plant, solar panels, planted beds, walls against fire. Where and what: `works` of a look or `b.works` of a house.
// Every piece stands on four corners A, B, C, D and may have walls and a ridge that runs along A-B. A table of pieces: districts/torpa-roofs.js, kalltorp-roofs.js.
import { F_RAISED, PLAIN, ROOF_FLAT, ROOF_GLASS, ROOF_METAL, ROOF_TILE } from './styles.js';

// Colour, what the shader makes of it, and 2 for a planted roof.
const SKIN = {
  rose: ['#734a4b', ROOF_METAL],
  white: ['#e2e3df', ROOF_METAL], cream: ['#d5d1c0', ROOF_METAL], sheet: ['#a9b0b3', PLAIN], pale: ['#d9dad5', PLAIN], drab: ['#8d867d', PLAIN],
  johannebergRose: ['#9a6a5c', ROOF_METAL], johannebergCopper: ['#8db09e', ROOF_METAL], johannebergBlue: ['#5d8ba6', PLAIN],
  slate: ['#545d67', ROOF_METAL], steel: ['#868d94', ROOF_METAL], sedum: ['#75503f', ROOF_FLAT, 2], moss: ['#4a4630', ROOF_FLAT, 2], lawn: ['#586b38', ROOF_FLAT, 3], hedge: ['#3c4a2a', ROOF_FLAT, 3],
  floor: ['#a2a092', ROOF_FLAT], yellow: ['#d9cf3c', PLAIN], concrete: ['#b3ada0', PLAIN], timber: ['#b39a82', PLAIN], orange: ['#a9573f', PLAIN], red: ['#c25a4e', PLAIN], dark: ['#4b545b', ROOF_FLAT], brown: ['#6d6461', ROOF_FLAT], light: ['#d6d8d4', ROOF_FLAT], tarred: ['#666a6a', ROOF_FLAT],
  landalaBrown: ['#7d625b', ROOF_METAL], pinkSheet: ['#a56a5e', ROOF_METAL],
  estrid: ['#bcc6cd', ROOF_METAL], copper: ['#a9c8b9', ROOF_METAL], zinc: ['#6c7680', ROOF_METAL], ash: ['#706e6b', ROOF_FLAT], straw: ['#a88d5c', PLAIN],
  redTile: ['#b0654a', ROOF_TILE], tanTile: ['#a5764c', ROOF_TILE], deepTile: ['#7a4334', ROOF_TILE], oldTile: ['#69463a', ROOF_TILE], soot: ['#2f3337', ROOF_FLAT],
  quaySheet: ['#4b5359', ROOF_METAL],
  turf: ['#3f7a4c', ROOF_FLAT],
  innerRed: ['#96504b', ROOF_METAL], innerClay: ['#8f6350', ROOF_METAL], innerMoss: ['#5d6b5e', ROOF_METAL], dryLawn: ['#5f6a39', ROOF_FLAT, 3], mauve: ['#6c6064', ROOF_METAL], innerGlass: ['#33495a', ROOF_GLASS], innerSage: ['#788c82', ROOF_METAL], innerGreen: ['#768a79', ROOF_METAL],
  paleBlue: ['#8fa6b0', ROOF_METAL], link: ['#ccd0c4', ROOF_METAL], copperPale: ['#a9c5b3', ROOF_METAL], stone: ['#b2b3a5', ROOF_METAL],
  verdigris: ['#86aa9b', ROOF_METAL], rust: ['#9a6c42', ROOF_METAL], rustPale: ['#b09a7c', ROOF_METAL], dull: ['#84888a', ROOF_METAL],
  ringMoss: ['#55524a', ROOF_FLAT], ringFelt: ['#8b8783', ROOF_FLAT], ringGrey: ['#7a878d', ROOF_METAL], ringGreen: ['#7a7d74', ROOF_METAL], ringDrab: ['#7d7f7a', ROOF_METAL], ringPink: ['#8a898c', ROOF_METAL],
  gullViolet: ['#69636b', ROOF_METAL], gullPale: ['#8b8586', ROOF_METAL], gullBlue: ['#46515c', ROOF_METAL], gullSlate: ['#5a6268', ROOF_METAL], gullBed: ['#6b5a34', ROOF_FLAT, 2],
  arenaPine: ['#565e60', ROOF_METAL], arenaGrey: ['#62676a', ROOF_METAL], arenaDun: ['#6c6967', ROOF_METAL],
  glass: ['#8fa5ac', ROOF_GLASS], deepGlass: ['#1d4655', ROOF_GLASS], green: ['#8fb8ab', ROOF_GLASS], panel: ['#2a333f', ROOF_GLASS], blueglass: ['#3d6d9c', ROOF_GLASS],
};

/**
 * `works`: list of { at: [ax, az, bx, bz, cx, cz, dx, dz] in metres east and south, skin: name or [A-B's side, C-D's side], walls: height of the
 * sides, rise: of the ridge over them, ridge: where it runs, 0 at A-B to 1 at C-D, hip: the part of its length at either end that slopes too, 0.5 for a pyramid, or [at A-D, at B-C], rows: so many of the same from A-B to C-D, fill: the part of its row that each takes, arch: the skin of both ends of a round roof along A-B, instead of a ridge }. With `walls` below 0 it hangs from the edge of the roof.
 * `y`: height of the roof; `col`: a colour to work with.
 */
export function roofWorks(t, col, works, y, seed) {
  const paint = (name) => { const [hex, style, kind = style === PLAIN ? 1 : 0] = SKIN[name]; t.setColor(col.set(hex)); t.setFac(style, seed, kind, style === PLAIN ? F_RAISED : 0); };
  for (const { at, skin, walls = 0, rise = 0, ridge = 0.5, hip = 0, rows = 1, fill = 1, arch } of works) {
    const [one, two] = [skin].flat(), [start, end = start] = [hip].flat(), P = (u, v, h) => { // u along A-B, v from A-B to D-C
      const mix = (i) => (at[i] * (1 - u) + at[2 + i] * u) * (1 - v) + (at[6 + i] * (1 - u) + at[4 + i] * u) * v;
      return [mix(0), y + h, mix(1)];
    };
    for (let i = 0; i < rows; i++) {
      const v0 = i / rows, v1 = (i + fill) / rows, vr = v0 + (v1 - v0) * ridge, mid = P(0.5, (v0 + v1) / 2, walls / 2), top = walls + rise;
      const from = P(start, vr, top), to = P(1 - end, vr, top); // the ends of the ridge
      paint(one);
      if (arch) { barrel(t, P, v0, v1, walls, rise, () => paint(arch)); continue; }
      if (rise) {
        slab(t, [P(0, v0, walls), P(1, v0, walls), to, from], mid);
        if (two) paint(two);
        slab(t, [P(1, v1, walls), P(0, v1, walls), from, to], mid);
        if (two) paint(one);
      } else slab(t, [P(0, v0, walls), P(1, v0, walls), P(1, v1, walls), P(0, v1, walls)], mid);
      for (const u of [0, 1]) {
        if (rise) slab(t, [P(u, v0, walls), P(u, v1, walls), u ? to : from], mid);
        if (walls) slab(t, [P(u, v0, 0), P(u, v1, 0), P(u, v1, walls), P(u, v0, walls)], mid);
      }
      if (walls) for (const v of [v0, v1]) slab(t, [P(0, v, 0), P(1, v, 0), P(1, v, walls), P(0, v, walls)], mid);
    }
  }
}

/** A round roof along A-B, on walls of its own colour. `front` picks the paint of its two ends. */
function barrel(t, P, v0, v1, walls, rise, front) {
  const STEPS = 10, mid = P(0.5, (v0 + v1) / 2, walls / 2);
  const bow = Array.from({ length: STEPS + 1 }, (_, i) => {
    const a = (Math.PI * i) / STEPS;
    return [v0 + ((v1 - v0) * (1 - Math.cos(a))) / 2, walls + rise * Math.sin(a)];
  });
  for (const v of [v0, v1]) if (walls) slab(t, [P(0, v, 0), P(1, v, 0), P(1, v, walls), P(0, v, walls)], mid);
  for (let i = 0; i < STEPS; i++) slab(t, [P(0, ...bow[i]), P(1, ...bow[i]), P(1, ...bow[i + 1]), P(0, ...bow[i + 1])], mid);
  front();
  for (const u of [0, 1]) slab(t, [P(u, v0, 0), P(u, v1, 0), ...bow.toReversed().map((q) => P(u, ...q))], mid);
}

/**
 * The top of a wall against fire that crosses a pitched roof, covered with sheet: from x, y (metres east and north) on the ridge down both slopes.
 * `ax`, `ay`: the direction of the ridge, `run`: metres from it to the eaves, `z`: its height, `fall`: how much lower the eaves lie.
 */
export function fireWall(t, x, y, ax, ay, run, z, fall) {
  const half = 0.17, up = 0.28;
  for (const side of [-1, 1]) {
    const P = (u, v, h) => [x + ax * u * half - ay * side * run * v, z - fall * v + h, -(y + ay * u * half + ax * side * run * v)], mid = P(0, 0.5, 0);
    slab(t, [P(-1, 0, up), P(1, 0, up), P(1, 1, up), P(-1, 1, up)], mid);
    for (const u of [-1, 1]) slab(t, [P(u, 0, 0), P(u, 1, 0), P(u, 1, up), P(u, 0, up)], mid);
    slab(t, [P(-1, 1, 0), P(1, 1, 0), P(1, 1, up), P(-1, 1, up)], mid);
  }
}

/** A flat convex face that looks away from `mid`. Its first edge is level. */
function slab(t, ring, mid) {
  const [a, b, c] = ring, e = b.map((q, i) => q - a[i]), f = c.map((q, i) => q - a[i]);
  let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
  const l = Math.hypot(...n) || 1, back = n[0] * (a[0] - mid[0]) + n[1] * (a[1] - mid[1]) + n[2] * (a[2] - mid[2]) < 0;
  n = n.map((q) => (back ? -q : q) / l);
  const long = Math.hypot(...e) || 1, along = (p) => p.reduce((s, q, i) => s + ((q - a[i]) * e[i]) / long, 0);
  const wide = [ROOF_METAL, ROOF_TILE].includes(t.f & 15) ? 0 : long; // on sheet and tiles a length means a row of roof windows
  t.setNormal(...n);
  for (const p of ring) { const u = along(p); t.vert(...p, u, Math.sqrt(Math.max(0, p.reduce((s, q, i) => s + (q - a[i]) ** 2, 0) - u * u)), wide, 0); }
  const v = t.nv - ring.length;
  for (let i = 2; i < ring.length; i++) if (back) t.tri(v, v + i, v + i - 1); else t.tri(v, v + i - 1, v + i);
}
