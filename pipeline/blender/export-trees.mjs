// Takes the trees that the game grows (src/features/trees/close-up.js) out of the running game, for tree_pictures.py.
// Build first (npm run build). Usage: node pipeline/blender/export-trees.mjs out-folder
// <name>.bin per tree: floats, per corner of a triangle: position (3), normal (3), aUv (2; u < 0 on wood).
import { writeFileSync } from 'node:fs';
import { inGame, settled } from './game.mjs';

const out = process.argv[2];
if (!out) { console.error('Usage: export-trees.mjs out-folder'); process.exit(2); }
await inGame('x=420&z=700&t=13&only=environment,terrain,roads,trees', 320, 180, async (page) => {
  await page.waitForFunction(() => window.__game.ctx.scene.getObjectByName('trees-close-linden'), null, { timeout: 90_000 });
  await settled(page); // the sculpted wood comes later
  for (const name of ['linden', 'birch', 'spruce', 'linden-forked', 'linden-full', 'linden-oval', 'pine', 'woodland']) {
    const list = await page.evaluate((n) => {
      const a = window.__game.ctx.scene.getObjectByName(`trees-close-${n}`).geometry.attributes, all = [];
      for (let i = 0; i < a.position.count; i++) all.push(a.position.getX(i), a.position.getY(i), a.position.getZ(i), a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i), a.aUv.getX(i), a.aUv.getY(i));
      return all;
    }, name);
    writeFileSync(`${out}/${name}.bin`, Buffer.from(new Float32Array(list).buffer));
    console.log(name, list.length / 24, 'triangles');
  }
});
