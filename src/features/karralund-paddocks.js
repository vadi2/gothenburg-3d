// What stands on the sand of Kärralund's riding school: fences of three rails and jumps; and the horses' yard in the wood, with small roofs over hay. Places: yards/karralund-paddocks.js; the sand itself is drawn by pitches.js. The same fences beyond the map, at Helenedal: yards/riding-pens.js.
import { BoxGeometry, Color, Float32BufferAttribute, Mesh, MeshLambertMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FENCES, JUMPS, SHELTERS } from '../yards/karralund-paddocks.js';
import { RIDING_FENCES } from '../yards/riding-ground.js';
import { HELENEDAL_FENCES } from '../yards/riding-pens.js';
import { RIDING_YARD_FENCES } from '../yards/delsjo-grounds.js';
import { slim } from '../yards/slim.js';

const PIECE = 2.4, HIGH = 1.3, RAILS = [0.45, 0.85, 1.24]; // m: from post to post, a post, the middles of the rails
const WOOD = '#8b8377', TOP = '#d8d5ca', SHEET = '#dfe3e4', HAY = '#a8965c', STRIPES = ['#e8e6df', '#a5433a'];
const JUMP = [3.8, 0.7]; // m: how long, how high

export default {
  name: 'karralund-paddocks',
  order: 21,
  init(ctx) {
    let parts;
    const add = (long, high, deep, colour, x, y, z, rot, slope = 0) => {
      const g = new BoxGeometry(long, high, deep).toNonIndexed().rotateZ(slope).rotateY(rot).translate(x, y, z), c = new Color(colour).toArray();
      g.deleteAttribute('uv');
      g.setAttribute('color', new Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => c).flat(), 3));
      parts.push(g);
    };
    let solid = []; // { x, z, rot, len }: what nobody rides through. As posts, not colliders: a bike would jump over a wall this thin, and the camera would not look through it
    const place = (name, build) => {
      parts = [];
      build();
      const mesh = new Mesh(mergeGeometries(parts), new MeshLambertMaterial({ vertexColors: true }));
      mesh.name = `karralund-${name}`;
      mesh.castShadow = mesh.receiveShadow = true;
      return slim(mesh);
    };
    const fence = (line, high = ctx.heightAt) => {
      const post = (x, z) => add(0.12, HIGH + 0.3, 0.12, WOOD, x, high(x, z) + HIGH / 2 - 0.15, z, 0);
      post(...line[0]);
      for (let i = 1; i < line.length; i++) {
        const [ax, az] = line[i - 1], [bx, bz] = line[i], long = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(long / PIECE)), rot = -Math.atan2(bz - az, bx - ax);
        for (let k = 0; k < n; k++) {
          const at = (t) => [ax + (bx - ax) * t, az + (bz - az) * t], from = at(k / n), to = at((k + 1) / n), [x, z] = at((k + 0.5) / n);
          const low = high(...from), rise = high(...to) - low, wide = long / n;
          post(...to);
          for (const y of RAILS) add(Math.hypot(wide, rise), 0.12, 0.04, y === RAILS.at(-1) ? TOP : WOOD, x, low + rise / 2 + y, z, rot, Math.atan2(rise, wide));
          solid.push({ x, z, rot: Math.atan2(bx - ax, bz - az), len: wide });
        }
      }
    };

    const { scene } = ctx;
    scene.add(place('riding-ground', () => {
      FENCES.ground.forEach((line) => fence(line));
      for (const [x, z] of JUMPS) {
        const y = ctx.heightAt(x, z), [long, high] = JUMP;
        for (const side of [-1, 1]) add(0.1, 1.1, 0.5, STRIPES[0], x + (side * long) / 2, y + 0.55, z, 0);
        for (let k = 0; k < 6; k++) add(long / 6, 0.1, 0.1, STRIPES[k % 2], x + ((k - 2.5) * long) / 6, y + high, z, 0);
        solid.push({ x, z, rot: Math.PI / 2, len: long + 0.1 });
      }
    }));
    scene.add(place('paddocks', () => FENCES.paddocks.forEach((line) => fence(line))));
    scene.add(place('yard', () => {
      FENCES.yard.forEach((line) => fence(line));
      for (const [x, z, long, deep] of SHELTERS) {
        const y = ctx.heightAt(x, z);
        for (const i of [-1, 1]) for (const k of [-1, 1]) add(0.09, 2.2, 0.09, WOOD, x + i * (long / 2 - 0.2), y + 0.9, z + k * (deep / 2 - 0.2), 0);
        add(long, 0.08, deep, SHEET, x, y + 2.02, z, 0);
        add(long - 0.6, 0.8, deep - 0.6, HAY, x, y + 0.35, z, 0);
        solid.push({ x, z, rot: Math.PI / 2, len: long });
      }
    }));
    scene.add(place('skatas', () => RIDING_FENCES.forEach((line) => fence(line)))); // the riding ground in the wood by Skatås
    scene.add(place('riding-yard', () => RIDING_YARD_FENCES.forEach((line) => fence(line)))); // south of it, by Delsjön
    const stop = () => ctx.posts.push({ kind: 'fence', items: solid, parts: ({ len }) => { const a = Math.max(0, len / 2 - 0.1); return [[0, -a, 0, a, 0.05]]; } });
    stop();

    if (!ctx.outskirtsBuilding) return; // no ground there
    ctx.later('helenedal-pens', async ({ add: show, until }) => {
      await until(() => !ctx.outskirtsBuilding);
      if (!ctx.terrain?.drawnAt) throw new Error('no ground beyond the map');
      solid = [];
      await show(place('helenedal', () => HELENEDAL_FENCES.forEach((line) => fence(line, ctx.terrain.drawnAt))));
      stop();
    }, { standard: true });
  },
};
