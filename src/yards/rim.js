/** The shape of a surface that lies on the ground, with a rim that reaches from its edge `deep` m down into it. at: x, y, z of its corners; index: triangles that look up. */
export function rimmed(T, at, index, deep) {
  const edges = new Map(), all = [...at], turned = [];
  for (let i = 0; i < index.length; i += 3) for (const [a, b] of [[index[i], index[i + 1]], [index[i + 1], index[i + 2]], [index[i + 2], index[i]]]) if (!edges.delete(`${b},${a}`)) edges.set(`${a},${b}`, [a, b]);
  for (const [a, b] of edges.values()) {
    const n = all.length / 3, corner = (i, down) => all.push(at[3 * i], at[3 * i + 1] - down, at[3 * i + 2]);
    corner(a, 0); corner(b, 0); corner(a, deep); corner(b, deep);
    turned.push(n + 1, n, n + 2, n + 1, n + 2, n + 3);
  }
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(all, 3)).setIndex([...index, ...turned]);
  g.computeVertexNormals();
  return g;
}
