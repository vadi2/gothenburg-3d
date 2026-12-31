const { cityPage } = await import(process.cwd() + '/tests/lib/city-page.mjs'); import { writeFileSync } from 'node:fs';
const city = await cityPage({ x: 0, z: 0, t: 14 });
const l = await city.page.evaluate(async () => { const { ctx } = window.__game; for (let i = 0; i < 4000 && !ctx.streetDetails.done; i++) { ctx._update(0.05); await new Promise((q) => setTimeout(q, 0)); } return 0; });
const by = {}; for (const s of l) by[s.what + s.own] = (by[s.what + s.own] || 0) + 1; console.log(l.length, by);
const views = []; for (const w of ['both', 'ride', 'walk']) for (const own of [true, false]) for (const s of l.filter((o) => o.what === w && o.own === own).slice(3, 5)) { const fx = Math.sin(s.rot), fz = Math.cos(s.rot); views.push({ name: `${w}${own ? 1 : 0}-${views.length}`, x: s.x + fx * 6, z: s.z + fz * 6, eye: [s.x + fx * 5 + fz * 1.5, 2, s.z + fz * 5 - fx * 1.5], at: [s.x, 1.9, s.z] }); }
writeFileSync(process.argv[2], JSON.stringify(views)); await city.close(); process.exit(0);
