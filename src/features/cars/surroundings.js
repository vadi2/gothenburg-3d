import * as THREE from 'three';

// What lacquer and glass mirror in Standard, seen from below as in a fisheye picture: the zenith in the middle, the horizon at
// 0.8 of the edge. Red: sky (or a house), green: how light the house is, blue: cloud. The mipmaps calm it far away.
let around;
export function surroundings() {
  if (around) return around;
  const n = 256, houses = 26, data = new Uint8Array(n * n * 4), { smoothstep, lerp } = THREE.MathUtils;
  const random = (k) => { const v = Math.sin(k) * 43758.5453; return v - Math.floor(v); };
  for (let i = 0; i < n * n; i++) {
    const x = ((i % n + 0.5) / n - 0.5) / 0.4, z = ((Math.floor(i / n) + 0.5) / n - 0.5) / 0.4, r2 = x * x + z * z;
    const up = (1 - r2) / (1 + r2), k = 2 / (1 + r2) / (Math.max(up, 0) + 0.35), u = x * k, v = z * k;
    const at = (Math.atan2(z, x) / (2 * Math.PI) + 0.5) * houses, a = Math.floor(at) % houses, b = (a + 1) % houses, t = smoothstep(at % 1, 0.7, 1);
    const top = 0.14 + 0.34 * lerp(random(a * 12.9898), random(b * 12.9898), t), tone = lerp(random(a * 78.233), random(b * 78.233), t);
    data[i * 4] = 255 * smoothstep(up, top - 0.03, top + 0.03);
    data[i * 4 + 1] = 255 * (0.2 + 0.55 * tone);
    data[i * 4 + 2] = 255 * smoothstep(Math.sin(u * 3.1 + 1.7 * Math.sin(v * 2.3)) * Math.sin(v * 3.7 + u), -0.5, 0.7);
  }
  around = new THREE.DataTexture(data, n, n);
  around.magFilter = THREE.LinearFilter; around.minFilter = THREE.LinearMipmapNearestFilter; around.generateMipmaps = true; around.needsUpdate = true;
  return around;
}
