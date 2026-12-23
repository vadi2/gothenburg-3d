// Takes the parts of src/features/house-kit.js out of the running game, for bake_kit.py: metres, x along the wall, y up, z out of it.
// Build first (npm run build). Usage: node pipeline/blender/export-kit.mjs kit.json
import { writeFileSync } from 'node:fs';
import { inGame, settled } from './game.mjs';

const out = process.argv[2];
if (!out) { console.error('Usage: export-kit.mjs kit.json'); process.exit(2); }
await inGame('x=-706&z=990&t=13', 320, 180, async (page) => {
  await page.waitForFunction(() => window.__game.ctx.scene.getObjectByName('house-kit'), null, { timeout: 90_000 });
  await settled(page);
  const parts = await page.evaluate(() => Object.fromEntries(window.__game.ctx.scene.getObjectByName('house-kit').children.filter((m) => m.name.endsWith('-0')).map((m) => {
    const { position: p, normal: n } = m.geometry.attributes;
    return [m.name.slice(0, -2), { position: [...p.array], normal: [...n.array], index: [...m.geometry.index.array] }];
  })));
  writeFileSync(out, JSON.stringify(parts));
  for (const [name, p] of Object.entries(parts)) console.log(name, p.index.length / 3, 'triangles');
});
