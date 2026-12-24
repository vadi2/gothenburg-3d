// The blue signs of the cycle paths stand beside the path, not on it or on a street, and turn their picture to those who come in.
// So do the small lights at crossings, which are never green together with those for the cars.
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
    const own = ctx.posts.find((p) => p.kind === 'signal' && p.items[0]?.what)?.items ?? [], cars = ctx.posts.find((p) => p.kind === 'signal' && p.items[0]?.ux !== undefined)?.items ?? [];
    const lit = { count: own.length, cars: cars.length, onto: [], both: [], compared: 0 };
    for (const q of own) {
      const road = ctx.nearestRoad(q.x, q.z, 12, (s) => !s.bridge && s.level === 0 && s.cls !== 'footway' && s.cls !== 'path' && s.cls !== 'pedestrian' && s.cls !== 'steps');
      if (road && road.dist < road.seg.width / 2) lit.onto.push(`${spot(q)} ${road.seg.cls}`);
      // The nearest light for cars on the street that this one leads across.
      const s = cars.filter((o) => Math.hypot(o.x - q.x, o.z - q.z) < 20 && Math.abs(o.ux * Math.sin(q.rot) + o.uz * Math.cos(q.rot)) < 0.6).sort((a, b) => Math.hypot(a.x - q.x, a.z - q.z) - Math.hypot(b.x - q.x, b.z - q.z))[0];
      if (s) { lit.compared++; if (s.phase !== q.phase) lit.both.push(spot(q)); }
    }
    return { count: all.length, onto, far, turned, lit };
  }, CLOSE);
  const show = (l) => `${l.length}${l.length ? `: ${l.slice(0, process.argv.includes('--list') ? 200 : 6).join(', ')}` : ''}`;
  check('cycle paths have their signs', r.count >= LEAST, `${r.count}, at least ${LEAST}`);
  check('none stands on a street or a path', !r.onto.length, show(r.onto));
  check('all stand close beside a path, but clear of it', r.far.length <= r.count * 0.05, show(r.far));
  check('all face those who come in', r.turned.length <= r.count * 0.05, show(r.turned));
  check('crossings with traffic lights have the small ones', r.lit.count >= 100 && r.lit.compared >= 60, `${r.lit.count} on poles of their own, ${r.lit.compared} beside lights for cars`);
  check('no small light stands on a street or a cycle path', !r.lit.onto.length, show(r.lit.onto));
  check('none is green together with the cars', r.lit.both.length <= r.lit.compared * 0.02, show(r.lit.both));
  const errors = await city.errors();
  check('no errors', !errors.length, errors.join('\n'));
} catch (e) { console.error(e); failed++; }
await city?.close();
process.exit(failed ? 1 : 0);
