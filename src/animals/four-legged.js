// Elk, deer, pigs, sheep and ponies: one body plan, with the measures and colours of each kind. Metres, for a grown animal.
import { blade, both, join, tube } from './shapes.js';

const mix = (a, b, t) => { const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16), k = Math.max(0, Math.min(1, t)); return `#${[16, 8, 0].map((s) => Math.round(((p >> s) & 255) * (1 - k) + ((q >> s) & 255) * k).toString(16).padStart(2, '0')).join('')}`; };

/**
 * back: height of the withers; long: from chest to rump; deep, wide: of the trunk at the chest; belly: how deep it is at the loin, as a part of that;
 * hump: how much the withers stand above the rump; neck: length; head: length and thickness; muzzle: thickness of the nose; leg: half thickness at the top.
 */
export const KINDS = {
  elk: { back: 1.85, long: 1.75, deep: 0.78, wide: 0.5, belly: 0.74, hump: 0.22, neck: 0.62, thick: 0.2, head: 0.66, skull: 0.13, muzzle: 0.1, leg: 0.1, foot: 0.05, ear: 0.24, tail: 0.08, coat: '#4a3a2f', under: '#3a2f29', limb: '#a39a8c', face: '#4b3c32' },
  red: { back: 1.18, long: 1.2, deep: 0.5, wide: 0.34, belly: 0.78, hump: 0.03, neck: 0.55, thick: 0.13, head: 0.38, skull: 0.085, muzzle: 0.048, leg: 0.07, foot: 0.03, ear: 0.18, tail: 0.13, coat: '#7a5238', under: '#a58564', limb: '#7a5238', face: '#75543e', rump: '#d1b083' },
  fallow: { back: 0.9, long: 0.98, deep: 0.42, wide: 0.29, belly: 0.78, hump: 0.0, neck: 0.42, thick: 0.1, head: 0.29, skull: 0.07, muzzle: 0.04, leg: 0.056, foot: 0.024, ear: 0.14, tail: 0.2, coat: '#94683f', under: '#e3d5bf', limb: '#a98560', face: '#8d6846', rump: '#efe8da', spots: '#e8d8bd' },
  pony: { back: 1.24, long: 1.32, deep: 0.56, wide: 0.44, belly: 0.95, hump: 0.0, neck: 0.6, thick: 0.17, head: 0.5, skull: 0.115, muzzle: 0.075, leg: 0.085, foot: 0.055, ear: 0.13, tail: 0.75, coat: '#5b3a25', under: '#4d3120', limb: '#2f211a', face: '#573823', mane: '#1d1613' },
  gute: { back: 0.72, long: 0.88, deep: 0.46, wide: 0.42, belly: 1, hump: 0, neck: 0.3, thick: 0.13, head: 0.27, skull: 0.07, muzzle: 0.045, leg: 0.045, foot: 0.022, ear: 0.1, tail: 0.1, coat: '#8d877e', under: '#77716a', limb: '#3b3633', face: '#3f3a37', horns: true },
  sheep: { back: 0.68, long: 0.86, deep: 0.47, wide: 0.45, belly: 1, hump: 0, neck: 0.26, thick: 0.13, head: 0.26, skull: 0.07, muzzle: 0.045, leg: 0.042, foot: 0.022, ear: 0.11, tail: 0.13, coat: '#ddd5c4', under: '#cbc2b0', limb: '#d3c8b8', face: '#ddd2c2' },
  pig: { back: 0.74, long: 1.15, deep: 0.52, wide: 0.44, belly: 1.05, hump: -0.05, neck: 0.16, thick: 0.2, head: 0.42, skull: 0.14, muzzle: 0.07, leg: 0.075, foot: 0.036, ear: 0.18, tail: 0.18, coat: '#b99a80', under: '#c5a78d', limb: '#a98a74', face: '#b2937c', patches: '#2e2825', low: true },
};

/** pose: 'stand', 'graze' (the head at the grass) or 'lie'. bull: with antlers. */
export function fourLegged(THREE, name, pose = 'stand', { bull = false, seed = 1 } = {}) {
  const k = KINDS[name], lie = pose === 'lie', { back, long, deep, wide } = k, parts = [];
  const noise = (x, y, z) => Math.sin(x * 9.1 + seed * 3.7) * Math.sin(y * 8.3 + seed) * Math.sin(z * 6.7 + seed * 1.9);
  const drop = lie ? back - deep - 0.02 : 0, top = back - drop, front = long / 2, end = -long / 2;
  const coat = (x, y, z, up) => {
    if (k.patches && noise(x, y, z) > 0.16) return k.patches;
    if (k.rump && z < end + 0.1 * long && Math.abs(x) < wide * 0.33) return k.rump;
    if (k.spots && up > -0.3 && Math.sin(z * 34 + Math.round(up * 3) * 1.7) * Math.sin(up * 9 + seed) > 0.72) return k.spots;
    return mix(k.coat, k.under, (-up - 0.35) * 2);
  };
  // The trunk, from the rump to the chest.
  const loin = deep * k.belly, mid = (h, d) => h - d / 2;
  const trunk = [[0, 0.55, 0.45, 0.0], [0.06, 0.86, 0.8, 0.02], [0.2, 0.97, 0.94, 0.0], [0.42, 1, 1, 0.01], [0.62, 1, 1, 0.0], [0.8, 0.9, 1, 0], [0.93, 0.68, 0.84, 0.02], [1, 0.4, 0.5, 0.06]].map(([t, w, h, off]) => {
    const d = (loin + (deep - loin) * Math.min(1, t * 1.5)) * h, up = top - k.hump * (1 - Math.min(1, t * 1.25)) - off * back * 1.2;
    return [0, mid(up, d) - (1 - h) * deep * 0.18, end + t * long, (wide / 2) * w * (t > 0.3 ? 1 : 0.94), d / 2];
  });
  parts.push(tube(THREE, trunk, coat, 12));

  // Neck and head.
  const root = [0, top - deep * 0.33, front - 0.1 * long], tilt = k.low ? (pose === 'graze' ? -0.55 : -0.12) : pose === 'graze' ? -0.95 : name === 'elk' ? 0.35 : name.length > 4 || name === 'gute' ? 0.45 : 0.75;
  let neck = k.neck + 0.1 * long, low = tilt;
  if (pose === 'graze' && !k.low) { const reach = root[1] - k.skull * 1.5; neck = Math.max(neck, reach * 0.62); low = -Math.asin(Math.min(0.97, (reach - k.head * 0.72) / neck)); }
  const poll = [0, root[1] + Math.sin(low) * neck, root[2] + Math.cos(low) * neck], shaggy = name === 'elk' || name === 'red' && bull ? 1.25 : 1;
  const broad = Math.min(k.thick * 1.75, deep * 0.46);
  parts.push(tube(THREE, [[-0.22, 0.45], [-0.1, 0.8], [0.06, 1], [0.32, 1], [0.66, 1], [1, 1]].map(([t, s]) => { const u = Math.max(0, t); // starts small, inside the trunk
    return [0, root[1] + (poll[1] - root[1]) * t, root[2] + (poll[2] - root[2]) * t, k.thick * (1.25 - 0.55 * u) * s, (broad + (k.thick * 0.8 - broad) * u) * s * (u > 0.2 && u < 0.7 ? shaggy : 1)];
  }), (x, y, z, up) => mix(k.coat, k.under, -up - 0.2), 10));
  const nod = pose === 'graze' ? (k.low ? -0.75 : -1.15) : k.low ? -0.5 : name === 'elk' ? -0.35 : -0.6, dy = Math.sin(nod), dz = Math.cos(nod), H = k.head;
  const on = (t, up = 0, x = 0) => [x, poll[1] + dy * H * t + dz * up, poll[2] + dz * H * t - dy * up];
  const face = (x, y, z, up) => (k.patches && noise(x, y, z) > 0.16 ? k.patches : mix(k.face, k.limb === '#3b3633' ? k.limb : '#2a211d', (Math.hypot(y - poll[1], z - poll[2]) / H - 0.86) * 5));
  const nose = name === 'elk' ? 1.18 : 1;
  parts.push(tube(THREE, [[-0.2, 0.6, 0], [-0.05, 1, 0], [0.18, 1, 0], [0.45, 0.8, -0.1], [0.72, 0.68 * nose, -0.12], [0.93, 0.7 * nose, -0.12], [1, 0.45 * nose, -0.1]].map(([t, s, up]) => {
    const w = t < 0.4 ? k.skull * s : k.muzzle * s * 1.35; return [...on(t, up * k.skull), w * 0.82, w * (k.low && t > 0.6 ? 0.9 : 1.08)];
  }), face, 8));
  if (k.low) parts.push(tube(THREE, [[...on(0.98), k.muzzle * 0.75, k.muzzle * 0.7], [...on(1.03), k.muzzle * 0.75, k.muzzle * 0.7]], () => '#8d6a5c', 8));
  for (const s of both((v) => v)) { // eyes and ears
    parts.push(tube(THREE, [[...on(0.26, k.skull * 0.32, s * k.skull * 0.76), 0.012 + k.skull * 0.05, 0.012 + k.skull * 0.05], [...on(0.31, k.skull * 0.32, s * k.skull * 0.76), 0.012 + k.skull * 0.05, 0.012 + k.skull * 0.05]], () => '#0d0a08', 5));
    const e = k.ear, r = on(-0.04, k.skull * 0.6, s * k.skull * 0.55), hang = k.low ? [0.35, -0.1, 0.75] : name === 'sheep' || name === 'gute' ? [0.95, -0.1, 0.1] : [0.62, 0.75, -0.1];
    const tip = [r[0] + s * hang[0] * e, r[1] + hang[1] * e, r[2] + hang[2] * e], w = e * 0.24;
    parts.push(blade(THREE, [r, [(r[0] + tip[0]) / 2, (r[1] + tip[1]) / 2 + w * 0.4, (r[2] + tip[2]) / 2 + w], tip, [(r[0] + tip[0]) / 2, (r[1] + tip[1]) / 2 - w * 0.4, (r[2] + tip[2]) / 2 - w]], mix(k.coat, '#1c1512', 0.25)));
  }
  if (bull) parts.push(...antlers(THREE, name, on));
  if (k.horns) parts.push(...both((s) => tube(THREE, [0, 0.6, 1.3, 2.1, 2.9, 3.6].map((a, i) => { const p = on(-0.02 - 0.2 * Math.sin(a) * 1.1, k.skull * 0.75 + 0.075 * (Math.cos(a) - 1) + 0.03, s * (k.skull * 0.5 + 0.05 * (i / 2))); return [...p, 0.026 - i * 0.004, 0.026 - i * 0.004]; }), () => '#6e6253', 6)));
  if (name === 'elk') parts.push(tube(THREE, [[0, poll[1] - 0.16, poll[2] - 0.02, 0.05, 0.07], [0, poll[1] - 0.32, poll[2] - 0.02, 0.035, 0.05], [0, poll[1] - 0.42, poll[2] - 0.02, 0.01, 0.015]], () => k.coat, 6));
  if (k.mane) {
    for (let i = 0; i < 6; i++) { const t0 = i / 6, t1 = (i + 1.15) / 6, a = (t) => [0.0, root[1] + (poll[1] - root[1]) * t, root[2] + (poll[2] - root[2]) * t], p = a(t0), q = a(t1), up = k.thick * 1.05; // hangs on one side
      parts.push(blade(THREE, [[0.01, p[1] + up * Math.cos(low) * (1.5 - t0 * 0.8), p[2] - up * Math.sin(low) * (1.5 - t0 * 0.8)], [0.01, q[1] + up * Math.cos(low) * (1.5 - t1 * 0.8), q[2] - up * Math.sin(low) * (1.5 - t1 * 0.8)], [0.17, q[1] - 0.02, q[2]], [0.21, p[1] - 0.06, p[2]]], k.mane)); }
  }
  // The tail.
  const tail = Math.min(k.tail, top - 0.12);
  parts.push(tube(THREE, [0, 0.4, 0.8, 1].map((t) => [0, top - k.hump - deep * 0.16 - tail * t, end - 0.02 - (k.mane ? 0.1 : 0.05) * Math.sin(Math.min(1, t * 1.4) * 1.6), (k.mane ? 0.045 : 0.022) * (1.2 - 0.6 * t), (k.mane ? 0.05 : 0.02) * (1.2 - 0.6 * t)]), () => k.mane ?? k.coat, 6));

  // The legs: shoulder, elbow, knee, fetlock, hoof. Lying, they are folded beside the body.
  for (const s of both((v) => v)) for (const fore of [true, false]) {
    const x = s * (wide / 2 - k.leg * (fore ? 1.0 : 1.05)), z0 = fore ? front - 0.17 * long : end + 0.12 * long, L = k.leg, step = pose === 'lie' ? 0 : (s * (fore ? 1 : -1) * 0.5 + (seed % 3 - 1) * 0.3) * 0.12 * back;
    const colour = (px, y) => (y < 0.055 * back ? '#1d1815' : k.patches && noise(px, y, z0) > 0.2 ? k.patches : mix(k.limb, k.coat, (y / back - 0.38) * 5));
    if (lie) {
      const a = x + s * 0.06;
      parts.push(tube(THREE, [[a, L * 1.6, z0, L, L * 1.4], [a + s * 0.03, L, z0 + (fore ? 0.3 : 0.24) * back * 0.8, L * 0.6, L * 0.6], [a + s * 0.04, k.foot, z0 + (fore ? 0.05 : 0.42) * back * 0.6, k.foot, k.foot]], () => k.limb, 6));
      continue;
    }
    const r = back - deep * 0.55, bend = fore ? 0.012 : -0.075 * back;
    parts.push(tube(THREE, [[x * 0.92, r, z0, L * (fore ? 1.0 : 1.15), L * (fore ? 1.7 : 2.3)], [x, back - deep * 0.95, z0 + step * 0.2, L * 0.85, L * (fore ? 1.05 : 1.45)], [x, back * 0.31, z0 + step * 0.6 + bend, k.foot * 1.15, k.foot * 1.3], [x, back * 0.2, z0 + step * 0.75 + bend * 0.8, k.foot * 0.82, k.foot * 0.85], [x, back * 0.07, z0 + step * 0.95 + bend * 0.5, k.foot * 0.95, k.foot], [x, 0, z0 + step + bend * 0.5 + k.foot * 0.4, k.foot * 1.1, k.foot * 1.35]], colour, 7));
  }
  return join(parts);
}

/** Elk: broad palms with short points. Red deer: a beam with tines. Fallow deer: a beam that widens into a palm. */
function antlers(THREE, name, on) {
  const hex = '#8a7356', rod = (p, w = 0.018) => tube(THREE, p.map((q, i) => [...q, w * (1 - i * 0.6 / p.length), w * (1 - i * 0.6 / p.length)]), () => hex, 5);
  return both((s) => {
    const add = (p, x, y, z) => [p[0] + s * x, p[1] + y, p[2] + z], r = on(0.02, 0.09, s * 0.05);
    if (name === 'elk') {
      const a = add(r, 0.2, 0.07, 0), b = add(r, 0.46, 0.34, -0.12);
      return [rod([r, a, b], 0.03), blade(THREE, [a, add(r, 0.34, 0.1, 0.16), add(r, 0.56, 0.26, 0.12), add(r, 0.66, 0.46, -0.04), add(r, 0.6, 0.56, -0.2), add(r, 0.42, 0.46, -0.22)], hex), ...[[0.3, 0.2, 0.34], [0.68, 0.44, 0.2], [0.76, 0.66, 0.0], [0.62, 0.74, -0.2]].map(([x, y, z], i) => rod([add(r, 0.4 + 0.06 * i, 0.16 + 0.1 * i, 0.1 - 0.08 * i), add(r, x, y, z)], 0.02))];
    }
    if (name === 'red') return [rod([r, add(r, 0.14, 0.2, -0.12), add(r, 0.28, 0.45, -0.16), add(r, 0.3, 0.72, -0.04)], 0.02), ...[[0.03, 0.05, -0.03, 0.08, 0.14, 0.2], [0.17, 0.26, -0.13, 0.26, 0.38, 0.08], [0.27, 0.5, -0.14, 0.42, 0.66, -0.12], [0.29, 0.58, -0.1, 0.2, 0.78, -0.16]].map((q) => rod([add(r, q[0], q[1], q[2]), add(r, q[3], q[4], q[5])], 0.014))];
    return [rod([r, add(r, 0.1, 0.16, -0.1), add(r, 0.2, 0.3, -0.12)], 0.016), rod([add(r, 0.03, 0.05, -0.03), add(r, 0.05, 0.12, 0.12)], 0.01), blade(THREE, [add(r, 0.2, 0.3, -0.1), add(r, 0.27, 0.42, -0.04), add(r, 0.27, 0.6, -0.08), add(r, 0.24, 0.62, -0.24), add(r, 0.2, 0.46, -0.24)], hex)];
  }).flat();
}
