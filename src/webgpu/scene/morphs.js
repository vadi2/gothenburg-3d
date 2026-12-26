// Shapes that blend into others (the rider's knees and shoulders): their targets in a texture, laid out as three's shader reads them (its WebGLMorphtargets), and how much of each.
const WIDE = 4096;

export function createMorphs(THREE) {
  const made = new WeakMap(); // geometry -> its texture
  function textureOf(geometry) {
    let m = made.get(geometry);
    if (m) return m;
    const kinds = ['position', 'normal', 'color'].map((k) => geometry.morphAttributes[k] ?? null), each = kinds.findLastIndex(Boolean) + 1, targets = kinds.find(Boolean).length, corners = geometry.attributes.position.count;
    const all = corners * each, width = Math.min(all, WIDE), height = Math.ceil(all / WIDE), data = new Float32Array(width * height * 4 * targets);
    kinds.forEach((list, kind) => list?.forEach((a, i) => {
      for (let j = 0, at = 4 * (width * height * i + kind); j < a.count; j++, at += 4 * each) { data[at] = a.getX(j); data[at + 1] = a.getY(j); data[at + 2] = a.getZ(j); if (kind === 2) data[at + 3] = a.itemSize === 4 ? a.getW(j) : 1; }
    }));
    const texture = new THREE.DataArrayTexture(data, width, height, targets);
    texture.type = THREE.FloatType; texture.needsUpdate = true;
    made.set(geometry, m = { texture, size: new THREE.Vector2(width, height) });
    geometry.addEventListener('dispose', () => { texture.dispose(); made.delete(geometry); });
    return m;
  }
  return {
    has: (o) => !!(o.morphTargetInfluences && (o.geometry.morphAttributes.position || o.geometry.morphAttributes.normal || o.geometry.morphAttributes.color)),
    texture: (o) => textureOf(o.geometry).texture,
    /** The uniforms of a material, with those of this object's shape added. */
    uniforms(own, o) {
      const shares = o.morphTargetInfluences;
      return { ...own, morphTargetInfluences: { value: shares }, morphTargetBaseInfluence: { value: o.geometry.morphTargetsRelative ? 1 : 1 - shares.reduce((a, b) => a + b, 0) }, morphTargetsTextureSize: { value: textureOf(o.geometry).size } };
    },
  };
}
