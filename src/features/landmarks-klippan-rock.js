// The ground of the rock under Klippan's chapel: its slope and the lawn and gravel on its walled top. It wears the same photographed grass, rock
// and gravel as the terrain round it (groundSurface() in terrain.js), so that you cannot see where one ends and the other begins.
import { bareness, CHAPEL, FLOOR, noise, slope, TOP } from '../landmarks/klippan-rock.js';
import { groundSurface } from './terrain.js';

const STAIR = [CHAPEL.door[0] - 1.21, CHAPEL.door[0] + 1.21], STEP = 0.33; // m from one point to the next

export default {
  name: 'landmarks-klippan-rock',
  order: 10,
  async init(ctx) {
    if (!ctx.terrain) return;
    const { THREE } = ctx, turn = (CHAPEL.heading * Math.PI) / 180, cos = Math.cos(turn), sin = Math.sin(turn), [x0, z0] = CHAPEL.origin;
    const world = (a, c) => [x0 + a * cos + c * sin, z0 - a * sin + c * cos], level = ctx.terrain.heightAt(...world(...CHAPEL.door));
    const pos = [], normals = [], colours = [], bare = [], index = [], grass = new THREE.Color('#6a7744'), gravel = new THREE.Color('#857f74');
    const point = (a, c, y, [nx, ny, nz], colour, rock) => { const [x, z] = world(a, c); pos.push(x, level + y, z); normals.push(nx * cos + nz * sin, ny, nz * cos - nx * sin); colours.push(colour.r, colour.g, colour.b); bare.push(rock); };
    const cell = (p, q, r, s) => index.push(p, s, r, p, r, q);
    const steps = (from, to, step) => { const n = Math.max(1, Math.round((to - from) / step)); return Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n); };

    // The slope, on both sides of the stair and round the corners of the wall.
    const cs = [...steps(TOP[3] - 4, TOP[3], STEP).slice(0, -1), ...steps(TOP[3], TOP[3] + 6.6, STEP)];
    for (const [from, to] of [[-20, STAIR[0]], [STAIR[1], 19.2]]) {
      const as = steps(from, to, STEP), n = as.length, h = [], shown = [], first = pos.length / 3;
      for (const c of cs) for (const a of as) { const g = ctx.terrain.heightAt(...world(a, c)) - level, y = slope(a, c, g); h.push(y); shown.push(y > g - 0.2); }
      cs.forEach((c, j) => as.forEach((a, i) => {
        const l = Math.max(0, i - 1), r = Math.min(n - 1, i + 1), u = Math.max(0, j - 1), d = Math.min(cs.length - 1, j + 1);
        const dx = (h[j * n + r] - h[j * n + l]) / (as[r] - as[l]), dz = (h[d * n + i] - h[u * n + i]) / (cs[d] - cs[u]), len = Math.hypot(dx, dz, 1);
        point(a, c, h[j * n + i], [-dx / len, 1 / len, -dz / len], grass, Math.max(0, 0.76 + 0.7 * bareness(a, c)) / 11);
        if (!i || !j || (c <= TOP[3] + 0.01 && as[i - 1] > TOP[0] + 0.4 && a < TOP[1] - 0.4)) return; // the last: inside the wall
        const k = j * n + i; if (shown[k] || shown[k - 1] || shown[k - n] || shown[k - n - 1]) cell(first + k - n - 1, first + k - n, first + k, first + k - 1);
      }));
    }
    // The top: lawn round the chapel, gravel in front of it, with a wavy edge between them.
    const as = steps(TOP[0], TOP[1], 0.4), rows = [TOP[2], 4, ...steps(4.4, 6.4, 0.2), TOP[3]], first = pos.length / 3;
    rows.forEach((c, j) => as.forEach((a, i) => {
      point(a, c, FLOOR, [0, 1, 0], c > 5.4 + 0.35 * noise(a * 0.8, 3) + 0.15 * noise(a * 2.6, 8) ? gravel : grass, 0);
      const k = first + j * as.length + i; if (i && j) cell(k - as.length - 1, k - as.length, k, k - 1);
    }));

    const geometry = new THREE.BufferGeometry();
    for (const [name, list, size] of [['position', pos, 3], ['normal', normals, 3], ['color', colours, 3], ['bare', bare, 1]]) geometry.setAttribute(name, new THREE.Float32BufferAttribute(list, size));
    geometry.setIndex(index);
    const material = new THREE.MeshLambertMaterial({ vertexColors: true });
    groundSurface(ctx, material, false);
    // The terrain shows rock where it is steep. Here `bare` says where: turf holds on this slope too.
    const look = material.onBeforeCompile;
    material.onBeforeCompile = (s, renderer) => {
      look(s, renderer);
      s.vertexShader = s.vertexShader.replace('varying vec4 vGround;', 'varying vec4 vGround; attribute float bare;').replace('vec4(position.x, normal.y,', 'vec4(position.x, 1.0 - bare,');
    };
    material.customProgramCacheKey = () => 'ground-klippan-rock';
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = 'klippan-rock';
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
    ctx.scene.add(mesh);
    ctx.materials.near('rock', (x, z) => Math.hypot(x - x0, z - z0) < 130);
  },
};
