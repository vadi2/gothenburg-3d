// Where the 170,000 trees of the city stand: six numbers each in place of a matrix of sixteen, exactly those that are in it. Trees stand upright, and hardly any is clipped flatter than it is wide (then eight).

/** mat: matrices of trees, turned about the upright axis and scaled. Returns { at, step }: x, y, z and the rest of one tree after every `step` numbers. */
export function placesOf(mat) {
  let step = 6;
  for (let m = 0; m < mat.length; m += 16) if (mat[m + 8] !== -mat[m + 2] || mat[m + 10] !== mat[m]) { step = 8; break; }
  const at = new Float32Array((mat.length / 16) * step);
  for (let m = 0, o = 0; m < mat.length; m += 16, o += step) {
    at[o] = mat[m + 12]; at[o + 1] = mat[m + 13]; at[o + 2] = mat[m + 14];
    at[o + 3] = mat[m]; at[o + 4] = mat[m + 2]; at[o + 5] = mat[m + 5];
    if (step === 8) { at[o + 6] = mat[m + 8]; at[o + 7] = mat[m + 10]; }
  }
  return { at, step };
}

/** Writes the matrices of n trees, from number i on, to `to`, from its matrix `first` on. Only numbers that can differ: the others are 0 in every InstancedMesh. */
export function putTrees({ at, step }, i, n, to, first) {
  const flat = step === 8;
  for (let o = i * step, end = o + n * step, m = first * 16; o < end; o += step, m += 16) {
    const a = at[o + 3], b = at[o + 4];
    to[m] = a; to[m + 2] = b; to[m + 5] = at[o + 5];
    to[m + 8] = flat ? at[o + 6] : -b; to[m + 10] = flat ? at[o + 7] : a;
    to[m + 12] = at[o]; to[m + 13] = at[o + 1]; to[m + 14] = at[o + 2]; to[m + 15] = 1;
  }
  return to;
}
