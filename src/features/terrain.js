// Hills. Loads the height grid (pipeline/build_terrain.py: the city's laser-scanned ground), makes ctx.heightAt follow it
// and draws the ground. Flat layers are laid onto the hills later by terrain-drape.js.
// The river, canals and quays are y = 0.
import { ASPHALT_GREY } from '../core/asphalt-look.js';
import { inside } from '../core/beyond-edge.js';
import { HILL, LAWN, NOISE_SIZE, noisePixels, terrainField, terrainTiles, tileCount } from '../core/terrain-mesh.js';
import { onCardOnly } from '../core/let-go.js';
import { inflate } from '../core/unpack.js';
import { lowRings } from '../core/low-water.js';
import { KARRALUND_GROUND } from '../yards/karralund-grounds.js';
import { HEATHS, LEAF_FLOORS } from '../yards/park-ground.js';
import { SLOTTSSKOGEN_GROUND } from '../yards/slottsskogen-ground.js';

// Start the download with the other layers instead of waiting for our turn to build.
const load = (name) => fetch(`${import.meta.env.BASE_URL}data/${name}.bin`).then((r) => {
  if (!r.ok) throw new Error(`data/${name}.bin: ${r.status}`);
  return r.arrayBuffer();
}).then(inflate);
const bin = Promise.all([load('terrain'), load('terrain-fine')]);
bin.catch(() => {}); // reported by init

export default {
  name: 'terrain',
  order: 5,
  async init(ctx) {
    const { THREE, scene } = ctx;
    const [head, [buf, fine], { water }, { buildings }] = await Promise.all([ctx.load('terrain'), bin, ctx.load('water'), ctx.load('buildings')]);
    const t0 = performance.now();
    const T = terrainField(head, buf, fine);
    // T.beyond: the heights outside the city, T.outside (x0, z0, x1, z1, m), once outskirts.js has brought them. This grid goes on for a kilometre there, but its streets lie higher
    ctx.setHeightFn((x, z, y) => (T.beyond && !inside(T.outside, x, z) ? T.beyond(x, z, y) : T.heightAt(x, z)));
    ctx.terrain = T;
    T.water = lowRings(water, buildings); // where the ground is cut open

    scene.add(buildMesh(ctx, T, head, buf, fine));
    mapWoods(ctx);
    ctx.materials.near('forest-floor', (x, z) => around(x, z, (a, b) => ctx.terrain.woodAt?.(a, b) > 0.4));
    const rocks = (x, z) => around(x, z, (a, b) => { // mapped, or steep enough for bare rock
      if (T.rockAt?.(a, b)) return true;
      const h = T.heightAt(a, b);
      return Math.hypot(T.heightAt(a + 6, b) - h, T.heightAt(a, b + 6) - h) > 6 * 0.25;
    });
    for (const name of ctx.quality === 'cinematic' ? ['rock', FACE] : ['rock']) ctx.materials.near(name, rocks);
    ctx.stats.terrainBuildMs = Math.round(performance.now() - t0); // without waiting for the download
    const flat = scene.getObjectByName('ground');
    if (flat) flat.visible = false;

    // The bike has already moved when this runs: tilt it along the slope, and keep the shadow
    // area at the player's height (the light is otherwise aimed at y = 0).
    let pitch = 0;
    ctx.onUpdate((dt) => {
      const p = ctx.player;
      if (!p) return;
      if (ctx.sun) {
        ctx.sun.position.y += p.position.y - ctx.sun.target.position.y;
        ctx.sun.target.position.y = p.position.y;
      }
      if (ctx.mode !== 'ride') return;
      const dx = Math.sin(p.heading) * 0.55, dz = Math.cos(p.heading) * 0.55, { x, y, z } = p.position; // y: under a bridge the ground counts, not the deck
      const slope = (ctx.heightAt(x + dx, z + dz, y) - ctx.heightAt(x - dx, z - dz, y)) / 1.1;
      pitch += (Math.atan(slope) - pitch) * Math.min(1, dt * 10);
      p.model.rotation.order = 'YXZ';
      p.model.rotation.x = -pitch;
      p.model.userData.slope = pitch; // the rider leans into it
    });
  },
};

/** The ground, its tiles still empty. A worker makes their contents, in place before the scene is cut into tiles. */
function buildMesh(ctx, T, head, buf, fine) {
  const { THREE } = ctx;
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 });
  groundSurface(ctx, mat, true);
  const [low, high] = LAWN.map((c) => new THREE.Color(c).toArray());
  const group = new THREE.Group();
  group.name = 'terrain';
  group.renderOrder = 1; // after buildings and streets, so the ground they hide is never shaded

  // Three.js picks the shader by the attributes a mesh has: with empty ones the right shader compiles while the city loads.
  const none = new THREE.BufferAttribute(new Float32Array(0), 3);
  const meshes = Array.from({ length: tileCount(T) }, () => {
    const g = new THREE.BufferGeometry();
    for (const name of ['position', 'normal', 'color']) g.setAttribute(name, none);
    const m = new THREE.Mesh(g, mat);
    m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    group.add(m);
    return m;
  });
  ctx.background('terrain', makeInWorker({ head, buf, fine, low, high, water: T.water }).catch((err) => {
    console.warn(`terrain worker: ${err.message || 'did not start'}; building on the main thread`);
    return { tiles: terrainTiles(T, low, high, T.water), noise: noisePixels() };
  }).then(({ tiles, noise }) => {
    tiles.forEach(({ index, ...arrays }, i) => {
      const g = meshes[i].geometry;
      for (const name in arrays) g.setAttribute(name, new THREE.BufferAttribute(arrays[name], name === 'paved' ? 2 : 3, name === 'paved'));
      g.setIndex(new THREE.BufferAttribute(index, 1));
    });
    const t = groundNoise(THREE);
    t.image.data.set(noise);
    t.needsUpdate = true;
  }));
  return group;
}

function makeInWorker(job) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('../core/worker-terrain.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }) => { worker.terminate(); resolve(data); };
    worker.onerror = (err) => { worker.terminate(); reject(err); };
    worker.postMessage(job);
  });
}

/** Is fn(x, z) true for a point of a grid of 25 m, up to 100 m away? */
function around(x, z, fn) {
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) if (fn(x + i * 25, z + j * 25)) return true;
  return false;
}

// Trodden yards of brown gravel, [x, z, ...] in m, that the map lacks: between the lawns around Skansen Kronan,
const GRAVEL_YARDS = [
  [-711, 1202, -708, 1205, -707, 1210, -710, 1216, -701, 1234, -704, 1239, -702, 1250, -699, 1251, -692, 1239, -697, 1236, -695, 1224, -691, 1221, -684, 1221.5, -672, 1212, -678, 1200, -682, 1200.5, -692, 1196, -695, 1200, -700, 1205, -708, 1200],
  // round Örgryte nya kyrka, up to its walls (aerial photo of 2025)
  [2279.5, 441, 2309, 444.5, 2317, 448, 2323, 456, 2325.5, 465, 2326, 473, 2323.5, 482, 2319, 491, 2315, 500, 2309, 504, 2300, 511, 2290, 514, 2282, 514, 2280, 509, 2272, 505, 2268.5, 499, 2270, 487, 2274, 479, 2277, 470, 2279, 455],
  // Slottsskogen's animal park: the trodden earth in the pigs' pen; that of the deer is darker, see yards/slottsskogen-ground.js.
  [-1636, 2368, -1630, 2359, -1625, 2358, -1613, 2359, -1609, 2355, -1593.5, 2374.5, -1600, 2380.5, -1607, 2377, -1614, 2374, -1616, 2380, -1626, 2378, -1630, 2373],
];
const WOODS_CELL = 6, LAND = [-6592, -5152, 2160, 1984]; // the map of the woods: m a pixel; its corner x, z in m, columns and rows: all the land, as in bare-rock.bin (pipeline/bare_rock.py)
const DRY = 118; // of 255 on the map of the rocks, at a hump in a lawn: from 128 on it would count as rock
const SOIL_HOLDS = 0.6; // roots hold the soil on a slope in the woods: how much steeper it has to be there before rock shows, as `bare` below
const SOIL = 40; // of 255, blue on the map of the woods: slopes that hold their earth, in woods and outside them (pipeline/slope_soil.py); gravel yards have 255, and hold it too
const HEATH = 90; // blue in a wood: open heath (HEATHS in yards/park-ground.js)
const EARTH_HOLDS = 2.4; // the same as SOIL_HOLDS on those: rock from some 44 degrees on
export const INDUSTRIAL_ALPHA = 217; // of 255: marks industrial land on the map of what lies outside the play area
let woods = null;

/** Uniforms that say where the mapped woods and rocks are: a map (red: 1 = wood, MOOR = heath with rock, green: 1 = bare rock, blue: 1 = gravel, SOIL = a slope of earth, HEATH), and its corner x, z and 1 / its size in m. */
export function woodsUniforms(THREE) {
  if (!woods) {
    const none = new THREE.DataTexture(new Uint8Array(4), 1, 1);
    none.needsUpdate = true;
    woods = { woodsMap: { value: none }, woodsArea: { value: new THREE.Vector4(0, 0, 1, 1) } };
  }
  return woods;
}

let beyond = null;

/** Uniforms with the ground outside the play area as seen from above (outskirts.js): alpha says how much of the grass it hides. */
export function beyondUniforms(THREE) {
  if (!beyond) {
    const none = new THREE.DataTexture(new Uint8Array(4), 1, 1);
    none.needsUpdate = true;
    beyond = { beyondMap: { value: none }, beyondArea: { value: new THREE.Vector4(0, 0, 1, 1) } };
  }
  return beyond;
}

/** Draws that map once the trees have been asked for, which nothing at the start waits for. */
function mapWoods(ctx) {
  const { THREE } = ctx, uniforms = woodsUniforms(THREE);
  let asked = false, mapped;
  /** Settles when woodAt and rockAt are there, or will not come. */
  ctx.terrain.woodsMapped = new Promise((resolve) => { mapped = resolve; });
  ctx.onUpdate(() => {
    if (asked) return;
    asked = true;
    const graves = ctx.load('cemetery-quarters').catch(() => ({ yards: [] })); // without it their ground stays lawn
    const earth = ctx.load('soil').catch(() => ({ soil: [], stone: [] })); // without it steep slopes are rock
    Promise.all([ctx.load('trees'), bareRock(), graves, earth]).then(([trees, { share }, { cell, yards }, { soil, stone }]) => {
      const [x0, z0, columns, rows] = LAND, inMetres = [1 / WOODS_CELL, 0, 0, 1 / WOODS_CELL, -x0 / WOODS_CELL, -z0 / WOODS_CELL];
      const canvas = document.createElement('canvas');
      canvas.width = columns;
      canvas.height = rows;
      const g = canvas.getContext('2d', { willReadFrequently: true });
      g.fillRect(0, 0, canvas.width, canvas.height);
      g.setTransform(...inMetres);
      const fill = (rings) => {
        g.beginPath();
        for (const r of rings) { g.moveTo(r[0] / 10, -r[1] / 10); for (let i = 2; i < r.length; i += 2) g.lineTo(r[i] / 10, -r[i + 1] / 10); g.closePath(); } // without moveTo a hole hangs on the ring before it by a wedge
        g.fill('evenodd');
      };
      g.fillStyle = `rgb(0,0,${SOIL})`;
      for (const s of soil) fill(s.r);
      g.fillStyle = '#000';
      for (const s of stone) fill(s.r);
      g.globalCompositeOperation = 'lighter'; // some rocks and slopes lie in a wood
      g.fillStyle = '#f00';
      for (const w of [...trees.woods, ...trees.groves]) fill(w.r);
      for (const ring of LEAF_FLOORS) fill([ring.flatMap(([x, z]) => [10 * x, -10 * z])]);
      g.globalCompositeOperation = 'multiply'; // takes the red alone away: the soil stays
      g.fillStyle = '#0ff';
      for (const [, ring] of [...SLOTTSSKOGEN_GROUND, ...KARRALUND_GROUND]) fill([ring.flatMap(([x, z]) => [10 * x, -10 * z])]); // laid by pitches.js, but wood on the map: no ferns there
      g.fillStyle = '#ff0'; // no soil on a heath: the two together would be neither
      for (const ring of HEATHS) fill([ring.flatMap(([x, z]) => [10 * x, -10 * z])]);
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = `rgb(0,0,${HEATH})`;
      for (const ring of HEATHS) fill([ring.flatMap(([x, z]) => [10 * x, -10 * z])]);
      g.fillStyle = '#00f';
      for (const yard of GRAVEL_YARDS) fill([yard.map((v, i) => (i % 2 ? -10 : 10) * v)]);
      for (const { x, y, rows } of yards) rows.forEach((row, j) => { for (const run of row.matchAll(/g+/g)) g.fillRect(x + run.index * cell, j * cell - y, run[0].length * cell, cell); });
      g.resetTransform();
      g.drawImage(paintRock(share), 0, 0);
      g.globalCompositeOperation = 'source-over'; // the outermost pixels go on for ever beyond the map: neither wood nor rock there
      g.strokeRect(0.5, 0.5, canvas.width - 1, canvas.height - 1);
      const t = new THREE.CanvasTexture(canvas);
      t.flipY = false;
      t.generateMipmaps = false;
      t.minFilter = THREE.LinearFilter;
      uniforms.woodsArea.value.set(x0, z0, 1 / (columns * WOODS_CELL), 1 / (rows * WOODS_CELL));
      uniforms.woodsMap.value = t;
      const { wood, kinds } = woodsInShort(g.getImageData(0, 0, columns, rows).data);
      /** 0 = open ground, 1 = inside a wood, 0.5 on open heath, 0.1 on rock and the heath round it: what grows in woods alone asks for more. Missing until the map of trees has arrived. */
      ctx.terrain.woodAt = (x, z) => {
        const i = cellAt(x, z);
        return i < 0 ? 0 : wood[i] / 255 * (kinds[i] & IS_HEATH ? 0.5 : 1);
      };
      /** Thin, dry ground round the humps of yard-rocks.js: half a rock on the map, so that no more than scraps of it show. items: x, z, s (half its length). */
      ctx.terrain.dryAround = (items) => {
        g.setTransform(...inMetres);
        g.globalCompositeOperation = 'lighten';
        for (const hump of items) {
          const r = hump.s * 1.25 + 4, soft = g.createRadialGradient(hump.x, hump.z, hump.s * 0.5, hump.x, hump.z, r);
          soft.addColorStop(0, `rgb(0,${DRY},0)`); soft.addColorStop(1, '#000');
          g.fillStyle = soft;
          g.fillRect(hump.x - r, hump.z - r, 2 * r, 2 * r);
        }
        t.needsUpdate = true;
        onCardOnly(t); // called once, and nobody else draws here
      };
      const n = [0, 1, 0];
      /** Is the ground bare rock here: mapped as such, or so steep that the shader below draws rock? Its hollows and ragged edge are left out. */
      ctx.terrain.rockAt = (x, z) => {
        const kind = kinds[cellAt(x, z)] ?? 0; // off the map none
        if (kind & IS_ROCK) return true;
        ctx.terrain.normalAt(x, z, n, 0);
        const holds = kind & IS_EARTH ? EARTH_HOLDS : ctx.terrain.woodAt(x, z) >= 0.5 ? SOIL_HOLDS : 0;
        return (1 - n[1]) * 11 - holds > 0.76;
      };
    }).catch((err) => console.warn('[terrain] no map of woods and rocks:', err.message)).then(mapped);
  });
}

const IS_ROCK = 1, IS_HEATH = 2, IS_EARTH = 4;
/** What the game asks of that map, in half the room of its pixels: how much wood there is, 0 to 255, and what the ground is. */
function woodsInShort(pixels) {
  const wood = new Uint8Array(pixels.length / 4), kinds = new Uint8Array(wood.length);
  for (let i = 0; i < wood.length; i++) {
    const rock = pixels[4 * i + 1], blue = pixels[4 * i + 2], heath = blue === HEATH;
    wood[i] = pixels[4 * i];
    kinds[i] = (rock > 127 && IS_ROCK) | (heath && IS_HEATH) | (!heath && blue > SOIL * 0.7 && IS_EARTH);
  }
  return { wood, kinds };
}

/** Which cell of the map of the woods x, z lies in, below 0 off the map. */
function cellAt(x, z) {
  const [x0, z0, columns, rows] = LAND, c = Math.floor((x - x0) / WOODS_CELL), r = Math.floor((z - z0) / WOODS_CELL);
  return c < 0 || r < 0 || c >= columns || r >= rows ? -1 : r * columns + c;
}

let rockShare = null;
/** The rock that the aerial photo shows (pipeline/bare_rock.py). share: how much of each pixel of the map of the woods is bare, 0 to 15; at(x, z): the same there, 0 to 1. */
export function bareRock() {
  return rockShare ??= load('bare-rock').then((buffer) => {
    if (new Int32Array(buffer, 0, 4).some((v, i) => v !== LAND[i])) throw new Error('data/bare-rock.bin covers other land than terrain.js');
    return new Uint8Array(buffer, 16);
  }).catch((err) => {
    console.warn('[terrain] rock on steep slopes only:', err.message);
    return new Uint8Array(LAND[2] * LAND[3]);
  }).then((share) => ({
    share,
    at: (x, z) => (share[cellAt(x, z)] ?? 0) / 15,
  }));
}

const MOOR = 26; // of 255, red on the map of the woods: too little for a wood
/** Those shares as a picture in green, on a heath. */
function paintRock(share) {
  const [, , width, height] = LAND;
  const canvas = Object.assign(document.createElement('canvas'), { width, height }), g = canvas.getContext('2d');
  const image = g.createImageData(width, height), pixels = new Uint32Array(image.data.buffer);
  for (let i = 0; i < share.length; i++) pixels[i] = 0xff000000 | (share[i] * 17) << 8 | (share[i] && MOOR); // alpha, blue, green, red
  g.putImageData(image, 0, 0);
  return canvas;
}

let noiseTexture = null;

/** Tiling noise, filled in by buildMesh. */
export function groundNoise(THREE) {
  if (noiseTexture) return noiseTexture;
  const t = noiseTexture = new THREE.DataTexture(new Uint8Array(NOISE_SIZE * NOISE_SIZE * 4), NOISE_SIZE, NOISE_SIZE);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapNearestFilter;
  t.generateMipmaps = true;
  return t;
}

// The photographed materials (src/core/materials.js) that lie over the drawn ground once they have arrived. What is drawn
// decides which one a pixel gets, and keeps the colours, the wear and all that is larger than a picture.
const PHOTOS = ['lawn', 'forest-floor', 'rock', 'gravel', 'asphalt-new', 'concrete-slabs', 'soil'], FACE = 'rock-face'; // FACE: the eighth, in Cinematic only
const LAID = /* glsl */`
const int G_LAWN = 0, G_WOOD = 1, G_ROCK = 2, G_GRAVEL = 3, G_ASPHALT = 4, G_SLABS = 5, G_SOIL = 6; // as in PHOTOS
#ifdef FINE_ROCK
const int G_FACE = 7;
#else
const int G_FACE = G_ROCK;
#endif
int groundPhoto = G_LAWN;       // which photo
float groundPhotoOn = 1.0;    // how strongly; 0 on paint and setts
vec2 groundPhotoAt;           // where in it, m, turned along the streets like the yards
// Seen from above the pattern of the ground would be drawn out on a steep side, up to three times. So where it is steeper than some 37 degrees, it lies on one of
// eight planes that lean 53 degrees, whichever fits best, and is unrolled from there. unrollWay: the way down that plane, 0 on ordinary ground.
vec2 unrollWay = vec2(0.0);
vec2 unrolled(vec2 at, float y) { return at - unrollWay * (0.4 * dot(at, unrollWay) + 0.8 * y); }
/** A direction in the pattern as one in the world. */
vec3 rolledBack(vec2 way) { return vec3(way.x, 0.0, way.y) - dot(way, unrollWay) * vec3(0.4 * unrollWay.x, 0.8, 0.4 * unrollWay.y); }
vec2 alongStreets(vec2 p) { return vec2(p.x * 0.88 - p.y * 0.475, p.x * 0.475 + p.y * 0.88); }
/** The fine grain that stands in for the photo until it is there. */
float drawnGrain(vec2 p, vec2 px, vec2 py) { return photoOn < 1.0 ? (textureGrad(groundNoise, p * 0.9, px * 0.9, py * 0.9).r - 0.5) * (1.0 - photoOn) : 0.0; }
`;

/** How much of the ground at `at` (0 to 1 across the map of the land outside) is industrial: outskirts.js marks it by an alpha of its own. */
const INDUSTRIAL = /* glsl */`
float industrialAt(ivec2 c) { return 1.0 - step(0.5, abs(texelFetch(beyondMap, c, 0).a * 255.0 - ${INDUSTRIAL_ALPHA}.0)); }
float industrial(vec2 at) {
  vec2 t = at * vec2(textureSize(beyondMap, 0)) - 0.5, f = fract(t); ivec2 c = ivec2(floor(t));
  return mix(mix(industrialAt(c), industrialAt(c + ivec2(1, 0)), f.x), mix(industrialAt(c + ivec2(0, 1)), industrialAt(c + ivec2(1, 1)), f.x), f.y);
}`;

const KNOWN = 1900; // m: tests/wear.mjs has the same for houses
// Yards: asphalt, and fields of concrete slabs between rows of small setts. About one place in ten is worn ("Wear is the exception" in CLAUDE.md), with
// repairs and tar along their seams, cracks, stains and moss in the joints. px, py: how far p moves per pixel.
const PAVING = /* glsl */`
float pHash(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
/** 1 on a line of half-width w (m) at distance d, no thinner than a pixel but fainter instead. */
float pLine(float d, float w, float pixel) { float r = max(w, pixel * 0.7); return (1.0 - smoothstep(r * 0.6, r * 1.4, d)) * min(w / r, 1.0); }
/** How many m inside Ringön this is, below 0 outside: the island of workshops, between the railway, the road to Hisingsbron and the river (T43, docs/reference/ringon-park.md). */
float intoRingon(vec2 at) { return min(min(min(at.x + 260.0, 950.0 - at.x), at.y + 2080.0), min(-1100.0 - at.y, 0.861 * (-932.0 - 0.59 * at.x - at.y))); }
/** 0 to 1: does the ground look worn at this place? Chosen by slow waves, for some 60 m at a time: about half of it at workshops, a tenth elsewhere, and none within
 * KNOWN m of Gustaf Adolfs torg, as with the houses (tests/wear.mjs). It fades in over some metres everywhere. */
float wornGround(vec2 at) {
  float chance = sin(at.x * 0.023 + 2.0 * sin(at.y * 0.011) + 1.7) * sin(at.y * 0.019 + 2.0 * sin(at.x * 0.013));
  float works = smoothstep(0.0, 15.0, intoRingon(at)), least = mix(0.71, 0.0, works);
  return smoothstep(least - 0.05, least + 0.05, chance) * max(works, smoothstep(${KNOWN}.0, ${KNOWN + 25}.0, length(at)));
}
// Land without houses: gravel with wheel ruts, hollows and weeds, and here and there an old car park.
vec3 openLand(vec2 p, vec2 q, vec3 near, vec3 mid, float wide, float grit, float pixel, float paved, float worn) {
  vec2 lot = q / vec2(60.0, 48.0); lot.y += 0.5 * floor(lot.x);
  groundPhoto = G_SOIL;
  float kind = pHash(floor(lot) + 2.9), fine = 1.0 - smoothstep(0.05, 0.4, pixel);
  // Weeds grow where no one drives.
  float lane = abs(sin(q.x * 0.05 + 1.7 * sin(q.y * 0.031)) + 0.25 * sin(q.y * 0.11)) * 18.0; // about m from the middle of a track
  float rut = (1.0 - smoothstep(0.15, 0.45, abs(lane - 0.85) + near.g * 0.35)) * smoothstep(-0.3, 0.1, mid.r + near.r * 0.4);
  float green = mid.g * 0.9 + near.g * 0.55 + wide * 0.5 + near.r * 0.12 - 0.3 * (1.0 - smoothstep(1.2, 4.0, lane)) - 0.12 * (1.0 - worn);
  if (kind < 0.34) {
    // Rows of bays, 2.5 x 5 m, on either side of an aisle; the paint is mostly gone where it is worn.
    vec2 l = (fract(lot) - 0.5) * vec2(60.0, 48.0), rim2 = vec2(30.0, 24.0) - abs(l) - vec2(12.0, 8.0) * vec2(pHash(floor(lot) + sign(l.x)), pHash(floor(lot) + 7.0 + sign(l.y))); // no two the same size
    float inside = smoothstep(1.6, 1.9, min(rim2.x, rim2.y) + near.g * 1.6) * smoothstep(0.93, 0.97, paved + near.g * 0.03); // not on verges
    float y = mod(l.y + 24.0, 16.0), bay = step(min(y, 16.0 - y), 5.0);
    float line = max(pLine(abs(mod(l.x, 2.5) - 1.25), 0.05, pixel) * bay, pLine(min(y, 16.0 - y), 0.05, pixel));
    line *= step(2.5, min(rim2.x, rim2.y)) * mix(1.0, smoothstep(-0.25, 0.12, near.r * 0.7 + mid.r + grit * 0.5), worn) * 0.75;
    vec3 tar = ${ASPHALT_GREY} * (1.0 + grit * 0.45 + mid.g * 0.12 + wide * 0.2);
    float oil = worn * step(0.45, pHash(floor(vec2(l.x + 1.25, l.y + 24.0) / vec2(2.5, 8.0)))) * (1.0 - smoothstep(0.03, 0.12, pixel));
    tar *= 1.0 - 0.35 * oil * bay * (1.0 - smoothstep(0.2, 0.9, length(vec2(mod(l.x + 1.25, 2.5) - 1.25, min(y, 16.0 - y) - 1.6)) + near.g)); // dripped by parked cars
    float crack = worn * clamp(max(near.b, 0.0) * smoothstep(0.0, 0.2, mid.g) + max(mid.b, 0.0) * 0.8, 0.0, 1.0);
    tar = mix(tar, vec3(0.09, 0.105, 0.05), crack * 0.8); // weeds in the cracks
    tar = mix(tar, vec3(0.5, 0.49, 0.46), line);
    if (inside > 0.5) { groundPhoto = G_ASPHALT; groundPhotoOn = 1.0 - 0.5 * line; }
    if (inside >= 1.0) return tar;
    green -= inside;
    grit *= 1.0 + inside;
  }
  vec3 c = mix(vec3(0.215, 0.185, 0.145), vec3(0.36, 0.325, 0.27), clamp(0.5 + mid.r * 1.2 + near.g * 0.5, 0.0, 1.0));
  c *= 1.0 + grit * 0.8 * fine + near.r * 0.3 + wide * 0.35;
  if (pixel < 0.03 && photoOn < 1.0) { // stones lying on top
    vec2 at = p * 11.0, id = floor(at); float luck = pHash(id + 1.3);
    float stone = 1.0 - smoothstep(0.2, 0.3, length(fract(at) - 0.3 - 0.4 * vec2(luck, pHash(id + 6.1))) / (0.5 + luck));
    c = mix(c, vec3(0.34, 0.33, 0.315) * (0.55 + 0.9 * pHash(id + 8.2)), (1.0 - photoOn) * stone * step(0.45, luck) * (1.0 - smoothstep(0.012, 0.03, pixel)));
  }
  c *= 1.0 - (0.12 + 0.2 * worn) * smoothstep(0.12, 0.35, -mid.g - near.g * 0.3); // damp hollows
  c *= 1.0 - (0.15 + 0.15 * worn) * rut;
  c *= mix(vec3(1.0), vec3(1.13, 0.85, 0.72), 1.0 - smoothstep(34.0, 60.0, length(vGround.xz - vec2(-3933.0, 2012.0)) + mid.r * 25.0)); // red-brown gravel at Röda Sten
  vec3 weed = mix(vec3(0.24, 0.215, 0.12), vec3(0.165, 0.205, 0.082), smoothstep(0.08, 0.24, green)) * (1.0 + near.r * 0.8 + grit * 0.4);
  float weeds = smoothstep(0.02, 0.16, green);
  if (weeds > 0.5 && groundPhoto == G_SOIL) groundPhoto = G_LAWN;
  return mix(c, weed, weeds * 0.9);
}
vec3 paving(vec2 p, vec2 px, vec2 py, vec3 near, vec3 mid, float wide, float open, float paved) {
  float pixel = max(length(px), length(py));
  float grit = drawnGrain(p, px, py) * 1.3;
  vec2 q = groundPhotoAt; // roughly along the streets in the centre
  float worn = wornGround(vGround.xz);
  if (open + mid.g * 0.5 + near.g * 0.15 > 0.5) return openLand(p, q, near, mid, wide, grit, pixel, paved, worn);
  // Fields of 26 x 19 m, every other row shifted.
  vec2 f = q / vec2(26.0, 19.0); f.x += floor(f.y) * 0.37;
  float field = pHash(floor(f));
  if (intoRingon(vGround.xz) > 0.0) field = 0.45 + 0.55 * field; // nobody has laid slabs there: all asphalt
  float stain = worn * smoothstep(0.08, 0.4, mid.g + near.g * 0.35);
  // Where people walk on worn slabs, some 3 m wide and winding: rubbed pale and clean, with chewing gum trodden in.
  float walked = worn * (1.0 - smoothstep(0.1, 0.45, abs(sin(q.x * 0.09 + 1.6 * sin(q.y * 0.061)) + mid.r * 0.5)));
  vec2 rim = (0.5 - abs(fract(f) - 0.5)) * vec2(26.0, 19.0);
  float kerb = pLine(min(rim.x, rim.y), 0.15, pixel);
  if (field < 0.45) {
    // The common concrete slabs of 35 x 35 cm, and a double row of small granite setts after every few.
    float side = 0.35, period = side * (field < 0.15 ? 6.0 : field < 0.3 ? 9.0 : 12.0) + 0.22;
    float along = mod(q.y, period), sett = step(period - 0.22, along);
    vec2 size = sett > 0.5 ? vec2(0.11) : vec2(side);
    vec2 s = vec2(q.x, sett > 0.5 ? along - period + 0.22 : along) / size;
    float row = floor(s.y) + floor(q.y / period) * 13.0 + sett * 7.0;
    s.x += sett * pHash(vec2(row, 1.0));
    groundPhoto = G_SLABS; groundPhotoAt.y = along; groundPhotoOn = (1.0 - sett) * (1.0 - kerb);
    vec2 c = vec2(floor(s.x), row), e = (0.5 - abs(fract(s) - 0.5)) * size;
    float far = smoothstep(0.12, 0.5, pixel / size.y); // slabs smaller than a few pixels melt together
    float tone = pHash(c), other = pHash(c + 5.3);
    float own = 1.0 - photoOn * groundPhotoOn; // the photo brings its own joints
    float joint = own * max(pLine(e.x, 0.007 + sett * 0.005, pixel), pLine(e.y, 0.007 + sett * 0.005, pixel)) * (1.0 - far);
    float inner = min(e.x, e.y);
    vec3 slab = mix(vec3(0.262, 0.257, 0.246), vec3(0.27, 0.255, 0.235), other * 0.6) * (0.96 + 0.08 * mix(tone, 0.5, far)); // cast in one mould: hardly a shade between them, more made a chessboard
    slab *= 1.0 + (step(0.97, tone) * 0.14 - step(tone, 0.03) * 0.1) * (1.0 - far) * (1.0 - sett); // new ones, and old ones put back
    slab = mix(slab, vec3(0.2, 0.186, 0.178) * (0.65 + 0.7 * mix(tone, 0.5, far)), sett);
    // On worn ones a few are cracked right across.
    float split = abs(dot(fract(s) - 0.5, vec2(other - 0.5, 0.6)) + near.g * 0.12) * size.y;
    slab *= 1.0 - 0.6 * worn * pLine(split, 0.004, pixel) * step(0.94, pHash(c + 2.1)) * (1.0 - sett) * (1.0 - far);
    slab *= 1.0 + grit * 0.26 + mid.g * 0.2 + wide * 0.25 - stain * 0.24;
    slab *= 1.0 - 0.16 * (1.0 - smoothstep(0.0, 0.07, inner)) * (1.0 - far) * (0.4 + 0.6 * own) * (0.35 + 0.65 * worn - walked * 0.6); // dirt gathers along the joints
    slab *= 1.0 + walked * 0.13;
    float moss = worn * (1.0 - smoothstep(0.01, 0.05, inner + near.g * 0.08)) * smoothstep(0.05, 0.25, mid.g) * (1.0 - far) * (1.0 - walked);
    slab = mix(mix(slab, vec3(0.085, 0.08, 0.07), joint * 0.8), vec3(0.085, 0.108, 0.05), moss * 0.5);
    if (pixel < 0.02 && worn > 0.0) {
      vec2 g = p * 3.1, id = floor(g);
      float gum = 1.0 - smoothstep(0.05, 0.075, length(fract(g) - 0.2 - 0.6 * vec2(pHash(id), pHash(id + 4.4))) + near.r * 0.03);
      slab *= 1.0 - 0.3 * worn * gum * step(1.0 - 0.45 * walked, pHash(id + 8.8));
    }
    return mix(slab, vec3(0.31, 0.293, 0.277) * (1.0 + grit * 0.5) * (1.0 - 0.4 * pLine(abs(min(rim.x, rim.y) - 0.15), 0.01, pixel)), kerb);
  }
  groundPhoto = G_ASPHALT;
  // The grey of the streets (core/asphalt-look.js) in one even tone, as car parks and yards have in the city's aerial photo: clouds in it look like poured concrete.
  vec3 asphalt = ${ASPHALT_GREY} * (0.97 + (field - 0.7) * 0.3 + wide * 0.15 + grit * 0.5 + near.g * 0.08 - stain * 0.05);
  float crack = max(near.b, 0.0) * smoothstep(0.0, 0.25, mid.g + 0.05) + max(mid.b, 0.0) * 0.6;
  asphalt *= 1.0 - 0.45 * worn * clamp(crack * 1.6, 0.0, 1.0);
  // One mended patch in some of the 9 x 7 m cells of worn ground, whole or not at all.
  vec2 g = q / vec2(9.0, 7.0), id = floor(g); float luck = pHash(id + 3.7);
  vec2 middle = (id + 0.5) * vec2(9.0, 7.0); // back from alongStreets()
  if (luck > 0.6 && wornGround(vec2(0.88 * middle.x + 0.475 * middle.y, 0.88 * middle.y - 0.475 * middle.x)) > 0.5) {
    vec2 half2 = vec2(0.6 + 3.0 * pHash(id + 9.1), 0.4 + 1.6 * pHash(id + 5.3));
    vec2 d = abs((fract(g) - 0.5) * vec2(9.0, 7.0)) - half2 + near.g * 0.04;
    float edge = max(d.x, d.y);
    float inside = 1.0 - smoothstep(-pixel, pixel, edge);
    asphalt = mix(asphalt, mix(asphalt, vec3(0.095, 0.096, 0.098), 0.65) * (1.0 + (luck - 0.8) * 1.5 + grit * 0.35), inside * 0.85);
    asphalt *= 1.0 - 0.4 * pLine(abs(edge + near.r * 0.05), 0.02, pixel) * smoothstep(-0.25, 0.1, near.g + mid.b);
  }
  return asphalt;
}
`;

// Bare rock: smooth slabs worn by the ice, broken into ledges and by fissures, with lichen and dark streaks of water.
const ROCK = /* glsl */`
/** Height of the rock surface in m (x), how deep in a ledge or fissure this is (y). */
vec2 rockShape(vec2 p, vec3 n, vec3 m) {
  // Ledges: steps across the hill that wander with the noise, bunch up and spread out, and die away in places.
  vec2 slow = vec2(sin(p.y * 0.043 + 1.7 * sin(p.x * 0.021)), sin(p.x * 0.051 + 1.9 * sin(p.y * 0.027)));
  float s = fract(dot(p, vec2(0.075, 0.1)) + m.g * 2.1 + n.g * 0.1 + slow.x * 0.8 + slow.y * 0.6);
  float drop = smoothstep(0.86, 0.97, s) * smoothstep(-0.25, 0.15, slow.x * slow.y + m.r * 1.6);
  drop *= smoothstep(-0.16, 0.12, n.g + m.r * 0.5); // broken into pieces, or they look like contour lines
  float fissure = clamp(max(n.b, 0.0) * 1.2 * smoothstep(-0.1, 0.2, m.g) + max(m.b, 0.0) * 1.8, 0.0, 1.0);
  return vec2(s * (1.0 - drop) * 0.75 + m.g * 0.8 + n.g * 0.2 + n.r * 0.035 - fissure * 0.12, max(drop * (1.0 - smoothstep(0.97, 1.0, s)), fissure));
}
#ifdef FINE_ROCK
vec2 rockTurn(vec2 p) { return vec2(p.x * 0.8 - p.y * 0.6, p.x * 0.6 + p.y * 0.8); }
float rockAt(vec2 p, vec2 px, vec2 py) {
  return rockShape(p, textureGrad(groundNoise, p * 0.19, px * 0.19, py * 0.19).rgb - 0.5,
    textureGrad(groundNoise, rockTurn(p) * 0.027, rockTurn(px) * 0.027, rockTurn(py) * 0.027).rgb - 0.5).x;
}
#endif
/** A steep face is split into blocks of 2 to 4 m by two sets of joints: how far this block leans (xy), its tone from 0 to 1 (z), how deep in a joint this is (w). */
vec4 rockBlock(vec2 p, float pixel, vec3 n, vec3 m) {
  vec2 q = vec2(dot(p, vec2(0.28, 0.1)), dot(p, vec2(-0.17, 0.36))) + m.rg * 0.9 + n.gr * 0.07;
  q.x += floor(q.y) * 0.37;
  vec2 cell = floor(q), off = min(q - cell, 1.0 - q + cell) * vec2(3.4, 2.5); // metres to the nearest joint
  vec3 own = fract(sin(vec3(dot(cell, vec2(12.99, 78.23)), dot(cell, vec2(39.35, 11.14)), dot(cell, vec2(73.16, 52.24)))) * 437.58);
  float wide = 0.05 + 0.1 * own.z, seen = 1.0 - smoothstep(0.4, 1.6, pixel); // from afar all blocks are alike, or they would sparkle
  return vec4((own.xy - 0.5) * seen, mix(0.5, own.z, seen), (1.0 - smoothstep(wide * 0.3, wide + pixel, min(off.x, off.y))) * wide / (wide + pixel));
}
/** Colour of the rock; tilt = its slope along x and z, for the light. */
vec3 rock(vec2 p, vec2 px, vec2 py, vec3 near, vec3 mid, out vec2 tilt) {
  float pixel = max(length(px), length(py));
  vec2 here = rockShape(p, near, mid);
  float grit = drawnGrain(p, px, py);
#ifdef FINE_ROCK
  // The true slope, from the height a little to the east and to the south.
  float e = clamp(pixel, 0.03, 0.6);
  tilt = vec2(rockAt(p + vec2(e, 0.0), px, py) - here.x, rockAt(p + vec2(0.0, e), px, py) - here.x) / e;
#else
  // Without more texture reads: ledges drop across the hill, and the grain makes it uneven.
  tilt = vec2(near.r + grit * 0.6, near.g - grit * 0.6) * 0.45 - vec2(0.6, 0.8) * here.y * 0.8;
#endif
  tilt *= min(1.0, 1.1 / max(length(tilt), 0.001)) * (1.0 - 0.7 * smoothstep(0.2, 1.5, pixel));
  // In the aerial photo rock is 0.72 times as light as asphalt in the sun, and as grey: the asphalt here has 0.146 (core/asphalt-look.js).
  vec3 c = mix(vec3(0.128, 0.13, 0.126), vec3(0.108, 0.099, 0.093), smoothstep(-0.1, 0.35, mid.r + near.g * 0.3)); // grey to reddish gneiss
  c *= 1.0 + grit * 0.5 + near.r * 0.35 + mid.g * 0.3;
  c = mix(c, vec3(0.19, 0.196, 0.172), smoothstep(0.16, 0.3, near.g + grit * 0.25) * (0.55 - 0.3 * photoOn * groundReady(G_ROCK))); // pale lichen
  c = mix(c, vec3(0.06, 0.077, 0.034), smoothstep(0.1, 0.4, here.y * 0.7 - near.g * 0.8 - mid.g * 0.5)); // moss where it stays damp
  return c * (1.0 - 0.72 * here.y * (1.0 - 0.7 * smoothstep(0.02, 0.35, pixel)));
}
`;

// Under the trees of a wood: fallen leaves and needles, moss, twigs, and patches of bilberry where some light comes in.
const FOREST = /* glsl */`
uniform sampler2D woodsMap; uniform vec4 woodsArea;
float fHash(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
/** 1 on a leaf. at: place in leaves; tone: its shade, 0..1. */
float leaf(vec2 at, out float tone) {
  vec2 id = floor(at), way = fract(vec2(1.0, 57.3) * fHash(id));
  tone = fract(way.x * 91.7);
  vec2 d = fract(at) - 0.28 - 0.44 * way.yx;
  way = normalize(way - 0.5);
  float across = dot(d, vec2(-way.y, way.x));
  // Of all sizes, and in places none.
  return (1.0 - smoothstep(0.75, 1.0, (abs(dot(d, way)) / 0.5 + across * across / 0.07) / (0.35 + 0.9 * tone))) * step(0.22, tone);
}
vec3 forestFloor(vec2 p, vec2 px, vec2 py, vec3 near, vec3 mid, float wide) {
  vec3 shade = vec3(0.083, 0.125, 0.041) * (1.0 + near.r * 1.7);
  float shrub = smoothstep(-0.06, 0.1, mid.g + near.g * 0.5 + wide * 0.35);
  if (shrub >= 1.0) return shade;
  float moss = smoothstep(-0.02, 0.16, near.g * 0.8 - mid.g * 0.5 + wide * 0.3), pixel = max(length(px), length(py)), laid = photoOn * groundReady(G_WOOD);
  vec3 c = mix(vec3(0.105, 0.084, 0.05), vec3(0.17, 0.137, 0.08), clamp(0.5 + mid.r * 1.2 + near.g * 0.8 + wide, 0.0, 1.0)) * (1.0 + near.r * 0.9);
  if (pixel < 0.035 && moss < 1.0 && laid < 1.0) {
    float tone, there = (1.0 - smoothstep(0.012, 0.035, pixel)) * 0.85 * (1.0 - laid), on;
#ifdef FINE_ROCK
    on = leaf(vec2(p.x * 6.0 - p.y * 8.0, p.x * 8.0 + p.y * 6.0) + 3.3, tone);
    c = mix(c, mix(vec3(0.075, 0.052, 0.03), vec3(0.21, 0.155, 0.085), fract(tone * 7.3)), on * there);
#endif
    on = leaf(p * 13.0, tone);
    c = mix(c, mix(vec3(0.075, 0.052, 0.03), vec3(0.21, 0.155, 0.085), fract(tone * 7.3)), on * there);
  }
  c *= 1.0 - (0.5 - 0.5 * laid) * clamp(near.b * 1.6, 0.0, 1.0); // twigs and roots
  c = mix(c, vec3(0.1, 0.124, 0.04) * (1.0 + near.r * 1.3), moss * 0.85);
  return mix(c, shade, shrub * 0.92);
}
`;

/**
 * Gives a ground material (mesh in world coordinates) grain, uneven grass and, on slopes, bare granite.
 * Costs two lookups in one small texture and one in the map of the woods, without costly filtering (one more on rock, five in Cinematic). wild: everything is natural ground; otherwise only what is
 * coloured green is, and the rest (plazas, playgrounds) gets the grain alone.
 * Bare rock has a relief that catches the light: exact in Cinematic, a cheap likeness in Standard.
 * A wild mesh needs a `paved` attribute, vec2: x 0 = grass, 1 = paved, -1 = grass on a filled bank; y 0 = yard among houses, 1 = open land.
 */
export function groundSurface(ctx, material, wild) {
  const { THREE } = ctx, photo = ctx.materials.use(ctx.quality === 'cinematic' ? [...PHOTOS, FACE] : PHOTOS, { pick: 'ground' });
  if (ctx.quality === 'cinematic') material.defines = { ...material.defines, FINE_ROCK: '' };
  const lawn = LAWN.map((c) => `vec3(${new THREE.Color(c).toArray().map((v) => v.toFixed(4))})`);
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, photo.uniforms);
    s.uniforms.groundNoise = { value: groundNoise(THREE) };
    Object.assign(s.uniforms, woodsUniforms(THREE));
    if (wild) Object.assign(s.uniforms, beyondUniforms(THREE));
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec4 vGround; varying vec4 vSide;${wild ? '\nattribute vec2 paved; varying float vOpen;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvSide = vec4(normal, position.y); vGround = vec4(position.x, normal.y, position.z, ${wild ? 'paved.x' : `clamp(position.y / ${HILL.toFixed(1)}, 0.0, 1.0)`});${wild ? '\nvOpen = paved.y;' : ''}`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec4 vGround; varying vec4 vSide; // the normal, and the height (turf.js has its own y in vGround, which is not the slope)\nuniform sampler2D groundNoise;\n${photo.glsl}${LAID}${ROCK}${FOREST}${wild ? `varying float vOpen;\nuniform sampler2D beyondMap; uniform vec4 beyondArea;${INDUSTRIAL}${PAVING}` : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec2 rockTilt = vec2(0.0); float soaks = 0.0;
      Photo skin = PHOTO_NONE;
      {
        vec2 above = vGround.xz, p = above, px = dFdx(p), py = dFdy(p);
        float ux = dFdx(vSide.w), uy = dFdy(vSide.w);
        // Tiles of 5 and 37 m, turned against each other, and slow waves so that no repeat shows from the air.
        const mat2 turned = 0.027 * mat2(0.8, 0.6, -0.6, 0.8);
        vec3 near = texture2D(groundNoise, p * 0.19).rgb - 0.5;
        vec3 mid = texture2D(groundNoise, turned * p).rgb - 0.5;
        if (vSide.y + 0.1 * near.g < 0.8) { // its soft blotches make the seams wavy, here and between two planes; the grain in r would mix both sides
          vec2 down = vSide.xz + 0.15 * vec2(near.g, mid.g), size = abs(down); // to the nearest of the eight directions
          unrollWay = min(size.x, size.y) > 0.414 * max(size.x, size.y) ? 0.7071 * sign(down) : size.x > size.y ? vec2(sign(down.x), 0.0) : vec2(0.0, sign(down.y));
          p = unrolled(p, vSide.w); px = unrolled(px, ux); py = unrolled(py, uy);
          float level = log2(${NOISE_SIZE}.0 * max(length(px), length(py))); // of a tile of 1 m; textureGrad took 20% longer
          near = textureLod(groundNoise, p * 0.19, level + log2(0.19)).rgb - 0.5;
          mid = textureLod(groundNoise, turned * p, level + log2(0.027)).rgb - 0.5;
        }
        groundPhotoAt = alongStreets(p);
        float wide = sin(above.x * 0.031 + 2.0 * sin(above.y * 0.017)) * sin(above.y * 0.027 + 2.0 * sin(above.x * 0.013)) * 0.3;
        vec3 base = diffuseColor.rgb;
        // Mapped rock: bare in the middle, with grass in its hollows, and a ragged edge.
        vec3 mapped = texture2D(woodsMap, (above - woodsArea.xy) * woodsArea.zw).rgb;
        float moor = smoothstep(0.15, 0.25, mapped.g) * smoothstep(0.03, 0.08, mapped.r) * (1.0 - 0.5 * smoothstep(0.5, 1.0, mapped.r)); // the heath between the ribs of rock: MOOR below in red, so not round the humps in lawns; under trees half needles and leaves
        float outcrop = mapped.g > 0.0 ? mapped.g * 0.8 + moor * 0.1 - mid.g * 1.5 - wide * 0.45 - near.g * 0.5 - near.r * 0.15 : 0.0;
        float thin = smoothstep(0.12, 0.42, outcrop); // little soil: the grass around the rock dries out
        outcrop = smoothstep(0.42, 0.54, outcrop);
        ${wild ? `// Outside the play area a map has streets, woods and lakes; industrial land there gets the same ground as in the city.
        vec2 there = (above - beyondArea.xy) * beyondArea.zw;
        vec4 other = texture2D(beyondMap, there);
        float lots = other.a > 0.3 ? industrial(there) * (1.0 - smoothstep(0.6, 2.0, max(length(px), length(py)))) : 0.0; // from afar the plain colour will do
        other.a *= (1.0 - smoothstep(0.3, 0.6, lots)) * (1.0 - max(outcrop, max(moor, 0.7 * thin))); // where the photo has bare rock, that and the heath round it
        float laid = max(vGround.w, lots);
        // Paving starts and ends at a ragged edge, with grass left in the corners, but no islands of it further in.
        float ragged = mid.g * 0.45 + near.g * 0.28 + near.r * 0.2, ends = min(laid + ragged * (1.0 - smoothstep(0.55, 0.8, laid)) - 0.5, 0.35 - mapped.g + ragged * 0.5);
        float blur = clamp(fwidth(ends), 0.012, 0.15), yard = smoothstep(-blur, blur, ends); // a line, not a fade: slabs do not shine through grass
        if (yard > 0.0) base = mix(base, paving(p, px, py, near, mid, wide, max(vOpen, lots), laid), yard);
        if (yard < 0.5) { groundPhoto = G_LAWN; groundPhotoOn = 1.0; groundPhotoAt = alongStreets(p); }
        float natural = 1.0 - yard;` : `float natural = smoothstep(0.0, 0.04, base.g - max(base.r, base.b)); // from 0.04 it looks exactly like the terrain: drape.js counts on that
        base = mix(base, mix(${lawn[0]}, ${lawn[1]}, vGround.w), natural);`}
        float grain = near.r * 0.5 + mid.r * 0.3;
        float patches = mid.g * (0.35 + wide) + wide * 0.6;
        vec3 grass = base * (1.0 + grain + patches * 0.5) * mix(vec3(1.0), vec3(1.1, 1.02, 0.82), clamp(patches * 2.0, -1.0, 1.0));
        // Clover in some places; others are trodden thin, down to straw and soil. The blades of terrain-grass.js follow.
        float clover = smoothstep(0.1, 0.2, -mid.g * 0.8 - near.g * 0.5 + wide * 0.3);
        grass = mix(grass, base * vec3(0.7, 0.88, 0.85) * (1.0 + near.r * 0.9), clover * 0.5);
        float worn = smoothstep(0.25, 0.42, mid.g * 0.8 + near.g * 0.7 - wide * 0.3);
        grass = mix(grass, vec3(0.185, 0.158, 0.093) * (1.0 + near.r * 0.8 + mid.r * 0.3), worn * 0.7);
        grass = mix(grass, vec3(0.235, 0.21, 0.098) * (1.0 + near.r * 1.1 + mid.r * 0.5), thin * 0.65);
        vec3 heather = mix(vec3(0.07, 0.072, 0.04), vec3(0.15, 0.14, 0.078), smoothstep(-0.35, 0.4, near.g * 0.6 + mid.g * 0.8 + wide * 0.4)) * (1.0 + near.r * 0.9 + mid.r * 0.4); // and dry grass between it
        float wood = mapped.r, heath = smoothstep(0.24, 0.3, mapped.b) * (1.0 - smoothstep(0.42, 0.5, mapped.b)) * smoothstep(0.9, 1.0, wood);
        if (wood > 0.0) {
          wood = smoothstep(0.4, 0.6, wood + (mid.g * 0.5 + near.g * 0.3) * step(wood, 0.99));
          grass = mix(grass, forestFloor(p, px, py, near, mid, wide), wood);
          if (wood > 0.5 && natural > 0.5) groundPhoto = G_WOOD;
        }
        if (heath + moor > 0.0) {
          grass = mix(grass, heather, max(heath, moor));
          if (heath + moor > 0.5) groundPhoto = G_LAWN;
        }
        // Slope 0 = flat, 0.03 = about 14 degrees, 0.1 = about 26 degrees.
        // The noise only counts on a slope (from about 5 degrees), or flat lawns would get grey smudges.
        float slope = 1.0 - vGround.y;
        float earth = smoothstep(0.55, 0.85, mapped.b * ${(255 / SOIL).toFixed(2)}) * (1.0 - heath), bank = earth * smoothstep(0.02, 0.07, slope + 0.03 * mid.g) * (1.0 - wood) * (1.0 - moor);
        if (bank > 0.0) grass = mix(grass, mix(vec3(0.13, 0.185, 0.058), vec3(0.2, 0.195, 0.09), smoothstep(-0.2, 0.25, mid.r + near.b * 0.6)) * (1.0 + near.r * 1.1), 0.7 * bank); // nobody mows it: long grass and scrub
        float bare = slope * 11.0 + (mid.g * 0.9 + wide * 1.4 + near.g * 0.25) * smoothstep(0.003, 0.02, slope) - max(wood * ${SOIL_HOLDS}, earth * ${EARTH_HOLDS})${wild ? ' - clamp(-vGround.w, 0.0, 1.0) * 0.8' : ''};
        float stone = max(smoothstep(0.7, 0.82, bare), outcrop);
        // On a steep side turf and heather hold on in the hollows and on ledges, less of it the steeper the side.
        float side = smoothstep(0.05, 0.09, slope);
        // Steeper than the ice left it (from about 42 degrees, in full at 57): blasted or broken off along its joints, a little darker and browner.
        float broken = smoothstep(0.26, 0.46, slope);
        vec4 block = broken * stone > 0.0 ? rockBlock(p, max(length(px), length(py)), near, mid) : vec4(0.0);
        if (side * stone > 0.0) {
          float holds = mid.g * 1.1 + mid.r * 0.5 + near.g * 0.45 + near.r * 0.2 - wide * 0.3 - smoothstep(0.12, 0.45, slope) * 0.3;
          holds = mix(holds, max(rockShape(p, near, mid).y * 0.45, block.w * broken * 0.4) + near.g * 0.35 - 0.24, smoothstep(0.15, 0.3, slope)); // a face is bare but for its cracks
          vec3 heath = mix(vec3(0.185, 0.17, 0.08), vec3(0.1, 0.085, 0.055), smoothstep(-0.12, 0.2, near.b + mid.b)) * (1.0 + near.r * 1.1);
          grass = mix(grass, heath, side * stone * 0.85);
          stone *= 1.0 - side * smoothstep(0.05, 0.12, holds);
        }
        if (stone * natural > 0.0) {
          vec3 bed = rock(p, px, py, near, mid, rockTilt);
          bed = mix(bed, mix(bed * vec3(0.95, 0.91, 0.85), vec3(0.15, 0.12, 0.09), smoothstep(0.1, 0.24, mid.b + near.g * 0.3) * 0.3) * (0.84 + 0.32 * block.z) * (1.0 - 0.75 * block.w), broken);
          rockTilt += block.xy * 0.5 * broken;
          grass = mix(grass, bed, stone);
          rockTilt *= stone * natural;
          if (stone * natural > 0.5) groundPhoto = broken + near.g * 0.5 > 0.4 && groundReady(G_FACE) > 0.0 ? G_FACE : G_ROCK;
        }
        if (mapped.b > 0.25 && heath < 0.5) { // a gravel yard: pale where people walk, damp in its hollows, grass creeping in from the sides
          float trodden = smoothstep(0.42, 0.54, mapped.b + mid.g * 0.3 + near.g * 0.22 + near.r * 0.1);
          vec3 gravel = mix(vec3(0.225, 0.18, 0.135), vec3(0.34, 0.285, 0.22), clamp(0.55 + mid.r * 1.2 + near.g * 0.6, 0.0, 1.0)) * (1.0 + near.r * 0.35);
          grass = mix(grass, gravel, trodden);
          if (trodden * natural > 0.5) groundPhoto = G_GRAVEL;
        }
        soaks = natural * (1.0 - stone);
        diffuseColor.rgb = mix(base * (1.0 + grain * 0.35), grass, natural);
        if (photoOn > 0.0 && groundPhotoOn > 0.0 && max(dot(px, px), dot(py, py)) < 0.12) { // from 0.35 m per pixel nothing is left of it
          ${wild ? '' : 'if (natural < 0.5) { groundPhoto = G_GRAVEL; if (vColor.b > 0.25 && (vColor.r < 0.65 || vColor.r > 0.96 || abs(vColor.r - 0.86) < 0.01)) groundPhotoOn = 0.0; /* 0.86: asphalt in yards */ } // street-surfaces.js paves the squares and the yards with setts'}
          skin = groundPick(groundPhoto, groundPhotoAt, alongStreets(px), alongStreets(py));
          groundPhotoOn *= photoOn * groundReady(groundPhoto);
          // The rocks here are greyer than the one in the picture, and so are the fallen leaves.
          bool rocky = groundPhoto == G_ROCK || groundPhoto == G_FACE;
          if (rocky || groundPhoto == G_WOOD) skin.tint = mix(vec3(dot(skin.tint, vec3(0.3, 0.6, 0.1))), skin.tint, rocky ? 0.4 : 0.75);
          if (rocky) groundPhotoOn *= 0.8;
          diffuseColor.rgb *= mix(vec3(1.0), skin.tint, groundPhotoOn);
          skin.tilt *= groundPhotoOn; skin.occlusion = mix(1.0, skin.occlusion, groundPhotoOn);
        }
        ${wild ? `diffuseColor.rgb = mix(diffuseColor.rgb, other.rgb * (1.0 + near.r * 0.5 + mid.g * 0.4), other.a);
        float dry = 1.0 - other.a * (1.0 - smoothstep(0.013, 0.022, other.g - other.b)); // grey there is asphalt: rain stays on it, and it has not the relief of the turf or rock below
        soaks *= dry; rockTilt *= dry; skin.tilt *= dry; skin.occlusion = mix(1.0, skin.occlusion, dry);` : ''}
      }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      normal = normalize(normal - mat3(viewMatrix) * rolledBack(rockTilt));
      normal = photoBend(normal, mat3(viewMatrix) * rolledBack(vec2(0.88, -0.475)), mat3(viewMatrix) * rolledBack(vec2(0.475, 0.88)), skin.tilt);`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= skin.occlusion;')
      // The light is done. In rain, sky-wet.js lets what is clearly green soak it up: so do dry grass, leaves and moss.
      .replace('#include <opaque_fragment>', 'diffuseColor.g += 0.1 * soaks;\n#include <opaque_fragment>');
  };
  material.customProgramCacheKey = () => `ground-${wild}`;
}
