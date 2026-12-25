// Old wooden poles with the electric wires between them and to the houses, and a bell-shaped lamp at the street. They stand where the city's
// survey has them (street-poles.json, from pipeline/wire_poles.py), in the places where photos show them: docs/reference/lindholmen-wooden-streets.md.
// furniture.js leaves out the lamp posts the map has at the same spot: isWirePole().
import * as THREE from 'three';
import places from './street-poles.json';
import { hash01 } from '../core/geo.js';
import { box, cyl, model } from './street-models.js';
import { announce } from './sky-hung-lamps.js';
import { wireMaterial } from './catenary.js';

const HIGH = 7.2;                        // m, the pole above the ground
const WIRES = [HIGH - 0.25, HIGH - 0.6]; // m, two on every stretch between poles
const HOUSE_END = 3.3, HOUSE_WIRE = HIGH - 0.9, REACH = 20; // m: where the wire meets the wall, where it leaves the pole, how far it goes
const SPAN = 48;                         // m, the longest stretch between two poles
const LAMP_UP = 5, ARM = 0.95, APART = 26, AT_STREET = 4.5; // m: the light, its arm, from one lamp to the next, from the asphalt to the pole
const POLE_VIEW = 420, WIRE_VIEW = 260;  // m
const ROOF = 2, LOWEST = 2.8;             // m: a roof above the eaves; lower houses are sheds and have no wire of their own
const SAME = 1.5;                        // m between a mapped lamp and the pole it hangs on
const FOOT = [[0, 0, 0, 0, 0.16]];
const DRIVEN = new Set(['primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'service']);
const all = Object.values(places);

/** Is the mapped lamp at x,z one that hangs on a wooden pole? */
export const isWirePole = (x, z) => all.some((list) => list.some(([px, pz]) => Math.hypot(px - x, pz - z) < SAME));

export default {
  name: 'street-poles',
  order: 45, // before sky-hung-lamps.js, which lights only what is still dark
  init(ctx) {
    const wood = ctx.materials.cover(new THREE.MeshLambertMaterial({ vertexColors: true }), 'timber');
    let built = false;
    ctx.onUpdate(() => {
      if (built || !ctx.lampHeads) return;
      built = true;
      build(ctx, wood);
    });
  },
};

function build(ctx, wood) {
  const group = new THREE.Group(), wire = wireMaterial(ctx), paint = new THREE.MeshLambertMaterial({ vertexColors: true });
  group.name = 'street-poles';
  const pole = poleGeo(), lamp = lampGeo(), o = new THREE.Object3D(), tint = new THREE.Color(), lit = [], announced = [];
  for (let i = 0; i < ctx.lampHeads.length; i += 3) lit.push([ctx.lampHeads[i], ctx.lampHeads[i + 2]]);
  const add = (mesh, reach) => { mesh.matrixAutoUpdate = false; mesh.userData.maxDist = reach; group.add(mesh); };
  const instances = (geo, material, items, place) => {
    const mesh = new THREE.InstancedMesh(geo, material, items.length);
    items.forEach((it, i) => { place(it, i, mesh); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); });
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.computeBoundingSphere();
    add(mesh, POLE_VIEW);
  };
  for (const list of all) {
    const poles = list.map(([x, z]) => stand(ctx, x, z)), lamps = lampsOn(ctx, poles, ctx.furniture.onPoles, lit), ends = [];
    instances(pole, wood, poles, (p, i, mesh) => {
      o.position.copy(p); o.rotation.set(p.leanX, p.turn, p.leanZ);
      mesh.setColorAt(i, tint.setScalar(0.8 + 0.4 * p.chance));
    });
    if (lamps.length) instances(lamp, paint, lamps, (l) => { o.position.set(l.x, l.y + LAMP_UP, l.z); o.rotation.set(0, l.rot, 0); });
    for (const [a, b] of pairs(ctx, poles)) for (const h of WIRES) sag(ends, at(a, h), at(b, h), 0.012);
    for (const d of drops(ctx, poles)) sag(ends, at(d.pole, HOUSE_WIRE), d.wall, 0.01);
    if (ends.length) add(new THREE.Mesh(wires(wire.quad, ends), wire.material), WIRE_VIEW);
    ctx.posts.push({ kind: 'lamp', items: poles.map(({ x, z }) => ({ x, z, rot: 0 })), parts: FOOT });
    announced.push(...lamps);
    ctx.stats.woodenPoles = (ctx.stats.woodenPoles ?? 0) + poles.length;
  }
  announce(ctx, announced);
  ctx.prepare(group, true);
  ctx.scene.add(group);
  ctx.onUpdate(wire.update);
}

/** A pole near x,z that stands neither on the asphalt nor in a house, leaning a little. */
function stand(ctx, x0, z0) {
  const street = (x, z) => ctx.nearestRoad(x, z, 12, (r) => DRIVEN.has(r.cls) && !r.bridge);
  const behind = (road) => (road ? road.dist - road.seg.width / 2 : Infinity); // m from the asphalt
  const free = (x, z) => !ctx.blockedAt(x, z) && behind(street(x, z)) > 0.3;
  let x = x0, z = z0;
  search: for (let r = 0.3; !free(x, z) && r < 3; r += 0.3) { // houses and streets are not drawn exactly where they were surveyed
    for (let a = 0; a < 6.28; a += 0.52) {
      if (free(x0 + Math.cos(a) * r, z0 + Math.sin(a) * r)) { x = x0 + Math.cos(a) * r; z = z0 + Math.sin(a) * r; break search; }
    }
  }
  const road = street(x, z), chance = (k) => hash01(`${x0},${z0},${k}`), lean = (k) => (chance(k) - 0.5) * 0.08;
  return { x, z, x0, z0, y: ctx.heightAt(x, z), road, gap: behind(road), chance: chance(0), turn: chance(1) * 6.28, leanX: lean(2), leanZ: lean(3) };
}

/** A lamp on every pole the map has one at, and on others at a street that is still dark. `lit`: x, z of all lamps so far, gets the new ones. */
function lampsOn(ctx, poles, mapped, lit) {
  const lamps = [];
  const hang = (p) => {
    if (!p.road) return;
    const rot = Math.atan2(p.road.x - p.x, p.road.z - p.z), x = p.x + Math.sin(rot) * ARM, z = p.z + Math.cos(rot) * ARM;
    if (ctx.blockedAt(x, z)) return;
    lamps.push({ x, z, y: p.y, up: LAMP_UP, rot });
    lit.push([x, z]);
  };
  const had = (p) => mapped.some(([x, z]) => Math.hypot(p.x0 - x, p.z0 - z) < SAME);
  poles.filter(had).forEach(hang);
  for (const p of poles) if (p.gap < AT_STREET && !lit.some(([x, z]) => Math.hypot(p.x - x, p.z - z) < APART)) hang(p);
  return lamps;
}

/** The end of a wire on a leaning pole, h above its foot. */
const at = (p, h) => new THREE.Vector3(0, h, 0).applyEuler(new THREE.Euler(p.leanX, p.turn, p.leanZ)).add(p);

/** Pairs of poles with wires between them: each with its two nearest that no house stands before. */
function pairs(ctx, poles) {
  const found = new Set();
  const clear = (a, b) => {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z));
    for (let i = 1; i < n; i++) {
      const x = a.x + ((b.x - a.x) * i) / n, z = a.z + ((b.z - a.z) * i) / n, h = houseAt(ctx, x, z);
      if (h && ctx.heightAt(x, z) + h + ROOF > a.y + ((b.y - a.y) * i) / n + WIRES[1] - 0.5) return false;
    }
    return true;
  };
  for (const a of poles) {
    const near = poles.filter((b) => b !== a && Math.hypot(a.x - b.x, a.z - b.z) < SPAN).sort((b, c) => Math.hypot(a.x - b.x, a.z - b.z) - Math.hypot(a.x - c.x, a.z - c.z));
    for (const b of near.filter((b) => clear(a, b)).slice(0, 2)) found.add([poles.indexOf(a), poles.indexOf(b)].sort((i, j) => i - j).join());
  }
  return [...found].map((k) => k.split(',').map((i) => poles[i]));
}

/** m from the ground to the eaves of the house at x,z, 0 without one. */
function houseAt(ctx, x, z) {
  const c = ctx.blockedAt(x, z);
  return c?.kind === 'building' ? (c.data?.h ?? 0) / 10 : 0;
}

/** One wire to every house near a pole, from the pole that is nearest: the pole and the place on the wall. */
function drops(ctx, poles) {
  const best = new Map();
  for (const pole of poles) {
    for (let a = 0; a < 6.28; a += 0.2) {
      for (let d = 1; d < REACH; d += 0.5) {
        const x = pole.x + Math.cos(a) * d, z = pole.z + Math.sin(a) * d, house = ctx.blockedAt(x, z);
        if (!house) continue;
        const h = houseAt(ctx, x, z);
        if (h >= LOWEST && d > 2 && !(best.get(house.data)?.d <= d)) {
          best.set(house.data, { d, pole, wall: new THREE.Vector3(x - Math.cos(a) * 0.25, ctx.heightAt(x, z) + Math.min(h - 0.4, HOUSE_END), z - Math.sin(a) * 0.25) });
        }
        break;
      }
    }
  }
  return best.values();
}

/** A wire from a to b that hangs through, as straight pieces: x, y, z of both ends and the radius. */
function sag(out, a, b, r) {
  const n = 6, deep = a.distanceTo(b) * 0.022, p = a.clone(), q = new THREE.Vector3();
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    q.lerpVectors(a, b, t); q.y -= deep * 4 * t * (1 - t);
    out.push(...p, ...q, r);
    p.copy(q);
  }
}

function wires(quad, ends) {
  const g = new THREE.InstancedBufferGeometry(), buf = new THREE.InstancedInterleavedBuffer(new Float32Array(ends), 7), box = new THREE.Box3(), v = new THREE.Vector3();
  g.setAttribute('position', quad); g.setIndex([0, 1, 2, 2, 1, 3]);
  g.setAttribute('wireA', new THREE.InterleavedBufferAttribute(buf, 3, 0));
  g.setAttribute('wireB', new THREE.InterleavedBufferAttribute(buf, 3, 3));
  g.setAttribute('wireR', new THREE.InterleavedBufferAttribute(buf, 1, 6));
  g.instanceCount = ends.length / 7;
  for (let i = 0; i < ends.length; i += 7) { box.expandByPoint(v.fromArray(ends, i)); box.expandByPoint(v.fromArray(ends, i + 3)); }
  g.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
  return g;
}

/** Tapered, deep enough in the ground for a slope, a weathered cap, and two white insulators on hooks on either side. */
function poleGeo() {
  const parts = [[cyl(THREE, 0.085, 0.13, HIGH + 1, 9, 0, (HIGH - 1) / 2, 0), '#8a8078'], [cyl(THREE, 0.03, 0.088, 0.06, 9, 0, HIGH + 0.03, 0), '#6b6661']];
  for (const h of WIRES) {
    for (const s of [-1, 1]) parts.push([box(THREE, 0.12, 0.018, 0.018, s * 0.13, h - 0.05, 0), '#3a3836'], [cyl(THREE, 0.025, 0.035, 0.09, 7, s * 0.18, h, 0), '#cfccc2']);
  }
  return model(THREE, parts);
}

/** A grey bell with the light in its mouth, on an arm from the pole behind it (+z is over the street). Origin at the light. */
function lampGeo() {
  const arm = new THREE.CylinderGeometry(0.02, 0.02, ARM, 6).rotateX(Math.PI / 2).translate(0, 0.42, -ARM / 2);
  return model(THREE, [
    [arm, '#6d726f'],
    [cyl(THREE, 0.045, 0.07, 0.2, 10, 0, 0.34, 0), '#6d726f'],
    [cyl(THREE, 0.07, 0.17, 0.12, 14, 0, 0.18, 0), '#868b87'],
    [cyl(THREE, 0.17, 0.21, 0.13, 14, 0, 0.055, 0), '#868b87'],
    [cyl(THREE, 0.13, 0.1, 0.06, 10, 0, -0.03, 0), '#f3ead2'],
  ]);
}
