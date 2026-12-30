// Open roofs: petrol stations, carports, platform roofs and shelters stand on posts, so the bike rides under them.
// In the building data they are footprints like any other and would be extruded into closed boxes.
import { distSqToSegment, flatToXZArray, pointInRing, ringBounds } from '../core/geo.js';
import { Grid } from '../core/spatial.js';
import { alsoWalked } from '../core/road-width.js';
import { OPEN_CLASSES } from '../core/passage-search.js';
import { clearLens } from '../core/lens-fade.js';
import { LOOK, canopyLook } from '../core/canopy-look.js';
import { barrelRoof, isBarrel } from './trams/barrel-roof.js';
import { doorways } from './elbow-room.js';
import { crownFaces, crownOf } from '../buildings/crowned-roof.js';

const BESIDE = 3.6; // m from the middle of the track to that of a shelter on its platform
const THICK = 0.28, POST = 0.09, SPAN = 7;
const THIN = 0.2, SLIM = 0.06; // the same for small roofs
const SMALL = 12;       // m; roofs no longer than this make way for the camera, larger ones are a ceiling over it
const EVER = -1e5;      // half size of a roof that never does
// Roofs of four corners that are panes of glass between steel bars, with their height over the ground in m: the one between a school's houses by Skånegatan (base map, aerial photo of 2025).
const GLAZED = [[1131, 444, 5.3]];
const TRAM = 1.5, STEP = 0.4, ASIDE = 3.2; // m from the middle of a track that stay free of posts (a tram is 2.65 m wide); how far one that is in the way moves at a time, and at most
const WALK = new Set(['footway', 'path', 'pedestrian', 'steps']);

const PARTS = { position: 3, normal: 3, color: 3, aFoot: 4, look: 3 }; // numbers per corner; aFoot = which roof, see lens-fade.js; look: see canopy-look.js

export default {
  name: 'canopies',
  order: 9.5, // after the landmarks took their buildings, before the rest is extruded
  async init(ctx) {
    const [{ buildings }, { segments }] = await Promise.all([ctx.load('buildings'), ctx.load('roads')]);
    const list = [];
    for (const b of buildings) if (OPEN_CLASSES.has(b.c)) { b.open = true; list.push(b); } // buildings.js and passages.js skip these
    // Solid while the city is being furnished, so nobody puts a tree or a kiosk under a roof; open once you can play.
    const spotsClearOf = goodSpots(ctx, segments);
    for (const b of list) ctx.addCollider(flatToXZArray(b.r[0]), 'canopy', b);
    ctx.addPassRule((x, z, c) => c.kind === 'canopy' && ctx.mode !== 'loading');
    ctx.addPassRule((x, z, c) => c.kind === 'screen' && c.data != null && ctx.mode === 'ride' && ctx.player.position.y < c.data - 1.5); // below the viaduct
    ctx.stats.canopies = list.length;
    const material = canopyLook(ctx, new ctx.THREE.MeshLambertMaterial({ vertexColors: true })); // photos are asked for before the first frame
    // Posts keep off the streets, which are registered later: build when the first frame starts.
    let built = false;
    ctx.onUpdate(() => { if (!built) { built = true; build(ctx, list, material, spotsClearOf(ctx.buildings?.entrances)); } });
    /** More of them, on ground that comes later: eastern-estates.js, which says how high it is and where the doors of the houses there are. */
    ctx.addCanopies = (more, heightAt, entrances) => build(ctx, more, canopyLook(ctx, new ctx.THREE.MeshLambertMaterial({ vertexColors: true })), spotsClearOf(entrances), heightAt);
  },
};

/** What a post keeps out of, for those near these doors ([x, z, ...]). hidden(x, z): deep in a house, which carries the roof there. bad(x, z, w): on a track in use, before a door or in the water. */
function goodSpots(ctx, segments) {
  const tracks = new Grid(16);
  for (const s of segments) if (s.t === 'rail' && !s.tu && !(s.lv < 0) && (s.c === 'tram' || s.c === 'standard_gauge')) for (let i = 0, p = s.p; i + 3 < p.length; i += 2) {
    const [ax, az, bx, bz] = [p[i] / 10, -p[i + 1] / 10, p[i + 2] / 10, -p[i + 3] / 10];
    tracks.insert([ax, az, bx, bz, s], Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz));
  }
  const deepIn = (kind, x, z) => [[0, 0], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]].every(([a, b]) => ctx.blockedAt(x + a, z + b)?.kind === kind);
  const onTrack = (x, z, w) => tracks.near(x, z, TRAM + w).some(([ax, az, bx, bz, s]) => distSqToSegment(x, z, ax, az, bx, bz) < (TRAM + w) ** 2 && !(ctx.bridges?.heightOn(s, x, z) > ctx.heightAt(x, z) + 1)); // or the track is on a bridge above
  return (entrances = []) => { // none if the houses could not be built
    const inDoorway = doorways({ buildings: { entrances } }).next().value;
    return {
      hidden: (x, z) => deepIn('building', x, z),
      bad: (x, z, w) => onTrack(x, z, w) || inDoorway([x, z, x, z, w]) || deepIn('water', x, z),
    };
  };
}

function build(ctx, list, material, spots, onGround = (x, z) => ctx.heightAt(x, z)) {
  const { THREE } = ctx;
  const solid = new Tris(), glass = new Tris(), roofsAt = new Grid(20);
  ctx.addRoof((x, z) => roofsAt.at(x, z).find((q) => pointInRing(x, z, q.o)) ?? null); // the camera and landings keep out of them
  const c = (hex) => new THREE.Color(hex);
  const roofs = [c('#5d6469'), c('#6b7072'), c('#4f5a55'), c('#7a746a')], under = c('#c9c6bd'), steel = c('#4a4f53'), pane = c('#ffffff');
  // The colour in a sunlit aerial photo, darkened as in extrude.js but greyer: our own sun brightens it once more. Small shelters are too few pixels to read, other small roofs too unless they are plainly white
  // or somebody gave them the colour of their edge too.
  const topOf = (b, area) => {
    if (!b.rc) return felt;
    const { h, s, l } = c(b.rc).getHSL({}, THREE.SRGBColorSpace);
    if (area < 15 && !b.edge && (l < 0.8 || b.c === 'shelter')) return felt;
    return new THREE.Color().setHSL(h, Math.min(s, h > 0.5 && h < 0.75 ? 0.04 : 0.16), Math.min(l * 0.78, 0.6), THREE.SRGBColorSpace); // blue: the sky's, on grey sheet
  };
  const stains = [c('#766e62'), c('#6f4a30'), c('#4b4540')], ceiling = c('#a98f6c'), felt = c('#4c4d4e'); // timber: gone grey, oiled, tarred
  let high = false, heightAt = onGround; // of the roof in hand: a shelter close beside tracks on a viaduct stands up there, with the streets below it
  const onDeck = (x, z) => ctx.heightAt(x, z, Infinity);
  const raised = (b, o) => {
    if (b.c !== 'shelter' || !ctx.bridges?.trackAt) return false;
    const x = (o[0] + o[4]) / 2, z = (o[1] + o[5]) / 2;
    return ctx.bridges.trackAt('tram', x, z, BESIDE) > onGround(x, z) + 2;
  };
  let kerb = 0.3; // m of air between a post and a street
  const onStreet = (x, z, which = null) => {
    if (high) return false;
    const r = ctx.nearestRoad(x, z, 8, which);
    return !!r && r.dist < r.seg.width / 2 + kerb;
  };
  const pillars = [], aloft = []; // what a bike bumps into: aloft on a viaduct
  const driven = (s) => !WALK.has(s.cls) && !alsoWalked(s.way);
  list.forEach((b, bi) => {
    const rings = b.r.map(flatToXZArray), o = rings[0], n = o.length;
    high = raised(b, o); heightAt = high ? onDeck : onGround;
    let lo = Infinity, hi = -Infinity, area = 0;
    for (let i = 0; i < n; i += 2) {
      const y = heightAt(o[i], o[i + 1]), k = (i + 2) % n;
      lo = Math.min(lo, y); hi = Math.max(hi, y);
      area += (o[i] * o[k + 1] - o[k] * o[i + 1]) / 2;
    }
    const wind = Math.sign(area) || 1; area = Math.abs(area);
    if (isBarrel(b)) {
      solid.foot = [(o[0] + o[4]) / 2, (o[1] + o[5]) / 2, EVER, EVER];
      const q = barrelRoof(solid, b, { heightAt, free: (x, z) => !onStreet(x, z, driven) && (high || !spots.bad(x, z, 0.1)), frame: c('#484c4f'), sheet: c('#c4c4b8'), luck: 0.3 });
      const e = ringBounds(q.o);
      roofsAt.insert(q, e.minx, e.minz, e.maxx, e.maxz);
      (high ? aloft : pillars).push(...q.posts);
      return;
    }
    // Guessed heights are for houses; people-sized roofs are lower.
    const panes = n === 8 && GLAZED.find(([x, z]) => pointInRing(x, z, o));
    const tall = panes ? panes[2] : b.g && b.c !== 'roof' ? 2.7 : Math.max(2.6, Math.min(b.h / 10, 7));
    const y1 = Math.max(hi + 2.4, (lo + hi) / 2 + tall), y0 = y1 - (area < 80 ? THIN : THICK);
    const [xs, zs] = [0, 1].map((k) => Array.from(o).filter((_, i) => i % 2 === k));
    roofsAt.insert({ o, under: y0, top: y1, high }, Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs));

    const [mx, mz, hx, hz] = [xs, zs].map((v) => [(Math.min(...v) + Math.max(...v)) / 2, (Math.max(...v) - Math.min(...v)) / 2]).reduce((p, q) => [p[0], q[0], p[1], q[1]]);
    const small = Math.max(hx, hz) * 2 <= SMALL;
    solid.foot = glass.foot = small ? [mx, mz, hx, hz] : [mx, mz, EVER, EVER];

    // The sheets and joists underneath run across the roof, square to its longest side.
    let long = 0, ax = 1, az = 0;
    for (let i = 0; i < n; i += 2) {
      const k = (i + 2) % n, dx = o[k] - o[i], dz = o[k + 1] - o[i + 1], l = Math.hypot(dx, dz);
      if (l > long) { long = l; ax = dx / l; az = dz / l; }
    }
    // Carports and small roofs in the yards are carpentry, the rest is steel.
    const luck = Math.abs(Math.sin(bi * 12.9898 + 4.1) * 437.585) % 0.98, wood = !panes && (b.c === 'carport' || (b.c === 'roof' && area < 80));
    const stain = stains[bi % stains.length], painted = b.ceiling && c(b.ceiling), bar = painted ? c(b.edge) : wood ? stain : steel, barLook = (wood ? LOOK.timber : LOOK.steel) + luck;
    const flat = (kind) => (p) => [(p[0] - mx) * ax + (p[2] - mz) * az, (p[2] - mz) * ax - (p[0] - mx) * az, kind + luck];
    // Slab.
    const v2 = rings.map((r) => { const p = []; for (let i = 0; i < r.length; i += 2) p.push(new THREE.Vector2(r[i], r[i + 1])); return p; });
    const all = v2.flat(), col = b.edge ? c(b.edge) : wood ? stain : roofs[bi % roofs.length], top = topOf(b, area), crown = crownOf(o);
    if (crown) crownFaces(THREE, crown, o, y1, (t, up, what) => solid.tri(...t, up, { sheet: top, band: steel, light: pane }[what], flat(what === 'sheet' ? LOOK.felt : LOOK.fascia)));
    for (const [p, q, r] of THREE.ShapeUtils.triangulateShape(v2[0], v2.slice(1))) {
      const t = [all[p], all[q], all[r]];
      if (panes) { glass.tri(...t.map((v) => [v.x, y1, v.y]), [0, 1, 0], pane); continue; }
      if (!crown) solid.tri(...t.map((v) => [v.x, y1, v.y]), [0, 1, 0], top, flat(LOOK.felt));
      solid.tri(...t.map((v) => [v.x, y0, v.y]), [0, -1, 0], painted || (wood ? ceiling : under), flat(wood && !painted ? LOOK.boards : LOOK.sheet));
    }
    rings.forEach((r, ri) => {
      let a = 0;
      for (let i = 0; i < r.length; i += 2) { const k = (i + 2) % r.length; a += r[i] * r[k + 1] - r[k] * r[i + 1]; }
      const s = (Math.sign(a) || 1) * (ri ? -1 : 1);
      for (let i = 0; i < r.length; i += 2) {
        const k = (i + 2) % r.length, dx = r[k] - r[i], dz = r[k + 1] - r[i + 1], l = Math.hypot(dx, dz);
        if (l > 0.01) solid.quad([r[i], y0, r[i + 1]], [r[k], y0, r[k + 1]], [r[k], y1, r[k + 1]], [r[i], y1, r[i + 1]], [(dz / l) * s, 0, (-dx / l) * s], col,
          wood ? [[(y0 - y1) / 2, 0], [(y0 - y1) / 2, l], [(y1 - y0) / 2, l], [(y1 - y0) / 2, 0]] : [[0, y1 - y0], [l, y1 - y0], [l, 0], [0, 0]], (wood ? LOOK.timber : LOOK.fascia) + ((luck * (i + 3)) % 0.98));
      }
    });

    // A square bar with its edges taken off (not a thin one), standing; and one lying from p to q, h high and 2 w wide.
    const column = (x, z, w, low, high) => {
      const e = w * 0.72, ring = w < 0.03 ? [[w, -w], [w, w], [-w, w], [-w, -w]] : [[w, -e], [w, e], [e, w], [-e, w], [-w, e], [-w, -e], [-e, -w], [e, -w]];
      ring.forEach(([u0, v0], i) => {
        const [u1, v1] = ring[(i + 1) % ring.length], l = Math.hypot(u1 - u0, v1 - v0), n = [(v1 - v0) / l, 0, (u0 - u1) / l];
        solid.quad([x + u0, low, z + v0], [x + u1, low, z + v1], [x + u1, high, z + v1], [x + u0, high, z + v0], n, bar, [[-l / 2, 0], [l / 2, 0], [l / 2, high - low], [-l / 2, high - low]], barLook);
      });
    };
    const plate = (x, z, w, top) => {
      solid.quad([x - w, top, z - w], [x + w, top, z - w], [x + w, top, z + w], [x - w, top, z + w], [0, 1, 0], bar, [[-w, 0], [w, 0], [w, 0.3], [-w, 0.3]], barLook);
      for (const [ex, ez] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        const cx = x + ex * w, cz = z + ez * w, tx = -ez * w, tz = ex * w;
        solid.quad([cx - tx, top - 0.12, cz - tz], [cx + tx, top - 0.12, cz + tz], [cx + tx, top, cz + tz], [cx - tx, top, cz - tz], [ex, 0, ez], bar, [[-w, 0], [w, 0], [w, 0.1], [-w, 0.1]], barLook);
      }
    };
    const beam = ([px, py, pz], [qx, qy, qz], h, w) => {
      const l = Math.hypot(qx - px, qz - pz), nx = (qz - pz) / l, nz = (px - qx) / l, uv = (d) => [[-d, 1], [-d, 1 + l], [d, 1 + l], [d, 1]]; // 1: clear of the dirt at a foot
      for (const s of [-w, w]) solid.quad([px + nx * s, py, pz + nz * s], [qx + nx * s, qy, qz + nz * s], [qx + nx * s, qy + h, qz + nz * s], [px + nx * s, py + h, pz + nz * s], [Math.sign(s) * nx, 0, Math.sign(s) * nz], bar, uv(h / 2), barLook);
      for (const [y, up] of [[0, -1], [h, 1]]) solid.quad([px - nx * w, py + y, pz - nz * w], [qx - nx * w, qy + y, qz - nz * w], [qx + nx * w, qy + y, qz + nz * w], [px + nx * w, py + y, pz + nz * w], [0, up, 0], bar, uv(w), barLook);
    };
    // Posts a little inside the edge, and beams from one to the next.
    const posts = [], refused = [], within = (x, z) => pointInRing(x, z, o) && !rings.slice(1).some((h) => pointInRing(x, z, h));
    const post = (x, z, roads = b.c === 'shelter' ? driven : null) => { // a shelter may stand on the pavement
      if (!within(x, z)) return;
      if (onStreet(x, z, roads)) { refused.push([x, z]); return; }
      const w = area > 150 ? POST * 1.8 : area > 80 ? POST : wood ? 0.07 : SLIM;
      if (!high) {
        if (spots.hidden(x, z)) return;
        if (spots.bad(x, z, w)) {
          const to = aside(x, z, (u, v) => within(u, v) && !onStreet(u, v, roads) && !spots.bad(u, v, w) && !spots.hidden(u, v));
          if (!to) return;
          [x, z] = to;
        }
      }
      if (posts.some(([u, w]) => Math.hypot(u - x, w - z) < 1.4)) return;
      posts.push([x, z]);
      const g = heightAt(x, z);
      column(x, z, w, g - 0.2, y0);
      (high ? aloft : pillars).push({ x, z, y: g, w });
      if (area > 80) plate(x, z, w + 0.035, g + 0.015);
    };
    const inset = Math.min(0.35, Math.sqrt(area) * 0.1);
    let back = null;
    for (let i = 0; i < n; i += 2) {
      const k = (i + 2) % n, dx = o[k] - o[i], dz = o[k + 1] - o[i + 1], l = Math.hypot(dx, dz);
      if (l < 0.8) continue;
      const ux = dx / l, uz = dz / l, ix = -uz * wind, iz = ux * wind; // (ix, iz) points inwards
      const at = (s) => [o[i] + ux * s + ix * inset, o[i + 1] + uz * s + iz * inset];
      if (l > 2 * inset + 0.5) {
        const [p, q] = [at(inset), at(l - inset)], deep = area > 150 ? 0.24 : 0.12;
        beam([p[0], y0 - deep, p[1]], [q[0], y0 - deep, q[1]], deep, area > 150 ? 0.08 : 0.04);
      }
      const m = Math.max(1, Math.round((l - 2 * inset) / SPAN));
      for (let q = 0; q <= m; q++) post(...at(inset + ((l - 2 * inset) * q) / m));
      if (b.c === 'shelter' && l > 1.8 && area < 60) {
        const [x, z] = at(l / 2), d = ctx.nearestRoad(x, z, 30)?.dist ?? 30;
        // The screen stands along a long side, the one further from the street.
        const outer = high && onDeck(x - ix * 1.2, z - iz * 1.2) < lo - 1; // or by the railing
        const score = l + (outer ? 3 : Math.min(d, 6) * 0.3);
        if (!back || score > back.score) back = { score, a: at(inset), b: at(l - inset), n: [ix, iz] };
      }
    }
    if (area > 300) {
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
      for (let i = 0; i < n; i += 2) { x0 = Math.min(x0, o[i]); x1 = Math.max(x1, o[i]); z0 = Math.min(z0, o[i + 1]); z1 = Math.max(z1, o[i + 1]); }
      for (let x = x0 + 5; x < x1; x += 10) for (let z = z0 + 5; z < z1; z += 10) post(x, z);
    }
    if (!posts.length) for (const [x, z] of refused.splice(0)) post(x, z, driven); // a roof all over a footpath: rather there than in the air
    if (!posts.length) { kerb = -0.3; for (const [x, z] of refused.splice(0)) post(x, z, driven); kerb = 0.3; } // or on the kerb of a street that it reaches over
    if (panes) { // bars from one long side to the other, a heavier one at every post
      const k = Math.hypot(o[2] - o[0], o[3] - o[1]) > Math.hypot(o[4] - o[2], o[5] - o[3]) ? 0 : 2, on = (a, c, t) => [o[a % 8] + (o[c % 8] - o[a % 8]) * t, o[(a + 1) % 8] + (o[(c + 1) % 8] - o[(a + 1) % 8]) * t];
      const m = Math.max(1, Math.round((long - 2 * inset) / SPAN)), each = Math.max(1, Math.round((long - 2 * inset) / m / 1.4)), many = m * each;
      for (let i = -1; i <= many + 1; i++) { // the first and the last lie on the edges
        const t = i < 0 ? 0 : i > many ? 1 : (inset + ((long - 2 * inset) * i) / many) / long, main = i >= 0 && i <= many && i % each === 0;
        const [px, pz] = on(k, k + 2, t), [qx, qz] = on(k + 6, k + 4, t), deep = main ? 0.26 : 0.1;
        beam([px, y1 - 0.02 - deep, pz], [qx, y1 - 0.02 - deep, qz], deep, main ? 0.06 : 0.03);
      }
    }

    if (back) {
      const { a: [ax, az], b: [bx, bz], n: [nx, nz] } = back;
      const clear = [0, 0.25, 0.5, 0.75, 1].every((t) => !onStreet(ax + (bx - ax) * t, az + (bz - az) * t));
      if (clear) {
        const ga = heightAt(ax, az), gb = heightAt(bx, bz);
        glass.quad([ax, ga + 0.25, az], [bx, gb + 0.25, bz], [bx, y0 - 0.15, bz], [ax, y0 - 0.15, az], [nx, 0, nz], pane);
        // Its frame: a rail below and above, and an upright every 1.3 m or so.
        for (const [ya, yb] of [[ga + 0.21, gb + 0.21], [y0 - 0.19, y0 - 0.19]]) beam([ax, ya, az], [bx, yb, bz], 0.05, 0.022);
        const many = Math.max(2, Math.round(Math.hypot(bx - ax, bz - az) / 1.3));
        for (let i = 1; i < many; i++) { const f = i / many, g = ga + (gb - ga) * f; column(ax + (bx - ax) * f, az + (bz - az) * f, 0.022, g + 0.2, y0 - 0.15); }
        ctx.addCollider(Float64Array.of(ax, az, bx, bz, bx + nx * 0.12, bz + nz * 0.12, ax + nx * 0.12, az + nz * 0.12), 'screen', high ? ga : undefined);
      }
    }
  });
  const parts = ({ w }) => [[0, 0, 0, 0, w]];
  if (pillars.length) ctx.posts.push({ kind: 'pillar', items: pillars, parts });
  if (aloft.length) ctx.posts.push({ kind: 'pillar', items: aloft, parts, onDeck: true });
  const mesh = new THREE.Mesh(solid.geometry(THREE), clearLens(material, { gone: 1, merged: true }));
  mesh.name = 'canopies'; mesh.castShadow = mesh.receiveShadow = true;
  const panes = new THREE.Mesh(glass.geometry(THREE), clearLens(new THREE.MeshLambertMaterial({ color: '#a9c4cc', transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide }), { gone: 1, merged: true }));
  panes.name = 'canopy glass';
  ctx.scene.add(mesh, panes);
  ctx.stats.canopyTriangles = (ctx.stats.canopyTriangles ?? 0) + (solid.count + glass.count) / 3;
}

/** The nearest place round x, z that is good, or null. */
function aside(x, z, good) {
  for (let d = STEP; d <= ASIDE; d += STEP) for (let k = 0, n = Math.round(d * 16); k < n; k++) {
    const u = x + Math.cos(k / n * 2 * Math.PI) * d, v = z + Math.sin(k / n * 2 * Math.PI) * d;
    if (good(u, v)) return [u, v];
  }
  return null;
}

/** Triangles written straight into typed arrays: there are 270,000 corners, all made in the first frame. */
class Tris {
  constructor() { this.count = 0; this.arrays = Object.fromEntries(Object.entries(PARTS).map(([name, size]) => [name, new Float32Array(size * 4096)])); }
  /** Wound so that it is seen from the side n points to. */
  tri(a, b, c, n, k, look, lit = n) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const f = (uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2];
    this.corner(a, lit, k, look);
    if (f >= 0) { this.corner(b, lit, k, look); this.corner(c, lit, k, look); } else { this.corner(c, lit, k, look); this.corner(b, lit, k, look); }
  }
  corner(p, n, k, look) {
    if (this.count * 3 === this.arrays.position.length) for (const name in PARTS) { const old = this.arrays[name]; (this.arrays[name] = new Float32Array(old.length * 2)).set(old); }
    const { position, normal, color, aFoot, look: looks } = this.arrays, foot = this.foot, i = this.count * 3, j = this.count++ * 4;
    position[i] = p[0]; position[i + 1] = p[1]; position[i + 2] = p[2];
    normal[i] = n[0]; normal[i + 1] = n[1]; normal[i + 2] = n[2];
    color[i] = k.r; color[i + 1] = k.g; color[i + 2] = k.b;
    aFoot[j] = foot[0]; aFoot[j + 1] = foot[1]; aFoot[j + 2] = foot[2]; aFoot[j + 3] = foot[3];
    if (look) { const l = look(p); looks[i] = l[0]; looks[i + 1] = l[1]; looks[i + 2] = l[2]; }
  }
  /** uv: two lengths for each corner; what: see canopy-look.js; lit: which way the light sees it, if not from n. */
  quad(a, b, c, d, n, k, uv, what, lit) {
    const look = uv && ((p) => [...uv[p === a ? 0 : p === b ? 1 : p === c ? 2 : 3], what]);
    this.tri(a, b, c, n, k, look, lit); this.tri(a, c, d, n, k, look, lit);
  }
  geometry(THREE) {
    const g = new THREE.BufferGeometry();
    for (const [name, size] of Object.entries(PARTS)) g.setAttribute(name, new THREE.BufferAttribute(this.arrays[name].slice(0, this.count * size), size));
    this.arrays = null; // 32 MB of room to grow: whoever still holds this keeps no copy
    return g;
  }
}
