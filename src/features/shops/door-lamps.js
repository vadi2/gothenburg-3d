// What the lamps beside the doors of old shops do to the wall around them after dark: one small sheet of light before
// each, added to what is behind it.

const REACH = [1.7, 1.2, 2.2], OUT = 0.2; // metres the light reaches to the sides, up and down; the sheet stands clear of frames and sign

/** One material for all: `night` is a uniform, 0 by day. */
export function lampWallMaterial(THREE, night) {
  return new THREE.ShaderMaterial({
    uniforms: { night }, transparent: true, depthWrite: false, toneMapped: false,
    blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vP;\nvoid main() { vP = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */`
      uniform float night; varying vec2 vP; // vP: from the lamp, 1 where its light ends
      void main() {
        float r = dot(vP, vP), f = max(0.0, 1.0 - r);
        gl_FragColor = vec4(vec3(1.0, 0.64, 0.32), 0.45 * f * f / (1.0 + 5.0 * r) * night);
      }`,
  });
}

/** The sheets of these shops, those with a `lamp` [u, y] on their wall, or null. */
export function lampWalls(THREE, shops) {
  const pos = [], uv = [], idx = [];
  for (const { lamp, x, y, z, nx, nz, w } of shops) {
    if (!lamp) continue;
    const [u, v] = lamp, half = w / 2 + 0.15, first = pos.length / 3; // no further than the shop: the house may end there
    for (const [q, b] of [[-REACH[2], -1], [0, 0], [REACH[1], 1]]) for (const a of [-1, 1]) { // two halves: it reaches further down than up
      const p = Math.max(-half - u, Math.min(half - u, a * REACH[0]));
      pos.push(x + nz * (u + p) + nx * OUT, y + v + q, z - nx * (u + p) + nz * OUT); uv.push(p / REACH[0], b);
    }
    for (const k of [first, first + 2]) idx.push(k, k + 1, k + 3, k, k + 3, k + 2);
  }
  if (!idx.length) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}
