// A kit of parts that really stand out from a front: window boards with a sill and a gable or hood, a portal, the moulding
// between two storeys, a cornice and a rainwater pipe. Designed in CAD (models/cad/house-kit, docs/3d-builds.md).
//
// The windows, doors and rooms behind the glass stay the ones that the facade shader draws; the parts go around them. So a wall
// needs nothing but its place, and everything repeats the shader's own measures (buildings/facade-shader.js).
//
//   ctx.houseKit?.dress((wall) => wall.style === LANDSHOVDING && inMyStreet(wall));   // from a feature with `order` over 46, in init
//
// Every wall for which one of these tests says yes gets the parts while the camera is near. wall: { x0, z0, x1, z1, nx, nz, L,
// H, base, style, seed, floors, door }.
import { LANDSHOVDING, STONE, WOOD, BAY, F_RAISED, DOOR_SHIFT } from '../buildings/styles.js';

const NEAR = { standard: [22, 70], cinematic: [45, 160] }; // m: full parts, simpler parts; beyond that the painted ones do
const PARTS = ['casing', 'sill', 'gable', 'hood', 'cornice', 'band', 'portal', 'pipe'];
const OPENING = [1.04, 1.5], BAY_MADE = 2.56;              // m, the window and the bay that the parts are made for
const TRIMS = [[0.72, 0.7, 0.64], [0.72, 0.69, 0.6], [0.66, 0.62, 0.53], [0.6, 0.62, 0.56], [0.7, 0.68, 0.65]]; // white, cream, grey and grey-green, not fresh
// The example: the fronts along Västra Skansgatan in Haga, a street of the 1880s where all houses have boards above a stone floor.
const alongStreet = (x, z) => Math.abs(x + 713.2 - (1066.4 - z) * 0.2475) < 9 && z > 886 && z < 1066;
const EXAMPLE = ({ style, x0, z0, x1, z1 }) => style === LANDSHOVDING && alongStreet(x0, z0) && alongStreet(x1, z1);

export default {
  name: 'house-kit',
  order: 46,
  async init(ctx) {
    const { THREE, camera } = ctx, tests = [EXAMPLE], dist = NEAR[ctx.quality] ?? NEAR.standard;
    ctx.houseKit = { dress: (test) => tests.push(test) };
    const trial = new URLSearchParams(location.search).get('kit'), inHaga = (x, z) => x > -740 && x < -330 && z > 940 && z < 1040;
    if (trial) tests.push((w) => inHaga(w.x0, w.z0) && inHaga(w.x1, w.z1));
    const material = ctx.materials.cover(new THREE.MeshLambertMaterial(), 'plaster-smooth', { relief: 0.6 }); // brushed and weathered paint
    const group = new THREE.Group();
    group.name = 'house-kit';

    ctx.later('house-kit', async ({ model, texture, add, pause }) => {
      const [gltf] = await Promise.all([model('models/house-kit.glb'), ctx.buildings?.ready]);
      if (!ctx.buildings) return;
      gltf.scene.updateMatrixWorld(true);
      let worn = null;
      if (trial === 'worn') {
        worn = (await model('trial/kit.glb')).scene; worn.updateMatrixWorld(true);
        const [map, normalMap] = await Promise.all([texture('trial/kit-colour.webp', {}), texture('trial/kit-normal.webp', {})]);
        for (const t of [map, normalMap]) { t.flipY = false; }
        ctx.__worn = new THREE.MeshLambertMaterial({ map, normalMap });
      }
      const walls = [];
      let until = performance.now() + 5; // ms of work at a stretch. Most tiles take next to none, and a pause may last half a second
      for (const tile of ctx.buildings.group.children) {
        if (tile.geometry?.attributes.aFac && !tile.isInstancedMesh) collect(tile.geometry.attributes, tests, walls);
        if (performance.now() > until) { await pause(); until = performance.now() + 5; }
      }
      let spots = walls.map((w) => layout(ctx, w)), open = !!ctx.shops; // shops may open later, and only take parts away
      const sets = [0, 1].map((level) => Object.fromEntries(PARTS.map((name) => {
        let from = null;
        gltf.scene.getObjectByName(`lod${level}`).traverse((o) => { if (o.isMesh && o.material.name === name) from = o; });
        if (worn && !level) from = worn.getObjectByName(name);
        const geometry = plain(THREE, from), most = spots.reduce((n, s) => n + s.filter((p) => p.name === name).length, 0);
        const mesh = new THREE.InstancedMesh(geometry, worn && !level ? ctx.__worn : material, Math.max(1, most));
        mesh.name = `${name}-${level}`; mesh.count = 0; mesh.frustumCulled = false;
        mesh.castShadow = mesh.receiveShadow = true;
        mesh.setColorAt(0, new THREE.Color());
        group.add(mesh);
        return [name, mesh];
      })));
      ctx.stats.houseKit = walls.length;
      await add(group);

      const last = new THREE.Vector3(Infinity, 0, 0);
      ctx.onUpdate(() => {
        if (!open && ctx.shops) { open = true; spots = walls.map((w) => layout(ctx, w)); last.x = Infinity; }
        if (camera.position.distanceToSquared(last) < 9) return;
        last.copy(camera.position);
        for (const set of sets) for (const name of PARTS) set[name].count = 0;
        walls.forEach((w, i) => {
          const t = Math.min(1, Math.max(0, ((last.x - w.x0) * (w.x1 - w.x0) + (last.z - w.z0) * (w.z1 - w.z0)) / (w.L * w.L)));
          const away = Math.hypot(last.x - w.x0 - t * (w.x1 - w.x0), last.z - w.z0 - t * (w.z1 - w.z0), Math.max(0, last.y - w.base - w.H));
          if (away > dist[1]) return;
          const set = sets[away < dist[0] ? 0 : 1];
          for (const p of spots[i]) { const m = set[p.name], k = m.count++; m.instanceMatrix.array.set(p.matrix, k * 16); m.instanceColor.array.set(p.color, k * 3); }
        });
        for (const set of sets) for (const name of PARTS) { const m = set[name]; m.visible = m.count > 0; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }
      });
    }, { standard: true, first: true });
  },
};

/**
 * The walls with windows, read back from the geometry of a tile: see the top of facade-shader.js for the attributes. A gateway or a
 * bend in the street cuts a wall into pieces: `parts` says where there is wall, and how many storeys a gateway keeps clear of windows.
 */
function collect({ position: P, normal: N, aWall: W, aFac: F }, tests, walls) {
  const known = new Map();
  for (let i = 0; i + 1 < P.count; i++) {
    const look = F.getX(i), style = look & 15;
    if (style !== LANDSHOVDING && style !== STONE && style !== WOOD) continue;
    const L = Math.abs(W.getZ(i)) / 50, H = Math.abs(W.getW(i)) / 50, flags = F.getW(i), u0 = W.getX(i) / 50, u1 = W.getX(i + 1) / 50;
    if (L < 3 || H < 2 || flags & F_RAISED || u1 - u0 < 0.3) continue;
    const dx = P.getX(i + 1) - P.getX(i), dz = P.getZ(i + 1) - P.getZ(i), d = Math.hypot(dx, dz), base = P.getY(i) - W.getY(i) / 50;
    if (Math.abs(d - u1 + u0) > 0.06 || Math.abs(P.getY(i + 1) - W.getY(i + 1) / 50 - base) > 0.05) continue;
    const ux = dx / d, uz = dz / d, x0 = P.getX(i) - ux * u0, z0 = P.getZ(i) - uz * u0, key = `${Math.round(x0 * 2)},${Math.round(z0 * 2)},${Math.round(L * 5)}`;
    let w = known.get(key);
    if (!w) {
      const l = Math.hypot(N.getX(i), N.getZ(i));
      w = { x0, z0, x1: x0 + ux * L, z1: z0 + uz * L, nx: N.getX(i) / l, nz: N.getZ(i) / l, L, H, base, style, parts: [],
        seed: F.getY(i) / 255, floors: Math.max(1, F.getZ(i)), door: ((flags >> DOOR_SHIFT) & 63) - 1 };
      known.set(key, w);
      if (tests.some((test) => test(w))) walls.push(w);
    }
    w.parts.push([u0, u1, look >> 4]);
  }
}

/** What stands where on a wall: [{ name, matrix, color }]. The sums are those of the shader. */
function layout(ctx, w) {
  const { L, H, style, seed, floors, door } = w, out = [], ux = (w.x1 - w.x0) / L, uz = (w.z1 - w.z0) / L;
  const bays = Math.floor(L / BAY[style] + 0.25), bw = L / Math.max(1, bays), tall = style === STONE && floors > 2.5;
  const g0 = tall ? Math.min(4, (H / floors) * 1.25) : H / floors, fh = floors > 1.5 ? (H - g0) / (floors - 1) : H;
  const pick = (k) => (seed * k) % 1, paint = TRIMS[Math.floor(pick(53) * TRIMS.length)], stone = [0.5, 0.47, 0.41];
  const put = (name, u, v, sx = 1, sy = 1, sz = 1, color = paint) => out.push({ name, color,
    matrix: [ux * sx, 0, uz * sx, 0, 0, sy, 0, 0, w.nx * sz, 0, w.nz * sz, 0, w.x0 + ux * u, w.base + v, w.z0 + uz * u, 1] });
  /** Storeys without windows at u: all of them where there is no wall. */
  const clear = (u) => { let most = -1; for (const [a, b, blank] of w.parts) if (u > a - 0.05 && u < b + 0.05) most = Math.max(most, blank); return most < 0 ? 99 : most; };
  // Where shops stand, along the wall: they have fronts of their own.
  const shops = (ctx.shops ?? []).map((s) => { const x = s.x - w.x0, z = s.z - w.z0; return [x * ux + z * uz, s.w / 2, Math.abs(x * w.nx + z * w.nz)]; })
    .filter(([u, half, off]) => off < 3 && u > -half && u < L + half);
  for (let f = 0; f < floors; f++) for (let b = 0; b < bays; b++) {
    const ground = f === 0, u = (b + 0.5) * bw, cell = ground ? g0 : fh, foot = ground ? 0 : g0 + (f - 1) * fh;
    if (f < clear(u)) continue;
    if (ground && shops.some(([at, half]) => Math.abs(at - u) < half + 0.8)) continue;
    if (ground && b === door) {
      const half = Math.min(1.15, cell * 0.45);
      put('portal', u, 0.1, 1, (half * 2) / 2.4, 1, pick(37) < 0.6 ? stone : paint);
      continue;
    }
    if (ground && ctx.heightAt(w.x0 + ux * u + w.nx * 0.3, w.z0 + uz * u + w.nz * 0.3) > w.base + 0.12) continue; // the street climbs past it
    let mid = Math.min(1.75, cell * 0.56), hx = style === STONE ? 0.56 : style === WOOD ? 0.5 : 0.52, hy = style === STONE ? 0.95 : style === WOOD ? 0.62 : 0.75;
    if (ground && tall) continue;                          // tall, often arched, with bands of stone around them
    hx = Math.min(hx, bw * 0.46); hy = Math.min(hy, cell * 0.42);
    const sill = mid - hy;
    let head = mid + hy;
    if (f > floors - 1.5) head = Math.max(Math.min(head, cell - (style === STONE ? 0.95 : 0.5)), sill + 0.7);
    const sx = (hx * 2) / OPENING[0], sy = (head - sill) / OPENING[1];
    put('casing', u, foot + sill, sx, sy);
    put('sill', u, foot + sill, sx);
    // Gables on the first floor, the finest one; flat hoods above it, where there is room below the cornice.
    if (f === 1 && floors > 2 && pick(29) < 0.7) put('gable', u, foot + head - OPENING[1], sx);
    else if (f > 0 && f < floors - 1) put('hood', u, foot + head - OPENING[1], sx);
  }
  for (let b = 0; b < bays; b++) {
    const u = (b + 0.5) * bw, s = bw / BAY_MADE, blank = clear(u);
    if (blank < floors) put('cornice', u, H, s, 0.62, 0.62);
    if (!blank && (style === LANDSHOVDING || tall)) put('band', u, g0 - 0.04, s, 1, 0.8);
  }
  if (L > 9) {
    const tin = [0.3, 0.31, 0.31], n = Math.floor(H - 0.5);
    for (let k = 0; k < n; k++) put('pipe', 0.24, 0.1 + (k * (H - 0.5)) / n, 1, (H - 0.5) / n, 1, tin);
  }
  return out;
}

/** The file's compact numbers as metres. */
function plain(THREE, mesh) {
  const { position, normal } = mesh.geometry.attributes, n = position.count, g = new THREE.BufferGeometry(), v = new THREE.Vector3();
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), turn = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld);
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld).toArray(pos, i * 3);
    v.fromBufferAttribute(normal, i).applyMatrix3(turn).normalize().toArray(nor, i * 3);
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  const uv = mesh.geometry.attributes.uv; // the pictures are turned over when loaded, and glTF counts from the top
  if (uv) { const a = new Float32Array(uv.count * 2); for (let i = 0; i < uv.count; i++) { a[i * 2] = uv.getX(i); a[i * 2 + 1] = 1 - uv.getY(i); } g.setAttribute('uv', new THREE.BufferAttribute(a, 2)); }
  g.setIndex(mesh.geometry.index);
  return g;
}
