// The tram stops are lit at night: strip lights under the roofs of the map, a lamp or a roof near nearly every platform, signs one can read;
// and none of that by day. The light on the ground lies over the platforms, not under them. Build first (npm run build). Usage: node tests/tram-stop-lights.mjs
import { cityPage } from './lib/city-page.mjs';

const ROOFS = 150, FAR = 14, DARK = 13; // 190 roofs on 25 December; m to the next light; 3 platforms were farther from one, with no pole near them; 30 before there were such lights
let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

let city;
try {
  city = await cityPage();
  const r = await city.page.evaluate(() => {
    const { ctx } = window.__game, group = ctx.scene.getObjectByName('tram-stop-lights');
    let sign = null;
    ctx.scene.traverse((o) => { if (o.material?.name === 'tram-stop-sign') sign = o.material; });
    const at = (hour) => { ctx.sky.setTime(hour); ctx._update(0.01); return { on: group.visible, light: group.children[0].material.color.r, sign: sign.emissive.r }; };
    const { time, running } = ctx.sky, day = at(13), night = at(23);
    ctx.sky.setTime(time); if (running) ctx.sky.run(true);
    ctx._update(0.01);
    // Where it shines on a platform it lies above it; what hangs under the roofs is higher than a head.
    let on = 0, buried = 0, low = 0, bad = 0, triangles = 0;
    const lights = [];
    for (const { geometry: { attributes: { position: p, color: c } } } of group.children) for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), up = p.getY(i) - ctx.heightAt(x, z), top = ctx.platformAt(x, z);
      if (!Number.isFinite(up) || !Number.isFinite(c.getX(i))) bad++;
      if (up > 1 && up < 2) low++;
      if (up < 1 && top > 0) { on++; if (up < top) buried++; }
      if (c.getX(i) > 0.9) lights.push([x, z]);
      triangles += 1 / 3;
    }
    for (let i = 0; i < ctx.lampHeads.length; i += 3) lights.push([ctx.lampHeads[i], ctx.lampHeads[i + 2]]);
    const far = ctx.platforms.map(({ w, kerb }) => { const q = kerb[kerb.length >> 1], x = q.x + (q.rx * w) / 2, z = q.z + (q.rz * w) / 2; return { x, z, d: Math.min(...lights.map(([a, b]) => Math.hypot(a - x, b - z))) }; });
    return { stats: ctx.stats.stopLights, day, night, on, buried, low, bad, far, triangles: Math.round(triangles) };
  });
  const dark = r.far.filter((q) => q.d > FAR);
  check('roofs at the stops have lights', r.stats.roofs >= ROOFS, `${r.stats.roofs}, at least ${ROOFS}; ${r.triangles} triangles; ${r.stats.lamps} lamps on tram poles`);
  check('few platforms lie in the dark', dark.length <= DARK, `${dark.length} of ${r.far.length} more than ${FAR} m from a light, at most ${DARK}: ${dark.map((q) => `${q.x.toFixed(0)} ${q.z.toFixed(0)}`).join(', ')}`);
  check('lit at night, not by day', r.night.on && r.night.light > 0.5 && r.night.sign > 0.3 && !r.day.on && r.day.sign < 0.05, JSON.stringify({ day: r.day, night: r.night }));
  check('the light lies on the platforms', r.on > 1000 && !r.buried, `${r.buried} of ${r.on} corners below them`);
  check('nothing hangs at head height, every corner is a number', !r.low && !r.bad, `${r.low} and ${r.bad}`);
  const errors = await city.errors();
  check('no errors', !errors.length, errors.slice(0, 5).join(' | ') || 'none');
} finally { await city?.close(); }
process.exit(failed ? 1 : 0); // the page that run-all.mjs lends would keep it waiting
