// A module of the game for a test without a browser, when it or one that it imports finds its files with import.meta.glob or asks for import.meta.env (yards/near.js, which the ground of
// features/pitches.js comes from): Node knows neither, Vite does. const { BESIDE } = await gameModule('/src/features/pitches.js');
import { createServer } from 'vite';

export async function gameModule(path) {
  const vite = await createServer({ server: { middlewareMode: true, ws: false }, optimizeDeps: { noDiscovery: true }, logLevel: 'silent' });
  try { return await vite.ssrLoadModule(path); } finally { await vite.close(); }
}
