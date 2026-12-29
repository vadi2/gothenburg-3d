/** An oval round x, z: half as wide as a, half as long as b, its long way turned from north to east. */
export const oval = (x, z, a, b = a, turn = 0) => {
  const c = Math.cos((turn * Math.PI) / 180), s = Math.sin((turn * Math.PI) / 180);
  return Array.from({ length: 18 }, (_, i) => {
    const u = a * Math.cos((i * Math.PI) / 9), v = b * Math.sin((i * Math.PI) / 9);
    return [x + u * c - v * s, z + u * s + v * c].map((n) => Math.round(n * 10) / 10);
  });
};
