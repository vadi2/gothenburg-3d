// What the lamps beside the doors of old shops do to the wall around them after dark: one small sheet of light before
// each, added to what is behind it.

const REACH = [1.7, 1.2, 2.2], OUT = 0.23; // metres the light reaches to the sides, up and down; the sheet stands clear of frames, sign and rolled-up awning

/** One material for all: its uniform `lamps` is 0 by day. */
export function lampWallMaterial(THREE) {
  return new THREE.ShaderMaterial({
    uniforms: { lamps: { value: 0 } }, transparent: true, depthWrite: false, toneMapped: false,
    blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vP;\nvoid main() { vP = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */`
      uniform float lamps; varying vec2 vP; // vP: from the lamp, 1 where its light ends
      void main() {
        float r = dot(vP, vP), f = max(0.0, 1.0 - r);
        gl_FragColor = vec4(vec3(1.0, 0.64, 0.32), 0.45 * f * f / (1.0 + 5.0 * r) * lamps);
      }`,
  });
}

/** The sheets of these shops, those with a `lamp` [u, y] on their wall, or null. */
export function lampWalls(THREE, shops) {
  const pos = [], uv = [], idx = [];
  for (const { lamp, x, y, z, nx, nz } of shops) {
    if (!lamp) continue;
    const [u, v] = lamp, first = pos.length / 3; // it stands a whole window's width from either end of the shop, more than its light reaches
    for (const [q, b] of [[-REACH[2], -1], [0, 0], [REACH[1], 1]]) for (const a of [-1, 1]) { // two halves: it reaches further down than up
      const at = u + a * REACH[0];
      pos.push(x + nz * at + nx * OUT, y + v + q, z - nx * at + nz * OUT); uv.push(a, b);
    }
    for (const k of [first, first + 2]) idx.push(k, k + 1, k + 3, k, k + 3, k + 2);
  }
  if (!idx.length) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}
