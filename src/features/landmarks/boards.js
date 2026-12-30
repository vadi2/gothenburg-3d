// Walls as drawing boards, for the landmark houses: a point is given by metres along the wall, height and metres out of it.
export const UP = [0, 1, 0], DOWN = [0, -1, 0], range = (n) => Array.from({ length: n }, (_, i) => i);

/** A wall as a drawing board: P(metres along, height, metres out). `u` runs along the wall, `n` points out of it. */
export function board([x, z], [ux, uz], [nx, nz]) {
  const P = (t, y, d = 0) => [x + ux * t + nx * d, y, z + uz * t + nz * d];
  P.n = [nx, 0, nz]; P.u = [ux, 0, uz];
  return P;
}
/** The board of a wall as edges() gives it. */
export const along = (e) => board(e.a, [(e.b[0] - e.a[0]) / e.len, (e.b[1] - e.a[1]) / e.len], e.n);
/** The same board, `d` metres further out. */
export const moved = (P, d) => { const o = P(0, 0, d); return board([o[0], o[2]], [P.u[0], P.u[2]], [P.n[0], P.n[2]]); };
export const field = (f, P, hex, t0, t1, y0, y1, d = 0) => f.quad(hex, P(t0, y0, d), P(t1, y0, d), P(t1, y1, d), P(t0, y1, d), P.n);
/** The glass of one shop window: shops/displays.js puts a room behind it. */
export function shopGlass(f, P, hex, t0, t1, y0, y1, d = 0) {
  field(f, P, hex, t0, t1, y0, y1, d);
  const [x, y, z] = P((t0 + t1) / 2, y0, d); f.panes?.push({ x, y, z, nx: P.n[0], nz: P.n[2], w: t1 - t0, h: y1 - y0 });
}
/** Something that stands out from the wall, from depth d0 to d1. */
export function ledge(f, P, hex, t0, t1, y0, y1, d1, d0 = 0) {
  field(f, P, hex, t0, t1, y0, y1, d1);
  f.quad(hex, P(t0, y1, d0), P(t1, y1, d0), P(t1, y1, d1), P(t0, y1, d1), UP); f.quad(hex, P(t0, y0, d0), P(t1, y0, d0), P(t1, y0, d1), P(t0, y0, d1), DOWN);
  for (const [t, s] of [[t0, -1], [t1, 1]]) f.quad(hex, P(t, y0, d0), P(t, y0, d1), P(t, y1, d1), P(t, y1, d0), P.u.map((v) => v * s));
}
/** From the house's own metres to the world's, for the points that name an outline in the data. */
export const worldOf = ([x, z], heading) => ([lx, lz]) => {
  const a = (Math.PI * heading) / 180, cos = Math.cos(a), sin = Math.sin(a);
  return [x + lx * cos + lz * sin, z - lx * sin + lz * cos];
};
