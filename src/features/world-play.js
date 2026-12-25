// The colourful playground in front of the World Culture Museum. What stands there and where: src/yards/world-play.js; its patterns:
// src/yards/world-play-look.js. Made when the camera first comes near, then kept: one mesh, one for the ground, one for the rock.
import { clearLens } from '../core/lens-fade.js';
import { likeMesh } from '../core/warm-programs.js';
import { SOLID, bars, rubber, spot, worldPlay } from '../yards/world-play.js';
import { worldLook } from '../yards/world-play-look.js';

const REACH = { standard: 420, cinematic: 800 }; // m

export default {
  name: 'world-play',
  order: 98,
  init(ctx) {
    const { THREE, scene, camera } = ctx, fine = ctx.quality === 'cinematic', reach = REACH[ctx.quality] ?? REACH.standard, [x0, z0] = spot(25, 13);
    const make = (more) => (fine ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, ...more }) : new THREE.MeshLambertMaterial({ vertexColors: true }));
    const paint = worldLook(clearLens(make())), floor = worldLook(clearLens(make({ roughness: 0.85 }))), stone = ctx.materials.cover(make({ roughness: 0.9 }), 'rock');
    if (fine) ctx.sky?.reflect?.(paint);
    for (const m of [paint, floor, stone]) ctx.prepare(likeMesh(m));
    ctx.sky?.onChange?.((sky) => { floor.color.setScalar(sky.rain ? 0.7 : 1); stone.color.setScalar(sky.rain ? 0.7 : 1); });
    ctx.materials.near('rock', (x, z) => Math.hypot(x - x0, z - z0) < 120);
    for (const ring of SOLID) ctx.addCollider(new Float64Array(ring), 'rock');
    const parts = bars().map(({ from: [ax, az], to: [bx, bz], r }) => [ax - x0, az - z0, bx - x0, bz - z0, r]);
    ctx.posts.push({ kind: 'play', shade: [], items: [{ x: x0, z: z0 }], parts });

    const all = new THREE.Group(), ground = new THREE.Group(); // after the square, which writes no depth (terrain-drape.js)
    ground.renderOrder = 2.55;
    let job = null, done = false;
    function* build() {
      const y0 = ctx.heightAt(x0, z0), h = (x, z) => ctx.heightAt(x, z), { solid, rock } = yield* worldPlay(THREE, h, x0, y0, z0);
      const geometry = (list) => { const g = new THREE.BufferGeometry(); for (const [name, key] of [['position', 'p'], ['normal', 'n'], ['color', 'c'], ['aLook', 'look']]) if (list[key]) g.setAttribute(name, new THREE.Float32BufferAttribute(list[key], 3)); return g; };
      yield;
      for (const [g, m, name] of [[geometry(solid), paint, 'world-play'], [rubber(THREE, h, x0, y0, z0), floor, 'tree-beds'], [geometry(rock), stone, 'world-play-rock']]) {
        const mesh = new THREE.Mesh(g, m);
        mesh.name = name; mesh.position.set(x0, y0, z0);
        mesh.receiveShadow = true; mesh.castShadow = m !== floor; mesh.userData.noTile = true;
        (m === floor ? ground : all).add(mesh);
      }
      scene.add(all, ground);
      ctx.stats.worldPlay = { triangles: solid.p.length / 9 + rock.p.length / 9 };
    }
    ctx.onUpdate(() => {
      const far = Math.hypot(camera.position.x - x0, camera.position.z - z0) > reach;
      if (done) { all.visible = ground.visible = !far; return; }
      if (far && !job) return;
      job ??= build();
      let step;
      if (ctx.spare(() => (step = job.next()).done)) { done = true; job = null; }
    });
  },
};
