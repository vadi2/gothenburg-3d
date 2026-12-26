// Where two bridges part, or a street and its cycle path bend away from each other at the bank, their straight edges leave
// a small corner open between them, with the water below. Here those corners are found: spots of water shut in by decks and
// quays. The build does it, with the rest of the plan (plan.js). No three.js or ctx here.

export const CELL = 0.25; // m
const AROUND = 3;         // m beyond the decks that are looked at
const LARGEST = 8;        // m²: anything larger is a piece of the canal
const SMALLEST = 4;       // cells: less is a slit along a quay, but not between decks
const FLOOR = 1;          // m: decks further apart in height leave no hole in a floor
const UNDER = 0.03;       // m below the decks: it reaches a little under them

/** The cells that close the holes between these decks, which are no jetties (there the water is meant to show): [{ i, j, y }], x = i * CELL, z = j * CELL, y at (i, j), (i + 1, j), (i, j + 1) and (i + 1, j + 1). */
export function findHoles(decks, inWater, ground) {
  const low = decks.filter((d) => !d.land && !d.major && (!d.rail || d.s.c === 'tram'));
  const pieces = low.flatMap((d) => d.pts.filter((p) => p.piece).map((p) => shape(p.piece))), done = new Set(), corners = new Map(), out = [];
  for (const d of low) {
    const own = pieces.filter((q) => q.d === d);
    if (!d.wet || d.rail || !own.length) continue;
    const i0 = Math.floor((Math.min(...own.map((q) => q.x0)) - AROUND) / CELL), j0 = Math.floor((Math.min(...own.map((q) => q.z0)) - AROUND) / CELL);
    const w = Math.ceil((Math.max(...own.map((q) => q.x1)) + AROUND) / CELL) - i0, h = Math.ceil((Math.max(...own.map((q) => q.z1)) + AROUND) / CELL) - j0;
    const cover = new Float32Array(w * h).fill(NaN); // height of the deck there
    for (const q of pieces) {
      for (let j = Math.max(0, Math.floor(q.z0 / CELL) - j0); j < Math.min(h, Math.ceil(q.z1 / CELL) - j0); j++) {
        for (let i = Math.max(0, Math.floor(q.x0 / CELL) - i0); i < Math.min(w, Math.ceil(q.x1 / CELL) - i0); i++) {
          const y = q.at((i + i0 + 0.5) * CELL, (j + j0 + 0.5) * CELL);
          if (y !== null && !(cover[j * w + i] >= y)) cover[j * w + i] = y;
        }
      }
    }
    const open = (k) => Number.isNaN(cover[k]) && inWater((k % w + i0 + 0.5) * CELL, (Math.floor(k / w) + j0 + 0.5) * CELL);
    const around = (k) => [k % w ? k - 1 : -1, k % w < w - 1 ? k + 1 : -1, k - w, k + w].filter((o) => o >= 0 && o < w * h);
    const seen = new Uint8Array(w * h);
    for (let start = 0; start < w * h; start++) {
      if (seen[start] || !open(start)) continue;
      const cells = [start];
      let shut = true;
      seen[start] = 1;
      for (let n = 0; n < cells.length; n++) {
        const k = cells[n], i = k % w;
        if (i === 0 || i === w - 1 || k < w || k >= w * (h - 1)) shut = false; // and on: all of the open water is one
        for (const o of around(k)) if (!seen[o] && open(o)) { seen[o] = 1; cells.push(o); }
      }
      if (!shut || cells.length * CELL * CELL > LARGEST) continue;
      const hole = new Set(cells), rim = new Set(cells.flatMap((k) => [k - 1, k + 1, k - w, k + w, k - w - 1, k - w + 1, k + w - 1, k + w + 1]).filter((k) => !hole.has(k)));
      const held = [...rim].filter((k) => !Number.isNaN(cover[k])).map((k) => ({ i: k % w + i0 + 0.5, j: Math.floor(k / w) + j0 + 0.5, y: cover[k] }));
      if (held.length < (cells.length < SMALLEST ? rim.size * 0.75 : 2) || Math.max(...held.map((c) => c.y)) - Math.min(...held.map((c) => c.y)) > FLOOR) continue;
      for (const k of rim) if (Number.isNaN(cover[k])) { const i = k % w + i0 + 0.5, j = Math.floor(k / w) + j0 + 0.5; held.push({ i, j, y: ground(i * CELL, j * CELL) + UNDER }); } // the quay, just below its coping
      const quay = (i, j) => { const k = (j - j0) * w + i - i0; return rim.has(k) && Number.isNaN(cover[k]); }, deckY = (i, j) => cover[(j - j0) * w + i - i0] ?? NaN;
      /** Between the decks and the quay around it; on the quay itself on the ground. Holes next to each other share their corners. */
      const height = (i, j) => {
        const key = `${i},${j}`, four = [[i - 1, j - 1], [i, j - 1], [i - 1, j], [i, j]];
        if (corners.has(key)) return corners.get(key);
        let sum = 0, y = 0;
        for (const c of held) { const f = 1 / ((c.i - i) ** 2 + (c.j - j) ** 2); sum += f; y += f * c.y; }
        y = Math.min(y / sum, ...four.map(([a, b]) => deckY(a, b)).filter((v) => !Number.isNaN(v))) - UNDER; // under each deck that it touches
        if (four.some(([a, b]) => quay(a, b))) { const g = ground(i * CELL, j * CELL); y = four.every(([a, b]) => Number.isNaN(deckY(a, b))) ? g : Math.max(g, y); }
        corners.set(key, y);
        return y;
      };
      // A little further under the decks: the tip of a wedge is narrower than a cell.
      const under = new Set([...rim].filter((k) => !Number.isNaN(cover[k])));
      for (let ring = 0; ring < 2; ring++) for (const k of [...under]) for (const o of around(k)) if (!hole.has(o) && !Number.isNaN(cover[o])) under.add(o);
      for (const k of under) if (!rim.has(k)) held.push({ i: k % w + i0 + 0.5, j: Math.floor(k / w) + j0 + 0.5, y: cover[k] });
      for (const k of new Set([...cells, ...rim, ...under])) {
        const i = k % w + i0, j = Math.floor(k / w) + j0;
        if (done.has(`${i},${j}`)) continue; // two decks have the same hole
        done.add(`${i},${j}`);
        out.push({ i, j, y: [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => height(i + a, j + b)) });
      }
    }
  }
  return out;
}

/** Height of what closes a hole at (x, z), or null where there is none. */
export function overHoles(cells) {
  const at = new Map(); // by i, then by j: asked with every height of the ground, and nearly always there is nothing at i
  for (const { i, j, y } of cells) { if (!at.has(i)) at.set(i, new Map()); at.get(i).set(j, y); }
  return (x, z) => {
    const i = Math.floor(x / CELL), j = Math.floor(z / CELL), y = at.get(i)?.get(j);
    if (!y) return null;
    const u = x / CELL - i, v = z / CELL - j;
    return (y[0] * (1 - u) + y[1] * u) * (1 - v) + (y[2] * (1 - u) + y[3] * u) * v;
  };
}

/** What a piece of a deck covers, as drawDeck() in features/bridges.js draws it: the deck, and lower down (beside a path as low as next to a kerb) what fills the gap to the next one. */
function shape({ a, b, d, gapL, gapR, wedgeL, wedgeR }) {
  const l = d.hw + (gapL ?? 0), r = d.hw + (gapR ?? 0);
  const ring = [[a, l], [b, l], [b, -r], [a, -r]].map(([p, o]) => [p.x + p.nx * o, p.z + p.nz * o]), xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
  const dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1, filler = d.kerb > 0.1 ? 0.3 : 0.03 + d.lift / 2 + d.kerb; // 0.3: the asphalt beside a kerb
  return { d, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs), at(x, z) {
    for (let i = 0, sign = 0; i < 4; i++) {
      const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % 4], c = (bx - ax) * (z - az) - (bz - az) * (x - ax);
      if (c && sign && Math.sign(c) !== sign) return null;
      sign ||= Math.sign(c);
    }
    const across = (x - a.x) * -dz + (z - a.z) * dx, off = Math.abs(across) / Math.sqrt(l2), t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / l2));
    const wedge = off > d.hw ? (across > 0 === a.nx * -dz + a.nz * dx > 0 ? wedgeL : wedgeR) : undefined; // at the height of the street: layWedges in plan.js
    return wedge ? wedge[0] + (wedge[1] - wedge[0]) * t : a.y + (b.y - a.y) * t - (off > d.hw ? filler : 0);
  } };
}
