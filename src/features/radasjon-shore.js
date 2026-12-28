// The jetties, rafts and boats in Rådasjön's northern bay, its boardwalk and the footbridge to the other side: what stands where is in ../yards/radasjon-jetties.js.
// One may ride on all decks. Their heights, the posts under them and the bridge's railings are guesses: the photo from above does not show them.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BARE, boardLook, grain } from '../core/board-look.js';
import { BOARDWALK, BRIDGE, DECKS, MOORED, RAFTS, STANDING, TURNED } from '../yards/radasjon-jetties.js';
import { boatMaterial, kit } from './boats.js';
import { model } from './street-models.js';

const LIFT = 0.12;                    // m that the water is drawn above the ground (yards/far-parks.js)
const LAKE = [5400, 4800];             // a place far from the banks, where the lake is level
const OVER = 0.45, RAFT = 0.3;        // m, a deck and a raft above the water
const WALK = 2.5, CROSSING = 2.2;     // m wide: the boardwalk, the bridge
const RISE = 0.7;                     // m, how much higher the bridge is in its middle than a line between its ends
const PIECE = 2;                      // m
const PLANK = 0.3, THICK = 0.06;      // m
const DEEP = 1.6;                     // m that the posts go into the water; a pair stands at every second piece
const PLANKS = ['#8c877c', '#827d72', '#958f84'], POST = '#6a6459', RAIL = '#625d53';

export default {
  name: 'radasjon-shore',
  order: 62, // after the ground beyond the map, as far-paving.js
  init(ctx) {
    if (!ctx.outskirtsBuilding) return; // no ground there
    const runs = [...DECKS.flatMap(([x0, z0, x1, z1, wide]) => stretches([[x0, z0], [x1, z1]], wide)), ...stretches(BOARDWALK, WALK), ...stretches(BRIDGE, CROSSING, true)];
    for (const r of runs) {
      const long = Math.hypot(r.x1 - r.x0, r.z1 - r.z0), m = r.wide / 2 + 0.4;
      Object.assign(r, { long, ux: (r.x1 - r.x0) / long, uz: (r.z1 - r.z0) / long, y0: null, y1: null });
      r.box = { minx: Math.min(r.x0, r.x1) - m, maxx: Math.max(r.x0, r.x1) + m, minz: Math.min(r.z0, r.z1) - m, maxz: Math.max(r.z0, r.z1) + m };
    }
    /** The top of the highest deck over x, z; undefined where there is none, or none yet. */
    const topAt = (x, z) => {
      let top;
      for (const r of runs) if (r.y0 !== null && inBox(r.box, x, z) && onRun(r, x, z)) top = Math.max(top ?? -Infinity, heightOn(r, x, z));
      return top;
    };
    // Not the higher of both: beside the drawn ground, on which the decks lie, ctx.heightAt is up to 1 m too high here.
    for (const { box } of runs) ctx.raiseGround((x, z, below) => topAt(x, z) ?? below, box);
    const area = runs.reduce((a, { box: b }) => ({ minx: Math.min(a.minx, b.minx), maxx: Math.max(a.maxx, b.maxx), minz: Math.min(a.minz, b.minz), maxz: Math.max(a.maxz, b.maxz) }), runs[0].box);
    ctx.addPassRule((x, z, c) => c.kind === 'water' && inBox(area, x, z) && topAt(x, z) !== undefined);
    const boards = boardLook(ctx, new ctx.THREE.MeshLambertMaterial({ vertexColors: true }));
    ctx.later('radasjon-shore', async ({ add, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      if (!ctx.terrain?.drawnAt) throw new Error('no ground beyond the map');
      const { THREE } = ctx, land = ctx.terrain.drawnAt, water = (x, z) => ctx.terrain.surfaceAt(x, z) + LIFT;
      level(runs, land, water);
      const group = new THREE.Group();
      group.name = 'radasjon-shore';
      const decks = new THREE.Mesh(drawDecks(THREE, runs, water), boards);
      decks.castShadow = decks.receiveShadow = true;
      group.add(decks, ...drawBoats(THREE, land, water));
      const onLand = [...TURNED, ...STANDING].map(([x, z, rot, size]) => ({ x, z, rot, size }));
      ctx.posts.push({ kind: 'boat-yard', items: onLand, parts: ({ size }) => [[0, -0.3 * size, 0, 0.3 * size, 0.16 * size]] });
      await add(group);
      ctx.stats.radasjonDecks = runs.length;
    }, { standard: true });
  },
};

/** A line as straight pieces, each no longer than PIECE, so that they follow the ground. bridge: whether it is an arch. */
function stretches(line, wide, bridge = false) {
  const out = [], bends = line.length > 2, whole = line.slice(1).reduce((sum, [x, z], i) => sum + Math.hypot(x - line[i][0], z - line[i][1]), 0);
  let gone = 0;
  for (let i = 1; i < line.length; i++) {
    const [ax, az] = line[i - 1], [bx, bz] = line[i], long = Math.hypot(bx - ax, bz - az), n = Math.ceil(long / PIECE);
    const at = (k) => [ax + (bx - ax) * k / n, az + (bz - az) * k / n];
    for (let k = 0; k < n; k++) {
      const [x0, z0] = at(k), [x1, z1] = at(k + 1), t0 = (gone + long * k / n) / whole, t1 = (gone + long * (k + 1) / n) / whole;
      const posts = [...(k % 2 ? [] : [0.2]), ...(k === n - 1 ? [long / n - 0.2] : [])];
      out.push({ x0, z0, x1, z1, wide, bends, posts, t0, t1, bridge });
    }
    gone += long;
  }
  return out;
}

const inBox = (b, x, z) => x > b.minx && x < b.maxx && z > b.minz && z < b.maxz;
const along = (r, x, z) => (x - r.x0) * r.ux + (z - r.z0) * r.uz;
const heightOn = (r, x, z) => r.y0 + (r.y1 - r.y0) * Math.max(0, Math.min(1, along(r, x, z) / r.long));
/** Over this deck, or in the gap at its bend. */
function onRun(r, x, z) {
  const t = along(r, x, z), room = r.bends ? 0.4 : 0.05;
  return t > -room && t < r.long + room && Math.abs((z - r.z0) * r.ux - (x - r.x0) * r.uz) < r.wide / 2;
}

/** How high both ends of every piece lie: level over the lake, on the bank just above the ground; the bridge as an arch from bank to bank. */
function level(runs, land, water) {
  const lake = water(...LAKE) + OVER, high = (r, x, z) => Math.max(lake, highest(land, r, x, z) + 0.12);
  const ends = [BRIDGE[0], BRIDGE.at(-1)].map(([x, z]) => Math.max(lake, land(x, z) + 0.12));
  for (const r of runs) {
    if (r.bridge) [r.y0, r.y1] = [r.t0, r.t1].map((t) => ends[0] + (ends[1] - ends[0]) * t + RISE * 4 * t * (1 - t));
    else Object.assign(r, { y0: high(r, r.x0, r.z0), y1: high(r, r.x1, r.z1) });
  }
}

/** The ground's highest point across a deck at x, z. */
const highest = (land, r, x, z) => Math.max(...[-0.5, 0, 0.5].map((k) => land(x - r.uz * r.wide * k, z + r.ux * r.wide * k)));

/** Planks across every deck, a beam along each side and posts in pairs; rails on the bridge; the rafts. */
function drawDecks(THREE, runs, water) {
  const parts = [], at = new THREE.Matrix4(), turn = new THREE.Euler(0, 0, 0, 'YXZ');
  /** A box of w x h x long, its long side turned to `yaw` and tilted by `pitch`, its middle at x, y, z. */
  const box = (w, h, long, x, y, z, yaw, colour, pitch = 0) => {
    const g = new THREE.BoxGeometry(w, h, long);
    parts.push([g.applyMatrix4(at.makeRotationFromEuler(turn.set(pitch, yaw, 0)).setPosition(x, y, z)), colour]);
  };
  const planks = (x, z, ux, uz, long, wide, high) => {
    const n = Math.max(1, Math.round(long / PLANK)), yaw = Math.atan2(ux, uz);
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n * long; box(wide, THICK, long / n - 0.015, x + ux * t, high(t) - THICK / 2, z + uz * t, yaw, PLANKS[(i * 7 + n) % 5 % 3]); }
  };
  for (const r of runs) {
    const { x0, z0, ux, uz, long, wide, y0, y1 } = r, yaw = Math.atan2(ux, uz), pitch = -Math.atan2(y1 - y0, long), side = wide / 2 - 0.12;
    planks(x0, z0, ux, uz, long, wide, (t) => y0 + (y1 - y0) * t / long);
    const mid = [x0 + ux * long / 2, (y0 + y1) / 2, z0 + uz * long / 2];
    for (const s of [-side, side]) {
      box(0.12, 0.2, long, mid[0] - uz * s, mid[1] - THICK - 0.1, mid[2] + ux * s, yaw, POST, pitch);
      for (const t of r.posts) {
        const x = x0 + ux * t - uz * s, z = z0 + uz * t + ux * s, top = y0 + (y1 - y0) * t / long - THICK, foot = water(x, z) - DEEP;
        box(0.16, top - foot, 0.16, x, (top + foot) / 2, z, yaw, POST);
        if (r.bridge) box(0.09, 1.05, 0.09, x - uz * Math.sign(s) * 0.1, top + 0.55, z + ux * Math.sign(s) * 0.1, yaw, RAIL);
      }
      if (r.bridge) for (const up of [0.55, 1.05]) box(0.07, 0.09, long + 0.05, mid[0] - uz * (s + Math.sign(s) * 0.1), mid[1] + up, mid[2] + ux * (s + Math.sign(s) * 0.1), yaw, RAIL, pitch);
    }
  }
  for (const [x, z, long, wide, yaw] of RAFTS) {
    const ux = Math.cos(yaw), uz = -Math.sin(yaw), y = water(x, z) + RAFT;
    planks(x - ux * long / 2, z - uz * long / 2, ux, uz, long, wide, () => y);
    box(wide - 0.2, 0.5, long - 0.2, x, y - THICK - 0.25, z, Math.atan2(ux, uz), POST);
  }
  return grain(THREE, model(THREE, parts), parts, () => BARE);
}

const HULL = [[-2, 0.52, 0.4, 0.06], [-1.95, 0.56, 0.4, 0.02], [-1.2, 0.72, 0.38, -0.1], [-0.2, 0.8, 0.38, -0.14], [0.8, 0.68, 0.43, -0.12], [1.5, 0.4, 0.51, -0.04], [2, 0.03, 0.6, 0.2]]; // [z, half width, gunwale, keel]
const RIBS = 8;

/** A rowing boat of 4 m, its waterline at 0: a round hull, seen from inside and outside, a flat stern, floorboards and three seats. */
function rowingBoat(THREE) {
  const pos = [], index = [], row = RIBS + 1;
  for (const [z, w, top, keel] of HULL) for (let i = 0; i < row; i++) {
    const a = Math.PI * i / RIBS, bulge = Math.sin(a) ** 0.6;
    pos.push(-w * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.8, top + (keel - top) * bulge, z);
  }
  for (let j = 0; j < HULL.length - 1; j++) for (let i = 0; i < RIBS; i++) {
    const p = j * row + i, q = p + row;
    index.push(p, p + 1, q, p + 1, q + 1, q);
  }
  for (let i = 1; i < RIBS; i++) index.push(0, i + 1, i);
  const shell = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  shell.setIndex(index);
  shell.computeVertexNormals();
  const k = kit(THREE), one = shell.toNonIndexed(), n = one.attributes.position.count;
  one.setAttribute('color', new THREE.BufferAttribute(new Float32Array(3 * n).fill(1), 3));
  one.setAttribute('aTint', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1));
  for (const [z, w] of [[-1.7, 1], [-0.5, 1.4], [0.7, 1.24]]) k.box(w, 0.04, 0.24, 0, 0.22, z, '#9c8a6c');
  for (const [z, long, w] of [[-1.5, 0.4, 0.62], [-0.4, 1.8, 1], [0.8, 0.6, 0.72]]) k.box(w, 0.03, long, 0, 0.03, z, '#8a7a60'); // floorboards
  return mergeGeometries([one, k.done()]);
}

/** Those in the water have an engine; those turned over lie on their gunwale. */
function drawBoats(THREE, land, water) {
  const still = { value: 0 }, material = boatMaterial(THREE, still, still, 0), at = new THREE.Object3D(), tint = new THREE.Color();
  const engine = kit(THREE);
  engine.box(0.3, 0.55, 0.34, 0, 0.35, -2.15, '#23282c');
  const boat = rowingBoat(THREE), models = [
    [TURNED, boat.clone().rotateZ(Math.PI).translate(0, 0.44, 0), land],
    [STANDING, boat.clone().translate(0, 0.14, 0), land],
    [MOORED, mergeGeometries([boat, engine.done()]).translate(0, 0.12, 0), water],
  ];
  return models.map(([list, geometry, ground]) => {
    const mesh = new THREE.InstancedMesh(geometry, material, list.length);
    list.forEach(([x, z, heading, size, colour], i) => {
      at.position.set(x, ground(x, z), z);
      at.rotation.y = heading;
      at.scale.setScalar(size / 4);
      at.updateMatrix();
      mesh.setMatrixAt(i, at.matrix);
      mesh.setColorAt(i, tint.set(colour));
    });
    mesh.name = 'radasjon-boats';
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  });
}
