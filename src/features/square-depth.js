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
        // How much further away the lower square is depends only on the camera's height above the triangle's plane, the same at all three corners.
        // Worked out for each corner on its own, a triangle that reached behind the camera got a depth in front of its own stones: a black hole.
        sh.vertexShader = `attribute vec2 slope;\n${sh.vertexShader}`.replace('#include <project_vertex>', `#include <project_vertex>
          float above = max(cameraPosition.y - position.y - dot(slope, cameraPosition.xz - position.xz), 0.0);
          gl_Position.z -= projectionMatrix[3][2] * ${SUNK} / (above + ${SUNK});`);
      };
      const slope = new Float32Array((out.length / 3) * 2); // of the triangle at each corner: metres up per metre east and south
      for (let i = 0; i < out.length; i += 9) {
        const [ax, ay, az, bx, by, bz, cx, cy, cz] = out.slice(i, i + 9), ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az, d = ux * vz - uz * vx;
        if (Math.abs(d) < 1e-6) continue; // no area, nothing to paint
        for (let k = 0; k < 3; k++) { slope[(i / 9) * 6 + k * 2] = (uy * vz - uz * vy) / d; slope[(i / 9) * 6 + k * 2 + 1] = (ux * vy - uy * vx) / d; }
      }
      const mesh = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(out, 3)).setAttribute('slope', new THREE.BufferAttribute(slope, 2)), mat);
      mesh.name = 'square-depth';
      mesh.raycast = () => {};
      scene.add(mesh);
      ctx.stats.squareDepthTriangles = out.length / 9;
    }));
  },
};
