// Sky colour, fog, lights and the ground plane.
export default {
  name: 'environment',
  order: 0,
  async init(ctx) {
    const { THREE, scene } = ctx;
    scene.background = new THREE.Color('#a9c4dc');
    scene.fog = new THREE.Fog('#b7cbdc', 250, 1600);

    const hemi = new THREE.HemisphereLight('#dfeaf5', '#6b6455', 1.4);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight('#fff1dc', 2.2);
    sun.position.set(-300, 400, 200);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const s = sun.shadow.camera;
    s.left = -120; s.right = 120; s.top = 120; s.bottom = -120; s.near = 10; s.far = 1200;
    sun.shadow.bias = -0.0005;
    scene.add(sun, sun.target);
    // Keep the shadow frustum centred on whatever the camera looks at.
    ctx.onUpdate(() => {
      const f = ctx.player?.position ?? ctx.camera.position;
      sun.target.position.set(f.x, 0, f.z);
      sun.position.set(f.x - 300, 400, f.z + 200);
    });
    ctx.sun = sun;

    const meta = await ctx.load('meta');
    const [minx, miny, maxx, maxy] = meta.extent_m;
    const w = maxx - minx + 4000, h = maxy - miny + 4000;
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshLambertMaterial({ color: '#8d8f7f' })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set((minx + maxx) / 2, 0, -(miny + maxy) / 2);
    ground.receiveShadow = true;
    ground.name = 'ground';
    scene.add(ground);
  },
};
