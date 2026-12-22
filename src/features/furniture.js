// Street lamps and benches as instanced meshes, placed from open data.
export default {
  name: 'furniture',
  order: 40,
  async init(ctx) {
    const { THREE } = ctx;
    const { points } = await ctx.load('furniture');
    const dummy = new THREE.Object3D();

    function instance(geo, mat, flat, setup) {
      if (!flat?.length) return null;
      const n = flat.length / 2;
      const im = new THREE.InstancedMesh(geo, mat, n);
      for (let i = 0; i < n; i++) {
        const x = flat[2 * i] / 10, z = -flat[2 * i + 1] / 10;
        dummy.position.set(x, ctx.heightAt(x, z), z);
        dummy.rotation.set(0, (i * 2.399) % (Math.PI * 2), 0);
        setup?.(dummy, i);
        dummy.updateMatrix();
        im.setMatrixAt(i, dummy.matrix);
      }
      im.castShadow = true;
      ctx.scene.add(im);
      return im;
    }

    // Lamp: thin pole + small head.
    const pole = new THREE.CylinderGeometry(0.06, 0.09, 6, 6).translate(0, 3, 0);
    const head = new THREE.BoxGeometry(0.5, 0.18, 0.3).translate(0.2, 6, 0);
    const lamp = mergeGeos(THREE, [pole, head]);
    instance(lamp, new THREE.MeshLambertMaterial({ color: '#3b4046' }), points.street_lamp);

    const bench = new THREE.BoxGeometry(1.8, 0.45, 0.5).translate(0, 0.45, 0);
    instance(bench, new THREE.MeshLambertMaterial({ color: '#6b4f35' }), points.bench);
    ctx.stats.lamps = (points.street_lamp?.length || 0) / 2;
  },
};

export function mergeGeos(THREE, geos) {
  const pos = [], nor = [];
  for (const g of geos) {
    const ng = g.index ? g.toNonIndexed() : g;
    pos.push(...ng.attributes.position.array);
    nor.push(...ng.attributes.normal.array);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return out;
}
