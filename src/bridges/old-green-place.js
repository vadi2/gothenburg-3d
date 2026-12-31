// Which bridges old-green.js draws, and which of them are nearly level. Imports nothing: plan.js needs it, also while the site is built.
export const NAMES = new Set(['Tyska Bron', 'Fontänbron', 'Brunnsparksbron', 'Fredsbron', 'Palacehusets personalbro']);
const FONTAN = { x: 71.5, z: 41, r: 24 }; // m: with its streets and tracks, that have no name in the map

const atFontan = (p) => { const mid = (i) => (p[i] + p[p.length - 2 + i]) / 20; return Math.hypot(mid(0) - FONTAN.x, -mid(1) - FONTAN.z) < FONTAN.r; };

/** Fontänbron's pavements are of grey setts, like the square's, not of slabs (aerial photo of 2025). */
export const hasSetts = (s) => atFontan(s.p);

/** Does this deck lie nearly level from quay to quay? All but Tyska bron, which is long and rises in the middle. */
export function isLevelGreen({ land, wet, s }) {
  if (land || !wet) return false;
  return NAMES.has(s.n) ? s.n !== 'Tyska Bron' : atFontan(s.p);
}
