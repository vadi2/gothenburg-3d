// Prints the grounds that src/features/far-yards.js lays beyond the height grid, those drawn by hand, as [[outline, hole, ...], ...], x and z in m: tynnered_paving.py leaves them out.
// Usage: node pipeline/drawn_yards.mjs X0 Z0 X1 Z1   (from the top folder; only what reaches into this box)
import { createServer } from 'vite';

globalThis.location = { search: '' };
const [x0, z0, x1, z1] = process.argv.slice(2).map(Number);
const vite = await createServer({ server: { middlewareMode: true, ws: false }, optimizeDeps: { noDiscovery: true }, logLevel: 'silent' });
const { COURTS, GRAVEL, PAVED, YARDS } = await vite.ssrLoadModule('/src/features/far-yards.js');
const grounds = [...YARDS, ...GRAVEL, ...[...PAVED, ...COURTS].map(([, ...rings]) => rings)]; // these begin with their colour
console.log(JSON.stringify(grounds.filter(([ring]) => ring.some(([x, z]) => x > x0 && x < x1 && z > z0 && z < z1))));
await vite.close();
