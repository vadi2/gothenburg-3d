// Whole numbers written so that gzip can shrink them: small ones, negative too, get three empty bytes, and equal bytes sit together.

/** Int32Array -> all lowest bytes, then all second ones, and so on. */
export function toPlanes(a) {
  const n = a.length, out = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const z = a[i] << 1 ^ a[i] >> 31;
    out[i] = z; out[n + i] = z >> 8; out[2 * n + i] = z >> 16; out[3 * n + i] = z >> 24;
  }
  return out;
}

/** ArrayBuffer from toPlanes() -> Int32Array. */
export function fromPlanes(buffer) {
  const b = new Uint8Array(buffer), n = b.length / 4, a = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    const z = b[i] | b[n + i] << 8 | b[2 * n + i] << 16 | b[3 * n + i] << 24;
    a[i] = z >>> 1 ^ -(z & 1);
  }
  return a;
}
