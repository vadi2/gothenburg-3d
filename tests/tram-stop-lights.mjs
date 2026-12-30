// The tram stops are lit at night: strip lights under the roofs of the map, a lamp or a roof near nearly every platform, signs one can read;
// and none of that by day. The light on the ground lies over the platforms, not under them. Build first (npm run build). Usage: node tests/tram-stop-lights.mjs
// run-all: 5 s
import { cityPage } from './lib/city-page.mjs';

const ROOFS = 150, FAR = 14, DARK = 13, GRASS = 10; // 190 roofs on 25 December; m to the next light; 3 platforms were farther from one, with no pole near them; 30 before there were such lights; roofs over grass: 1, and 52 before pipeline/stop_ground.py
let failed = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); if (!ok) failed++; };

let city;
try {
  city = await cityPage();
  const r = await city.page.evaluate(async () => {
    const { ctx } = window.__game, group = ctx.scene.getObjectByName('tram-stop-lights');
    let sign = null;
    ctx.scene.traverse((o) => { if (o.material?.name === 'tram-stop-sign') sign = o.material; });
    const at = (hour) => { ctx.sky.setTime(hour); ctx._update(0.01); return { on: group.visible, light: group.children[0].material.color.r, sign: sign.emissive.r }; };
    const { time, running } = ctx.sky, day = at(13), night = at(23);
    // Far tiles are not drawn, and the light reaches every corner of its roof.
    ctx.sky.setTime(23); for (let i = 0; i < 5; i++) ctx._update(0.01);
    const eye = ctx.camera.position, tiles = group.children.map((m) => { m.geometry.computeBoundingSphere(); const { center, radius } = m.geometry.boundingSphere; return { far: center.distanceTo(eye) - radius, drawn: m.layers.mask !== 0 }; });
    const roofs = new Set(), corners = [], short = [];
    // Where it shines on a platform it lies above it; what hangs under the roofs is higher than a head.
    let on = 0, buried = 0, low = 0, bad = 0, triangles = 0;
    const lights = [];
    for (const { geometry: { attributes: { position: p, color: c } } } of group.children) for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), up = p.getY(i) - ctx.heightAt(x, z), top = ctx.platformAt(x, z);
      if (!Number.isFinite(up) || !Number.isFinite(c.getX(i))) bad++;
      if (up > 1 && up < 2) low++;
      if (up > 2) { corners.push([x, z]); const roof = ctx.roofAt(x, z); if (roof) roofs.add(roof); }
      if (up < 1 && top > 0) { on++; if (up < top) buried++; }
      if (c.getX(i) > 0.9) lights.push([x, z]);
      triangles += 1 / 3;
    }
    for (let i = 0; i < ctx.lampHeads.length; i += 3) lights.push([ctx.lampHeads[i], ctx.lampHeads[i + 2]]);
    for (const { o } of roofs) for (let i = 0; i < o.length; i += 2) if (!corners.some(([x, z]) => Math.hypot(x - o[i], z - o[i + 1]) < 0.1)) short.push(`${o[i].toFixed(0)} ${o[i + 1].toFixed(0)}`);
    const twice = [];
    for (let i = 0; i < ctx.lampHeads.length; i += 3) for (let j = ctx.lampHeads.length - 3 * ctx.stats.stopLights.lamps; j < i || (j < ctx.lampHeads.length && i < ctx.lampHeads.length - 3 * ctx.stats.stopLights.lamps); j += 3) {
      if (Math.hypot(ctx.lampHeads[i] - ctx.lampHeads[j], ctx.lampHeads[i + 2] - ctx.lampHeads[j + 2]) < 3.5) twice.push(`${ctx.lampHeads[j].toFixed(0)} ${ctx.lampHeads[j + 2].toFixed(0)}`);
    }
    const far = ctx.platforms.filter((p) => !p.train).map(({ w, kerb }) => { const q = kerb[kerb.length >> 1], x = q.x + (q.rx * w) / 2, z = q.z + (q.rz * w) / 2; return { x, z, d: Math.min(...lights.map(([a, b]) => Math.hypot(a - x, b - z))) }; });
    ctx.sky.setTime(time); if (running) ctx.sky.run(true);
    ctx._update(0.01);
    // What the middle of a roof stands over: a platform, a street or path, rails, a pavement, a square, or asphalt laid for it.
    const HARD = new Set(['plaza', 'pedestrian', 'asphalt', 'gravel']), squares = (await ctx.load('landuse')).landuse.filter((a) => HARD.has(a.c));
    const inside = (r, x, z) => { let odd = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > z) !== (r[j + 1] > z) && x < ((r[j] - r[i]) * (z - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) odd = !odd; return odd; };
    const grass = [];
    for (const { o } of roofs) {
      const x = (o[0] + o[2] + o[4] + o[6]) / 4, z = (o[1] + o[3] + o[5] + o[7]) / 4;
      if (ctx.platformAt(x, z) || ctx.trackBedAt?.(x, z) || ctx.baysAt?.(x, z) || ctx.floor?.slab(x, z) != null || ctx.nearestRoad(x, z, 3)) continue;
      if (!squares.some((a) => inside(a.r[0], x * 10, -z * 10))) grass.push(`${x.toFixed(0)} ${z.toFixed(0)}`);
    }
    return { grass, stats: ctx.stats.stopLights, day, night, on, buried, low, bad, far, tiles, short, twice, roofs: roofs.size, triangles: Math.round(triangles) };
  });
  const dark = r.far.filter((q) => q.d > FAR);
  check('roofs at the stops have lights', r.stats.roofs >= ROOFS, `${r.stats.roofs}, at least ${ROOFS}; ${r.triangles} triangles; ${r.stats.lamps} lamps on poles and posts`);
  check('few platforms lie in the dark', dark.length <= DARK, `${dark.length} of ${r.far.length} more than ${FAR} m from a light, at most ${DARK}: ${dark.map((q) => `${q.x.toFixed(0)} ${q.z.toFixed(0)}`).join(', ')}`);
  check('lit at night, not by day', r.night.on && r.night.light > 0.5 && r.night.sign > 0.3 && !r.day.on && r.day.sign < 0.05, JSON.stringify({ day: r.day, night: r.night }));
  check('the light lies on the platforms', r.on > 1000 && !r.buried, `${r.buried} of ${r.on} corners below them`);
  check('nothing hangs at head height, every corner is a number', !r.low && !r.bad, `${r.low} and ${r.bad}`);
  const away = r.tiles.filter((t) => t.far > 800);
  check('stops far away are not drawn', away.length > 10 && away.every((t) => !t.drawn), `${away.filter((t) => t.drawn).length} of ${away.length} tiles farther than 800 m`);
  check('the light reaches the corners of its roof', r.roofs >= ROOFS && !r.short.length, `${r.short.length} corners of ${r.roofs} roofs without: ${r.short.slice(0, 12).join(', ')}`);
  check('no lamp beside another', !r.twice.length, `${r.twice.length}: ${r.twice.join(', ')}`);
  check('hardly a roof stands in the grass', r.grass.length <= GRASS, `${r.grass.length} of ${r.roofs}, at most ${GRASS}: ${r.grass.join(', ')}`);
  const errors = await city.errors();
  check('no errors', !errors.length, errors.slice(0, 5).join(' | ') || 'none');
} finally { await city?.close(); }
process.exit(failed ? 1 : 0); // the page that run-all.mjs lends would keep it waiting
