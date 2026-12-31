const { cityPage } = await import(`${process.env.ROOT}/tests/lib/city-page.mjs`);
const city = await cityPage({ x: -688, z: 1439, t: 14 });
console.log(process.env.ROOT.split('/').pop(), JSON.stringify(await city.page.evaluate((ALL) => {
  const { ctx } = window.__game, cars = ctx.posts.filter((p) => p.kind === 'vehicle').flatMap((p) => p.items), player = ctx.player;
  const from = (c, { x, z }) => { const dx = x - c.x, dz = z - c.z, s = Math.sin(c.rot), k = Math.cos(c.rot); return [Math.abs(dx * s + dz * k), Math.abs(dz * s - dx * k)]; };
  const inCar = (c, p) => { const [a, b] = from(c, p); return a < c.type.length / 2 && b < c.type.width / 2 && Math.abs(p.y - c.y) < 2.5; };
  const at = player.position, out = []; let n = 0;
  for (const [i, car] of cars.entries()) {
    const close = [[-1007, 1690], [-691, 1444]].some(([x, z]) => Math.hypot(car.x - x, car.z - z) < 25);
    if (!close && i % ALL) continue;
    const near = cars.filter((c) => Math.abs(c.x - car.x) < 60 && Math.abs(c.z - car.z) < 60), { x, z, rot } = car, s = Math.sin(rot), k = Math.cos(rot);
    window.__game.land(x + 3 * k, z - 3 * s);
    for (const facing of [null, rot, rot + Math.PI]) {
      if (facing !== null) player.spawnOnRoad(x + 3 * k, z - 3 * s, facing, true);
      n++; ctx._update(0.05);
      const e = ctx.camera.position, hit = near.find((c) => inCar(c, e));
      if (hit) out.push([i, close ? 'P' : '', +e.x.toFixed(1), +e.z.toFixed(1), +e.y.toFixed(1), +at.x.toFixed(1), +at.z.toFixed(1), +at.y.toFixed(1), +hit.x.toFixed(1), +hit.z.toFixed(1), +hit.y.toFixed(1), hit.type.name]);
    }
  }
  return { cars: cars.length, n, bad: out.length, out: out.slice(0, 40) };
}, 9)));
await city.close();
