// The first nightfall and the first rain need new shader programs (lamp lights and wet ground change the ground,
// walls, trees, ...). Compiling them all in one frame freezes the game for a moment, so they are prepared one per frame:
//  - for the lamps while the clock runs or the player has opened the clock panel, and for what is built later as it comes.
//    By night the other way round: for the day. The browser gets them to build in the background first, and they are drawn once they are ready.
//  - for rain after that, once the player opens the clock panel.
// Whatever is not ready in time compiles as usual.
import { scrapPaper } from '../core/first-draws.js';

const LOOK = 4; // s between two looks at what is new

export function addWarmUp(ctx, lamps, wet) {
  const { scene, camera, renderer } = ctx;
  let steps = null, wait = LOOK;
  const queue = [], known = new Set(); // { o or like, night, programs }: for the clock
  ctx.onUpdate((dt) => {
    // The lamps are placed in the background after the start; without them there is nothing to prepare yet.
    if (!ctx.lampHeads) return;
    if (!(ctx.sky.running || steps) || !lamps.prepare()) return; // steps: the clock panel is there to set another time
    if ((wait -= dt) <= 0) { wait = LOOK; look(); }
    ctx.stats.lampPrograms = queue.length;
    const next = queue.find((q) => !q.programs);
    if (next) next.programs = build(next);
    else if (!queue.length) steps?.shift()?.();
    else if (queue[0].programs.every((p) => p.isReady())) { const { o, night } = queue.shift(); if (o && inScene(o) && near(o)) compile(o, night); }
  });

  const list = (m) => (Array.isArray(m) ? m : [m]);
  const isLit = ({ material }) => list(material).some((m) => m.isMeshLambertMaterial || m.isMeshStandardMaterial || m.isMeshPhongMaterial);
  const isGlow = (o) => o.parent?.name === 'lamp-glow'; // comes late, and is hidden by day; one program does for day and night
  // perf.js hides a tiled mesh and draws its children instead; one tile will do. It hides those that are far away in the same way:
  // drawing one would send all of it to the graphics card, and its program is there already.
  const near = (o) => (o.layers.mask ? o : o.children.find((c) => c.isMesh && c.layers.mask));
  /** By what we know what has been prepared. */
  const keyOf = (material, { isInstancedMesh, instanceColor }, night) => [material.uuid, !!isInstancedMesh, !!instanceColor, night].join();
  const inScene = (o) => { while (o.parent) o = o.parent; return o === scene; };
  /** What is in the scene now and has not been drawn in the other half of the day yet. */
  function look() {
    const night = !lamps.prepare().visible;
    if (!lights.length) scene.traverse((o) => { if (o.isLight) lights.push(o); });
    scene.traverse((o) => {
      if (!o.material || !(isLit(o) || isGlow(o))) return;
      const key = [...list(o.material).map((m) => m.uuid), !!o.isInstancedMesh, !!o.instanceColor, o.receiveShadow, night && isLit(o)].join();
      if (known.has(key)) return;
      known.add(key);
      for (const m of list(o.material)) known.add(keyOf(m, o, night));
      queue.push({ o, night, programs: null });
    });
    // What is only built near the rider has a stand-in, and shadows have materials of their own.
    for (const like of ctx._warmed.lit.splice(0)) if (like.look || !known.has(keyOf(like.material, like.o, night))) queue.push({ like, night, programs: null });
  }
  /** Starts building the program and does not wait for it. */
  function build({ o, like, night }) {
    const group = lamps.prepare(), shown = group.visible;
    group.visible = night;
    try {
      if (like) return [ctx._warmed.compile(like)];
      renderer.compile({ traverse: (fn) => fn(o), traverseVisible() {} }, camera, scene);
    } finally { group.visible = shown; }
    return list(o.material).map((m) => renderer.properties.get(m).currentProgram);
  }

  const lights = [];
  const LAYER = 31; // nobody else draws on it
  const paper = scrapPaper(1, 1);

  /**
   * Draws `mesh` alone into one pixel that nobody sees, with the lamp lights on or off.
   * Drawing matters: renderer.compile() leaves part of the work to the first draw call.
   */
  const compile = (mesh, night) => {
    const group = lamps.prepare();
    if (!group) return;
    const o = near(mesh) || mesh;
    const old = { shown: group.visible, camera: camera.layers.mask, culled: o.frustumCulled, shadows: renderer.shadowMap.autoUpdate };
    const drawn = [o, ...lights];
    group.visible = night;
    o.frustumCulled = false;
    for (const d of drawn) d.layers.enable(LAYER);
    camera.layers.set(LAYER);
    renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(paper);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.shadowMap.autoUpdate = old.shadows;
    camera.layers.mask = old.camera;
    for (const d of drawn) d.layers.disable(LAYER);
    o.frustumCulled = old.culled;
    group.visible = old.shown;
  };
  const compileWet = (mesh, night) => {
    wet.soak(true);
    compile(mesh, night);
    wet.soak(!!ctx.sky.rain);
  };

  return function warmUp() {
    if (steps) return; // once is enough
    wait = 0;
    steps = [() => {
      const seen = new Set(), ground = wet.materials();
      scene.traverse((o) => {
        if (!ground.has(o.material)) return;
        const key = [o.material.uuid, !!o.isInstancedMesh, !!o.instanceColor, o.receiveShadow].join();
        if (seen.has(key)) return;
        seen.add(key);
        steps.push(() => compileWet(o, false), () => compileWet(o, true));
      });
    }];
  };
}
