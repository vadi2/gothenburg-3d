// Direction signs over the highways: a gantry ahead of every fork, with a green panel per branch. What they say comes
// from the map (pipeline/highway_signs.py). Planned once the city runs, and built when somebody comes near.
import { likeMesh } from '../core/warm-programs.js';
import { isRamp, roadWidth } from '../core/road-width.js';
import { flatToXZArray } from '../core/geo.js';
import { onCardOnly } from '../core/let-go.js';

const SEE = 700, FORGET = 1000;           // m: built within, thrown away beyond
const CLEAR = 5.1, POLE = 0.17;           // m under the panels; half the thickness of a pole
const FOOT = 1.35;                        // m from the asphalt to a pole
const SHIFTS = [0, -15, -30, 15, 30, -45, 45, -60, -75, 60]; // m along the road, where a bridge or a side road is in the way
// First a place seen from far off, then also one just beyond a bridge: [shift, m without a bridge before it].
const TRIES = [56, 14].flatMap((back) => SHIFTS.map((shift) => [shift, back]));
const LETTER = 0.36, ROW = 0.54, NUMBER = 0.66, PAD = 0.26; // m
const PATHS = new Set(['footway', 'cycleway', 'path', 'pedestrian', 'steps', 'track', 'bridleway', 'unknown']);
const FONT = '"Helvetica Neue", Arial, "Liberation Sans", sans-serif';
const GREEN = '#0b6b45', BLUE = '#1f4f9c', WHITE = '#f1f3ee';

export default {
  name: 'highway-signs',
  order: 52,
  async init(ctx) {
    const [{ signs }, { segments }] = await Promise.all([ctx.load('highway-signs'), ctx.load('roads')]);
    const { camera } = ctx, make = maker(ctx);
    const planning = plan(ctx, signs, segments);
    const state = (ctx.highwaySigns = { poles: null }); // highway-rails.js goes round them
    let places = null;
    ctx.onUpdate(() => {
      if (!places) {
        let step;
        if (!ctx.spare(() => (step = planning.next()).done)) return;
        places = step.value ?? []; // none: it failed in an earlier turn
        const pole = (deck) => ({ kind: 'gantry', items: places.filter((p) => p.deck === deck).flatMap((p) => p.feet.map((o) => ({ x: p.x + p.rx * o, z: p.z + p.rz * o, y: p.y, rot: 0 }))), parts: () => [[0, 0, 0, 0, POLE]], onDeck: deck });
        ctx.posts.push(...[pole(false), pole(true)].filter((l) => l.items.length));
        state.poles = pole(false);
        ctx.stats.gantries = places.length;
        return;
      }
      // Everything in reach is looked at, and at most one is built in a frame.
      let built = false;
      for (const p of places) {
        const far = Math.hypot(p.x - camera.position.x, p.z - camera.position.z);
        if (!p.group && far < SEE && !built) { ctx.scene.add(p.group = make(p)); built = true; }
        else if (p.group && far > FORGET) { p.group.removeFromParent(); p.group.userData.dispose(); p.group = null; }
      }
    });
  },
};

/** Where the gantries stand: { x, z, y (the road), rx, rz (to the right), hw, feet: metres to the right, deck, panels }. */
function* plan(ctx, signs, segments) {
  const { bridges } = ctx, ground = ctx.groundAt ?? ctx.heightAt;
  const roads = segments.filter((s) => s.t === 'road' && (s.c === 'motorway' || s.c === 'trunk')).map((s) => ({ s, xz: flatToXZArray(s.p), hw: roadWidth(s) / 2 }));
  /** The nearest road for which `ok` holds, and the place on it. */
  const nearest = (x, z, ok) => {
    let best = null;
    for (const r of roads) for (let i = 0; i + 3 < r.xz.length; i += 2) {
      const ax = r.xz[i], az = r.xz[i + 1], dx = r.xz[i + 2] - ax, dz = r.xz[i + 3] - az, l = Math.hypot(dx, dz);
      if (!l || Math.abs(ax - x) > l + 40 || Math.abs(az - z) > l + 40) continue;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (l * l))), px = ax + t * dx, pz = az + t * dz, off = Math.hypot(x - px, z - pz);
      if ((!best || off < best.off) && ok(r.s, dx / l, dz / l)) best = { r, x: px, z: pz, ux: dx / l, uz: dz / l, off };
    }
    return best;
  };
  const places = [];
  for (const [px, py, dx, dy, link, panels] of signs) for (const [shift, back] of TRIES) {
    yield;
    const at = nearest((px + dx / 10 * shift) / 10, -(py + dy / 10 * shift) / 10, (s, ux, uz) => isRamp(s) === !!link && ux * dx - uz * dy > 80);
    if (!at || at.off > 6 || at.r.s.tu) continue;
    const { x, z, ux, uz, r: { s, hw } } = at, rx = -uz, rz = ux;
    const y = (bridges?.owns(s) ? bridges.heightOn(s, x, z) : undefined) ?? ground(x, z);
    if (ground(x, z) - y > 1.5) continue; // down in the cutting of a tunnel
    if (Array.from({ length: back / 7 + 3 }, (_, i) => 14 - 7 * i).some((d) => { const over = bridges?.deckAt(x + ux * d, z + uz * d, Infinity); return over && over.y > y + 2.5; })) continue;
    const free = (o) => {
      const fx = x + rx * o, fz = z + rz * o;
      if (!bridges?.deckAt(fx, fz, y + 1) && ctx.blockedAt(fx, fz) && y - ground(x, z) < 1) return false;
      // Nor on a street, a path or a track. Asked twice: the nearest middle may be a path's, with a wide street just beyond.
      if ([true, false].some((path) => { const q = ctx.nearestRoad(fx, fz, 14, (w) => PATHS.has(w.cls) === path && !w.bridge && !(w.level < 0)); return q && q.dist < q.seg.width / 2 + 0.3; })) return false;
      const other = nearest(fx, fz, (q) => q !== s && !q.tu);
      return !other || other.off > other.r.hw + 0.3;
    };
    const right = free(hw + FOOT), left = [hw + FOOT, hw + 0.8].find((o) => free(-o));
    const feet = [];
    if (left && right && (panels.length > 1 || panels[0][0] === 0)) feet.push(-left, hw + FOOT);
    else if (right && (panels[0][0] >= 0 || panels.length > 1 || !left)) feet.push(hw + FOOT);
    else if (left) feet.push(-left);
    else continue;
    places.push({ x, z, y, rx, rz, hw, feet, panels, deck: y - ground(x, z) > 1.2 });
    break;
  }
  return places;
}

function maker(ctx) {
  const { THREE } = ctx, fine = ctx.quality === 'cinematic', PX = fine ? 110 : 64; // pixels per metre
  const Material = fine ? THREE.MeshStandardMaterial : THREE.MeshLambertMaterial;
  const steel = new Material({ color: '#a4a9a8', name: 'gantry-steel', ...(fine && { roughness: 0.5, metalness: 0.4 }) });
  // Signs throw light back at whoever shines on them: never quite dark.
  const painted = (map) => new Material({ map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.11, name: 'gantry-panels', ...(fine && { roughness: 0.85 }) });
  ctx.prepare(likeMesh(painted(new THREE.Texture()))); // each gantry has its own: this one keeps their program
  const box = new THREE.BoxGeometry(1, 1, 1), pen = document.createElement('canvas').getContext('2d');
  ctx.prepare(Object.assign(new THREE.InstancedMesh(box, steel, 0), { castShadow: true }));
  const wide = (text, size) => { pen.font = `600 100px ${FONT}`; return pen.measureText(text).width / 100 * size; };

  /** Rows of a panel and how large it is, in metres. */
  const measure = ([turn, numbers, places]) => {
    const row = numbers.map((n) => ({ n, w: wide(n, LETTER) + 0.24 }));
    const w = Math.max(row.reduce((sum, { w: a }) => sum + a + 0.14, -0.14), ...places.map((p) => wide(p, LETTER * 1.05)));
    return { turn, row, places, w: Math.max(1.9, w + 2 * PAD + (turn ? 0.85 : 0)), h: 2 * PAD - 0.12 + (row.length ? NUMBER : 0) + places.length * ROW + (turn ? 0 : 0.62) };
  };

  const draw = (g, p) => {
    const plate = (x, y, w, h, r, fill, line) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); if (line) { g.beginPath(); g.roundRect(x + line, y + line, w - 2 * line, h - 2 * line, r * 0.8); g.lineWidth = line; g.strokeStyle = WHITE; g.stroke(); } };
    plate(0, 0, p.w, p.h, 0.12, GREEN, 0.045);
    g.textBaseline = 'middle'; g.textAlign = 'left';
    const from = p.turn < 0 ? PAD + 0.85 : PAD;
    let y = PAD - 0.06;
    if (p.row.length) {
      let x = from;
      for (const { n, w } of p.row) {
        plate(x, y, w, 0.5, 0.07, n[0] === 'E' ? GREEN : BLUE, 0.03);
        g.fillStyle = WHITE; g.font = `600 ${LETTER}px ${FONT}`; g.fillText(n, x + 0.12, y + 0.265);
        x += w + 0.14;
      }
      y += NUMBER;
    }
    g.fillStyle = WHITE; g.font = `600 ${LETTER * 1.05}px ${FONT}`;
    for (const place of p.places) { g.fillText(place, from, y + ROW / 2); y += ROW; }
    // Straight on: down to the lane. Off: slanting up, on the side it leaves.
    g.save();
    if (p.turn) { g.translate(p.turn < 0 ? PAD + 0.32 : p.w - PAD - 0.32, p.h / 2); g.rotate(p.turn * Math.PI / 4); } else { g.translate(p.w / 2, p.h - PAD - 0.2); g.rotate(Math.PI); g.scale(0.8, 0.8); }
    g.fillRect(-0.055, -0.16, 0.11, 0.52);
    g.beginPath(); g.moveTo(0, -0.38); g.lineTo(0.24, -0.06); g.lineTo(0.1, -0.06); g.lineTo(0, -0.18); g.lineTo(-0.1, -0.06); g.lineTo(-0.24, -0.06); g.fill();
    g.restore();
  };

  return ({ x, z, y, rx, rz, hw, feet, panels }) => {
    const list = panels.map(measure), group = new THREE.Group();
    group.name = 'highway-signs';
    group.position.set(x, y, z);
    group.rotation.y = Math.atan2(-rz, rx); // +x to the right of the traffic, +z towards it
    const total = list.reduce((n, p) => n + p.w + 0.3, -0.3), high = Math.max(...list.map((p) => p.h)), k = Math.min(1, (2 * hw + 1.6) / total);
    // Straight on over the lanes, exits at the edge they leave by.
    const spare = Math.max(0, 2 * hw + 1 - total * k), lefts = list.filter((p) => p.turn < 0).length;
    let at = -hw - 0.5 + (list.length === 1 ? spare * (list[0].turn + 1) / 2 : 0);
    if (feet.length === 1) at = feet[0] > 0 ? Math.max(-hw - 0.5, hw + 0.4 - total * k) : -hw - 0.4;
    const gap = feet.length === 1 || list.length === 1 ? 0 : spare / (list.length - 1);

    // ---------- The panels, on one picture.
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil((total + 0.1) * PX); canvas.height = Math.ceil(high * PX);
    const g = canvas.getContext('2d'), pos = [], uv = [], index = [], bars = [];
    g.fillStyle = GREEN; g.fillRect(0, 0, canvas.width, canvas.height); // no pale rim from smaller mipmaps
    const middle = CLEAR + high * k / 2;
    let u = 0, start = Infinity, stop = -Infinity;
    list.forEach((p, i) => {
      g.save(); g.scale(PX, PX); g.translate(u, 0); draw(g, p); g.restore();
      const w = p.w * k, h = p.h * k, n = pos.length / 3, y0 = middle - h / 2, U = canvas.width / PX, V = canvas.height / PX;
      pos.push(at, y0, 0.32, at + w, y0, 0.32, at + w, y0 + h, 0.32, at, y0 + h, 0.32);
      uv.push(u / U, 1 - p.h / V, (u + p.w) / U, 1 - p.h / V, (u + p.w) / U, 1, u / U, 1);
      index.push(n, n + 1, n + 2, n, n + 2, n + 3);
      bars.push([at + w / 2, middle, 0.285, w, h, 0.05]); // the back
      for (const o of [0.18, 0.82]) bars.push([at + w * o, middle, 0.2, 0.08, h * 0.96, 0.12]);
      start = Math.min(start, at); stop = Math.max(stop, at + w);
      u += p.w + 0.3; at += w + 0.3 * k + gap;
    });
    const plates = new THREE.BufferGeometry(), map = onCardOnly(new THREE.CanvasTexture(canvas));
    plates.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); plates.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); plates.setIndex(index); plates.computeVertexNormals();
    map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
    const face = painted(map);

    // ---------- Poles and a truss of four tubes with slanting bars between them.
    const a = feet.length === 2 ? feet[0] : Math.min(feet[0], start), b = feet.length === 2 ? feet[1] : Math.max(feet[0], stop);
    const low = middle - 0.35, top = middle + 0.35, D = 0.22;
    for (const o of feet) { bars.push([o, top / 2 - 0.3, 0, 2 * POLE, top + 0.75, 2 * POLE], [o, 0.06, 0, 0.62, 0.12, 0.62]); }
    for (const h of [low, top]) for (const d of [-D, D - 0.08]) bars.push([(a + b) / 2, h, d, b - a, 0.08, 0.08]);
    const cells = Math.max(2, Math.round((b - a) / 0.9)), cell = (b - a) / cells;
    for (let i = 0; i < cells; i++) for (const d of [-D, D - 0.08]) bars.push([a + (i + 0.5) * cell, middle, d, Math.hypot(cell, 0.7), 0.045, 0.045, (i % 2 ? -1 : 1) * Math.atan2(0.7, cell)]);
    const parts = new THREE.InstancedMesh(box, steel, bars.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), scale = new THREE.Vector3(), axis = new THREE.Vector3(0, 0, 1);
    bars.forEach(([bx, by, bz, w, h, d, tilt = 0], i) => parts.setMatrixAt(i, m.compose(v.set(bx, by, bz), q.setFromAxisAngle(axis, tilt), scale.set(w, h, d))));
    parts.computeBoundingSphere();
    parts.castShadow = true;
    const signs = new THREE.Mesh(plates, face);
    group.add(parts, signs);
    group.userData.dispose = () => { parts.dispose(); plates.dispose(); face.dispose(); map.dispose(); };
    return group;
  };
}
