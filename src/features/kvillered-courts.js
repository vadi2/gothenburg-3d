// What grows in the courts at Fyrklöversgatan: shrubs, which yards.js plants, and growing boxes. Where: src/yards/kvillered-courts.js. Its ground is drawn by pitches.js, its pergolas by doorsteps.js.
import { BoxGeometry, Color, Float32BufferAttribute, Mesh, MeshLambertMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { likeMesh } from '../core/warm-programs.js';
import { KVILLERED_BOXES, KVILLERED_ROWS } from '../yards/kvillered-courts.js';

const LONGEST = 5, SEEN = 300;   // m: of one row, as the ground bends; from the eye
const PLANKS = '#8d7a60', SOIL = '#4d4137', LEAVES = '#5f7a41';

export default {
  name: 'kvillered-courts',
  order: 42,
  init(ctx) {
    const items = KVILLERED_ROWS.flatMap(([[ax, az], [bx, bz], wide], n) => {
      const long = Math.hypot(bx - ax, bz - az), many = Math.ceil(long / LONGEST), rot = Math.atan2(bx - ax, bz - az);
      return Array.from({ length: many }, (_, i) => {
        const t = (i + 0.5) / many;
        return { x: ax + (bx - ax) * t, z: az + (bz - az) * t, rot, len: long / many, wide, kind: 'shrubs', h: 0.7 + 0.4 * ((n * 0.618) % 1), luck: ((n + i) * 0.382) % 1 };
      });
    });
    (ctx.gardenHedges ??= []).push(...items);
    ctx.posts?.push({ kind: 'planting', items, shade: [], parts: ({ len }) => [[0, 0.4 - len / 2, 0, len / 2 - 0.4, 0.35]] });

    const parts = KVILLERED_BOXES.flatMap(({ x, z, rot }) => {
      const y = ctx.heightAt(x, z);
      return [[1.2, 0.75, PLANKS, 0.17], [1.08, 0.04, SOIL, 0.55], [0.8, 0.22, LEAVES, 0.62]].map(([wide, high, colour, up]) => {
        const g = new BoxGeometry(wide, high, wide).rotateY(rot).translate(x, y + up, z), c = new Color(colour).toArray();
        g.setAttribute('color', new Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => c).flat(), 3));
        return g;
      });
    });
    ctx.posts?.push({ kind: 'planting', items: KVILLERED_BOXES, shade: [], parts: () => [[0, 0, 0, 0, 0.6]] });
    const mesh = new Mesh(mergeGeometries(parts), new MeshLambertMaterial({ vertexColors: true }));
    mesh.name = 'growing-boxes';
    mesh.castShadow = mesh.receiveShadow = true;
    ctx.prepare?.(likeMesh(mesh.material));
    mesh.geometry.computeBoundingSphere();
    ctx.scene.add(mesh);
    ctx.onUpdate(() => { mesh.visible = mesh.geometry.boundingSphere.center.distanceTo(ctx.camera.position) < SEEN; });
  },
};
