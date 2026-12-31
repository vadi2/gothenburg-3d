import re
def sub(f, *prs):
    t=open(f).read()
    for a,b in prs:
        assert t.count(a)==1,(f,a,t.count(a)); t=t.replace(a,b)
    open(f,'w').write(t)
sub('src/core/path-rise.js',
("""  /** m that a cycle path lies higher at x, z. */
  const at = (x, z) => above(grid.at(x, z), x, z);
""","""  /** m that a cycle path lies higher at x, z: a piece of it from a to b, `half` m wide to each side. As shape() lays it, straight from edge to edge. */
  function at(x, z, ax, az, bx, bz, half) {
    const list = grid.at(x, z);
    if (!list.length && !grid.near(x, z, 2 * half).length) return 0;
    const len = Math.hypot(bx - ax, bz - az) || 1, ux = (bx - ax) / len, uz = (bz - az) / len, off = Math.max(-half, Math.min(half, (z - az) * ux - (x - ax) * uz));
    const edge = (o) => { const px = x - uz * (o - off), pz = z + ux * (o - off); return above(grid.at(px, pz), px, pz); };
    const l = edge(-half), r = edge(half);
    return l + ((r - l) * (off + half)) / (2 * half);
  }
"""))
sub('src/bike/ground.js',
("""  let street = -1, path = -1, pavement = false;""","""  let street = -1, path = -1, pavement = false;"""),
("""    let d = Infinity;
    for (const p of s.drawn) for (let i = 0; i < p.length - 2; i += 2) d = Math.min(d, distSqToSegment(x, z, p[i], p[i + 1], p[i + 2], p[i + 3]));
""","""    let d = Infinity, piece = null;
    for (const p of s.drawn) for (let i = 0; i < p.length - 2; i += 2) {
      const q = distSqToSegment(x, z, p[i], p[i + 1], p[i + 2], p[i + 3]);
      if (q < d) { d = q; piece = [p[i], p[i + 1], p[i + 2], p[i + 3]]; }
    }
"""),
("s.top + (s.cls === 'cycleway' && !s.bridge ? ctx.pathRise?.(x, z) ?? 0 : 0))","s.top + (s.cls === 'cycleway' && !s.bridge ? ctx.pathRise?.(x, z, ...piece, s.width / 2) ?? 0 : 0))"),
("if (ctx.bridges?.deckAt(x, z, y)) return","if (ctx.bridges?.deckUnder(x, z, y)) return"),
)
sub('src/features/people-floor.js',("ctx.pathRise?.(px, pz) ??","ctx.pathRise?.(px, pz, ax, az, bx, bz, s.width / 2) ??"))
sub('src/features/street-details.js',
("  const rise = (x, z) => ctx.pathRise?.(x, z) ?? 0;\n","  const rise = (x, z) => ctx.pathRise?.(x, z, p.ax, p.az, p.bx, p.bz, p.hw) ?? 0;\n"),
("[from, tm, end].some((t) => rise(p.ax + p.ux * t, p.az + p.uz * t) > 0)","[from, tm, end].some((t) => rise(p.ax + p.ux * t + rx * offAt(t), p.az + p.uz * t + rz * offAt(t)) > 0)"))
sub('src/features/roads.js',
("if (!onWalk(b.xz[2], b.xz[3])) roads.push({ ...b, y: CYCLE_Y","if (!onWalk(b.xz[2], b.xz[3])) roads.push({ ...b, ...rise.shape(b.xz, b.width), y: CYCLE_Y"))
sub('src/features/bridges.js',
("""    ctx.heightAt = (x, z, y) => {
      const on = deckAt(x, z, y);
      if (on && !(on.past && !inWater(x, z))) return""","""    const deckUnder = (x, z, y) => { const on = deckAt(x, z, y); return on && !(on.past && !inWater(x, z)) ? on : null; }; // not the level floor past its end, where there is ground
    ctx.heightAt = (x, z, y) => {
      const on = deckUnder(x, z, y);
      if (on) return"""),
("groundRuns(deckOf.get(s), 4), deckAt, heightOn","groundRuns(deckOf.get(s), 4), deckAt, deckUnder, heightOn"))
sub('src/features/traffic.js',
("(!ctx.cyclists || ctx.scene.getObjectByName('cyclists-near')) && ",""),
(", 'cyclists-close', 'cyclists-near', 'cyclists-far'].map",'].map'),
("for (const mesh of crowds || []) {\n        const m = mesh.instanceMatrix.array","for (const mesh of [...(crowds || []), ...(ctx.cyclists?.meshes || [])]) {\n        const m = mesh.instanceMatrix.array"))
sub('src/cyclists/riders.js',
("post(x, z, dx, dz): does something stand there?","post(x, z, dx, dz, y): does something stand there? Only what is at r's height, not on a bridge above it."),
("if (post(x, z, at[2], at[3]))","if (post(x, z, at[2], at[3], r.height ?? undefined))"),
("(r.v * 2 * Math.sin(turn))","(r.v * 2 * (Math.abs(turn) > 1.57 ? Math.sign(turn) : Math.sin(turn)))"),
("  r.s += next;\n","  if (best < ASTRAY * ASTRAY) r.s += next; // else back to the path first\n"),
("const YIELD = 2.4;","const ASTRAY = 1.6;               // m from the line that is ridden\nconst YIELD = 2.4;"))
sub('src/cyclists/network.js',("cellKey -> [edge, metres along it, x, z] of every SPAWN metres","cellKey -> [edge, metres along it, x, z, metres it stands for] of every SPAWN metres"))
sub('src/features/cyclists.js',
("""    function clear(e) {
      if (e.open !== undefined) return e.open;
      e.open = true;
      for (let s = 0; s < e.len && e.open; s += 0.8) { along(e, s, spot); e.open = !ctx.blockedAt(spot[0] - spot[3] * e.base, spot[1] + spot[2] * e.base); }
      return e.open;
    }""","""    function clear(e) {
      if (e.open || frame < e.again) return e.open;
      e.open = true; e.again = frame + 1800; // asked again later: a railing only counts while the player is up there
      for (let s = 0; s < e.len && e.open; s += 0.8) { along(e, s, spot); e.open = !solid(spot[0] - spot[3] * e.base, spot[1] + spot[2] * e.base); }
      return e.open;
    }
    /** Without trams and cars, which drive on. */
    function solid(x, z) {
      const was = ctx.placing;
      ctx.placing = true;
      try { return !!ctx.blockedAt(x, z); } finally { ctx.placing = was; }
    }"""),
("    let job = null, frame = 0;\n","    let job = null;\n"),
("    let share = 0.8,","    let frame = 0, share = 0.8,"),
("ctx.cyclists = { get list()","ctx.cyclists = { meshes: [], get list()"),
("< 6) && !ctx.blockedAt(r.x, r.z)) list.push(r);","< 6) && !solid(r.x, r.z)) list.push(r);"),
("const mover = (x, z, vx,","const mover = (x, y, z, vx,"),("m.x = x; m.z = z; m.vx","m.x = x; m.y = y; m.z = z; m.vx"),
("mover(pl.position.x, pl.position.z,","mover(pl.position.x, pl.position.y, pl.position.z,"),
("mover(r.x, r.z,","mover(r.x, r.height, r.z,"),
("mover(g.x, g.z,","mover(g.x, g.at, g.z,"),
("cars.push({ x: v.x, z: v.z,","cars.push({ x: v.x, y: v.y, z: v.z,"),
("cars.push({ x: c.x, z: c.z,","cars.push({ x: c.x, y: c.y, z: c.z,"),
("const post = (x, z, dx, dz) => !!ctx.postAt?.(x, z, 0.3, dx, dz) || ctx.blockedAt(x, z);","const post = (x, z, dx, dz, y) => !!ctx.postAt?.(x, z, 0.3, dx, dz, y) || solid(x, z);\n    const level = (o, r) => !(Math.abs(o.y - r.height) > 2); // not on a bridge above, or below one; whoever has no height yet counts"),
("m.who !== r && Math.abs(m.x","m.who !== r && level(m, r) && Math.abs(m.x"),
("cars.filter((c) => Math.abs(c.x","cars.filter((c) => level(c, r) && Math.abs(c.x"),
("(r.route[0].bridge ? Infinity : undefined)","(r.route[0].bridge ? Infinity : ctx.groundAt?.(r.x, r.z))"),
(".finally(() => ctx.scene.add(...all));",".finally(() => { ctx.scene.add(...all); ctx.cyclists.meshes = all.slice(0, bodies.length); });"),
)
