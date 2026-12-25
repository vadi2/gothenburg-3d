// What stands on the sand of Kärralund's riding school: fences of three rails, roofs over hay, jumps. Places: yards/karralund-paddocks.js; the sand itself is drawn by pitches.js.
import { BoxGeometry, Color, Float32BufferAttribute, Mesh, MeshLambertMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FENCES, JUMPS, RACKS } from '../yards/karralund-paddocks.js';

const PIECE = 2.4, HIGH = 1.3, RAILS = [0.45, 0.85, 1.24]; // m: from post to post, a post, the middles of the rails
const WOOD = '#8b8377', TOP = '#d8d5ca', ROOF = '#cfd8dc', HAY = '#a08f5c', STRIPES = ['#e8e6df', '#a5433a'];
const RACK = [2.2, 2, 1.9], JUMP = [3.8, 0.7]; // m: how wide, deep and high; how long, how high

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
    /** Nobody rides through a box round x, z. */
    const block = (x, z, rot, long, deep) => {
      const c = Math.cos(rot), s = Math.sin(rot);
      ctx.addCollider(Float64Array.from([[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([a, b]) => { const u = (a * long) / 2, v = (b * deep) / 2; return [x + u * c + v * s, z - u * s + v * c]; })), 'landmark');
    };
    const place = (name, build) => {
      parts = [];
      build();
      const mesh = new Mesh(mergeGeometries(parts), new MeshLambertMaterial({ vertexColors: true }));
      mesh.name = `karralund-${name}`;
      mesh.castShadow = mesh.receiveShadow = true;
      ctx.scene.add(mesh);
    };
    const fence = (line) => {
      const post = (x, z) => add(0.12, HIGH + 0.3, 0.12, WOOD, x, ctx.heightAt(x, z) + HIGH / 2 - 0.15, z, 0);
      post(...line[0]);
      for (let i = 1; i < line.length; i++) {
        const [ax, az] = line[i - 1], [bx, bz] = line[i], long = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(long / PIECE)), rot = -Math.atan2(bz - az, bx - ax);
        for (let k = 0; k < n; k++) {
          const at = (t) => [ax + (bx - ax) * t, az + (bz - az) * t], from = at(k / n), to = at((k + 1) / n), [x, z] = at((k + 0.5) / n);
          const low = ctx.heightAt(...from), rise = ctx.heightAt(...to) - low, wide = long / n;
          post(...to);
          for (const y of RAILS) add(Math.hypot(wide, rise), 0.12, 0.04, y === RAILS.at(-1) ? TOP : WOOD, x, low + rise / 2 + y, z, rot, Math.atan2(rise, wide));
          block(x, z, rot, wide, 0.1);
        }
      }
    };

    place('riding-ground', () => {
      FENCES.ground.forEach(fence);
      for (const [x, z] of JUMPS) {
        const y = ctx.heightAt(x, z), [long, high] = JUMP;
        for (const side of [-1, 1]) add(0.1, 1.1, 0.5, STRIPES[0], x + (side * long) / 2, y + 0.55, z, 0);
        for (let k = 0; k < 6; k++) add(long / 6, 0.1, 0.1, STRIPES[k % 2], x + ((k - 2.5) * long) / 6, y + high, z, 0);
        block(x, z, 0, long + 0.1, 0.3);
      }
    });
    place('paddocks', () => {
      FENCES.paddocks.forEach(fence);
      for (const [x, z] of RACKS) {
        const y = ctx.heightAt(x, z), [long, deep, high] = RACK;
        for (const a of [-1, 1]) for (const b of [-1, 1]) add(0.1, high + 0.2, 0.1, WOOD, x + a * (long / 2 - 0.15), y + high / 2 - 0.1, z + b * (deep / 2 - 0.15), 0);
        add(long, 0.08, deep, ROOF, x, y + high + 0.04, z, 0);
        add(long - 0.5, 1.1, deep - 0.5, HAY, x, y + 0.5, z, 0);
        block(x, z, 0, long - 0.2, deep - 0.2);
      }
    });
  },
};
