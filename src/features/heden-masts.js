// The seven lamp masts along both long sides of Heden's north-eastern field (T46). Where: the city's aerial photo of 2025 (CC0), to about half a metre.
// How high they are is off their shadows, to a metre or two; what the lamps look like is a guess.
const MASTS = [[651, 421], [673.6, 448.6], [695.3, 477], [716.9, 505], [732.9, 400.6], [755.6, 429.5], [777.2, 457.5]]; // x, z of the foot
const MIDDLE = [714, 453], HIGH = 20, FOOT = 0.26, TOP = 0.12, DEEP = 0.3; // m; the last: into the ground
const STEEL = '#8d9290', LAMP = '#d9dee0', LEVELS = [HIGH - 0.4, HIGH * 0.72], ACROSS = [-0.8, 0.8]; // lamps at two heights, two beside each other

export default {
  name: 'heden-masts',
  order: 41,
  init(ctx) {
    const { THREE, heightAt } = ctx, paint = new THREE.MeshLambertMaterial({ name: 'heden-masts' }), o = new THREE.Object3D(), tint = new THREE.Color();
    const shafts = new THREE.InstancedMesh(new THREE.CylinderGeometry(TOP, FOOT, HIGH + DEEP, 8), paint, MASTS.length), parts = [];
    MASTS.forEach(([x, z], i) => {
      const y = heightAt(x, z), rot = Math.atan2(MIDDLE[0] - x, MIDDLE[1] - z), put = (a, up, ahead, size, colour) => parts.push([x + Math.cos(rot) * a + Math.sin(rot) * ahead, y + up, z - Math.sin(rot) * a + Math.cos(rot) * ahead, rot, size, colour]);
      o.position.set(x, y + (HIGH - DEEP) / 2, z); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrix();
      shafts.setMatrixAt(i, o.matrix); shafts.setColorAt(i, tint.set(STEEL));
      for (const up of LEVELS) {
        put(0, up, 0, [2.2, 0.1, 0.1], STEEL);
        for (const a of ACROSS) { put(a, up - 0.05, 0.25, [0.6, 0.42, 0.3], STEEL); put(a, up - 0.28, 0.28, [0.5, 0.05, 0.3], LAMP); }
      }
    });
    const boxes = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), paint, parts.length);
    parts.forEach(([x, y, z, rot, size, colour], i) => { o.position.set(x, y, z); o.rotation.set(0, rot, 0); o.scale.set(...size); o.updateMatrix(); boxes.setMatrixAt(i, o.matrix); boxes.setColorAt(i, tint.set(colour)); });
    for (const mesh of [shafts, boxes]) { mesh.name = 'heden-masts'; mesh.castShadow = mesh.receiveShadow = true; ctx.scene.add(mesh); }
    ctx.posts.push({ kind: 'planting', items: MASTS.map(([x, z]) => ({ x, z, rot: 0 })), shade: [], parts: () => [[0, 0, 0, 0, FOOT]] }); // solid, and no wall for the camera
  },
};
