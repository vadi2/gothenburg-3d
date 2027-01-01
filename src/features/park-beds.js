// The flower beds of Trädgårdsföreningen: a low mound of soil with rings of summer flowers, round the fountain, before the director's villa
// and before the Palm House. Where and which: BEDS in src/yards/park.js. The flowers of one place are one draw call, the mounds one for all.
// Every other bed on the map (`flowerbed` in the landuse layer) gets perennials in drifts, made when the camera first comes near; what
// really grows there is not on the map, so the kinds are invented. The planters with `flowers` (src/yards/given-beds.js) get violet and blue ones.
import { BEDS } from '../yards/park.js';
import { GIVEN } from '../yards/given-beds.js';
import { RIMS } from '../yards/planters.js';
import { groundNoise } from './terrain.js';
import { flatToXZArray, hash01, pointInRing, ringBounds, rng } from '../core/geo.js';
import { likeMesh } from '../core/warm-programs.js';

const REACH = { standard: 140, cinematic: 280 }, FEWER = { standard: 40, cinematic: 90 }; // m to which flowers are drawn; from where on only some, larger ones
const STEP = 0.2;     // m between plants
const HIGH = 0.2;     // m, the mound in its middle
const MAX_ABOVE = 120; // m above the ground
const PLACE = 40;     // m; beds this near to each other are one place
const APART = { standard: 0.32, cinematic: 0.26 }, DRIFT = 1.1; // m between perennials; m across a drift of one kind
const ROSE_BED = 14;  // of the landuse layer: soil where src/yards/park.js sets roses (pipeline/garden_yard.py)
const GARDEN = 18;    // m; like PLACE, for beds of perennials
// Perennials: colour of the blossoms, size, 1 is 0.3 m high, and whether the blossoms are flat heads instead of spikes. Two are grasses.
const KINDS = [[0.2, 0.09, 0.5, 1.8], [0.42, 0.07, 0.26, 2], [0.7, 0.67, 0.6, 1.9], [0.72, 0.42, 0.05, 1.3, true], [0.16, 0.24, 0.07, 2], [0.42, 0.36, 0.2, 2.3]];
const VIOLET = [[0.2, 0.09, 0.5, 2], [0.12, 0.12, 0.52, 1.7], [0.36, 0.24, 0.6, 1.6], [0.26, 0.05, 0.36, 2.3], [0.42, 0.36, 0.2, 2.6]]; // the last one is grass

export default {
  name: 'park-beds',
  order: 98.8,
  async init(ctx) {
    const { THREE, scene, camera } = ctx, reach = REACH[ctx.quality] ?? REACH.standard, fewer = FEWER[ctx.quality] ?? FEWER.standard;
    if (!ctx.terrain) return;
    const plant = flower(THREE), [spikes, farSpikes] = (ctx.quality === 'cinematic' ? ['fine', 'plain'] : ['plain', 'far']).map((level) => spiked(THREE, level)), petals = flowerMaterial(THREE), soil = moundMaterial(THREE), rand = rng(1842), places = [];
    ctx.prepare(likeMesh(petals));
    for (const bed of BEDS) {
      let place = places.find((p) => Math.hypot(p.x - bed.x, p.z - bed.z) < PLACE);
      if (!place) places.push(place = { x: bed.x, z: bed.z, plants: [] });
      const s = Math.sin(bed.turn), c = Math.cos(bed.turn);
      for (let u = -bed.a; u <= bed.a; u += STEP) for (let v = -bed.b; v <= bed.b; v += STEP) {
        const along = u + (rand() - 0.5) * 0.12, across = v + (rand() - 0.5) * 0.12, k = Math.hypot(along / bed.a, across / bed.b);
        if (k > 0.97) continue;
        // Rings of equal width, the last one a disc.
        const ring = bed.rings[Math.min(bed.rings.length - 1, Math.floor((1 - k) * bed.rings.length))], light = 0.8 + 0.4 * rand();
        place.plants.push({ x: bed.x + s * along + c * across, z: bed.z - c * along + s * across, up: HIGH * (1 - k ** 3), size: (0.7 + 0.35 * rand()) * (1.15 - 0.35 * k), turn: rand() * 6.283, tint: ring.map((q) => q * light) });
      }
    }
    for (const { c, r: rings, yard } of (await ctx.load('landuse')).landuse) {
      if (c !== 'flowerbed' || yard === ROSE_BED) continue;
      const ring = flatToXZArray(rings[0]), { minx: x0, minz: z0, maxx: x1, maxz: z1 } = ringBounds(ring), x = (x0 + x1) / 2, z = (z0 + z1) / 2;
      if (BEDS.some((b) => Math.hypot(b.x - x, b.z - z) < b.a)) continue;
      const place = places.find((p) => p.rings && Math.hypot(p.x - x, p.z - z) < GARDEN);
      if (place) place.rings.push(ring); else places.push({ x, z, rings: [ring] });
    }
    for (const bed of GIVEN) if (bed.flowers) places.push({ x: bed.x, z: bed.z, bed });
    const ground = new THREE.Group(); // after the parks (terrain-drape.js), before the grass
    ground.renderOrder = 2.55;
    const mounds = new THREE.Mesh(moundGeometry(THREE, ctx), soil);
    mounds.name = 'tree-beds'; // the name tells terrain-grass.js that no grass grows there
    mounds.receiveShadow = true;
    ground.add(mounds);
    scene.add(ground);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), size = new THREE.Vector3(), tint = new THREE.Color();
    let settled = 0; // frames
    ctx.stats.parkFlowers = 0;
    const plantOut = (place) => {
      const plants = place.plants ?? (place.bed ? inPlanter(ctx, place.bed) : place.rings.flatMap((ring) => perennials(ctx, ring)));
      for (let i = plants.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [plants[i], plants[j]] = [plants[j], plants[i]]; } // so that the first few are spread evenly
      place.meshes = [[plant, plants.filter((p) => !p.spike)], [spikes, plants.filter((p) => p.spike)]].filter(([, list]) => list.length).map(([shape, list]) => {
        const mesh = new THREE.InstancedMesh(shape, petals, list.length);
        list.forEach((p, i) => {
          mesh.setMatrixAt(i, m.compose(at.set(p.x, p.y ?? ctx.heightAt(p.x, p.z) + p.up - 0.03, p.z), q.setFromAxisAngle(Y, p.turn), size.setScalar(p.size)));
          mesh.setColorAt(i, tint.setRGB(...p.tint));
        });
        Object.assign(mesh, { name: 'park-flowers', visible: false, castShadow: false, receiveShadow: true });
        mesh.userData.noTile = true;
        mesh.computeBoundingSphere();
        scene.add(mesh);
        return { mesh, all: list.length, shape, far: shape === spikes ? farSpikes : shape };
      });
      ctx.stats.parkFlowers += plants.length;
      place.plants = place.rings = null;
    };
    for (const place of places) if (place.plants) plantOut(place);
    ctx.sky?.onChange?.((sky) => { for (const k of [petals, soil]) k.color.setScalar(sky.rain ? 0.72 : 1); });
    ctx.onUpdate(() => {
      const { x, y, z } = camera.position;
      if (settled < 3) settled = !ctx.postAt || (ctx.postsIndexed && !ctx.treesComing && ctx.lampHeads && !ctx.streetDetails?.coming) ? settled + 1 : 0; // trees, lamps, benches and bins were there first; posts.js sees them one frame later
      for (const p of places) {
        const above = y - ctx.heightAt(p.x, p.z), d = Math.hypot(p.x - x, p.z - z, Math.max(0, above)), near = d < reach + 20;
        if (!p.meshes) { if (near && settled > 2 && (!p.bed || ctx.planters)) plantOut(p); continue; } // seen from the next frame on
        for (const { mesh, all, shape, far } of p.meshes) { mesh.visible = near && above < MAX_ABOVE; mesh.count = d < fewer ? all : Math.round(all * 0.45); mesh.geometry = d < fewer ? shape : far; }
      }
    });
  },
};

/** The plants of a bed of any shape, off its paths, posts and raised planters. */
function perennials(ctx, ring) {
  const { minx: x0, minz: z0, maxx: x1, maxz: z1 } = ringBounds(ring), rand = rng(Math.round(x0 * 10) ^ Math.round(z0 * 10)), out = [];
  const apart = APART[ctx.quality] ?? APART.standard;
  for (let u = x0; u < x1; u += apart) for (let v = z0; v < z1; v += apart) {
    const x = u + rand() * 0.25, z = v + rand() * 0.25;
    if (!pointInRing(x, z, ring) || ctx.blockedAt(x, z) || ctx.postAt?.(x, z, 0.15)) continue;
    const path = ctx.nearestRoad(x, z, 6);
    if (path && path.dist < path.seg.width / 2 + 0.2) continue;
    const a = Math.floor((x + 0.3 * Math.sin(z * 2.3)) / DRIFT), b = Math.floor((z + 0.3 * Math.sin(x * 2.1)) / DRIFT);
    const [red, green, blue, size, flat] = KINDS[Math.floor(hash01(a * 12.99 + b * 78.23) * KINDS.length)], light = 0.75 + 0.5 * rand();
    out.push({ x, z, spike: !flat, up: 0.03, size: size * (0.75 + 0.45 * rand()), turn: rand() * 6.283, tint: [red * light, green * light, blue * light] });
  }
  return out;
}

/** Violet and blue flowers and grasses in one of GIVEN, on the soil of its planter. */
function inPlanter(ctx, bed) {
  const { y, lean = 0 } = ctx.planters.find((p) => Math.hypot(p.x - bed.x, p.z - bed.z) < 0.01) ?? { y: ctx.heightAt(bed.x, bed.z) }, soil = y + RIMS[bed.kind].high - 0.08;
  const s = Math.sin(bed.rot), c = Math.cos(bed.rot), rand = rng(2025), out = [], U = bed.wide / 2 - 0.25, V = bed.len / 2 - 0.25, apart = APART[ctx.quality] ?? APART.standard;
  for (let u = -U; u <= U; u += apart) for (let v = -V; v <= V; v += apart) {
    const a = u + (rand() - 0.5) * 0.2, b = v + (rand() - 0.5) * 0.2, x = bed.x + c * a + s * b, z = bed.z - s * a + c * b;
    if (bed.trees.some(([p, q]) => Math.hypot(p - x, q - z) < 0.3)) continue;
    const drift = Math.floor((a + 0.4 * Math.sin(b * 1.7)) / 0.9) * 78.23 + Math.floor((b + 0.4 * Math.sin(a * 2.3)) / 1.4) * 12.99, stray = rand() < 0.2; // drifts, with some of their neighbours in them
    const [red, green, blue, size] = VIOLET[Math.floor((stray ? rand() : hash01(drift)) * VIOLET.length)], light = 0.75 + 0.5 * rand();
    out.push({ x, y: soil + lean * b, z, spike: true, size: size * (0.75 + 0.4 * rand()), turn: rand() * 6.283, tint: [red * light, green * light, blue * light] });
  }
  return out;
}

/** One plant, 0.3 m high: a few leaves and a head of blossoms. aBloom: 1 where the colour of the petals goes. */
export function flower(THREE) {
  const rand = rng(31), pos = [], nor = [], bloom = [], P = (list, n, b) => { for (const v of list) { pos.push(...v); nor.push(...n); bloom.push(b); } };
  for (let i = 0; i < 7; i++) { // leaves: folded outwards
    const a = i * 0.898 + rand() * 0.4, c = Math.cos(a), s = Math.sin(a), l = 0.13 + 0.05 * rand(), w = 0.055, y = 0.1 + 0.08 * rand();
    P([[0, 0.02, 0], [c * l * 0.6 - s * w, y, s * l * 0.6 + c * w], [c * l * 0.6 + s * w, y, s * l * 0.6 - c * w], [c * l, y * 0.8, s * l], [c * l * 0.6 + s * w, y, s * l * 0.6 - c * w], [c * l * 0.6 - s * w, y, s * l * 0.6 + c * w]], [c * 0.35, 0.93, s * 0.35], 0.12 * rand());
  }
  for (let i = 0; i < 7; i++) { // blossoms: small six-cornered cups, facing up and out
    const a = i * 2.4, q = 0.115 * Math.sqrt((i + 0.3) / 7), c = Math.cos(a), s = Math.sin(a), y = 0.24 + 0.05 * rand() - q * 0.45, r = 0.034 + 0.014 * rand(), n = [c * 0.45, 0.89, s * 0.45], t = rand() * 2;
    for (let k = 0; k < 5; k++) {
      const e = (j) => { const h = t + (j / 5) * 6.283, x = Math.cos(h) * r, z = Math.sin(h) * r; return [c * q + x, y - (x * c + z * s) * 0.5 + 0.008, s * q + z]; };
      P([[c * q, y - 0.006, s * q], e(k + 1), e(k)], n, 1);
    }
  }
  const g = new THREE.BufferGeometry();
  for (const [name, list, n] of [['position', pos, 3], ['normal', nor, 3], ['aBloom', bloom, 1]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, n));
  return g;
}

const SPIKED = { fine: [14, 9, 13, 1], plain: [10, 7, 7, 1.5], far: [6, 5, 3, 2.4] }; // leaves, stems, blossoms on a stem, their size: 519, 135 and 53 triangles
/** Another plant, 0.3 m high: narrow leaves and upright stems, each with a spike of small blossoms, as of sage and catmint. Blossoms are larger where there are fewer. */
function spiked(THREE, level) {
  const [LEAVES, STEMS, UP, wide] = SPIKED[level], fine = level === 'fine';
  const rand = rng(77), pos = [], nor = [], bloom = [], P = (list, n, b) => { for (const v of list) { pos.push(...v); nor.push(...n); bloom.push(b); } };
  for (let i = 0; i < LEAVES; i++) { // leaves: blades that bend outwards
    const a = i * 2.4 + rand() * 0.5, c = Math.cos(a), s = Math.sin(a), l = 0.05 + 0.06 * rand(), y = 0.1 + 0.07 * rand(), w = 0.007, n = [c * 0.4, 0.9, s * 0.4];
    const foot = [[-s * w, 0, c * w], [s * w, 0, -c * w]], knee = [[c * l * 0.6 - s * w, y, s * l * 0.6 + c * w], [c * l * 0.6 + s * w, y, s * l * 0.6 - c * w]];
    P([foot[0], knee[0], foot[1], foot[1], knee[0], knee[1], knee[0], [c * l * 1.5, y * 0.95, s * l * 1.5], knee[1]], n, 0);
  }
  for (let i = 0; i < STEMS; i++) { // stems
    const a = i * 2.4, q = 0.05 * Math.sqrt(i / STEMS), out = 0.03 + 0.06 * Math.sqrt(i / STEMS), high = 0.22 + 0.08 * rand(), long = high * (0.4 + 0.15 * rand()), c = Math.cos(a), s = Math.sin(a);
    const at = (y) => { const k = q + out * (y / high) ** 1.5; return [c * k, y, s * k]; }, [tx, ty, tz] = at(high - long);
    P([[c * q - s * 0.003, 0, s * q + c * 0.003], [c * q + s * 0.003, 0, s * q - c * 0.003], [tx, ty, tz]], [c * 0.4, 0.9, s * 0.4], 0);
    for (let k = 0; k < UP; k++) {
      const t = k / (UP - 1), [x, y, z] = at(high - long * (1 - t)), b = k * 2.4 + rand(), r = wide * (0.017 - 0.011 * t) * (0.8 + 0.4 * rand()), e = Math.cos(b), f = Math.sin(b), h = wide * (0.012 - 0.004 * t);
      const tip = [x + e * r * 1.5, y + h * 0.5, z + f * r * 1.5], low = [x + e * r * 0.3, y - h * 0.6, z + f * r * 0.3], left = [x + e * r * 0.7 - f * r * 0.7, y + h * 0.4, z + f * r * 0.7 + e * r * 0.7], right = [x + e * r * 0.7 + f * r * 0.7, y + h * 0.4, z + f * r * 0.7 - e * r * 0.7], top = [x + e * r * 0.2, y + h * 1.3, z + f * r * 0.2];
      P([low, left, tip, low, tip, right, ...(fine ? [left, top, tip, tip, top, right] : [])], [e * 0.6, 0.8, f * 0.6], 1);
    }
  }
  const g = new THREE.BufferGeometry();
  for (const [name, list, n] of [['position', pos, 3], ['normal', nor, 3], ['aBloom', bloom, 1]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, n));
  return g;
}

export function flowerMaterial(THREE) {
  const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  m.name = 'park-flower';
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aBloom; varying vec2 vBloom;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBloom = vec2(aBloom, position.y);');
    // The colour of the instance is for the petals only.
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vBloom;')
      .replace('#include <color_fragment>', `
        #ifdef USE_COLOR
        diffuseColor.rgb *= vBloom.x > 0.5 ? vColor.rgb * mix(0.6, 1.0, smoothstep(0.15, 0.27, vBloom.y)) : mix(vec3(0.05, 0.1, 0.03), vec3(0.16, 0.28, 0.08), smoothstep(0.02, 0.18, vBloom.y)) * (0.8 + 3.0 * vBloom.x);
        #endif`)
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); // lit from above on both sides
  };
  return m;
}

/** All mounds in one: soil, with a sharp cut edge to the lawn. */
function moundGeometry(THREE, ctx) {
  const pos = [], index = [], AROUND = 28, RINGS = [0, 0.45, 0.75, 0.93, 1, 1.05];
  for (const { x, z, a, b, turn } of BEDS) {
    const s = Math.sin(turn), c = Math.cos(turn), first = pos.length / 3;
    RINGS.forEach((k, j) => {
      for (let i = 0; i <= AROUND; i++) {
        const t = (i / AROUND) * 6.28318, u = Math.cos(t) * a * k, v = Math.sin(t) * b * k, px = x + s * u + c * v, pz = z - c * u + s * v;
        pos.push(px, ctx.heightAt(px, pz) + (k > 1 ? -0.05 : k === 1 ? 0.02 : 0.02 + HIGH * (1 - k ** 3)), pz);
        if (i < AROUND && j) { const p = first + j * (AROUND + 1) + i, q = p - AROUND - 1; index.push(q, q + 1, p, p, q + 1, p + 1); }
      }
    });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

export function moundMaterial(THREE) {
  const m = new THREE.MeshLambertMaterial();
  m.name = 'park-soil';
  m.onBeforeCompile = (s) => {
    s.uniforms.groundNoise = { value: groundNoise(THREE) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vSpot;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSpot = position.xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vSpot; uniform sampler2D groundNoise;')
      .replace('#include <color_fragment>', `
        vec3 fine = texture2D(groundNoise, vSpot * 0.9).rgb - 0.5;
        diffuseColor.rgb *= mix(vec3(0.05, 0.045, 0.028), vec3(0.1, 0.085, 0.052), clamp(0.5 + fine.g * 2.0, 0.0, 1.0));`);
  };
  return m;
}
