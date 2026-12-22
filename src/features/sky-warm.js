// The first nightfall and the first rain need new shader programs (lamp lights and wet ground change the ground,
// walls, trees, ...). Compiling them all in one frame freezes the game for a moment, so as soon as the player
// opens the clock panel they are prepared one per frame. Whatever is not ready in time compiles as usual.
export function addWarmUp(ctx, lamps, wet) {
  const { scene, camera, renderer } = ctx;
  let steps = null;
  ctx.onUpdate(() => {
    if (!steps?.length) return;
    // The lamps are placed in the background after the start; without them there is nothing to prepare yet.
    if (ctx.lampHeads) steps.shift()();
  });

  const lights = [];
  const LAYER = 31; // nobody else draws on it

  /**
   * Draws `mesh` alone into one pixel, with the lamp lights on or off; the real frame then paints over it.
   * Drawing matters: renderer.compile() leaves part of the work to the first draw call.
   */
  const compile = (mesh, night) => {
    const group = lamps.prepare();
    if (!group) return;
    // perf.js hides a tiled mesh and draws its children instead; one tile will do.
    const o = mesh.layers.mask ? mesh : mesh.children.find((c) => c.isMesh);
    if (!o) return;
    const old = { shown: group.visible, camera: camera.layers.mask, culled: o.frustumCulled, shadows: renderer.shadowMap.autoUpdate };
    const drawn = [o, ...lights];
    group.visible = night;
    o.frustumCulled = false;
    for (const d of drawn) d.layers.enable(LAYER);
    camera.layers.set(LAYER);
    renderer.shadowMap.autoUpdate = false;
    renderer.setScissorTest(true);
    renderer.setScissor(0, 0, 1, 1);
    renderer.render(scene, camera);
    renderer.setScissorTest(false);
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
    steps = [() => lamps.prepare(), () => {
      const seen = new Set(), ground = wet.materials();
      scene.traverse((o) => {
        if (o.isLight) lights.push(o);
        if (!o.material || Array.isArray(o.material)) return;
        const key = [o.material.uuid, !!o.isInstancedMesh, !!o.instanceColor, o.receiveShadow].join();
        if (seen.has(key)) return;
        seen.add(key);
        if (o.material.isMeshLambertMaterial || o.material.isMeshStandardMaterial || o.material.isMeshPhongMaterial || o.parent?.name === 'lamp-glow') steps.push(() => compile(o, true));
        if (ground.has(o.material)) steps.push(() => compileWet(o, false), () => compileWet(o, true));
      });
    }];
  };
}
