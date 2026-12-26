// Heaps of gravel, chips, soil or waste, and bushes for sale: low domes of flat facets in several shades, no two alike. The list HEAPS of far.js:
// x, z, half length, half width, height, turn in degrees, colour or a list of colours that lie mixed, and what it floats at, m, as in BLOCKS: with it, it stops no bike.
const SMALL = 2, SHADES = [0.88, 1, 1.08]; // m: what is shorter gets fewer facets; how much darker and lighter than its colour some of them are
const hash = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };

/** A heap as [geometry, colour] for each of its colours, its foot at y = 0 and a little below. */
export function heap(THREE, [x, z, long, wide, high, turn, colour, lift = 0]) {
  const [round, rings] = long < SMALL ? [7, 3] : [Math.min(44, Math.round(5 * long)), Math.min(12, Math.round(1.5 * long))], a = (turn * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), seed = x * 3.7 + z;
  const at = (i, j) => { // corner i of ring j, from the foot to the top
    const reach = 1 - j / rings, up = 1 - reach ** 2, k = j === rings ? 0 : i % round, luck = hash(seed + k * 7.3 + j * 31.7) - 0.5, angle = ((k + (j % 2) / 2) / round) * 2 * Math.PI;
    const out = reach * (1 + 0.12 * Math.sin(2 * angle + x) + 0.16 * luck), u = Math.cos(angle) * out * long, v = Math.sin(angle) * out * wide;
    return [x + u * c + v * s, lift + high * up * (1 + 0.2 * luck) - (j ? 0 : 0.3), z - u * s + v * c];
  };
  const colours = Array.isArray(colour) ? colour : SHADES.map((f) => new THREE.Color(colour).multiplyScalar(f)), spots = colours.map(() => []);
  const face = (n, ...corners) => spots[Math.floor(hash(seed + n * 3.1) * colours.length)].push(...corners.flat());
  for (let j = 0; j < rings; j++) for (let i = 0; i < round; i++) {
    const n = 2 * (j * round + i), odd = j % 2, [p, q, r, t] = [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)];
    if (odd) { face(n, p, r, t); face(n + 1, p, t, q); } else { face(n, p, r, q); if (j < rings - 1) face(n + 1, q, r, t); }
  }
  return spots.flatMap((p, i) => {
    if (!p.length) return [];
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2));
    g.computeVertexNormals();
    return [[g, colours[i]]];
  });
}

/** What of it stops a bike: all but the thin foot. */
export function heapRing([x, z, long, wide, , turn]) {
  const a = (turn * Math.PI) / 180;
  return Float64Array.from(Array.from({ length: 10 }, (_, k) => { const u = 0.8 * long * Math.cos((k * Math.PI) / 5), v = 0.8 * wide * Math.sin((k * Math.PI) / 5); return [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)]; }).flat());
}
