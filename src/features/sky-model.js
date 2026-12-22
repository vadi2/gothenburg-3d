// Pure helpers for the sky: where the sun is over Gothenburg and which colours go with it.
// Not a feature itself (no default export), so the feature loader skips it.
const RAD = Math.PI / 180;
const LAT = 57.707 * RAD, LON = 11.967;
const DECLINATION = 14 * RAD;      // mid-August: long golden evenings, but still a real night
const EQ_OF_TIME = -0.075;         // hours
const UTC_OFFSET = 2;              // CEST

/** Sun direction for local clock time (0..24). World axes: x = east, y = up, z = south. */
export function sunAt(hours) {
  const H = (hours - UTC_OFFSET + LON / 15 + EQ_OF_TIME - 12) * 15 * RAD;
  const sinD = Math.sin(DECLINATION), cosD = Math.cos(DECLINATION);
  const up = Math.sin(LAT) * sinD + Math.cos(LAT) * cosD * Math.cos(H);
  const east = -cosD * Math.sin(H);
  const north = Math.cos(LAT) * sinD - Math.sin(LAT) * cosD * Math.cos(H);
  return { x: east, y: up, z: -north, elevation: Math.asin(up) / RAD };
}

// One row per sun elevation (degrees). Colours are what you see on screen (sRGB hex).
// zenith/horizon/glow paint the sky; light/sky/ground feed the lights.
const KEYS = [
  { e: -16, zenith: '#070d1e', horizon: '#1a2740', glow: '#24324a', light: '#9db8e8', lightI: 1.1, sky: '#5a74a8', ground: '#2b2f3c', hemiI: 1.9, glowI: 0.2 },
  { e: -8,  zenith: '#111f42', horizon: '#3a4a6c', glow: '#8a6a72', light: '#9db8e8', lightI: 0.7, sky: '#6b82b4', ground: '#363a48', hemiI: 1.9, glowI: 0.6 },
  { e: -4,  zenith: '#22396a', horizon: '#6f7a98', glow: '#d98b66', light: '#ff9a62', lightI: 0, sky: '#8597c4', ground: '#4d4a50', hemiI: 1.9, glowI: 0.95 },
  { e: 1,   zenith: '#3b629b', horizon: '#b3a9b0', glow: '#ffab6b', light: '#ff9050', lightI: 1.0, sky: '#a3b2d4', ground: '#6b5f58', hemiI: 2.0, glowI: 1 },
  { e: 8,   zenith: '#4a7fbd', horizon: '#cfc6bd', glow: '#ffd092', light: '#ffb878', lightI: 3.4, sky: '#b3c6e4', ground: '#7d6b59', hemiI: 2.1, glowI: 0.95 },
  { e: 18,  zenith: '#4785c6', horizon: '#c3d1d9', glow: '#ffe6ba', light: '#ffdcb0', lightI: 3.2, sky: '#c9daf0', ground: '#756a59', hemiI: 1.9, glowI: 0.6 },
  { e: 40,  zenith: '#3f80c6', horizon: '#bdd3e4', glow: '#eef3f0', light: '#fff1dc', lightI: 3.0, sky: '#dbe8f7', ground: '#6e6857', hemiI: 1.6, glowI: 0.35 },
];
const COLOURS = ['zenith', 'horizon', 'glow', 'light', 'sky', 'ground'];
const NUMBERS = ['lightI', 'hemiI', 'glowI'];
let parsed = null;

/** Interpolate the palette at a sun elevation into `out` (created if missing; colours are THREE.Color). */
export function paletteAt(THREE, elevation, out = {}) {
  parsed ??= KEYS.map((k) => ({ ...k, ...Object.fromEntries(COLOURS.map((c) => [c, new THREE.Color(k[c])])) }));
  let i = 0;
  while (i < parsed.length - 2 && elevation > parsed[i + 1].e) i++;
  const a = parsed[i], b = parsed[i + 1];
  const t = Math.min(1, Math.max(0, (elevation - a.e) / (b.e - a.e)));
  for (const c of COLOURS) (out[c] ??= new THREE.Color()).lerpColors(a[c], b[c], t);
  for (const n of NUMBERS) out[n] = a[n] + (b[n] - a[n]) * t;
  return out;
}

export function formatTime(hours) {
  const m = Math.round(hours * 60) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}
