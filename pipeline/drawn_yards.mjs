// Prints the grounds that src/features/far-yards.js lays, those drawn by hand, as [[outline, hole, ...], ...], x and z in m: southwest_paving.py leaves them out.
// Usage: node pipeline/drawn_yards.mjs   (from the top folder)
import { createServer } from 'vite';

globalThis.location = { search: '' };
const vite = await createServer({ configFile: false, server: { middlewareMode: true, ws: false }, optimizeDeps: { noDiscovery: true }, logLevel: 'silent' });
const { COURTS, GRAVEL, PAVED, YARDS } = await vite.ssrLoadModule('/src/features/far-yards.js');
console.log(JSON.stringify([...YARDS, ...GRAVEL, ...[...PAVED, ...COURTS].map(([, ...rings]) => rings)])); // the last two begin with their colour
await vite.close();
