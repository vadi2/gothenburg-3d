// Bridges and quays. Runs after terrain/water and BEFORE roads: every road, path or rail segment that
// crosses water is drawn here (roads.js skips it, see ctx.bridges.owns) as a raised deck with railings.
//
// Deck height above the banks depends only on the distance to the shore, so parallel carriageways, paths and
// tram tracks of one bridge always line up. Canal bridges get a gentle hump that starts at the water's edge;
// the big river bridges climb on land first, so streets pass below them.
//
// API: ctx.heightAt(x, z)     top surface: bridge deck if there is one, else the ground
//      ctx.heightAt(x, z, y)  the surface for something currently at height y (stays under a high deck)
//      Footbridges over streets only count when y is given (Infinity for the top): everything else there is on the street.
//      ctx.groundAt(x, z)     terrain only
//      ctx.bridges.trackAt(cls, x, z)  a raised tram track or railway on land
//      ctx.bridges.owns(s), .deckAt(x, z, y), .inWater(x, z), .list (named bridges, for tests)
import { flatToXZArray, distSqToSegment } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { ROAD_WIDTH } from './roads.js';
import { findRaised, cutRailBridges, widthOf, RAIL_W } from '../bridges/raised.js';

const STEP = 3;          // m between deck samples
const HEADROOM = 1.2;    // a deck further than this above you is a ceiling, not a floor
const EDGE = 0.5;        // forgiveness beyond the railing, so tight corners on narrow footbridges don't trap a bike
const PATHS = new Set(['footway', 'path', 'pedestrian', 'steps', 'bridleway', 'track']);
// slope at the start, height it levels out at, and how far inland the climb starts
const CANAL = { slope: 0.12, top: 1.8, inland: 0, reach: 40 };
const PIER = { slope: 0.1, top: 0.3, inland: 0, reach: 40 };
const RIVER = { slope: 0.075, top: 11, inland: 110, reach: 260 };
const HIGH = { slope: 0.08, top: 24, inland: 200, reach: 300 };   // Älvsborgsbron
const MAJOR_SPAN = 100;  // m over water that makes a river bridge

export default {
  name: 'bridges',
  order: 18,
  async init(ctx) {
    const { THREE } = ctx;
    const [{ water }, { segments }, meta, { points }] = await Promise.all([ctx.load('water'), ctx.load('roads'), ctx.load('meta'), ctx.load('furniture')]);
    ctx.progress('Building bridges', 0.55);
    const ground = ctx.heightAt, t0 = performance.now();
    const shore = buildShore(water, meta.extent_m, ground);
    const { inWater } = shore;
    cutRailBridges(segments, inWater);

    // ---------- Which segments cross water?
    const decks = [], owned = new Set();
    const boxes = new Float32Array(segments.length * 4); // world bounds of every segment
    for (let si = 0; si < segments.length; si++) {
      const s = segments[si], p = s.p;
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (let i = 0; i < p.length; i += 2) {
        const x = p[i], y = p[i + 1];
        if (x < x0) x0 = x; if (x > x1) x1 = x;
        if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      boxes[si * 4] = x0 /= 10; boxes[si * 4 + 1] = -(y1 /= 10); boxes[si * 4 + 2] = x1 /= 10; boxes[si * 4 + 3] = -(y0 /= 10);
      if (s.tu || (s.lv < 0 && !s.br) || (s.t !== 'road' && s.t !== 'rail') || (s.t === 'rail' && s.c === 'unknown')) continue;
      if (shore.allDry(x0, -y1, x1, -y0)) continue;
      let wet = 0;
      for (let i = 0; i < p.length - 2; i += 2) {
        const ax = p[i] / 10, az = -p[i + 1] / 10, dx = p[i + 2] / 10 - ax, dz = -p[i + 3] / 10 - az;
        const l = Math.hypot(dx, dz), n = Math.ceil(l / STEP);
        for (let k = 0; k < n; k++) if (shore.maybeWater(ax + (dx * (k + 0.5)) / n, az + (dz * (k + 0.5)) / n) && inWater(ax + (dx * (k + 0.5)) / n, az + (dz * (k + 0.5)) / n)) wet += l / n;
      }
      if (wet < 1) continue;
      const rail = s.t === 'rail';
      const bridge = rail || s.br || s.c === 'unknown'; // unclassified streets over a canal carry no bridge flag
      decks.push({
        s, rail, wet, box: [x0, -y1, x1, -y0], xz: flatToXZArray(p), hw: (rail ? RAIL_W : ROAD_WIDTH[s.c] ?? 4) / 2,
        major: wet > MAJOR_SPAN && !!bridge,
        profile: wet > MAJOR_SPAN && bridge ? (wet > 300 ? HIGH : RIVER) : bridge ? CANAL : PIER,
        lift: rail ? 0.1 : PATHS.has(s.c) ? 0.1 : 0.14,
        // Overlapping decks differ by a few cm between samples, so pavements and tracks stand clear of the asphalt.
        kerb: rail ? 0 : PATHS.has(s.c) ? 0.11 : s.c === 'cycleway' ? 0.05 : 0,
      });
      owned.add(s);
    }

    // Gangways joined to a floating jetty stay as low as the jetty.
    for (let again = true; again;) {
      again = false;
      const jetties = decks.filter((d) => d.profile === PIER);
      for (const d of decks) {
        if (d.profile !== CANAL || d.rail || !PATHS.has(d.s.c)) continue;
        if (jetties.some((j) => j.box[0] < d.box[2] + 1 && j.box[2] > d.box[0] - 1 && j.box[1] < d.box[3] + 1 && j.box[3] > d.box[1] - 1 && (endsOn(d.xz, j.xz) || endsOn(j.xz, d.xz)))) { d.profile = PIER; again = true; }
      }
    }

    // ---------- Height profile along each deck.
    const majors = decks.filter((d) => d.major);
    for (const d of decks) sampleDeck(d, majors, shore, ground);
    levelMajors(majors);
    for (const d of decks) finishDeck(d);
    const fixed = new Map(); // heights at the vertices of bridges over water
    for (const { pts, lift } of decks) for (const p of pts) if (p.keep) fixed.set(Math.round(p.x * 10) * 1e6 + Math.round(-p.z * 10), p.y - lift - p.kerb);
    const land = findRaised({ segments, boxes, ground, owned, fixed, widths: ROAD_WIDTH });
    for (const { s, pts } of land.decks) {
      let len = 0;
      const d = { s, wet: 0, land: true, rail: s.t === 'rail', hw: widthOf(s, ROAD_WIDTH) / 2, xz: flatToXZArray(s.p), lift: 0.1, kerb: 0, profile: CANAL };
      d.pts = pts.map((p, i) => {
        if (i) len += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z);
        return { x: p.x, z: p.z, s: len, wet: false, h: p.y - p.base, low: 0, base: p.base, keep: true };
      });
      finishDeck(d);
      const xs = pts.map((p) => p.x), zs = pts.map((p) => p.z);
      d.box = [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
      decks.push(d); owned.add(s);
    }

    for (const d of land.decks) if (d.s.t === 'rail') for (const end of [d.pts[0], d.pts[d.pts.length - 1]]) if (end.y - end.base > 0.3) carryOn(decks, end);

    // ---------- Footprint index: which deck is at (x, z)?
    const grid = new Grid(20);
    for (const d of decks) {
      const p = d.pts;
      for (let i = 0; i < p.length - 1; i++) {
        const a = p[i], b = p[i + 1];
        if (!a.up && !b.up) continue;
        const q = { a, b, d, i, l: d.hw + 0.4, r: d.hw + 0.4 };
        a.piece = q;
        const m = d.hw + 5;
        grid.insert(q, Math.min(a.x, b.x) - m, Math.min(a.z, b.z) - m, Math.max(a.x, b.x) + m, Math.max(a.z, b.z) + m);
      }
    }
    /** Highest deck surface at (x, z) that is not a ceiling for something at height y, or null. */
    function deckAt(x, z, y, skip = null) {
      const top = y === undefined;
      if (top) y = Infinity;
      let best = null;
      for (const q of grid.at(x, z)) {
        if (q.d === skip || (top && q.d.land)) continue;
        const { a, b } = q, dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1;
        const along = ((x - a.x) * dx + (z - a.z) * dz) / l2, t = Math.max(0, Math.min(1, along));
        // Round caps only fill the wedge at bends; a piece that really spans the point wins, then the nearest cap.
        const cap = along !== t;
        const ox = x - a.x - t * dx, oz = z - a.z - t * dz;
        const w = (ox * -dz + oz * dx > 0 ? q.l : q.r) + (skip ? 0 : EDGE);
        const off = ox * ox + oz * oz;
        if (off > w * w) continue;
        const h = a.y + t * (b.y - a.y);
        if (h <= y + HEADROOM && (!best || (best.cap && !cap) || (best.cap === cap && (cap ? off < best.off : h > best.y)))) best = { y: h, piece: q, cap, off };
      }
      return best;
    }

    /** Height of street s itself at (x, z), whatever else lies above or below; undefined where it isn't raised. */
    const heightOn = (s, x, z) => {
      let best = Infinity, y;
      for (const { a, b, d } of grid.at(x, z)) {
        if (d.s !== s) continue;
        const dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
        const off = Math.hypot(x - a.x - t * dx, z - a.z - t * dz);
        if (off < best) { best = off; y = a.y + t * (b.y - a.y); }
      }
      return y;
    };

    /** Height of the raised track of this class ('tram', 'standard_gauge') within r of (x, z), or null where it lies on the ground. */
    const trackAt = (cls, x, z, r = 0.6) => {
      let best = r, y = null;
      for (const { a, b, d } of grid.at(x, z)) {
        if (!d.land || !d.rail || d.s.c !== cls) continue;
        const dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
        const off = Math.hypot(x - a.x - t * dx, z - a.z - t * dz);
        if (off < best) { best = off; y = a.y + t * (b.y - a.y); }
      }
      return y;
    };

    // Close gaps between neighbouring decks of the same bridge; edges with nothing beside them get a railing.
    for (const d of decks) for (const { piece: q } of d.pts) {
      if (!q) continue;
      const { a, b } = q, mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, my = (a.y + b.y) / 2;
      for (const side of [1, -1]) {
        let gap = null;
        const alone = [0.5, 4.5].every((g) => grid.at(mx + a.nx * (d.hw + g) * side, mz + a.nz * (d.hw + g) * side).every((o) => o.d === d));
        if (!alone) q.shared = true;
        if (!alone) for (let g = 0.5; g <= 4.5; g += 0.5) {
          const o = (d.hw + g) * side, n = deckAt(mx + a.nx * o, mz + a.nz * o, my, d);
          if (n && Math.abs(n.y - my) < 1) { gap = g; break; }
        }
        q[side > 0 ? 'gapL' : 'gapR'] = gap;
      }
    }
    for (const d of decks) for (const { piece: q } of d.pts) {
      if (!q) continue;
      q.l = d.hw + (q.gapL ?? 0.4); q.r = d.hw + (q.gapR ?? 0.4);
    }

    ctx.stats.bridgeLampsMoved = lampsOutOfWater(points.street_lamp, decks.filter((d) => !d.land), shore, deckAt);
    ctx.stats.bridgeLampsAside = lampsOffDecks(points.street_lamp, deckAt);

    // ---------- Hook into the world.
    ctx.groundAt = ground;
    ctx.heightAt = (x, z, y) => deckAt(x, z, y)?.y ?? ground(x, z);
    const elsewhere = (y) => ctx.mode === 'ride' && ctx.player && Math.abs(ctx.player.position.y - y) > HEADROOM;
    ctx.addPassRule((x, z, c) => {
      if (c.kind === 'railing') {
        if (elsewhere(c.data)) return true;
        // Where decks meet, the railing of one doesn't stand across the other.
        const y = ctx.player?.position.y, d = ctx.mode === 'ride' && deckAt(x, z, y);
        return !!d && y - d.y < HEADROOM;
      }
      if (c.kind === 'building') { // houses below a high deck, and the bridge's own towers
        const p = ctx.mode === 'ride' && ctx.player?.position, d = p && deckAt(x, z, p.y);
        return !!d && (d.piece.d.major ? d.piece.a.h > 3 : !!d.piece.d.land && d.piece.a.h > 0.6);
      }
      if (c.kind !== 'water') return false;
      if (!inWater(x, z)) return true; // islands: colliders only know the outer ring
      const p = ctx.player?.position;
      // Standing on the quay below a high bridge doesn't let you ride out over the water.
      const y = p && ctx.mode === 'ride' && Math.hypot(p.x - x, p.z - z) < 10 ? p.y : Infinity;
      return !!deckAt(x, z, y);
    });

    // Nobody rides off a raised footbridge, whichever way decks and stairs meet: a step down of more than a metre is shut.
    // Water by kind, because it stops the bike but not the camera's view.
    const DROP = { kind: 'water' }, solidAt = ctx.blockedAt;
    ctx.blockedAt = (x, z) => {
      const hit = solidAt(x, z), p = !hit && ctx.mode === 'ride' && ctx.player?.position;
      if (!p || Math.abs(p.x - x) > 3 || Math.abs(p.z - z) > 3 || p.y - ground(p.x, p.z) < 1) return hit;
      const on = deckAt(p.x, p.z, p.y)?.piece.d;
      return (on?.land || on?.raised) && p.y - (deckAt(x, z, p.y)?.y ?? ground(x, z)) > 1 ? DROP : null;
    };

    // ---------- Meshes.
    const surface = new Soup(THREE), structure = new Soup(THREE), bars = new Soup(THREE), lines = new Soup(THREE);
    const posts = [], whitePosts = [], columns = [];
    for (const d of decks) drawDeck(d, surface, structure, bars, d.major ? whitePosts : posts, ctx, deckAt);
    for (const d of decks) if (d.wet === 0 || d.major) drawLines(d, lines, deckAt);
    for (const d of decks) if (d.land) closeEnds(d, structure, bars, deckAt);
    const list = groupMajors(majors);
    for (const g of list) {
      g.lift = /Hisingsbron/.test(g.name);
      supports(g, structure, columns, ground, segments, boxes, owned);
      if (g.high) { const at = hideTowerBlocks(ctx, g); suspension(g, structure, at); } else if (g.lift) liftTowers(g, structure);
    }
    landSupports(decks.filter((d) => d.land), structure, columns, land.free);
    const bollards = [];
    drawQuays(shore, structure, bollards, ground, deckAt);

    // The loop already renders behind the loading screen; don't make every later feature pay for drawing this.
    const group = new THREE.Group();
    group.name = 'bridges'; group.visible = false;
    ctx.onUpdate(() => { group.visible = true; });
    ctx.scene.add(group);
    const stone = stoneMaterial(ctx);
    for (const [name, soup] of [['bridge-surface', surface], ['bridge-structure', structure], ['bridge-bars', bars], ['bridge-lines', lines]]) {
      const m = new THREE.Mesh(soup.geometry(), soup === bars ? barsMaterial(ctx) : stone);
      m.name = name; m.receiveShadow = true; m.castShadow = soup === structure;
      if (soup === bars || soup === lines) m.userData.maxDist = 350; // m; a faint veil beyond that
      group.add(m);
    }
    const post = new THREE.BoxGeometry(0.07, 1.05, 0.07).translate(0, 0.52, 0);
    instances(ctx, group, 'bridge-posts', post, C.iron, posts);
    instances(ctx, group, 'bridge-posts-white', post, C.white, whitePosts);
    instances(ctx, group, 'bridge-columns', new THREE.CylinderGeometry(0.5, 0.5, 1, 10).translate(0, 0.5, 0), C.concrete, columns, stone);
    instances(ctx, group, 'quay-bollards', new THREE.CylinderGeometry(0.2, 0.15, 0.5, 8).translate(0, 0.25, 0), '#2b2d30', bollards);

    ctx.bridges = {
      owns: (s) => owned.has(s), deckAt, heightOn, trackAt, inWater,
      list: decks.filter((d) => d.s.br || d.land).map((d) => ({ name: d.s.n || null, cls: d.s.c, wet: d.wet, major: !!d.major, land: !!d.land, pts: d.pts })),
    };
    ctx.stats.bridgeBuildMs = Math.round(performance.now() - t0); // without waiting for the data layers
    ctx.stats.bridgeDecks = decks.length;
    ctx.stats.bridgeTriangles = (surface.n + structure.n + bars.n) * 2;
  },
};

// ------------------------------------------------------------------ water & shore lookup

function buildShore(water, extent, ground) {
  const ROW = 5, rows = new Map(), polys = [];
  for (const w of water) {
    if (!w.r) continue;
    const id = polys.length, rings = w.r.map(flatToXZArray);
    let area = 0, x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    rings.forEach((r, ri) => {
      for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
        const e = [r[j], r[j + 1], r[i], r[i + 1], id];
        if (ri === 0) { area += (e[0] * e[3] - e[2] * e[1]) / 2; x0 = Math.min(x0, e[0]); x1 = Math.max(x1, e[0]); z0 = Math.min(z0, e[1]); z1 = Math.max(z1, e[1]); }
        for (let k = Math.floor(Math.min(e[1], e[3]) / ROW); k <= Math.floor(Math.max(e[1], e[3]) / ROW); k++) {
          let a = rows.get(k); if (!a) rows.set(k, (a = [])); a.push(e);
        }
      }
    });
    area = Math.abs(area);
    const flowing = w.c === 'river' || w.c === 'canal';
    polys.push({ rings, big: area > 5000, // what the ramps of river bridges are measured from
      // The harbour, the moat and the inner canal have stone quays; Säveån and Mölndalsån have natural banks.
      quay: w.c === 'canal' || (w.c === 'river' && (area > 1e6 || Math.hypot((x0 + x1) / 2, (z0 + z1) / 2) < 700)),
      harbour: area > 1e6 });
  }
  const odd = new Uint8Array(polys.length), hit = [];
  /** Point in any water polygon, islands excluded. */
  function inWater(x, z) {
    const row = rows.get(Math.floor(z / ROW));
    if (!row) return false;
    let n = 0, any = false;
    for (let i = 0; i < row.length; i++) {
      const e = row[i];
      if ((e[1] > z) !== (e[3] > z) && x < ((e[2] - e[0]) * (z - e[1])) / (e[3] - e[1]) + e[0]) { odd[e[4]] ^= 1; hit[n++] = e[4]; }
    }
    while (n) { const id = hit[--n]; if (odd[id]) any = true; odd[id] = 0; }
    return any;
  }

  // Real shoreline only: not the seams between adjoining water polygons, nor the edge of the map.
  const [minx, miny, maxx, maxy] = extent;
  const edges = [], grid = new Grid(30);
  for (const p of polys) for (const r of p.rings) for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    const dx = r[i] - r[j], dz = r[i + 1] - r[j + 1], l = Math.hypot(dx, dz);
    if (l < 0.05) continue;
    const n = Math.ceil(l / 12);
    for (let k = 0; k < n; k++) {
      const ax = r[j] + (dx * k) / n, az = r[j + 1] + (dz * k) / n, bx = r[j] + (dx * (k + 1)) / n, bz = r[j + 1] + (dz * (k + 1)) / n;
      const mx = (ax + bx) / 2, mz = (az + bz) / 2;
      if (mx < minx + 1.5 || mx > maxx - 1.5 || -mz < miny + 1.5 || -mz > maxy - 1.5) continue;
      let nx = -dz / l, nz = dx / l; // towards land
      const wa = inWater(mx + nx * 0.4, mz + nz * 0.4), wb = inWater(mx - nx * 0.4, mz - nz * 0.4);
      if (wa === wb) continue;
      if (wa) { nx = -nx; nz = -nz; }
      const e = { ax, az, bx, bz, mx, mz, nx, nz, p, g: Math.max(0, ground(mx + nx, mz + nz)) };
      edges.push(e);
      grid.insert(e, Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz));
    }
  }
  // Coarse memo (one cell per shore grid cell) so that the city's 36,000 segments are sorted out cheaply.
  const CELL = grid.cell, W = Math.ceil((maxx - minx) / CELL) + 3, H = Math.ceil((maxy - miny) / CELL) + 3;
  const ox = Math.floor(minx / CELL) - 1, oz = Math.floor(-maxy / CELL) - 1, memo = new Uint8Array(W * H);
  /** False only where there is certainly no water: no shore in this cell and its centre is dry. */
  const maybeWater = (x, z) => wetCell(Math.floor(x / CELL), Math.floor(z / CELL));
  function wetCell(cx, cz) {
    const i = (cz - oz) * W + cx - ox, x = (cx + 0.5) * CELL, z = (cz + 0.5) * CELL;
    if (!memo[i]) memo[i] = grid.at(x, z).length || inWater(x, z) ? 2 : 1;
    return memo[i] === 2;
  }
  /** True if no cell touched by the box can hold water. */
  function allDry(x0, z0, x1, z1) {
    const cx1 = Math.floor(x1 / CELL), cz1 = Math.floor(z1 / CELL);
    for (let cx = Math.floor(x0 / CELL); cx <= cx1; cx++) for (let cz = Math.floor(z0 / CELL); cz <= cz1; cz++) if (wetCell(cx, cz)) return false;
    return true;
  }
  /** Distance to the shore (<= reach) and the bank height there, blended between banks. */
  function near(x, z, reach, bigOnly) {
    let best = Infinity, gw = 0, w = 0;
    // Widen the search ring by ring; most queries are close to a bank.
    for (let r = Math.min(30, reach); ; r = Math.min(r * 2, reach)) {
      best = Infinity; gw = w = 0;
      const cx1 = Math.floor((x + r) / CELL), cz1 = Math.floor((z + r) / CELL);
      for (let cx = Math.floor((x - r) / CELL); cx <= cx1; cx++) for (let cz = Math.floor((z - r) / CELL); cz <= cz1; cz++) {
        const cell = grid.map.get(grid.key(cx, cz));
        if (cell) for (let i = 0; i < cell.length; i++) {
          const e = cell[i];
          if (bigOnly && !e.p.big) continue;
          const d2 = distSqToSegment(x, z, e.ax, e.az, e.bx, e.bz), k = 1 / (d2 * d2 + 0.01);
          if (d2 < best) best = d2;
          gw += e.g * k; w += k;
        }
      }
      if (best <= r * r || r >= reach) break;
    }
    return { dist: Math.min(Math.sqrt(best), reach), bank: w ? gw / w : 0 };
  }
  return { inWater, maybeWater, allDry, near, edges, edgesNear: (x, z, r) => grid.near(x, z, r) };
}

// ------------------------------------------------------------------ deck profile

const DRY = { dist: 0, bank: 0 };
const rise = (f, t) => f.top * (1 - Math.exp((-t * f.slope) / f.top));

function sampleDeck(d, majors, shore, ground) {
  const { xz, profile: f } = d, pts = (d.pts = []);
  let s = 0;
  const add = (x, z, keep) => {
    const wet = shore.inWater(x, z), n = wet || d.major ? shore.near(x, z, f.reach, d.major) : DRY;
    const t = (wet ? n.dist : -n.dist) + f.inland;
    const h = t > 0 && (wet || d.major) ? rise(f, t) : 0;
    const last = pts[pts.length - 1];
    if (last) s += Math.hypot(x - last.x, z - last.z);
    pts.push({ x, z, s, wet, h, low: wet && d.major ? rise(CANAL, n.dist) : 0, base: wet ? n.bank : ground(x, z), keep });
  };
  for (let i = 0; i < xz.length - 2; i += 2) {
    const dx = xz[i + 2] - xz[i], dz = xz[i + 3] - xz[i + 1], n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / STEP));
    for (let k = 0; k < n; k++) add(xz[i] + (dx * k) / n, xz[i + 1] + (dz * k) / n, k === 0);
  }
  add(xz[xz.length - 2], xz[xz.length - 1], true);

  if (d.major) {
    // A ramp that ends without joining another river bridge has to come down to the street (or the map edge).
    // Side by side, carriageways start climbing at the same point even where one of them is drawn further out.
    const TAPER = 130, own = openEnds(d, majors);
    for (const e of own) {
      let flat = 0;
      for (const m of majors) if (m !== d) for (const o of openEnds(m, majors)) {
        const dx = o.x - e.x, dz = o.z - e.z, along = dx * e.ux + dz * e.uz, across = Math.abs(dx * e.uz - dz * e.ux);
        if (o.ux * e.ux + o.uz * e.uz > 0.9 && across < 40 && along < 80) flat = Math.max(flat, along);
      }
      for (const p of pts) p.h *= Math.max(0, Math.min(1, ((e.first ? p.s : s - p.s) - flat) / TAPER));
    }
  }
}

/** Where river decks run into each other (a fork, twin carriageways) they share the lower height; it fades out along the deck. */
function levelMajors(majors) {
  const FADE = 0.05, REACH = 16, grid = new Grid(20);
  for (const d of majors) for (const p of d.pts) grid.insert({ p, d }, p.x, p.z, p.x, p.z);
  // Per sample, the closest sample of every other deck beside it.
  const beside = new Map(majors.map((d) => [d, d.pts.map((p) => {
    const by = new Map();
    for (const o of grid.near(p.x, p.z, REACH)) {
      if (o.d === d || o.d.profile !== d.profile) continue;
      const e = Math.hypot(o.p.x - p.x, o.p.z - p.z);
      if (e < d.hw + o.d.hw + 2 && !(by.get(o.d)?.e <= e)) by.set(o.d, { e, p: o.p });
    }
    return [...by.values()];
  })]));
  for (let pass = 0; pass < 4; pass++) for (const d of majors) {
    const { pts } = d, cut = pts.map((p, i) => {
      let c = 0;
      for (const o of beside.get(d)[i]) if (p.h - o.p.h > c && p.h - o.p.h < 3) c = p.h - o.p.h;
      return c;
    });
    for (let i = 1; i < pts.length; i++) cut[i] = Math.max(cut[i], cut[i - 1] - (pts[i].s - pts[i - 1].s) * FADE);
    for (let i = pts.length - 2; i >= 0; i--) cut[i] = Math.max(cut[i], cut[i + 1] - (pts[i + 1].s - pts[i].s) * FADE);
    pts.forEach((p, i) => { p.h = Math.max(0, p.h - cut[i]); });
  }
}

/** Smooths the profile and turns it into deck surface heights. */
function finishDeck(d) {
  const { pts } = d;
  // Over water never lower than a small bridge, which may be what this one runs into.
  for (const p of pts) p.h = Math.max(p.h, p.low);
  for (let pass = d.major ? 24 : 2; pass > 0; pass--) {
    let prev = pts[0].h, pb = pts[0].base;
    for (let i = 1; i < pts.length - 1; i++) {
      const h = pts[i].h, b = pts[i].base;
      pts[i].h = (prev + 2 * h + pts[i + 1].h) / 4;
      if (d.major || pts[i].wet) pts[i].base = (pb + 2 * b + pts[i + 1].base) / 4;
      prev = h; pb = b;
    }
  }
  for (const p of pts) p.up = p.wet || p.h > 0.05;
  // Keep dense samples only where the deck is; elsewhere the original vertices, like any other street.
  d.pts = pts.filter((p, i) => p.keep || p.up || pts[i - 1]?.up || pts[i + 1]?.up);
  d.pts.forEach((p, i, a) => {
    const q = a[Math.max(0, i - 1)], r = a[Math.min(a.length - 1, i + 1)];
    const dx = r.x - q.x, dz = r.z - q.z, l = Math.hypot(dx, dz) || 1;
    p.nx = -dz / l; p.nz = dx / l;
    p.kerb = d.kerb * Math.min(1, p.h / 0.3); // level with the street at the ends
    p.y = p.base + p.h + d.lift + p.kerb;
  });
}

/** Where a raised railway on land runs into the track of a bridge over water, that track comes down from there gently. */
function carryOn(decks, end) {
  for (const d of decks) {
    const { land, rail, pts, lift } = d;
    if (land || !rail) continue;
    const at = pts.findIndex((p) => Math.hypot(p.x - end.x, p.z - end.z) < 0.3);
    if (at < 0) continue;
    d.raised = true;
    for (const step of [-1, 1]) {
      let y = end.y + lift;
      for (let i = at; pts[i]; i += step) {
        const p = pts[i], q = pts[i + step];
        if (p.y >= y && i !== at) break;
        p.h += Math.max(0, y - p.y); p.y = Math.max(p.y, y); p.up = p.h > 0.05 || p.wet;
        if (q) y -= 0.05 * Math.hypot(q.x - p.x, q.z - p.z);
        if (y <= p.base + lift && !p.wet) break;
      }
    }
  }
}

/** Ends of a river deck that join no other one, each with its direction towards the bridge. */
function openEnds(d, majors) {
  if (d.open) return d.open;
  const { xz } = d, n = xz.length;
  return (d.open = [true, false].flatMap((first) => {
    const x = xz[first ? 0 : n - 2], z = xz[first ? 1 : n - 1];
    if (majors.some((m) => m !== d && touches(m.xz, x, z))) return [];
    // Direction to the first vertex at least 60 m away: the last bend before the street doesn't count.
    let ux = 0, uz = 0;
    for (let k = 1; k < n / 2 && Math.hypot(ux, uz) < 60; k++) { const i = first ? 2 * k : n - 2 - 2 * k; ux = xz[i] - x; uz = xz[i + 1] - z; }
    const l = Math.hypot(ux, uz) || 1;
    return [{ first, x, z, ux: ux / l, uz: uz / l }];
  }));
}

function touches(xz, x, z) {
  for (let i = 0; i < xz.length - 2; i += 2) if (distSqToSegment(x, z, xz[i], xz[i + 1], xz[i + 2], xz[i + 3]) < 1) return true;
  return false;
}

const endsOn = (a, b) => touches(b, a[0], a[1]) || touches(b, a[a.length - 2], a[a.length - 1]);

/** Lamps stand on the ground, so none may poke up through a viaduct: those move out to the side of it, or go if that is under another one. */
function lampsOffDecks(lamps, deckAt) {
  const raised = (x, z) => { const d = deckAt(x, z, Infinity); return d?.piece.d.land && d.piece.a.h > 0.6 ? d.piece : null; };
  let moved = 0, out = 0;
  for (let i = 0; i < (lamps?.length ?? 0); i += 2) {
    let x = lamps[i] / 10, z = -lamps[i + 1] / 10;
    const q = raised(x, z);
    if (q) {
      const { a, d } = q, off = (x - a.x) * a.nx + (z - a.z) * a.nz, side = off < 0 ? -1 : 1, by = side * (d.hw + 1.4) - off;
      x += a.nx * by; z += a.nz * by; moved++;
      if (raised(x, z)) continue;
    }
    lamps[out++] = Math.round(x * 10); lamps[out++] = Math.round(-z * 10);
  }
  if (lamps) lamps.length = out;
  return moved;
}

/**
 * No lamp stands in the water: those mapped just outside a drawn deck move to its edge, those just off a quay move
 * ashore, and the rest (rows left over from demolished bridges) are dropped. Edits the shared data, before
 * furniture and night lights are built from it.
 */
function lampsOutOfWater(lamps, decks, shore, deckAt) {
  const REACH = 9, ASHORE = 8;
  const placed = [];
  let moved = 0, out = 0;
  for (let i = 0; i < (lamps?.length ?? 0); i += 2) {
    const x = lamps[i] / 10, z = -lamps[i + 1] / 10;
    if (!shore.maybeWater(x, z) || !shore.inWater(x, z) || deckAt(x, z)) { lamps[out++] = lamps[i]; lamps[out++] = lamps[i + 1]; continue; }
    let best = REACH, bx = 0, bz = 0;
    for (const d of decks) {
      if (d.rail || x < d.box[0] - 15 || x > d.box[2] + 15 || z < d.box[1] - 15 || z > d.box[3] + 15) continue;
      for (const { piece: q } of d.pts) {
        if (!q) continue;
        const { a, b } = q, dx = b.x - a.x, dz = b.z - a.z;
        const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
        const cx = a.x + t * dx, cz = a.z + t * dz, l = Math.hypot(x - cx, z - cz);
        const w = ((x - cx) * a.nx + (z - cz) * a.nz > 0 ? q.l : q.r) - 0.35; // just inside the railing
        if (l - w < best) { best = l - w; bx = cx + ((x - cx) * w) / l; bz = cz + ((z - cz) * w) / l; }
      }
    }
    if (best === REACH) {
      best = ASHORE * ASHORE;
      for (const e of shore.edgesNear(x, z, ASHORE)) {
        const d2 = distSqToSegment(x, z, e.ax, e.az, e.bx, e.bz);
        if (d2 >= best) continue;
        const dx = e.bx - e.ax, dz = e.bz - e.az, t = Math.max(0, Math.min(1, ((x - e.ax) * dx + (z - e.az) * dz) / (dx * dx + dz * dz || 1)));
        best = d2; bx = e.ax + t * dx + e.nx * 0.9; bz = e.az + t * dz + e.nz * 0.9;
      }
      if (best === ASHORE * ASHORE) continue;
    }
    if (placed.some((q) => Math.hypot(q[0] - bx, q[1] - bz) < 5)) continue; // two rows squeezed onto one edge
    placed.push([bx, bz]);
    lamps[out++] = Math.round(bx * 10); lamps[out++] = Math.round(-bz * 10); moved++;
  }
  if (lamps) lamps.length = out;
  return moved;
}

// ------------------------------------------------------------------ drawing

const C = {
  asphalt: '#4b4e53', paving: '#a8a194', cycle: '#5b5e63', plaza: '#b9b0a0', steel: '#3a3530', wood: '#8a7358',
  concrete: '#b4b3ac', granite: '#928c84', iron: '#39443f', white: '#e4e6e3', green: '#8fa39a', cast: '#cfd0ca', girder: '#5d6a6c', line: '#d9d9d2',
};

// Colours with a pattern; the number travels to stone() in the fourth byte of the vertex colour.
const ROAD = 1, PATH = 2, GRANITE = 3, CONCRETE = 4, WOOD = 5, COLUMN = 6, PAINT = 7, STEEL = 8;
const MADE_OF = { asphalt: ROAD, cycle: ROAD, paving: PATH, plaza: PATH, granite: GRANITE, concrete: CONCRETE, wood: WOOD, cast: COLUMN, iron: PAINT, white: PAINT, green: PAINT, girder: PAINT, steel: STEEL };

// Share of a pixel (w wide, at x) covered by stripes of width b, one every p. Exact, so nothing flickers far away.
const STRIPES = `float stripes(float x, float p, float b, float w) {
  w = max(w, 0.001);
  vec2 e = vec2(x - 0.5 * w, x + 0.5 * w), f = floor(e / p) * b + min(mod(e, p), vec2(b));
  return clamp((f.y - f.x) / w, 0.0, 1.0);
}`;
const IN_WORLD = (sh) => {
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt, vUp;')
    .replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 at = vec4(position, 1.0);
      #ifdef USE_INSTANCING
        at = instanceMatrix * at;
      #endif
      vAt = (modelMatrix * at).xyz; vUp = normal;`);
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vAt, vUp;\n${STRIPES}`);
};

/** Granite blocks, cast concrete, planks, and the same asphalt and paving as the streets (street-surfaces.js). */
function stoneMaterial(ctx) {
  const { THREE } = ctx;
  const real = ctx.quality === 'cinematic';
  const mat = new THREE[real ? 'MeshStandardMaterial' : 'MeshLambertMaterial']({ vertexColors: true, side: THREE.DoubleSide, name: 'bridge-stone' });
  const horizon = ctx.sky?.uniforms?.horizon ?? { value: new THREE.Vector3(0.7, 0.8, 0.9) };
  // The streets' texture is made after the bridges, and shaders are compiled feature by feature: hand it over later.
  const pattern = { value: new THREE.DataTexture(new Uint8Array([128, 128, 200, 255]), 1, 1) };
  pattern.value.needsUpdate = true;
  let waiting = true;
  ctx.onUpdate(() => {
    if (!waiting) return;
    waiting = false;
    pattern.value = ctx.scene.getObjectByName('roads')?.material.userData.maps?.[0] ?? pattern.value;
  });
  mat.onBeforeCompile = (sh) => {
    IN_WORLD(sh);
    sh.uniforms.pattern = pattern; sh.uniforms.horizon = horizon;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D pattern;
      uniform vec3 horizon;
      float dice(vec2 p) { p = fract(p * vec2(0.1234, 0.3457)); p += dot(p, p + 34.345); return fract(p.x * p.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float rough = 0.9, metal = 0.0;
      {
        int kind = int(vColor.a * 10.2 + 0.5);
        diffuseColor.a = 1.0;
        vec3 n = normalize(vUp);
        bool level = abs(n.y) > 0.9;
        vec2 along = level ? n.xz : vec2(-n.z, n.x);
        along = dot(along, along) > 0.001 ? normalize(along) : vec2(1.0, 0.0);
        float u = kind == ${COLUMN} ? 0.0 : dot(vAt.xz, along), v = level ? dot(vAt.xz, vec2(-along.y, along.x)) : vAt.y;
        float wu = fwidth(u), wv = fwidth(v);
        vec2 spot = level ? vAt.xz : vec2(kind == ${COLUMN} ? vAt.x + vAt.z : u, v);
        vec3 detail = texture2D(pattern, spot * 0.4167).rgb;
        float tone = textureLod(pattern, spot * 0.025, 0.0).g, damp = textureLod(pattern, vec2(spot.x * 0.13, 0.3), 0.0).g;
        if (kind == ${ROAD}) diffuseColor.rgb *= vec3(1.85, 1.68, 1.42) * (0.62 + 0.76 * detail.r) * (0.72 + 0.56 * tone);
        else if (kind == ${PATH}) diffuseColor.rgb *= (vColor.r > 0.44 ? 0.45 + 0.75 * detail.b : 0.7 + 0.6 * detail.r) * (0.8 + 0.4 * tone);
        else if (kind == ${GRANITE}) {
          // Courses of blocks, each row shifted; on top, one row of long slabs.
          float row = level ? 0.0 : floor(v / 0.42), size = level ? 1.7 : 1.25;
          float x = u + row * 0.47 + 0.3 * dice(vec2(row, 7.0));
          float joint = max(stripes(x, size, 0.018, wu), level ? 0.0 : stripes(v, 0.42, 0.016, wv));
          diffuseColor.rgb *= (0.8 + 0.42 * dice(vec2(floor(x / size), row))) * (0.72 + 0.56 * detail.r) * (0.85 + 0.3 * tone);
          diffuseColor.rgb *= 1.0 - 0.6 * joint;
          rough = (level ? 0.5 : 0.7) + 0.3 * detail.r + 0.2 * joint; // on top, polished by feet and ropes
        } else if (kind == ${WOOD}) {
          float x = level ? u : v;
          diffuseColor.rgb *= (0.75 + 0.45 * dice(vec2(floor(x / 0.16), 3.0))) * (0.85 + 0.3 * detail.r) * (1.0 - 0.7 * stripes(x, 0.16, 0.012, level ? wu : wv));
          rough = 0.75;
        } else if (kind == ${PAINT}) {
          // Welded plates, chalky where the weather gets at them, with dirt running down from the seams.
          float seam = stripes(level ? u : v, 3.0, 0.02, level ? wu : wv);
          float run = level ? 0.0 : smoothstep(0.5, 0.85, textureLod(pattern, vec2(spot.x * 0.23, v * 0.015), 0.0).g);
          diffuseColor.rgb *= (0.86 + 0.28 * tone) * (1.0 - 0.3 * seam) * mix(vec3(1.0), vec3(0.8, 0.74, 0.66), run);
          rough = 0.3 + 0.35 * tone + 0.2 * run;
        } else if (kind == ${STEEL}) {
          rough = 0.62; metal = 0.6; // worn by the wheels, with dirt in the groove
        } else if (kind >= ${CONCRETE}) {
          // Joints of the formwork, and dark runs below the edges where rain comes down.
          float joint = kind == ${COLUMN} ? stripes(v, 1.5, 0.015, wv) : stripes(u, 4.0, 0.02, wu);
          float run = level ? 0.0 : smoothstep(0.45, 0.8, textureLod(pattern, vec2(spot.x * 0.19, v * 0.012), 0.0).g);
          diffuseColor.rgb *= (0.8 + 0.4 * tone) * (0.9 + 0.2 * detail.r) * (1.0 - 0.28 * run) * (1.0 - 0.4 * joint);
        }
        // Weed and wet stone at the waterline.
        if (kind >= ${GRANITE} && kind < ${PAINT} && !level && vAt.y < 1.1) {
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.62, 0.62, 0.58), 1.0 - smoothstep(0.35, 0.6 + 0.4 * damp, vAt.y));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.028, 0.036, 0.018), 0.85 * (1.0 - smoothstep(0.08, 0.2 + 0.25 * damp, vAt.y)));
          rough = mix(rough, 0.16, 1.0 - smoothstep(0.3, 0.5 + 0.4 * damp, vAt.y)); // still wet from the last wave
        }
      }`);
    sh.fragmentShader = real ? sh.fragmentShader
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(rough, 0.1, 1.0);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = metal; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.56, 0.55, 0.53), metal);')
      // Standard: a sketch of the same, the low sky caught at a slant by paint, rails and wet stone.
      : sh.fragmentShader.replace('#include <opaque_fragment>', `if (rough < 0.7) {
          float slant = 1.0 - abs(dot(normalize(vViewPosition), normal));
          outgoingLight += horizon * horizon * (0.7 - rough) * (0.05 + 0.75 * slant * slant * slant * slant);
        }
        #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'bridge-stone';
  return mat;
}

/** Upright bars between the rails, drawn on one quad per section. */
function barsMaterial(ctx) {
  const { THREE } = ctx;
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, depthWrite: false, name: 'bridge-bars' });
  mat.onBeforeCompile = (sh) => {
    IN_WORLD(sh);
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `{
        float u = dot(vAt.xz, normalize(vec2(-vUp.z, vUp.x)));
        // Round bars look equally thick from every side, so at a slant they close up.
        float slant = max(abs(dot(normalize(vViewPosition), normalize(vNormal))), 0.05);
        diffuseColor.a = stripes(u, 0.12, min(0.12, 0.018 / slant), fwidth(u));
      }
      #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'bridge-bars';
  return mat;
}

/** Flat-shaded quads in compact, growing buffers: float positions, byte normals and colours, shared corners. */
class Soup {
  constructor(THREE) {
    this.THREE = THREE; this.n = 0; this.rgb = {}; this.kind = {};
    this.pos = new Float32Array(12 * 4096); this.nor = new Int8Array(16 * 4096); this.col = new Uint8Array(16 * 4096);
    for (const k in C) { const c = new THREE.Color(C[k]); this.rgb[k] = [c.r, c.g, c.b].map((v) => Math.round(v * 255)); this.kind[k] = (MADE_OF[k] ?? 0) * 25; }
  }
  quad(ax, ay, az, bx, by, bz, cx, cy, cz, dx, dy, dz, colour) {
    let i = this.n * 12, j = this.n * 16;
    if (i === this.pos.length) for (const k of ['pos', 'nor', 'col']) { const o = this[k]; (this[k] = new o.constructor(o.length * 2)).set(o); }
    const p = this.pos;
    p[i++] = ax; p[i++] = ay; p[i++] = az; p[i++] = bx; p[i++] = by; p[i++] = bz;
    p[i++] = cx; p[i++] = cy; p[i++] = cz; p[i++] = dx; p[i++] = dy; p[i] = dz;
    // Normal from the diagonals.
    const ux = cx - ax, uy = cy - ay, uz = cz - az, vx = dx - bx, vy = dy - by, vz = dz - bz;
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const s = 127 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1), [r, g, b] = this.rgb[colour], kind = this.kind[colour];
    nx *= s; ny *= s; nz *= s;
    if (kind >= GRANITE * 25 && kind < PAINT * 25 && Math.abs(ny) > 115) { // level faces lean 5 degrees along a-b, which tells the shader where joints go
      const ex = bx - ax, ez = bz - az, k = 12 / (Math.hypot(ex, ez) || 1);
      nx = ex * k; nz = ez * k;
    }
    for (let k = 0; k < 4; k++, j += 4) {
      this.nor[j] = nx; this.nor[j + 1] = ny; this.nor[j + 2] = nz;
      this.col[j] = r; this.col[j + 1] = g; this.col[j + 2] = b; this.col[j + 3] = kind;
    }
    this.n++;
  }
  /** Upward-facing strip piece between deck samples a and b, from lateral offset l (left) to r. */
  strip(a, b, l, r, y, colour) {
    this.quad(a.x + a.nx * l, a.y + y, a.z + a.nz * l, b.x + b.nx * l, b.y + y, b.z + b.nz * l,
      b.x + b.nx * r, b.y + y, b.z + b.nz * r, a.x + a.nx * r, a.y + y, a.z + a.nz * r, colour);
  }
  /** Vertical strip at lateral offset o, y0..y1 relative to the deck. */
  wall(a, b, o, y0, y1, colour) {
    const ax = a.x + a.nx * o, az = a.z + a.nz * o, bx = b.x + b.nx * o, bz = b.z + b.nz * o;
    this.quad(ax, a.y + y0, az, bx, b.y + y0, bz, bx, b.y + y1, bz, ax, a.y + y1, az, colour);
  }
  /** Tapered box beam from p to q ([x,y,z]) with half-thickness w0 / w1. */
  beam(p, q, w0, w1, colour) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d) || 1;
    const vert = Math.abs(d[1]) / l > 0.95;
    let u = vert ? [1, 0, 0] : [-d[2], 0, d[0]];
    const ul = Math.hypot(...u); u = u.map((v) => v / ul);
    const v = [(d[1] * u[2] - d[2] * u[1]) / l, (d[2] * u[0] - d[0] * u[2]) / l, (d[0] * u[1] - d[1] * u[0]) / l];
    const c = (o, w, i) => { const [s, t] = [[1, 1], [1, -1], [-1, -1], [-1, 1]][i % 4]; return [0, 1, 2].map((k) => o[k] + (u[k] * s + v[k] * t) * w); };
    for (let i = 0; i < 4; i++) this.quad(...c(p, w0, i), ...c(p, w0, i + 1), ...c(q, w1, i + 1), ...c(q, w1, i), colour);
    this.quad(...c(q, w1, 0), ...c(q, w1, 1), ...c(q, w1, 2), ...c(q, w1, 3), colour);
  }
  geometry() {
    const { THREE, n } = this, g = new THREE.BufferGeometry(), index = new Uint32Array(n * 6);
    for (let q = 0, i = 0, v = 0; q < n; q++, v += 4) {
      index[i++] = v; index[i++] = v + 1; index[i++] = v + 2; index[i++] = v; index[i++] = v + 2; index[i++] = v + 3;
    }
    g.setAttribute('position', new THREE.BufferAttribute(this.pos.subarray(0, n * 12), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nor.subarray(0, n * 16), 4, true));
    g.setAttribute('color', new THREE.BufferAttribute(this.col.subarray(0, n * 16), 4, true));
    g.setIndex(new THREE.BufferAttribute(index, 1));
    return g;
  }
}

/** Railing across the end of a footbridge that stops high up, at a corner or at the head of stairs. */
function closeEnds(d, structure, bars, deckAt) {
  for (const [p, q] of [[d.pts[0], d.pts[1]], [d.pts[d.pts.length - 1], d.pts[d.pts.length - 2]]]) {
    if (p.h < 0.6) continue;
    const l = Math.hypot(p.x - q.x, p.z - q.z) || 1, ux = (p.x - q.x) / l, uz = (p.z - q.z) / l, w = d.hw + 0.4;
    const x = p.x + ux * w, z = p.z + uz * w;
    if (deckAt(x, z, p.y + 1, d) || deckAt(x - ux * w * 0.6, z - uz * w * 0.6, p.y + 1, d)) continue;
    const c = [p.x + uz * w, p.z - ux * w, p.x - uz * w, p.z + ux * w], at = (y0, y1, o, k) => o.quad(c[0], p.y + y0, c[1], c[2], p.y + y0, c[3], c[2], p.y + y1, c[3], c[0], p.y + y1, c[1], k);
    at(0.24, 1, bars, 'iron'); at(0.19, 0.24, structure, 'iron'); at(1, 1.05, structure, 'iron'); at(-0.45, 0.12, structure, 'concrete');
  }
}

/** True where the edge of a footbridge runs onto another one, so that no wall or railing belongs there. */
function joined(a, b, o, d, deckAt) {
  for (const t of [0.15, 0.5, 0.85]) {
    const y = a.y + (b.y - a.y) * t, n = deckAt(a.x + (b.x - a.x) * t + a.nx * o, a.z + (b.z - a.z) * t + a.nz * o, y + 1, d);
    if (n && Math.abs(n.y - y) < 0.6) return true;
  }
  return false;
}

/** Painted lines per class, as on the streets (street-details.js): offset from the middle, width, dash and gap in metres. */
const EDGE_LINE = (off) => [{ off: -off, w: 0.2, dash: 0 }, { off, w: 0.2, dash: 0 }], MIDDLE = { off: 0, w: 0.12, dash: 3, gap: 9 };
const LINES = {
  motorway: [{ ...MIDDLE, off: -1.8 }, { ...MIDDLE, off: 1.8 }, ...EDGE_LINE(5.4)], trunk: [MIDDLE, ...EDGE_LINE(4.4)],
  primary: [MIDDLE], secondary: [MIDDLE], tertiary: [MIDDLE],
};
function drawLines(d, lines, deckAt) {
  const UP = 0.025, { pts } = d;
  if (d.rail) return;
  for (const { off, w, dash, gap } of LINES[d.s.c] ?? []) for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], l = b.s - a.s;
    if (!a.piece || l < 0.1) continue;
    const at = (t) => ({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, y: a.y + (b.y - a.y) * t, nx: a.nx + (b.nx - a.nx) * t, nz: a.nz + (b.nz - a.nz) * t });
    const m = at(0.5), other = a.piece.shared && deckAt(m.x + m.nx * off, m.z + m.nz * off, m.y, d);
    if (other && Math.abs(other.y - m.y) < 0.6) continue; // lanes run together
    if (!dash) { lines.strip(a, b, off + w / 2, off - w / 2, UP, 'line'); continue; }
    for (let k = Math.floor(a.s / (dash + gap)); k * (dash + gap) < b.s; k++) {
      const from = Math.max(a.s, k * (dash + gap)), to = Math.min(b.s, k * (dash + gap) + dash);
      if (to - from > 0.05) lines.strip(at((from - a.s) / l), at((to - a.s) / l), off + w / 2, off - w / 2, UP, 'line');
    }
  }
}

function drawDeck(d, surface, structure, bars, posts, ctx, deckAt) {
  const { pts, hw, s, major, rail } = d;
  const pier = d.profile === PIER;
  const colour = pier ? 'wood' : s.c === 'cycleway' ? 'cycle' : s.c === 'pedestrian' ? 'plaza' : PATHS.has(s.c) ? 'paving' : 'asphalt';
  const thick = major ? 1.3 : pier ? 0.3 : 0.45;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], q = a.piece;
    if (rail) for (const o of [-0.72, 0.72]) surface.strip(a, b, o + 0.06, o - 0.06, 0.13, 'steel');
    else surface.strip(a, b, hw, -hw, 0, colour);
    if (!q) continue;
    const body = pier ? 'wood' : major || d.land ? 'concrete' : 'granite';
    // Just below every surface, so neighbouring decks never z-fight with the filler between them.
    const top = -0.03 - d.lift * 0.5 - Math.max(a.kerb, b.kerb);
    structure.strip(a, b, q.l, -q.r, top, rail ? (d.land ? 'concrete' : 'asphalt') : major || pier ? body : colour);
    if (a.h > 1 || b.h > 1) structure.strip(a, b, q.l, -q.r, -thick, body);
    for (const [side, gap, w] of [[1, q.gapL, q.l], [-1, q.gapR, q.r]]) {
      if (gap !== null) continue;
      const o = side * w, h = Math.min(a.h, b.h);
      if (d.land && q.shared && joined(a, b, o, d, deckAt)) continue;
      // Low ramps are solid down to the ground; high decks show their edge beam only.
      const solid = !a.wet && !b.wet && h < 2.5;
      structure.wall(a, b, o, solid ? -Math.max(a.h, b.h) - 0.6 : -thick, 0.12, body);
      structure.strip(a, b, o, o - side * 0.3, 0.12, body);
      if (!(a.wet || b.wet || h > 0.6)) continue;
      const r = o - side * 0.15, iron = major ? 'white' : pier ? 'wood' : 'iron';
      for (const y of pier ? [1] : [0.24, 1.05]) structure.wall(a, b, r, y - 0.05, y, iron);
      if (!pier) bars.wall(a, b, r, 0.24, 1, iron);
      structure.strip(a, b, r + 0.05, r - 0.05, pier ? 1 : 1.05, iron);
      posts.push(a.x + a.nx * r, a.y, a.z + a.nz * r, 1);
      if (!pts[i + 1].piece) posts.push(b.x + b.nx * r, b.y, b.z + b.nz * r, 1);
      const near = deckAt((a.x + b.x) / 2 + a.nx * (o + side), (a.z + b.z) / 2 + a.nz * (o + side), a.y + 2, d);
      if (major && !(near && Math.abs(near.y - a.y) < HEADROOM)) {
        // Keeps riders on the ramp; whoever is on a deck above or below passes (see the pass rule).
        const e = o + side * 1.2;
        ctx.addCollider(Float64Array.of(a.x + a.nx * o, a.z + a.nz * o, b.x + b.nx * o, b.z + b.nz * o, b.x + b.nx * e, b.z + b.nz * e, a.x + a.nx * e, a.z + a.nz * e),
          'railing', Math.min(a.y, b.y));
      }
    }
  }
}

/** Cluster parallel river decks into bridges with a common axis. */
function groupMajors(majors) {
  const groups = [];
  for (const d of [...majors].sort((a, b) => b.wet - a.wet)) {
    const wet = d.pts.filter((p) => p.wet), a = wet[0], b = wet[wet.length - 1];
    const cx = (a.x + b.x) / 2, cz = (a.z + b.z) / 2;
    let g = groups.find((g) => Math.hypot(g.cx - cx, g.cz - cz) < 45);
    if (!g) {
      const l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
      groups.push((g = { cx, cz, ux: (b.x - a.x) / l, uz: (b.z - a.z) / l, decks: [], name: '', high: d.profile === HIGH }));
    }
    g.decks.push(d);
    if (d.s.n) g.name += `${d.s.n};`;
  }
  for (const g of groups) {
    // Along-axis u and across-axis v of the over-water part, and the deck height as a function of u.
    g.uv = (p) => [(p.x - g.cx) * g.ux + (p.z - g.cz) * g.uz, -(p.x - g.cx) * g.uz + (p.z - g.cz) * g.ux];
    g.at = (u, v) => [g.cx + g.ux * u - g.uz * v, g.cz + g.uz * u + g.ux * v];
    g.v0 = g.v1 = g.u0 = g.u1 = 0;
    for (const d of g.decks) for (const p of d.pts) if (p.wet) {
      const [u, v] = g.uv(p);
      g.u0 = Math.min(g.u0, u); g.u1 = Math.max(g.u1, u); g.v0 = Math.min(g.v0, v - d.hw); g.v1 = Math.max(g.v1, v + d.hw);
    }
    g.deckY = (u) => {
      let best = null, bd = Infinity;
      for (const p of g.decks[0].pts) { const e = Math.abs(g.uv(p)[0] - u); if (e < bd) { bd = e; best = p; } }
      return best.y;
    };
  }
  return groups;
}

function supports(g, structure, columns, ground, segments, boxes, owned) {
  const SPACING = g.high ? 60 : 36, found = [];
  for (const d of g.decks) for (let i = 1; i < d.pts.length; i++) {
    const a = d.pts[i - 1], b = d.pts[i];
    if (b.h < 3) continue;
    const ua = g.uv(a)[0], ub = g.uv(b)[0];
    if (Math.floor(ua / SPACING) === Math.floor(ub / SPACING)) continue;
    if (g.high && b.wet) continue; // the suspension cables carry the main span
    if (g.lift && Math.abs(ub - (g.u0 + g.u1) / 2) < LIFT_HALF) continue; // ships pass here
    for (const o of d.hw > 2.5 ? [-0.6, 0.6] : [0]) found.push({ x: b.x + b.nx * d.hw * o, z: b.z + b.nz * d.hw * o, y: b.y, wet: b.wet, b, reach: o && d.hw * Math.sign(o) * 0.85 });
  }
  // Not in the middle of a street that passes below.
  const land = found.filter((c) => !c.wet);
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const c of land) { x0 = Math.min(x0, c.x); x1 = Math.max(x1, c.x); z0 = Math.min(z0, c.z); z1 = Math.max(z1, c.z); }
  const M = 20; // more than half of any street
  x0 -= M; x1 += M; z0 -= M; z1 += M;
  for (let si = 0, b = 0; land.length && si < segments.length; si++, b += 4) {
    if (boxes[b] > x1 || boxes[b + 1] > z1 || boxes[b + 2] < x0 || boxes[b + 3] < z0) continue;
    const s = segments[si];
    if (s.t !== 'road' || s.tu || owned.has(s)) continue;
    const p = s.p, r = (ROAD_WIDTH[s.c] ?? 4) / 2 + 0.8;
    if (Math.hypot(p[0] / 10 - g.cx, -p[1] / 10 - g.cz) > 900) continue;
    for (let i = 0; i < p.length - 2; i += 2) for (const c of land)
      if (!c.off && distSqToSegment(c.x, c.z, p[i] / 10, -p[i + 1] / 10, p[i + 2] / 10, -p[i + 3] / 10) < r * r) c.off = true;
  }
  for (const c of found) {
    if (c.off) continue;
    const y0 = (c.wet ? 0 : ground(c.x, c.z)) - 1;
    columns.push(c.x, y0, c.z, c.y - 1.2 - y0);
    // Half of the crosshead that carries the deck, from the middle out over this column.
    const { b, reach } = c;
    if (reach) structure.beam([b.x, b.y - 1.85, b.z], [b.x + b.nx * reach, b.y - 1.75, b.z + b.nz * reach], 0.65, 0.5, 'concrete');
  }
}

/** Columns with a crosshead under bridges on land, moved along where a street is in the way: one under a path, a pair under a road. */
function landSupports(decks, structure, columns, free) {
  const taken = new Grid(20);
  for (const d of decks) {
    const wide = d.hw > 2.5, apart = wide ? 22 : 14, feet = wide ? [-0.55, 0.55] : [0], w = d.hw * 0.85;
    for (const { x, z, y, base, h, nx, nz } of d.pts) {
      if (h < 2.6 || taken.near(x, z, apart).some((c) => c.hw === d.hw && Math.hypot(c.x - x, c.z - z) < apart)) continue;
      const at = feet.map((f) => [x + nx * d.hw * f, z + nz * d.hw * f]);
      if (!at.every(([cx, cz]) => free(cx, cz, 1.1))) continue;
      taken.insert({ x, z, hw: d.hw }, x, z, x, z);
      for (const [cx, cz] of at) columns.push(cx, base - 0.8, cz, y - base);
      for (const e of [-w, w]) structure.beam([x, y - 0.75, z], [x + nx * e, y - 0.62, z + nz * e], wide ? 0.5 : 0.32, wide ? 0.35 : 0.18, 'concrete');
    }
  }
}

const LIFT_HALF = 17; // m from the middle of Hisingsbron's lifting span to its towers

/** Hisingsbron: a lift bridge with four slender towers around the middle span. */
function liftTowers(g, structure) {
  const mid = (g.u0 + g.u1) / 2, HALF = LIFT_HALF, RISE = 30;
  for (const end of [-1, 1]) for (const side of [-1, 1]) {
    const u = mid + end * HALF, v = side < 0 ? g.v0 - 2.2 : g.v1 + 2.2, y = g.deckY(u) + RISE, [x, z] = g.at(u, v);
    // A shaft with cut-off corners, in the bridge's own directions.
    const ring = (h, r) => Array.from({ length: 8 }, (_, i) => {
      const [p, q] = [[1, 0.55], [0.55, 1], [-0.55, 1], [-1, 0.55], [-1, -0.55], [-0.55, -1], [0.55, -1], [1, -0.55]][i];
      const [cx, cz] = g.at(u + p * r, v + q * r);
      return [cx, h, cz];
    });
    const shaft = (h0, r0, h1, r1, colour) => {
      const a = ring(h0, r0), b = ring(h1, r1);
      for (let i = 0; i < 8; i++) { const k = (i + 1) % 8; structure.quad(...a[k], ...a[i], ...b[i], ...b[k], colour); }
      structure.quad(...b[0], ...b[2], ...b[4], ...b[6], colour);
      for (const i of [0, 2, 4, 6]) structure.quad(...b[i], ...b[i + 1], ...b[(i + 2) % 8], ...b[(i + 2) % 8], colour);
    };
    structure.beam([x, -1, z], [x, 1.6, z], 3, 2.6, 'concrete');
    shaft(1.6, 1.75, y - 2.2, 1.15, 'cast');
    shaft(y - 2.2, 0.95, y - 1.8, 0.95, 'girder'); // a shadow gap below the head with the rope wheels
    shaft(y - 1.8, 1.35, y, 1.3, 'cast');
    // The groove in which the span travels, on the side that faces it.
    const face = (h, w) => { const r = 1.75 + (h - 1.6) / (y - 3.8) * -0.6, d = -end * (r + 0.02); return [g.at(u + d, v - w), g.at(u + d, v + w), h]; };
    const [a0, a1, h0] = face(g.deckY(u) - 2, 0.4), [b0, b1, h1] = face(y - 3, 0.4);
    structure.quad(a0[0], h0, a0[1], a1[0], h0, a1[1], b1[0], h1, b1[1], b0[0], h1, b0[1], 'girder');
  }
  // The steel girders of the lifting span, deeper than the concrete deck on both sides of it.
  for (const v of [g.v0 + 0.8, (g.v0 + g.v1) / 2, g.v1 - 0.8]) {
    const [ax, az] = g.at(mid - HALF, v), [bx, bz] = g.at(mid + HALF, v);
    structure.beam([ax, g.deckY(mid - HALF) - 2.1, az], [bx, g.deckY(mid + HALF) - 2.1, bz], 0.85, 0.85, 'girder');
  }
}

/** Älvsborgsbron: two portal towers, main cables and hangers. */
function suspension(g, structure, at) {
  const TOP = 62, SAG = 5, BACK = 150;
  const u0 = at.length ? Math.min(...at) : g.u0, u1 = at.length > 1 ? Math.max(...at) : g.u1, edges = [g.v0 - 1.6, g.v1 + 1.6];
  for (const u of [u0, u1]) {
    const y = g.deckY(u), legs = edges.map((v) => g.at(u, v));
    for (const [x, z] of legs) structure.beam([x, -1, z], [x, y + TOP, z], 2.2, 1.5, 'green');
    for (const h of [-3, TOP * 0.55, TOP - 2]) structure.beam([legs[0][0], y + h, legs[0][1]], [legs[1][0], y + h, legs[1][1]], 1.1, 1.1, 'green');
  }
  const y0 = g.deckY(u0) + TOP, y1 = g.deckY(u1) + TOP, low = g.deckY((u0 + u1) / 2) + SAG;
  const cable = (u) => {
    if (u < u0) return y0 + ((g.deckY(u0 - BACK) - y0) * (u0 - u)) / BACK;
    if (u > u1) return y1 + ((g.deckY(u1 + BACK) - y1) * (u - u1)) / BACK;
    const t = (2 * (u - u0)) / (u1 - u0) - 1;
    return low + (y0 + (y1 - y0) * (t + 1) / 2 - low) * t * t;
  };
  for (const v of edges) for (let u = u0 - BACK; u < u1 + BACK - 1; ) {
    const n = Math.min(u + 12, u < u0 ? u0 : u < u1 ? u1 : u1 + BACK);
    const [ax, az] = g.at(u, v), [bx, bz] = g.at(n, v);
    structure.beam([ax, cable(u), az], [bx, cable(n), bz], 0.28, 0.28, 'green');
    if (u > u0 && u < u1) structure.beam([ax, g.deckY(u) - 0.5, az], [ax, cable(u), az], 0.07, 0.07, 'green');
    u = n;
  }
}

/** The data has the towers as solid 107 m blocks across the roadway: flatten those, we draw real ones. */
function hideTowerBlocks(ctx, g) {
  const boxes = [], at = [];
  for (const b of ctx.buildings?.data ?? []) {
    if (b.h < 800) continue;
    const r = flatToXZArray(b.r[0]);
    const [u, v] = g.uv({ x: r[0], z: r[1] });
    if (Math.abs(v) > 40 || u < g.u0 - 150 || u > g.u1 + 150) continue;
    const xs = r.filter((_, i) => i % 2 === 0), zs = r.filter((_, i) => i % 2);
    at.push(u);
    boxes.push([Math.min(...xs) - 0.2, Math.max(...xs) + 0.2, Math.min(...zs) - 0.2, Math.max(...zs) + 0.2]);
  }
  // The buildings are still being made in a worker.
  if (boxes.length) ctx.background('bridge-towers', ctx.buildings.ready.then(() => ctx.buildings.group.traverse((m) => {
    const p = m.geometry?.attributes.position;
    if (!p || p.isInterleavedBufferAttribute || p.itemSize !== 3 || m.isInstancedMesh) return;
    const a = p.array;
    for (const [x0, x1, z0, z1] of boxes) for (let i = 0; i < a.length; i += 3)
      if (a[i] > x0 && a[i] < x1 && a[i + 2] > z0 && a[i + 2] < z1) { a[i + 1] = -5; p.needsUpdate = true; }
  })));
  return at;
}

/** Granite coping along the harbour, the moat and the canal, with mooring bollards in the harbour. */
function drawQuays(shore, structure, bollards, ground, deckAt) {
  const H = 0.35, IN = 0.12, OUT = 0.5;
  let run = 0;
  for (const e of shore.edges) {
    if (!e.p.quay || e.g > 4) continue;
    const l = Math.hypot(e.bx - e.ax, e.bz - e.az), n = Math.max(1, Math.round(l / 8));
    const dx = (e.bx - e.ax) / n, dz = (e.bz - e.az) / n, y = e.g + H;
    for (let k = 0; k < n; k++) {
      const ax = e.ax + dx * k, az = e.az + dz * k, bx = ax + dx, bz = az + dz;
      if (deckAt(ax, az) || deckAt(bx, bz) || deckAt((ax + bx) / 2, (az + bz) / 2)) continue;
      const { nx, nz } = e;
      const wx = -nx * IN, wz = -nz * IN, ox = nx * OUT, oz = nz * OUT;
      structure.quad(ax + wx, y, az + wz, bx + wx, y, bz + wz, bx + ox, y, bz + oz, ax + ox, y, az + oz, 'granite');
      structure.quad(ax + wx, -0.5, az + wz, bx + wx, -0.5, bz + wz, bx + wx, y, bz + wz, ax + wx, y, az + wz, 'granite');
      const ga = Math.min(e.g, ground(ax + ox, az + oz)) - 0.1, gb = Math.min(e.g, ground(bx + ox, bz + oz)) - 0.1;
      structure.quad(ax + ox, ga, az + oz, bx + ox, gb, bz + oz, bx + ox, y, bz + oz, ax + ox, y, az + oz, 'granite');
      run += l / n;
      if (e.p.harbour && run > 20) { run = 0; bollards.push(ax + nx * 0.2, y, az + nz * 0.2, 1); }
    }
  }
}

/** data: flat [x, y, z, heightScale, ...] */
function instances(ctx, group, name, geo, colour, data, stone = null) {
  const { THREE } = ctx, n = data.length / 4;
  if (!n) return;
  if (stone) {
    const { r, g, b } = new THREE.Color(colour), col = new Float32Array(geo.attributes.position.count * 4);
    for (let i = 0; i < col.length; i += 4) col.set([r, g, b, (COLUMN * 25) / 255], i);
    geo.setAttribute('color', new THREE.BufferAttribute(col, 4));
  }
  const im = new THREE.InstancedMesh(geo, stone ?? (ctx.quality === 'cinematic' ? new THREE.MeshStandardMaterial({ color: colour, roughness: 0.45, name }) : new THREE.MeshLambertMaterial({ color: colour, name })), n);
  const m = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    m.makeScale(1, data[4 * i + 3], 1).setPosition(data[4 * i], data[4 * i + 1], data[4 * i + 2]);
    im.setMatrixAt(i, m);
  }
  im.name = name; im.castShadow = name === 'bridge-columns'; // thin posts are not worth a shadow pass
  group.add(im);
}
