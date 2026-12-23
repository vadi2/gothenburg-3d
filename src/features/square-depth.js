// Paved squares are drawn after the terrain (terrain-drape.js), so the ground under them used to be painted first, for nothing.
// Here they say in advance how far away they are, which costs next to nothing: the terrain behind them is then never shaded.
const SUNK = 0.03; // m below the square: beds and lawns that lie on one, a little lower than its stones, must still pass

export default {
  name: 'square-depth',
  order: 98, // after terrain-trenches.js, which cuts holes in the squares
  init(ctx) {
    const { THREE, scene } = ctx, before = ctx._background.map(([, work]) => work.catch(() => {}));
    ctx.background('square-depth', Promise.all(before).then(() => {
      const g = scene.getObjectByName('landuse')?.geometry, p = g?.attributes.position, c = g?.attributes.color;
      if (!ctx.terrain || !p || !c) return;
      const n = g.index ? g.index.count : p.count, out = [];
      for (let i = 0; i < n; i += 3) {
        const a = g.index ? g.index.getX(i) : i;
        if (c.getZ(a) <= 0.25 || c.getX(a) >= 0.65) continue; // squares only, as in street-surfaces.js
        for (let k = 0; k < 3; k++) { const v = g.index ? g.index.getX(i + k) : i + k; out.push(p.getX(v), p.getY(v), p.getZ(v)); }
      }
      const mat = new THREE.MeshBasicMaterial({ name: 'square-depth', colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
      mat.onBeforeCompile = (sh) => { // the same outline to the pixel, or its edge would leave a line of holes: only the depth is that of a lower square
        sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
          vec4 sunk = projectionMatrix * (mvPosition - vec4(viewMatrix[1].xyz * ${SUNK}, 0.0));
          if (gl_Position.w > 0.1 && sunk.w > 0.1) gl_Position.z = sunk.z / sunk.w * gl_Position.w;`);
      };
      const mesh = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(out, 3)), mat);
      mesh.name = 'square-depth';
      mesh.raycast = () => {};
      scene.add(mesh);
      ctx.stats.squareDepthTriangles = out.length / 9;
    }));
  },
};
