// Which way a garage looks: towards the nearest street or drive.
const REACH = 30, CELL = 30, N = 512; // m, m, cells along each side of the map
const NO_CARS = new Set(['steps', 'motorway', 'trunk']);
const cell = (x, y) => Math.floor(x / CELL + N / 2) * N + Math.floor(y / CELL + N / 2);

/**
 * Gives every garage within REACH of a street `lane`: [east, north] from its middle to the nearest point of one. `segments` are the streets of roads.json,
 * `far` those beyond them, see pipeline/far_lanes.py: they lie less exactly, so they count only for a garage that has no other.
 */
export function findLanes(buildings, segments, far = []) {
  const cells = Array(N * N), garages = []; // cells: the garages in reach
  for (const b of buildings) {
    if (b.c !== 'garage' && b.c !== 'garages') continue;
    const r = b.r[0], n = r.length * 5; // decimetres, two to a corner
    let x = 0, y = 0;
    for (let i = 0; i < r.length; i += 2) { x += r[i] / n; y += r[i + 1] / n; }
    const g = { b, x, y, best: REACH * REACH };
    garages.push(g);
    for (const i of [-1, 0, 1]) for (const k of [-1, 0, 1]) (cells[cell(x + i * CELL, y + k * CELL)] ??= []).push(g);
  }
  const pass = (ax, ay, bx, by, last) => {
    const dx = bx - ax, dy = by - ay, steps = Math.ceil(Math.hypot(dx, dy) / CELL * 2);
    for (let s = 0; s <= steps; s++) for (const g of cells[cell(ax + (dx * s) / steps, ay + (dy * s) / steps)] ?? []) {
      if (last && g.near) continue;
      const along = Math.max(0, Math.min(1, ((g.x - ax) * dx + (g.y - ay) * dy) / (dx * dx + dy * dy)));
      const ex = ax + dx * along - g.x, ey = ay + dy * along - g.y, d = ex * ex + ey * ey;
      if (d < g.best) { g.best = d; g.b.lane = [ex, ey]; }
    }
  };
  for (const { p, t, c, tu } of segments) {
    if (t !== 'road' || tu || NO_CARS.has(c)) continue;
    for (let i = 0; i + 3 < p.length; i += 2) pass(p[i] / 10, p[i + 1] / 10, p[i + 2] / 10, p[i + 3] / 10);
  }
  for (const g of garages) g.near = !!g.b.lane;
  for (const p of far) {
    for (let i = 2, x = p[0], y = p[1]; i + 1 < p.length; i += 2) if (p[i] || p[i + 1]) pass(x, y, x += p[i], y += p[i + 1], true);
  }
}
