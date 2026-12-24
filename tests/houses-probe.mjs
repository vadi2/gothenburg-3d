import { drawing, startUndrawn } from './lib/frames.mjs';
import { finish, page } from './lib/quality-page.mjs';
page.on('console', (m) => { if (m.text().startsWith('@@')) console.log(m.text()); });
await startUndrawn(page);
await page.goto(`${page.base}/?ride&x=0&z=0&t=13&quality=standard&only=environment,terrain,buildings,landmarks-buildings,landmarks-city,landmarks-river,sky-ridges`);
await page.waitForFunction(() => window.__game?.ready, null, { timeout: 180_000 });
await page.keyboard.press('KeyF');
await page.evaluate(() => { window.__game.ctx.renderer.setAnimationLoop(null); });
await drawing(page, true);
await page.setViewportSize({ width: 480, height: 270 });
await page.evaluate(() => {
  const { ctx, land, player } = window.__game, { renderer, scene, camera } = ctx, gl = renderer.getContext(), px = new Uint8Array(4);
  const log = (...a) => console.log('@@ ' + a.join(' '));
  const time = () => { const t = Date.now(); renderer.render(scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return Date.now() - t; };
  const t00 = Date.now();
  for (const [name, x, z] of [['458,746', 458, 746], ['torg', 0, 0], ['-900,900', -900, 900]]) {
    land(x, z);
    if (name !== 'torg') player.spawn(player.position.x, player.position.z, Math.atan2(x - player.position.x, z - player.position.z));
    for (let i = 0; i < 40; i++) ctx._update(0.05);
    log('VIEW', name, time(), time(), 'calls', renderer.info.render.calls, 'triangles', renderer.info.render.triangles);
    const shadows = renderer.shadowMap.enabled, auto = renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate = false; log(' no shadow update', time()); renderer.shadowMap.autoUpdate = auto;
    const all = [];
    scene.traverseVisible((o) => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.layers.test(camera.layers)) all.push(o); });
    const masks = new Map(all.map((o) => [o, o.layers.mask]));
    const only = (set) => { for (const o of all) o.layers.mask = set.has(o) ? masks.get(o) : 0; return time(); };
    let rest = all;
    for (let round = 0; round < 6 && Date.now() - t00 < 400_000; round++) {
      const whole = only(new Set(rest));
      log(' round', round, rest.length, 'things', whole, 'ms');
      if (whole < 700) break;
      let part = rest;
      while (part.length > 1) {
        const a = part.slice(0, part.length >> 1), b = part.slice(part.length >> 1), ta = only(new Set(a));
        if (ta > 600) part = a; else { const tb = only(new Set(b)); if (tb < 600) { log('  split', a.length, ta, b.length, tb); break; } part = b; }
      }
      const o = part[0], m = [o.material].flat()[0], path = []; for (let p = o; p; p = p.parent) path.push(p.name || p.type);
      log('  FOUND', part.length, only(new Set(part)), 'ms', path.join('<'), 'material', m.type, m.name, 'key', String(m.customProgramCacheKey?.()).slice(0, 80), 'vertices', o.geometry.attributes.position?.count, 'index', o.geometry.index?.count, 'instances', o.count, 'castShadow', o.castShadow, 'attributes', Object.entries(o.geometry.attributes).map(([k, v]) => `${k}:${v.itemSize}${(v.array ?? v.data?.array)?.constructor.name[0]}`).join());
      const same = rest.filter((q) => q !== o && [q.material].flat().includes(m));
      if (same.length) log('  others with this material', same.length, only(new Set(same)));
      const out = new Set([...part, ...same]); rest = rest.filter((q) => !out.has(q));
    }
    for (const [o, v] of masks) o.layers.mask = v;
  }
});
await finish();
