// What stands between the houses of the suburbs and housing estates: clipped hedges and beds of shrubs along the walls,
// along the paths and on the lawns. Where: src/yards/place.js. What they look like: src/yards/plants.js.
// Placed once, a little per frame. Each kind is one instanced mesh that holds what is near the camera.
import { Grid } from '../core/spatial.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { likeMesh } from '../core/warm-programs.js';
import { baked } from '../core/baked.js';
import { placeRows } from '../yards/place.js';
import { makeSolid } from '../yards/rocks.js';
import { inBeds } from '../yards/seminary.js';
import { hedge, shrub, bush, sprays, blooms, blossoms, paintBlossoms, blossomMaterial, bloomMaterial, wildBush, wildMaterial, paintFoliage, bodyMaterial, sprayMaterial, soilMaterial } from '../yards/plants.js';
import { STEMS } from '../yards/garden-bushes.js';
import { onCardOnly } from '../core/let-go.js';

// reach: m to which plants are drawn; fine: with all corners; loose: with sprays that stick out; many: sprays per plant; bloom: m to which roses are drawn, blooms: bushes with them; twigs, farTwigs: of a bush in the woods, farTwig: size of the latter, wild: how many of those, up to wildReach m; room: plants at once
const LEVELS = {
  standard: { reach: 130, fine: 26, loose: 20, many: 34, bloom: 45, blooms: 700, twigs: 42, farTwigs: 10, farTwig: 0.8, wildShadow: false, wild: 500, wildReach: 75, room: 2200, px: 512, file: 'materials/leaves.webp' },
  cinematic: { reach: 280, fine: 60, loose: 48, many: 70, bloom: 110, blooms: 2500, twigs: 110, farTwigs: 30, farTwig: 0.62, wildShadow: true, wild: 2500, wildReach: 200, room: 7000, px: 1024, file: 'cinematic/leaves.webp' },
};
const STEP = 5;        // m the camera may move before the nearest are chosen again
const MAX_ABOVE = 70;  // m above the ground at which they are too small to matter
const WILD = 2.4;      // times as far as on hedges are the loose sprays on shrubs and tall bushes drawn: they make the outline
const TALL = 1.75;     // times as far as the rest are the tall bushes drawn
const APART = 0.72;    // m between shrubs in a row
// Yew and box, privet, spiraea, cotoneaster, dogwood, barberry. Linear.
const SORTS = [[0.14, 0.255, 0.085], [0.235, 0.36, 0.105], [0.31, 0.41, 0.115], [0.185, 0.29, 0.13], [0.26, 0.335, 0.165], [0.24, 0.115, 0.085]];

// Lilac, hazel, mock orange, rhododendron, and now and then a hazel with dark red leaves.
const BUSHES = [[0.25, 0.38, 0.13], [0.33, 0.45, 0.145], [0.28, 0.42, 0.145], [0.25, 0.39, 0.15], [0.16, 0.265, 0.11], [0.33, 0.45, 0.145], [0.19, 0.1, 0.085]];
// In flower in July: mock orange and hydrangeas white, now and then pink, butterfly bush purple. Linear; null: not in flower.
const PURPLE = [0.36, 0.17, 0.54];
const FLOWERS = [null, null, [0.64, 0.63, 0.55], PURPLE, null, [0.72, 0.36, 0.45], null];

const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };

export default {
  name: 'yards',
  order: 98,
  async init(ctx) {
    const { THREE, scene, camera, terrain } = ctx;
    if (!terrain || !ctx.buildings) return;
    const level = LEVELS[ctx.quality] ?? LEVELS.standard;
    const foliage = { value: null }, there = { value: 0 };
    foliage.value = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    foliage.value.needsUpdate = true;
    const body = bodyMaterial(ctx, level.reach, foliage, there), soil = soilMaterial(THREE, 60), tall = bodyMaterial(ctx, level.reach * TALL, foliage, there);
    const make = (name, geometry, material, room, shadow, parent = scene) => {
      const mesh = new THREE.InstancedMesh(geometry, material, room);
      mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(3 * room), 3);
      for (const a of [mesh.instanceMatrix, mesh.instanceColor]) a.setUsage(THREE.DynamicDrawUsage);
      Object.assign(mesh, { name, count: 0, visible: false, frustumCulled: false, castShadow: shadow, receiveShadow: true });
      mesh.userData.noTile = true;
      parent.add(mesh);
      return mesh;
    };
    const shapes = { hedge: [hedge(THREE, true), hedge(THREE, false)], shrubs: [shrub(THREE, true), shrub(THREE, false)], bush: [bush(THREE, true), bush(THREE, false)] };
    ctx.hedgeLook = { geometry: shapes.hedge[1], material: body, tall, spray: null }; // for the low hedges between the graves, cemeteries.js, and seminary-park.js
    const meshes = {};
    let flowers = null, plumes = null; // on some of the bushes
    for (const kind in shapes) { const big = kind === 'bush', material = big ? tall : body; meshes[kind] = { fine: make(`yard-${kind}`, shapes[kind][0], material, big ? 150 : 600, true), far: make(`yard-${kind}-far`, shapes[kind][1], material, big ? level.room / 4 : level.room, true), loose: null }; }
    meshes.wild = { fine: null, far: null, loose: null }; // bushes in woods are nothing but leaves: they come with the picture
    const ground = new THREE.Group(); // after the parks (terrain-drape.js), before the grass
    ground.renderOrder = 2.55;
    scene.add(ground);
    const beds = make('tree-beds', new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), soil, 1200, false, ground); // the name tells terrain-grass.js that no grass grows there
    const roses = make('yard-bloom', blooms(THREE, shapes.shrubs[0], 40), bloomMaterial(THREE, level.bloom), level.blooms, false);
    ctx.prepare(likeMesh(roses.material));
    const like = likeMesh(body);
    ctx.prepare(like);
    ctx.prepare(likeMesh(tall));
    const wet = [body, tall, soil];
    let rain = 1;
    ctx.sky?.onChange?.((sky) => { rain = sky.rain ? 0.7 : 1; for (const m of wet) m.color.setScalar(rain); });

    const at = new THREE.Vector2(Infinity, 0);
    ctx.later('yard-leaves', async ({ texture, pause }) => {
      const map = await texture(level.file, { srgb: true, anisotropy: 2 }), job = paintFoliage(map.image, level.px);
      let step;
      while (!(step = job.next()).done) await pause();
      const t = onCardOnly(new THREE.CanvasTexture(step.value));
      Object.assign(t, { colorSpace: THREE.SRGBColorSpace, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 4 });
      ctx.renderer.initTexture(t);
      foliage.value = t;
      there.value = 1;
      const material = sprayMaterial(THREE, level.loose, map);
      const loose = sprayMaterial(THREE, level.loose * WILD, map);
      wet.push(material, loose);
      ctx.hedgeLook.spray = loose;
      for (const one of [material, loose]) one.color.setScalar(rain);
      for (const kind in shapes) {
        const [many, size, scale, room] = { hedge: [1, 0.27, 0.9, 260], shrubs: [2.4, 0.36, 0.85, 420], bush: [8.5, 0.5, 2.5, 80] }[kind], wild = { hedge: 0, shrubs: 0.7, bush: 1 }[kind];
        meshes[kind].loose = make(`yard-${kind}-loose`, sprays(THREE, shapes[kind][0], Math.round(level.many * many), size, scale, wild), wild ? loose : material, room, false);
      }
      const wild = wildMaterial(THREE, level.wildReach, map);
      wet.push(wild);
      wild.color.setScalar(rain);
      meshes.wild.fine = make('yard-wild', mergeGeometries([wildBush(THREE, level.twigs, 0.47, false), wildBush(THREE, 0, 0, true)]), wild, 160, level.wildShadow);
      meshes.wild.far = make('yard-wild-far', wildBush(THREE, level.farTwigs, level.farTwig, false), wild, level.wild, false);
      ctx.prepare(meshes.wild.fine, true);
      const painting = paintBlossoms();
      while (!(step = painting.next()).done) await pause();
      const heads = onCardOnly(new THREE.CanvasTexture(step.value));
      Object.assign(heads, { colorSpace: THREE.SRGBColorSpace, anisotropy: 4 });
      ctx.renderer.initTexture(heads);
      await pause();
      const petals = blossomMaterial(THREE, heads);
      wet.push(petals);
      petals.color.setScalar(rain);
      flowers = make('yard-blossoms', blossoms(THREE, meshes.bush.loose.geometry, 0.075, 2.5, false), petals, 40, false);
      await pause();
      plumes = make('yard-plumes', blossoms(THREE, meshes.bush.loose.geometry, 0.24, 2.5, true), petals, 25, false);
      await pause();
      ctx.prepare(flowers, true);
      ctx.prepare(plumes, true);
      ctx.prepare(meshes.hedge.loose, true);
      ctx.prepare(meshes.shrubs.loose, true);
      ctx.prepare(meshes.bush.loose, true);
      at.x = Infinity;
    }, { standard: true });

    // ---------- From rows to single plants, worked out when first seen: 16 numbers for its place and 3 for its colour
    const m = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), n = [0, 1, 0];
    const sunk = (x, z) => ctx.sunkAt?.(x, z) ?? 0, FLAT = 0.03; // m a flat thing stays above bare ground, which has creases
    function plantsOf(r) {
      const list = [], dx = Math.sin(r.rot), dz = Math.cos(r.rot), h = (x, z) => ctx.heightAt(x, z) - sunk(x, z);
      if (r.kind === 'hedge') {
        const sort = SORTS[Math.floor(r.luck * 0.999 * 3)], many = Math.max(1, Math.round(r.len)), l = r.len / many, wide = r.wide ?? 0.7 + 0.25 * hash(r.rot, r.h, 21);
        for (let i = 0; i < many; i++) {
          const a = (i + 0.5) * l - r.len / 2, x = r.x + dx * a, z = r.z + dz * a, y0 = r.top ?? h(x - (dx * l) / 2, z - (dz * l) / 2), y1 = r.top ?? h(x + (dx * l) / 2, z + (dz * l) / 2);
          m.makeBasis(X.set(dz * wide, 0, -dx * wide), Y.set(0, r.h, 0), Z.set(dx * l, y1 - y0, dz * l)).setPosition(x, (y0 + y1) / 2 - 0.04, z);
          list.push({ x, z, place: Float32Array.from(m.elements), tint: sort, bed: bedOf(x, z, 0.85, r.rot) });
        }
      } else if (r.kind === 'bush') {
        const c = Math.cos(r.rot) * r.wide, s = Math.sin(r.rot) * r.wide, k = 0.88 + 0.24 * hash(r.x, r.z, 27), long = 0.85 + 0.3 * hash(r.z, r.x, 28), kin = Math.floor(r.luck * 0.999 * BUSHES.length), sort = r.tint ?? BUSHES[kin];
        terrain.normalAt(r.x, r.z, n, 0); // its foot follows the slope
        const up = (x, z) => -(n[0] * x + n[2] * z) / n[1];
        m.makeBasis(X.set(c, up(c, -s), -s), Y.set(0, r.h, 0), Z.set(s * long, up(s, c) * long, c * long)).setPosition(r.x, r.top ?? h(r.x, r.z) - 0.08, r.z);
        list.push({ x: r.x, z: r.z, place: Float32Array.from(m.elements), tint: sort.map((v) => v * k), bed: bedOf(r.x, r.z, r.wide * 0.48, r.rot), bloom: FLOWERS[kin] });
      } else {
        const broad = r.wide ?? 1, many = Math.max(2, Math.round(r.len / (APART * broad))), l = r.len / many;
        for (let i = 0; i < many; i++) {
          const a = (i + 0.5) * l - r.len / 2, luck = hash(r.x + i, r.z, 22), off = (luck - 0.5) * 0.3 * (r.small ?? 1), x = r.x + dx * a + dz * off, z = r.z + dz * a - dx * off;
          // A few metres of one sort, then the next; loose planting is mixed, and never red.
          const sort = r.tint ?? (r.loose ? SORTS[Math.floor(hash(r.z - i * 3, r.x, 27) * 4.999)] : SORTS[Math.floor(hash(Math.round(r.luck * 50), Math.floor((r.x * dx + r.z * dz + a) / 4.5), 23) * 0.999 * SORTS.length)]);
          const size = broad * (r.loose ? 0.6 + 0.6 * hash(r.x, r.z + i, 24) : 0.85 + 0.4 * hash(r.x, r.z + i, 24)), high = r.h * (r.loose ? 0.55 + 0.95 * hash(r.z + i, r.x, 25) ** 2 : 0.75 + 0.45 * hash(r.z + i, r.x, 25)), turn = 6.283 * hash(i, r.x - r.z, 26), c = Math.cos(turn), s = Math.sin(turn), k = 0.85 + 0.3 * luck;
          m.makeBasis(X.set(c * size, 0, -s * size), Y.set((hash(x, i, 31) - 0.5) * 0.4 * high, high, (hash(i, z, 32) - 0.5) * 0.4 * high), Z.set(s * size, 0, c * size)).setPosition(x, r.top === undefined ? h(x, z) - 0.06 : r.top + (r.lean ?? 0) * a, z);
          list.push({ x, z, place: Float32Array.from(m.elements), tint: sort.map((v) => v * k), bed: bedOf(x, z, 0.85 * broad, turn), bloom: r.bloom });
        }
      }
      return list;
    }
    function bedOf(x, z, r, rot) {
      terrain.normalAt(x, z, n, 0);
      const s = Math.sin(rot), c = Math.cos(rot), slope = (a, b) => -(n[0] * a + n[2] * b) / n[1];
      m.makeBasis(X.set(c * r, slope(c, -s) * r, -s * r), Y.set(...n), Z.set(s * r, slope(s, c) * r, c * r)).setPosition(x, ctx.heightAt(x, z) - Math.max(sunk(x, z) - FLAT, 0) + 0.016, z);
      return Float32Array.from(m.elements);
    }

    function fill(mesh, near, bed = false, petals = false) {
      if (!mesh) return;
      const room = mesh.instanceMatrix.count, places = mesh.instanceMatrix.array, tints = mesh.instanceColor.array;
      if (near.length > room) near.sort((a, b) => a.d - b.d).length = room;
      near.forEach((p, i) => { places.set(bed ? p.bed : p.place, 16 * i); if (bed) tints.fill(1, 3 * i, 3 * i + 3); else tints.set(petals ? p.bloom : p.tint, 3 * i); });
      mesh.count = near.length;
      mesh.visible = near.length > 0;
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
    }

    let job = null, grid = null, talls = null, listed = 0;
    const all = () => [...Object.values(meshes).flatMap((k) => [k.fine, k.far, k.loose]), beds, roses, flowers, plumes].filter(Boolean);
    ctx.onUpdate(() => {
      // After the trees, the lamps, the goods on industrial land, the parked cars, the playgrounds, the hedges and fences of the parks and what stands at the doors: they were there first.
      if (!ctx.trees || !ctx.lampHeads || !(terrain.yards || ctx.lost('terrain-yards')) || !(ctx.buildings.entrances || ctx.lost('buildings')) || ctx.carsComing || !(ctx.stats.playgrounds || ctx.lost('playgrounds')) || !(ctx.stats.doorThings || ctx.lost('doorsteps')) || ctx.hedgesComing || ctx.wallsComing) return;
      if (!grid) {
        if (!job && (++listed < 3 || !ctx.postsIndexed)) return; // posts.js sees the things at the doors one frame later
        job ??= baked(ctx, 'yards', () => placeRows(ctx));
        let step;
        if (!ctx.spare(() => (step = job.next()).done)) return;
        const { result, fresh } = step.value;
        if (!fresh) for (const r of result.rocks) makeSolid(ctx, r);
        const { count, gardens, planters } = result, rows = result.rows.filter((r) => meshes[r.kind] && !inBeds(r)), edges = ctx.plotEdges = result.rows.filter((r) => !meshes[r.kind]); // the rest: plot-edges.js
        grid = new Grid(32); talls = new Grid(32);
        job = null; // and with it 200 MB of lists of what stood where
        for (const r of [...rows, ...(ctx.hedges ?? []), ...(ctx.gardenHedges ?? [])]) (r.kind === 'bush' ? talls : grid).insert(r, r.x, r.z, r.x, r.z); // ctx.hedges: those of landmarks and parks (park-hedges.js), which bring their own colliders
        ctx.posts.push({ kind: 'planting', items: rows.filter((r) => r.top === undefined), parts: ({ len, kind, wide, small = 1 }) => { if (kind === 'bush') return [[0, 0, 0, 0, wide * STEMS]]; const a = Math.max(0, len / 2 - 0.4); return [[0, -a, 0, a, kind === 'hedge' ? 0.4 : 0.38 * small]]; } });
        ctx.yardRocks = result.rocks; // yard-rocks.js
        ctx.gardenThings = gardens; // gardens.js
        ctx.planters = planters; // planters.js draws their rims; the soft shade of sky-contact.js would lie across their fronts
        ctx.posts.push({ kind: 'planter', items: planters, shade: [], parts: ({ len, wide }) => [-1, 1].map((o) => [(o * (wide - 0.5)) / 2, 0.25 - len / 2, (o * (wide - 0.5)) / 2, len / 2 - 0.25, 0.25]) });
        const solid = (r) => r.kind === 'wall' || r.kind === 'blocks', walls = edges.filter(solid), line = (r) => ({ len }) => { const a = Math.max(0, len / 2 - 0.1); return [[0, -a, 0, a, r]]; };
        ctx.posts.push({ kind: 'fence', items: edges.filter((r) => !solid(r)), parts: line(0.05) }, { kind: 'fence', items: walls, shade: [], parts: line(0.18) }); // no soft shade: see the planters
        ctx.posts.push({ kind: 'fence', items: result.steps.filter((r) => r.high > 0.2), shade: [], parts: ({ len, wide }) => { const r = Math.min(len, wide) / 2, a = Math.max(0, wide / 2 - r), b = Math.max(0, len / 2 - r); return [[-a, -b, a, b, r]]; } }); // one piece of masonry with the walls beside them, which touch them
        ctx.stats.yards = { rows: rows.length, edges: edges.length, ...count };
        edges.push(...result.steps); // ctx.plotEdges
      }
      const { x, y, z } = camera.position;
      if (y - ctx.heightAt(x, z) > MAX_ABOVE) { for (const o of all()) o.visible = false; at.x = Infinity; return; }
      if (Math.hypot(x - at.x, z - at.y) < STEP) return;
      at.set(x, z);
      const near = Object.fromEntries(Object.keys(meshes).map((k) => [k, { fine: [], far: [], loose: [] }])), soils = [], open = [];
      for (const [g, to] of [[grid, level.reach + STEP], [talls, level.reach * TALL + STEP]]) for (const r of g.near(x, z, to + 6)) {
        if (Math.hypot(r.x - x, r.z - z) > to + 6) continue;
        const lists = near[r.kind];
        for (const p of r.plants ??= plantsOf(r)) {
          p.d = Math.hypot(p.x - x, p.z - z);
          if (p.d > (r.kind === 'wild' ? level.wildReach + STEP : to)) continue;
          (p.d < level.fine ? lists.fine : lists.far).push(p);
          if (p.d < level.loose * (r.kind === 'hedge' ? 1 : WILD) + STEP) lists.loose.push(p);
          if (r.kind !== 'bush' && p.bloom && p.d < level.bloom + STEP) open.push(p);
          if (p.d < 60 + STEP && r.top === undefined && r.kind !== 'wild' && !r.bedded) soils.push(p); // bedded: in a bed that has its own soil
        }
      }
      for (const kind in near) {
        const { fine, far } = near[kind], room = meshes[kind].fine?.instanceMatrix.count ?? Infinity;
        if (fine.length > room) far.push(...fine.sort((a, b) => a.d - b.d).splice(room)); // more than fit up close: the farthest of them plainer, not gone
        for (const k in near[kind]) fill(meshes[kind][k], near[kind][k]);
      }
      fill(beds, soils, true);
      fill(roses, open, false, true);
      fill(flowers, near.bush.loose.filter((p) => p.bloom && p.bloom !== PURPLE), false, true);
      fill(plumes, near.bush.loose.filter((p) => p.bloom === PURPLE), false, true);
    });
  },
};
