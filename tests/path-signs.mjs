// The blue signs of the cycle paths stand beside the path, not on it or on a street, and turn their picture to those who come in.
// Build first (npm run build). Usage: node tests/path-signs.mjs [outDir] [--list]
import { cityPage } from './lib/city-page.mjs';

const LEAST = 500, CLOSE = 0.35; // signs in the city; m from the asphalt to a pole (the city's handbook: 0.4)
let failed = 0, city;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} ${detail}`); if (!ok) failed++; };
try {
  city = await cityPage();
  const r = await city.page.evaluate(async (CLOSE) => {
    const { ctx } = window.__game, signs = () => ctx.posts.find((p) => p.kind === 'sign' && p.items[0]?.path)?.items;
    for (let i = 0; i < 4000 && !signs(); i++) { ctx._update(0.05); await new Promise((q) => { setTimeout(q, 0); }); }
    const all = signs() ?? [], onto = [], far = [], turned = [], spot = (q) => `${q.x.toFixed(1)} ${q.z.toFixed(1)}`;
    for (const q of all) {
      let near = Infinity, way = 0;
      ctx.nearestRoad(q.x, q.z, 12, (s) => {
        if (s.bridge || s.level !== 0) return false;
        for (const p of s.drawn) for (let i = 0; i + 3 < p.length; i += 2) {
          const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], l = Math.hypot(dx, dz) || 1, t = ((q.x - p[i]) * dx + (q.z - p[i + 1]) * dz) / l;
          if (t < 0 || t > l) continue;
          const d = Math.abs((q.x - p[i]) * dz - (q.z - p[i + 1]) * dx) / l - s.width / 2;
          if (d < 0 && s.cls !== 'footway' && s.cls !== 'path') onto.push(`${spot(q)} ${s.cls}`);
          if (s.cls === 'cycleway' && d < near) { near = d; way = Math.abs(Math.sin(q.rot) * dx + Math.cos(q.rot) * dz) / l; }
        }
        return false;
      });
      if (!(near >= CLOSE && near < 1.5)) far.push(`${spot(q)} ${near.toFixed(2)} m`);
      if (way < 0.95) turned.push(spot(q));
    }
    return { count: all.length, onto, far, turned };
  }, CLOSE);
  const show = (l) => `${l.length}${l.length ? `: ${l.slice(0, process.argv.includes('--list') ? 200 : 6).join(', ')}` : ''}`;
  check('cycle paths have their signs', r.count >= LEAST, `${r.count}, at least ${LEAST}`);
  check('none stands on a street or a path', !r.onto.length, show(r.onto));
  check('all stand close beside a path, but clear of it', r.far.length <= r.count * 0.05, show(r.far));
  check('all face those who come in', r.turned.length <= r.count * 0.05, show(r.turned));
  const errors = await city.errors();
  check('no errors', !errors.length, errors.join('\n'));
} catch (e) { console.error(e); failed++; }
await city?.close();
process.exit(failed ? 1 : 0);
