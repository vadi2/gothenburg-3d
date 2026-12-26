// Room in a buffer, in whole records. What removed meshes leave is used again: the free stretches are kept in order and joined with their neighbours, a new block takes
// the smallest stretch that holds it. When the free room is enough but in pieces, `pack` moves everything to the front (the caller copies).
export class Room {
  constructor(size) { this.size = size; this.used = 0; this.free = size > 0 ? [{ at: 0, n: size }] : []; }

  /** -> where, or -1 */
  take(n) {
    let best = -1;
    for (let i = 0; i < this.free.length; i++) if (this.free[i].n >= n && (best < 0 || this.free[i].n < this.free[best].n)) { best = i; if (this.free[i].n === n) break; }
    if (best < 0) return -1;
    const hole = this.free[best], at = hole.at;
    hole.at += n; hole.n -= n;
    if (!hole.n) this.free.splice(best, 1);
    this.used += n;
    return at;
  }

  give(at, n) {
    if (!n) return;
    let lo = 0, hi = this.free.length;
    while (lo < hi) { const m = (lo + hi) >> 1; if (this.free[m].at < at) lo = m + 1; else hi = m; }
    const before = this.free[lo - 1], after = this.free[lo];
    if ((before && before.at + before.n > at) || (after && at + n > after.at)) throw new Error(`rays: room given back twice (${at}, ${n})`);
    this.used -= n;
    if (before && before.at + before.n === at) {
      before.n += n;
      if (after && at + n === after.at) { before.n += after.n; this.free.splice(lo, 1); }
    } else if (after && at + n === after.at) { after.at = at; after.n += n; } else this.free.splice(lo, 0, { at, n });
  }

  /** Lays the blocks ({ at, n }, the live ones) end to end in a room of `size`; writes their new places and returns [from, to, n] for each. */
  pack(blocks, size) {
    const moves = [];
    let next = 0;
    for (const b of [...blocks].sort((a, z) => a.at - z.at)) { moves.push([b.at, next, b.n]); b.at = next; next += b.n; }
    if (next > size) throw new Error('rays: packed into too little room');
    this.size = size; this.used = next; this.free = size > next ? [{ at: next, n: size - next }] : [];
    return moves;
  }
}
