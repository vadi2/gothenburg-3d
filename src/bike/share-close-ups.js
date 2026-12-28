// Swaps in the detailed bike-share models at the stations next to the camera. The models are built in steps once the
// city is ready, so they cost nothing while loading, and only a few stations have them at any time.
import * as THREE from 'three';
import { hash01 } from '../core/geo.js';
import { bikeMaterials } from './materials.js';
import { signMaps } from './sign-map.js';
import { LEFT_WAYS, dockDetail, shareBike, signDetail } from './share-bike.js';

const LEVELS = { standard: { count: 2, reach: 40, ways: 2 }, cinematic: { count: 5, reach: 110, ways: LEFT_WAYS } }; // ways: how many kinds of bikes
const KEEP = 6;                                       // m; a station keeps its models a little longer, against flicker
const LOOK_EVERY = 0.25;                              // s

/** bikesOf[i] = [first, end) in the bikes mesh; docks are docksPer per station, signs one. Returns moved(i, up): station i went up by so much. */
export function closeUps(ctx, { stations, bikesOf, docksPer, bikes, docks, sign }) {
  const { count, reach, ways } = LEVELS[ctx.quality] ?? LEVELS.standard;
  const kinds = [ // build, capacity, the simple mesh, its instances for a station
    ...Array.from({ length: ways }, (_, way) => ({ build: () => shareBike(way), per: docksPer, from: bikes, range: (i) => bikesOf[i], replace: true, takes: (k) => wayOf(k) === way })),
    { build: dockDetail, per: docksPer, from: docks, range: (i) => [i * docksPer, (i + 1) * docksPer] },
    { build: signDetail, per: 1, from: sign, range: (i) => [i, i + 1] },
  ];
  const wayOf = (k) => Math.floor(hash01(`way ${k}`) ** 1.6 * ways); // the last ones, with something in the basket, are rarer
  const at = new Float32Array(bikes.instanceMatrix.array); // all bikes in place
  let maps = null, materials = null, built = 0, warm = false, wait = 0, shown = [];

  function make(kind) {
    materials ??= bikeMaterials(ctx.quality, ctx.materials); // the rider has asked for the photos before the first frame
    const [geometry, list] = kind.build().build(materials);
    const m = new THREE.InstancedMesh(geometry, list, count * kind.per);
    m.name = `${kind.from.name}-close`;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); // refilled when the camera moves on; perf.js then culls per instance
    m.count = 0; m.frustumCulled = false;
    m.castShadow = !!kind.replace; m.receiveShadow = false;
    kind.close = m;
  }

  function show(list) {
    bikes.instanceMatrix.array.set(at);
    for (const { from, close, range, replace, takes } of kinds) {
      const src = replace ? at : from.instanceMatrix.array;
      let n = 0;
      for (const i of list) for (let [k, end] = range(i); k < end; k++) {
        if (takes && !takes(k)) continue;
        close.instanceMatrix.array.set(src.subarray(16 * k, 16 * k + 16), 16 * n++);
        if (replace) from.instanceMatrix.array.fill(0, 16 * k, 16 * k + 12); // no size: not drawn, but still in its place
      }
      close.count = n;
      close.instanceMatrix.needsUpdate = true;
      if (replace) from.instanceMatrix.needsUpdate = true;
    }
    maps.show(list);
    shown = list;
  }

  ctx.onUpdate((dt) => {
    if (!ctx.timings.built || (wait -= dt) > 0) return;
    if (built < kinds.length) { // one per frame, then their shaders in the background
      make(kinds[built++]);
      if (built < kinds.length) return;
      ctx.sky?.reflect(Object.values(materials));
      maps = signMaps(ctx, { count, stations, signs: sign });
      const all = new THREE.Group().add(...kinds.map((k) => k.close), ...maps.meshes);
      const done = () => { for (const k of kinds) k.from.add(k.close); if (maps.meshes.length) sign.add(...maps.meshes); warm = true; }; // children: hidden together with the simple ones
      ctx.background('bike-share', ctx.renderer.compileAsync(all, ctx.camera, ctx.scene).then(done, done));
    }
    if (!warm) return;
    wait = LOOK_EVERY;
    const { x, y, z } = ctx.camera.position;
    const near = [];
    stations.forEach((s, i) => {
      const d = Math.hypot(s.x - x, s.z - z) - (shown.includes(i) ? KEEP : 0);
      if (d < reach) near.push([d, i]);
    });
    if (near.length && y - ctx.heightAt(x, z) > reach) near.length = 0; // flying high above
    const list = near.sort((a, b) => a[0] - b[0]).slice(0, count).map(([, i]) => i);
    if (list.length !== shown.length || list.some((i) => !shown.includes(i))) show(list);
    else if (!ctx.covered) maps.update(LOOK_EVERY); // the big map needs the engine for itself
  });
  return (i, up) => {
    for (let [k, end] = bikesOf[i]; k < end; k++) at[16 * k + 13] += up;
    if (shown.includes(i)) { maps.show(shown.filter((k) => k !== i)); show(shown); }
  };
}
