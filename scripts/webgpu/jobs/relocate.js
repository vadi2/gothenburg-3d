// A job for the workbench: how often do the rays' buffers move during a ride down Avenyn (the one of &bench)? Moves the bike and goes through the city as the renderer does, but draws nothing:
// about 3 minutes. Four sets of buffers on the same ride: Standard as it is, Standard with little room at the start, Cinematic, and the level below Standard. Says for each of them in which picture they moved. The city is that of the workbench: for Cinematic also start it with --quality cinematic.
const { createRays } = await load('rays/index.js'), { createCasters } = await load('scene/casters.js'), { ctx } = game, { THREE, scene, camera, player, renderer } = ctx, { device } = renderer.opened;
const WAY = [[545, 825], [482, 742], [383, 614], [319, 531], [225, 410], [200, 375], [170, 338], [137, 274], [124, 204], [106, 147]], WARM = 300;
const sets = [['standard', 'standard', 1.3e6], ['little room', 'standard', 1.3e6, 131072], ['cinematic', 'high', 5e6], ['low', 'low', 5e5]].map(([name, level, most, room]) => {
  const rays = createRays(device, { level, room }), casters = createCasters(THREE, rays, { most });
  return { name, rays, casters, was: 0, moves: [], jumps: 0, most: 0, nodes: 0 };
});
ctx.sky.setTime(12); ctx.sky.setRain(false); ctx.mode = 'ride'; player.walking = false; player.spawn(...WAY[0], Math.atan2(WAY[1][0] - WAY[0][0], WAY[1][1] - WAY[0][1]));
let goal = 1, n = 0, held = 0; const t0 = performance.now(), wait = () => new Promise((f) => { setTimeout(f, 0); });
for (; goal < WAY.length && performance.now() - t0 < 600000; n++) {
  const p = player.position;
  if (n >= WARM) {
    while (goal < WAY.length && Math.hypot(WAY[goal][0] - p.x, WAY[goal][1] - p.z) < 9) goal++;
    if (goal === WAY.length) break;
    const off = Math.atan2(WAY[goal][0] - p.x, WAY[goal][1] - p.z) - player.heading, turn = Math.atan2(Math.sin(off), Math.cos(off));
    player.autopilot = { throttle: 1, boost: Math.abs(turn) < 0.3, steer: Math.max(-1, Math.min(1, 2.5 * turn)) };
  } else player.autopilot = { throttle: 0, steer: 0 };
  ctx._update(1 / 75); scene.updateMatrixWorld(); camera.updateMatrixWorld();
  for (const s of sets) {
    s.casters.update(scene, camera, 1 / 75); s.rays.update();
    const now = s.rays.now;
    s.most = Math.max(s.most, now.triangles);
    if (now.relocated !== s.was) { if (n >= WARM) s.moves.push([n - WARM, Math.round(p.x), Math.round(p.z), now.triangles]); s.was = now.relocated; }
  }
  if (n % 60 === 0) { const { triangles, nodes } = sets[2].rays.stats; held = Math.max(held, nodes / Math.max(1, triangles)); device.queue.submit([]); await device.queue.onSubmittedWorkDone(); }
  await wait();
}
log(n - WARM, 'pictures', ((performance.now() - t0) / 1000).toFixed(0), 's; arrived:', goal === WAY.length, 'nodes for each triangle, at most', held.toFixed(3));
for (const s of sets) { const { cardBytes, usedBytes, nodes, triangles } = s.rays.stats; log(s.name, 'moved', s.was, 'times, on the way', JSON.stringify(s.moves), 'most triangles', s.most, 'at the end', triangles, nodes, 'MB', (cardBytes / 1e6).toFixed(0), 'used', (usedBytes / 1e6).toFixed(0)); s.rays.destroy(); }
player.autopilot = null; return 'reload';
