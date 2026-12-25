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
// zenith/horizon/glow paint the sky; light/sky/ground feed the lights. By day horizon and glow (the horizon under the
// sun) are measured from the photographs in sky-photo.js, because the haze has to meet them.
// In the blue hour (-2 to -7) hemiI keeps a wall that only the sky lights darker than that sky: lamps and lit windows need dark
// walls to stand out. Later the sky is nearly black, and the light of the whole city keeps walls a little brighter than it.
// hemiI is what fills the shade: in photos, asphalt in shade is #6b6465 to #727678 while in sun it is #b1a9a6.
const KEYS = [
  // Once the blue of dusk is gone the city itself lights the sky from below: brown-black, never navy.
  { e: -16, zenith: '#0f0d0f', horizon: '#33281f', glow: '#372b21', light: '#cbc8c6', lightI: 0.65, sky: '#978d86', ground: '#544a42', hemiI: 1.25, glowI: 0.2 },
  { e: -10.5, zenith: '#131014', horizon: '#382c25', glow: '#43332a', light: '#c6c6ca', lightI: 0.65, sky: '#938e8f', ground: '#544c47', hemiI: 1.25, glowI: 0.3 },
  { e: -8,  zenith: '#0f2452', horizon: '#34507c', glow: '#8a6a72', light: '#b4c3e0', lightI: 0.35, sky: '#8496c4', ground: '#54555f', hemiI: 1.2, glowI: 0.6 },
  { e: -4,  zenith: '#1f4480', horizon: '#6c86aa', glow: '#d98b66', light: '#ff9a62', lightI: 0, sky: '#97a8d0', ground: '#6b6668', hemiI: 1.95, glowI: 0.95 },
  { e: 1,   zenith: '#4a6890', horizon: '#aaa5a6', glow: '#fbbd84', light: '#ff9050', lightI: 1.4, sky: '#c6c4cb', ground: '#857a72', hemiI: 3, glowI: 1 },
  { e: 8,   zenith: '#5d84ae', horizon: '#c0c1c0', glow: '#f6dcb8', light: '#ffb878', lightI: 4.6, sky: '#d2d3d9', ground: '#9c8672', hemiI: 2.9, glowI: 0.95 },
  { e: 18,  zenith: '#5b88b8', horizon: '#c3ced4', glow: '#fbf1dc', light: '#ffdcb0', lightI: 4.2, sky: '#dcdfe4', ground: '#907f6d', hemiI: 3.05, glowI: 0.6 },
  { e: 40,  zenith: '#4f80b6', horizon: '#b7c3cb', glow: '#f4f8f7', light: '#fff1dc', lightI: 3.7, sky: '#e1e3e8', ground: '#7c6d5e', hemiI: 3.3, glowI: 0.35 },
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
