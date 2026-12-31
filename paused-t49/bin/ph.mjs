import { cityPage } from '/tmp/claude-0/s/646766523543/scratchpad/both/tests/lib/city-page.mjs';
const city = await cityPage();
console.log(await city.page.evaluate(async () => { const { ctx } = window.__game, g = (f) => ctx.posts.find((p) => p.kind === 'signal' && f(p.items[0] ?? {}))?.items;
 for (let i = 0; i < 4000 && !g((q) => q.what); i++) { ctx._update(0.05); await new Promise((q) => setTimeout(q, 0)); }
 const own = g((q) => q.what), cars = g((q) => q.ux !== undefined);
 return [[-1633.7, 3588.3], [-663.2, 1636.5]].map(([x, z]) => { const q = own.filter((o) => Math.hypot(o.x - x, o.z - z) < 20).map((o) => `own ${o.x.toFixed(0)} ${o.z.toFixed(0)} dir ${Math.sin(o.rot).toFixed(2)},${Math.cos(o.rot).toFixed(2)} ph ${o.phase}`), c = cars.filter((o) => Math.hypot(o.x - x, o.z - z) < 25).map((o) => `car ${o.x.toFixed(0)} ${o.z.toFixed(0)} u ${o.ux.toFixed(2)},${o.uz.toFixed(2)} ph ${o.phase}`); return [...q, ...c].join('\n'); }).join('\n\n'); }));
await city.close();
