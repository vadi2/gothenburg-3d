// Finds the corners of streets that can't be rounded, because something of the city stands where the arc would go, and writes them into src/core/sharp-corners.js.
// Run it after `npm run build` when many fences, trees or lamps have moved, or street-corners.js has changed; then build again.
import { writeFileSync } from 'node:fs';
import { cityPage } from '../tests/lib/city-page.mjs';

const KINDS = ['tree', 'fence', 'planting', 'planter', 'lamp', 'mast'], FILE = new URL('../src/core/sharp-corners.js', import.meta.url);
const city = await cityPage();
try {
  const { corners, errors } = await city.page.evaluate((kinds) => {
    const { ctx, errors } = window.__game, all = [...ctx.corners, ...ctx.corners.sharp], cells = new Map(), found = new Set(), key = (x, z) => `${Math.floor(x / 10)},${Math.floor(z / 10)}`;
    for (const c of all) for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) { const k = key(c.x + i * 10, c.z + j * 10); cells.set(k, [...(cells.get(k) ?? []), c]); }
    const on = (c, x, z) => { const dx = x - c.x, dz = z - c.z, along = dx * c.ux + dz * c.uz; return along > 0 && along < c.deep && Math.abs(dz * c.ux - dx * c.uz) < along * c.chord / 2 / c.deep && Math.hypot(x - c.cx, z - c.cz) > c.r; }; // inCorner()
    const things = [{ kind: 'tree', items: ctx.trees.list }, ...ctx.posts].filter((p) => kinds.includes(p.kind));
    for (const { items } of things) for (const { x, z, rot = 0, len = 0 } of items) for (let a = -len / 2, n = Math.max(1, Math.ceil(len)), k = 0; k <= (len ? n : 0); k++, a += len / n) {
      const px = x + Math.sin(rot) * a, pz = z + Math.cos(rot) * a;
      for (const c of cells.get(key(px, pz)) ?? []) if (on(c, px, pz)) found.add(c);
    }
    return { errors, corners: [...found].map((c) => [+c.x.toFixed(1), +c.z.toFixed(1)]).sort((a, b) => a[0] - b[0] || a[1] - b[1]) };
  }, KINDS);
  if (errors.length) throw new Error(errors.join('; '));
  writeFileSync(FILE, `// Written by pipeline/sharp_corners.mjs: x, z of the corners of streets that stay sharp (street-corners.js), because a tree, a lamp, a mast, a fence or a hedge stands where the arc would go.
export const SHARP_CORNERS = [${corners.map((c) => `\n  ${c.join(', ')},`).join('')}\n];\n`);
  console.log(`${corners.length} corners stay sharp`);
} finally { await city.close(); }
