// What stands on the open ground by Röda Sten's art hall (T46): painted boulders, the long wall for spray paint, the workshop of two containers, skate ramps. Where all of it is, and what is a guess: yards/roda-sten-park.js.
import { hash01 } from '../core/geo.js';
import { artMesh, uv } from '../landmarks/graffiti.js';
import { BOULDERS, CONTAINERS, LEDGES, MAST, PUCK, RAIL, RAMPS, SLATS, TABLES, TEETH, TOOTH_HIGH, WALL, WALL_HIGH, WEDGE } from '../yards/roda-sten-park.js';
import { stoneMaterial, stoneShape } from '../yards/water-stones.js';
import { box, cyl, model } from './street-models.js';

const SEEN = 350; // m
const DEEP = 0.4; // m into the ground
const THICK = 0.14; // m, the wall
const BLACK = '#1d1c1f', WOOD = '#a3907a', CONCRETE = '#a09e97', STEEL = '#8b9094';
const PAINT = ['#d9d4c9', '#e58fb8', '#58b7c9', '#e8c63f', '#76b766', '#e2703f', '#9a7cc4', '#f0ede4', '#d14a4a', '#5b89c9'];

export default {
  name: 'roda-sten-park',
  order: 46,
  init(ctx) {
    const { THREE: T, scene, camera } = ctx, ground = ctx.heightAt, parts = [], art = { pos: [], uv: [] };
    const [X, Z] = WALL[4], base = ground(X, Z);
    /** Puts shapes that stand at the origin on the ground at x, z. */
    const stand = (x, z, rot, shapes) => { const y = ground(x, z) - base; for (const [shape, colour] of shapes) parts.push([shape.rotateY(rot).translate(x, y, z), colour]); };
    /** Paint on an upright face, `corners` as [how far along, height] from (ax, az) towards (bx, bz), pushed `out` to its right. */
    const spray = (ax, az, bx, bz, out, y, part, corners, from, share) => {
      const l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l;
      for (let i = 1; i < corners.length - 1; i++) for (const [s, h] of [corners[0], corners[i], corners[i + 1]]) {
        art.pos.push(ax + ux * s - uz * out, y + h, az + uz * s + ux * out);
        art.uv.push(...uv(part, from + (share * s) / l, Math.min(1, h / (WALL_HIGH + 0.1))));
      }
    };

    WALL.slice(1).forEach(([bx, bz], i) => {
      const [ax, az] = WALL[i], long = Math.hypot(bx - ax, bz - az), y = Math.min(ground(ax, az), ground(bx, bz)) - base, rot = Math.atan2(az - bz, bx - ax);
      const add = (shape) => parts.push([shape.rotateY(rot).translate(ax, y, az), BLACK]);
      add(box(T, long + THICK, WALL_HIGH + DEEP, THICK, long / 2, (WALL_HIGH - DEEP) / 2, 0));
      for (const [panel, from, to, top] of TEETH) if (panel === i) add(tooth(T, from * long, to * long, top * long));
      const share = Math.min(0.96, long / WALL_HIGH / 2), off = (n) => hash01(i * 7 + n) * (1 - share), edge = [[0, 0.05], [long, 0.05], [long, WALL_HIGH - 0.04], [0, WALL_HIGH - 0.04]];
      spray(ax, az, bx, bz, THICK / 2 + 0.015, y, i % 2 ? 'more' : 'tags', edge, off(1), share);
      spray(bx, bz, ax, az, THICK / 2 + 0.015, y, i === 5 ? 'mural' : i % 2 ? 'tags' : 'more', edge, off(2), share);
    });

    for (const [x, z, rot, long, wide, high] of CONTAINERS) {
      stand(x, z, rot, [[box(T, long, high + DEEP, wide, 0, (high - DEEP) / 2, 0), '#4f6f86']]);
      const at = (u, v) => corner(x, z, rot, u, v), y = ground(x, z) - base, a = long / 2, b = wide / 2;
      [[[-a, b], [a, b]], [[a, b], [a, -b]], [[a, -b], [-a, -b]], [[-a, -b], [-a, b]]].forEach(([from, to], i) => {
        const l = i % 2 ? wide : long, share = l / 7;
        spray(...at(...from), ...at(...to), 0.02, y, i % 2 ? 'more' : 'tags', [[0, 0.05], [l, 0.05], [l, high - 0.1], [0, high - 0.1]], (1 - share) * (i / 3), share);
      });
    }
    {
      const [x, z, rot, long, wide] = SLATS, shapes = [-1, 1].map((k) => [box(T, 0.1, 0.16, wide, (k * long) / 2 - k * 0.3, 2.68, 0), WOOD]); // from one container to the other, and the slats across them
      for (let v = -wide / 2 + 0.1; v < wide / 2; v += 0.4) shapes.push([box(T, long, 0.05, 0.14, 0, 2.785, v), WOOD]);
      stand(x, z, rot, shapes);
    }
    for (const [x, z, rot] of TABLES) {
      const shapes = [[box(T, 1.8, 0.05, 0.75, 0, 0.74, 0), '#4a4440']];
      for (const k of [-1, 1]) shapes.push([box(T, 1.8, 0.05, 0.26, 0, 0.44, k * 0.68), '#4a4440'], [box(T, 0.07, 0.07, 1.5, k * 0.65, 0.4, 0), '#38332f'], [box(T, 0.07, 0.8, 0.4, k * 0.65, 0.33, 0), '#38332f']);
      stand(x, z, rot, shapes);
    }
    stand(...MAST, 0, [[cyl(T, 0.07, 0.13, 12 + DEEP, 10, 0, 6 - DEEP / 2, 0), STEEL], ...[11.8, 11, 10.1, 9.4].map((y, i) => [box(T, 0.55, 0.3, 0.3, -0.3, y, i % 2 ? 0.12 : -0.12), '#34373a'])]);
    for (const [x, z, rot, long, wide, high] of LEDGES) stand(x, z, rot, [[box(T, long, 0.28, wide, 0, high - 0.14, 0), CONCRETE], ...[-1, 1].map((k) => [box(T, 0.4, high, wide, k * (long / 2 - 0.3), high / 2 - 0.2, 0), CONCRETE])]);
    { const [x, z, rot, long] = RAIL; stand(x, z, rot, [[box(T, long, 0.06, 0.06, 0, 0.32, 0), STEEL], ...[-1, 1].map((k) => [box(T, 0.05, 0.4, 0.05, k * long * 0.42, 0.14, 0), STEEL])]); }
    { const [x, z, rot, long, wide, high] = WEDGE; stand(x, z, rot, [[profile(T, [[-long / 2, -DEEP], [long / 2, -DEEP], [long / 2, high], [long / 2 - 0.1, high], [-long / 2, 0]], wide), '#6b4a36']]); }
    for (const [x, z, rot, long, wide, high, curve] of RAMPS) stand(x, z, rot, ramp(T, long, wide, high, curve));

    const things = new T.Mesh(model(T, parts), new T.MeshLambertMaterial({ vertexColors: true }));
    Object.assign(things, { name: 'roda-sten-park', castShadow: true, receiveShadow: true });
    const pink = new T.Mesh(new T.CircleGeometry(PUCK.pink, 32).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: '#cf9a9b', polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    const slope = (dx, dz) => ground(PUCK.x - dx, PUCK.z - dz) - ground(PUCK.x + dx, PUCK.z + dz); // it lies as the ground does
    pink.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(slope(PUCK.pink, 0), 2 * PUCK.pink, slope(0, PUCK.pink)).normalize());
    pink.position.set(PUCK.x, ground(PUCK.x, PUCK.z) - base + 0.07, PUCK.z); pink.receiveShadow = true;
    const stones = boulders(ctx, base), group = new T.Group();
    group.position.y = base;
    group.add(things, pink, stones, artMesh(ctx, art, 0));
    scene.add(group);

    const bars = (items, parts) => ctx.posts.push({ kind: 'barrier', items, shade: [], parts });
    const lying = ({ long, wide }) => { const r = Math.min(long, wide) / 2, a = Math.max(0, long / 2 - r), b = Math.max(0, wide / 2 - r); return [[-a, -b, a, b, r]]; };
    bars(WALL.slice(1).map(([bx, bz], i) => { const [ax, az] = WALL[i]; return { x: (ax + bx) / 2, z: (az + bz) / 2, rot: Math.atan2(az - bz, bx - ax), long: Math.hypot(bx - ax, bz - az), wide: THICK }; }), lying);
    bars([...LEDGES, WEDGE, [...RAIL, 0.1]].map(([x, z, rot, long, wide]) => ({ x, z, rot, long, wide })), lying);
    bars(TABLES.map(([x, z, rot]) => ({ x, z, rot, long: 1.8, wide: 1.6 })), lying);
    bars(BOULDERS.concat([[PUCK.x, PUCK.z]]).map(([x, z]) => ({ x, z, rot: 0 })), () => [[0, 0, 0, 0, 0.42]]);
    ctx.posts.push({ kind: 'pole', items: [{ x: MAST[0], z: MAST[1], rot: 0 }], parts: () => [[0, 0, 0, 0, 0.13]] });
    for (const [x, z, rot, long, wide] of [...CONTAINERS, ...RAMPS]) ctx.addCollider([[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([i, j]) => corner(x, z, rot, (i * long) / 2, (j * wide) / 2)), 'building');

    ctx.onUpdate(() => { const p = camera.position; group.visible = Math.hypot(p.x - X, p.z - Z) < SEEN; });
    ctx.stats.rodaStenPark = { triangles: things.geometry.attributes.position.count / 3, boulders: BOULDERS.length };
  },
};

/** Where the point (u, v) of a thing that stands at x, z and is turned by rot lies in the world. */
const corner = (x, z, rot, u, v) => { const c = Math.cos(rot), s = Math.sin(rot); return [x + u * c + v * s, z - u * s + v * c]; };

/** The painted boulders, and the dark red stone in the middle of the concrete place. */
function boulders(ctx, base) {
  const { THREE: T } = ctx, all = [...BOULDERS, [PUCK.x, PUCK.z]], mesh = new T.InstancedMesh(stoneShape(T), stoneMaterial(ctx, 'painted-boulders', [BOULDERS[0], BOULDERS[22], BOULDERS.at(-1)]), all.length);
  const spot = new T.Object3D(), colour = new T.Color();
  all.forEach(([x, z], i) => {
    const luck = hash01(i * 31 + 5), size = 0.42 + 0.14 * luck;
    spot.position.set(x, ctx.heightAt(x, z) - base + 0.2, z);
    spot.rotation.y = hash01(i * 17 + 3) * 6.28;
    spot.scale.set(size * 1.15, size, size * 0.95);
    spot.updateMatrix();
    mesh.setMatrixAt(i, spot.matrix);
    mesh.setColorAt(i, colour.set(i === BOULDERS.length ? '#8e4038' : PAINT[Math.floor(hash01(i * 13 + 1) * PAINT.length)]));
  });
  Object.assign(mesh, { castShadow: true, receiveShadow: true });
  mesh.computeBoundingSphere();
  return mesh;
}

/** An outline [along, height], against the clock, drawn `wide` across, its middle at 0. */
function profile(T, outline, wide) {
  return new T.ExtrudeGeometry(new T.Shape(outline.map(([x, y]) => new T.Vector2(x, y))), { depth: wide, bevelEnabled: false, steps: 1 }).translate(0, 0, -wide / 2);
}

/** A tooth on top of the wall, between two places along it and highest at `top`. */
const tooth = (T, from, to, top) => profile(T, [[from, WALL_HIGH - 0.02], [to, WALL_HIGH - 0.02], [top, WALL_HIGH + TOOTH_HIGH]], THICK);

/** Two curves that face each other over a flat floor, each with a deck behind it and a rail on that. */
function ramp(T, long, wide, high, curve) {
  const a = long / 2, deck = 0.6, right = [];
  for (let k = 0; k <= 8; k++) { const u = (k / 8) * curve; right.push([a - deck - curve + u, 0.12 + (high - 0.12) * (1 - Math.sqrt(1 - (u / curve) ** 2 * 0.96)) / 0.8]); }
  right.push([a, right.at(-1)[1]]);
  const top = right.at(-1)[1], outline = [[-a, -DEEP], [a, -DEEP], ...[...right].reverse(), ...right.map(([x, y]) => [-x, y])];
  const shapes = [[profile(T, outline, wide), WOOD]];
  for (const k of [-1, 1]) {
    shapes.push([cyl(T, 0.03, 0.03, wide, 6, 0, 0, 0).rotateX(Math.PI / 2).translate(k * (a - deck), top + 0.01, 0), STEEL], [box(T, 0.06, 0.08, wide, k * (a - 0.04), top + 1, 0), '#5c6f79'], [box(T, 0.04, 0.7, wide, k * (a - 0.02), top + 0.45, 0), '#4c5a63']);
  }
  return shapes;
}
