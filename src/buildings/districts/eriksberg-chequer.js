// The slabs of brick-red and grey panels round Eriksberg's dock, and the tower at its head. The panels are a floor high and lie over the whole wall; the windows
// step sideways from floor to floor. The tower and its slab were read off a photo floor by floor, the others have the same pattern: docs/reference/eriksberg-docks.md.
const RED = '#97766a', GREY = '#6c6b68', GROUND = '#a9aaa8', FRAME = '#e4e5e2', DOOR = '#4a5053';
const STOREY = 2.92, FOOT = 5.2; // m, a floor, and the ground floor of the tower and its slab
export const N = [0.1, 0.995], E = [0.995, -0.1], S = [-0.1, -0.995], W = [-0.995, 0.1]; // the dock lies six degrees askew

// Each floor from the lowest up: its windows as [metres from the left, width] and its grey panels as [from, to].
const TOWER_A = [[0.2, 1.2], [5.5, 1.2], [9.1, 1], [12.5, 1.5]], TOWER_B = [[3.1, 1.3], [7.9, 1.1], [10.7, 1.6]], TOWER_C = [[0.2, 1.2], [5.6, 1.2], [9.3, 0.9]];
const TOWER = [
  [TOWER_A, [[6.7, 9.1]]], [TOWER_B, [[12.3, 14.9]]], [TOWER_A, [[1.4, 5.5], [6.7, 9.1], [10.1, 12.5]]], [TOWER_B, [[9, 10.7]]], [TOWER_A, [[10.1, 12.5]]],
  [TOWER_B, [[0, 3.1], [9, 10.7], [12.3, 14.9]]], [TOWER_C, [[6.8, 9.3]]], [TOWER_B, [[0, 3.1], [9, 10.7], [12.3, 14.9]]], [TOWER_C, [[6.8, 9.3]]], [[[7.3, 1.6]], [[0, 4.5]]], [[[7.3, 1.6]], [[10.4, 14.9]]],
];
const SLAB_A = [[1.8, 1.3], [8.9, 1.1], [13, 1.2], [19.7, 1.2]], SLAB_B = [[0.2, 1.2], [7.2, 1.2], [11.6, 1.2], [17.8, 1.6]];
const SLAB = [
  [SLAB_A, [[3.1, 8.5]]], [SLAB_B, []], [SLAB_A, [[3.1, 8.3], [10, 13], [14.2, 19.7]]], [SLAB_B, [[1.4, 5.6]]], [SLAB_A, [[10, 13]]], [SLAB_B, [[12.8, 16.8]]],
];
/** The tower's own slab is longer than what the photo shows of it: behind the tree the pattern begins again. */
const more = (pattern, from, to) => pattern.map(([win, grey]) => [[...win, ...win.map(([u, w]) => [u + from, w])].filter(([u, w]) => u + w < to), [...grey, ...grey.map(([a, b]) => [a + from, Math.min(b + from, to)]).filter(([a, b]) => a < b)]]);

/** One floor of panels between the heights y0 and y1, `from` to `to` metres along the wall. */
function storey([windows, greys], y0, y1, from, to) {
  const parts = [], panel = (board, a, b) => { if (b > Math.max(a, from)) parts.push({ board, raised: 1, u: Math.max(a, from), w: b - Math.max(a, from), y: [y0, y1] }); };
  let u = 0;
  for (const [a, b] of [...greys, [to, to]]) { panel(RED, u, a); panel(GREY, a, b); u = b; }
  for (const [at, w] of windows) if (at >= from) parts.push({ win: w > 1.3 ? 2 : 1, u: at, w, y: [y0 + 0.5, y0 + 2.4] });
  return parts;
}

/** One wall of `floors` storeys over a ground floor `foot` metres high, `wide` metres of it. */
function chequer(pattern, wide, foot, floors) {
  const parts = [{ board: GROUND, u: 0, w: wide, y: [-9, foot] }, ...[5, 28.5].filter((u) => u < wide - 5).map((u) => ({ door: DOOR, u, w: 1.1, over: 1 }))];
  for (let u = 8; u < wide - 2; u += 4.5) parts.push({ win: 2, u, w: 1.6, y: [0.9, 2.3] });
  for (let f = 0; f < floors; f++) parts.push(...storey(pattern[f % pattern.length], foot + f * STOREY, foot + (f + 1) * STOREY, 0, wide));
  return { to: N, parts };
}

const facing = (unit, ...fronts) => ({ unit, white: FRAME, alike: 1, fronts });
/** The north wall of a slab `h` metres high. */
export const chequered = (h) => { const floors = Math.floor((h - 3) / STOREY); return facing(22, chequer(SLAB, 22, h - floors * STOREY, floors)); };
/** The same on a slab whose end towards the dock, `long` metres of it, goes on to the height `top`. `line`: the wall from its left end to its right one, [x, z, x, z]. */
export function chequeredStep([x0, z0, x1, z1], h, long, top) {
  const wide = Math.hypot(x1 - x0, z1 - z0), floors = Math.floor((h - 3) / STOREY), pattern = more(SLAB, 22, wide), up = Math.round((top - h) / STOREY), rise = (top - h) / up;
  const upper = Array.from({ length: up }, (_, i) => storey(pattern[(floors + i) % pattern.length], h + i * rise, h + (i + 1) * rise, wide - long, wide));
  const cover = storey(pattern[(floors - 1) % pattern.length], h - STOREY, h, wide - long, wide).filter((p) => p.board).map((p) => ({ ...p, y: [h - 0.4, h], off: 0.03 })); // before the edge of the lower roof, which runs along the whole wall
  return { white: FRAME, alike: 1, homes: [{ line: [x0, -z0, x1, -z1], parts: [...chequer(pattern, wide, h - floors * STOREY, floors).parts, ...cover, ...upper.flat()] }] };
}
export const headSlab = facing(29.3, chequer(more(SLAB, 22, 29.3), 29.3, FOOT, 6));

/** The tower's pale sides: white, with a grey field beside every other window. `stack`: where its balconies are, [from, width]. */
function pale(to, stack, lowest = 0) {
  const parts = lowest ? [] : [{ board: GROUND, u: 0, w: 14.9, y: [-9, FOOT] }, { door: DOOR, u: 9.2, w: 1.1, over: 1 }, ...[1, 5, 12].map((u) => ({ win: 2, u, w: 1.6, y: [0.9, 2.3] }))];
  for (let f = lowest; f < TOWER.length; f++) {
    const y = FOOT + f * STOREY;
    if (stack) parts.push({ balcony: '#c3c8c9', u: stack[0], w: stack[1], y, deep: 1.4 }, { win: 3, u: stack[0] + 0.5, w: stack[1] - 1, y: [y + 0.05, y + 2.3] });
    for (let i = 0; i < 4; i++) {
      const u = 1 + i * 3.5;
      if (stack && u + 3 > stack[0] && u < stack[0] + stack[1] + 0.3) continue;
      parts.push({ win: 1, u, w: 1.2, y: [y + 0.6, y + 2.3] });
      if ((i + f) % 2) parts.push({ board: '#8a9297', raised: 1, u: u + 1.35, w: 1.4, y: [y + 0.5, y + 2.4] });
    }
  }
  return { to, parts };
}
export const headTower = facing(14.9, chequer(TOWER, 14.9, FOOT, TOWER.length), pale(E), pale(S, [1.5, 4.6]), pale(W, [0.3, 3.6], 6));
