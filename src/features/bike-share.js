// Public bike-share stations (Styr & Ställ in Gothenburg) from open data: a row of docks
// aligned with the nearest street. Generic look: no operator branding.
export default {
  name: 'bike-share',
  order: 45,
  async init(ctx) {
    const { THREE } = ctx;
    const { points } = await ctx.load('furniture');
    const flat = points.bicycle_rental || [];
    const stations = [];
    const DOCKS = 8;
    const dock = new THREE.BoxGeometry(0.15, 1.0, 0.5).translate(0, 0.5, 0);
    const docks = new THREE.InstancedMesh(dock, new THREE.MeshLambertMaterial({ color: '#2f7d5b' }), (flat.length / 2) * DOCKS);
    const sign = new THREE.InstancedMesh(new THREE.BoxGeometry(0.6, 2.4, 0.1).translate(0, 1.2, 0), new THREE.MeshLambertMaterial({ color: '#1f5c43' }), flat.length / 2);
    const d = new THREE.Object3D();
    let k = 0;
    for (let i = 0; i < flat.length / 2; i++) {
      const x = flat[2 * i] / 10, z = -flat[2 * i + 1] / 10;
      const road = ctx.nearestRoad(x, z, 30, (s) => s.cls !== 'footway' && s.cls !== 'steps');
      const heading = road ? road.dir : 0;
      const y = ctx.heightAt(x, z);
      for (let j = 0; j < DOCKS; j++) {
        const along = (j - (DOCKS - 1) / 2) * 0.8;
        d.position.set(x + Math.sin(heading) * along, y, z + Math.cos(heading) * along);
        d.rotation.set(0, heading, 0);
        d.updateMatrix();
        docks.setMatrixAt(k++, d.matrix);
      }
      d.position.set(x - Math.sin(heading) * 4, y, z - Math.cos(heading) * 4);
      d.updateMatrix();
      sign.setMatrixAt(i, d.matrix);
      stations.push({ id: i, x, z, heading, docks: DOCKS });
    }
    docks.castShadow = sign.castShadow = true;
    ctx.scene.add(docks, sign);
    ctx.bikeShare = { stations };
    ctx.stats.bikeShareStations = stations.length;
  },
};
