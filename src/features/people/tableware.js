import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// What stands on the table in front of each café guest: coffee, a tall latte, beer or wine, and for some a plate with a bun
// or cake. One instanced mesh holds everything; the vertex shader folds away all but the thing an instance shows.
const COFFEE = 0, LATTE = 1, BEER = 2, WINE = 3, BUN = 4, CAKE = 5, SAUCER = 6, CUP = 7, TALL = 8; // the last three: a coffee or a latte while somebody drinks from it
const REACH = 38, MOST = 160; // m from the camera; things at once
const CHINA = '#efece4', GLASS = '#c3cfcd';

/** Turned shape: profile is a list of [radius, height, colour of the part above it]. */
function turned(profile, sides) {
  const parts = [];
  for (let i = 0; i + 1 < profile.length; i++) {
    const [r0, y0, color] = profile[i], [r1, y1] = profile[i + 1];
    parts.push(painted(new THREE.LatheGeometry([new THREE.Vector2(r0, y0), new THREE.Vector2(r1, y1)], sides), color));
  }
  return parts;
}
function painted(geo, color) {
  const c = new THREE.Color(color), n = geo.attributes.position.count, a = new Float32Array(n * 4).fill(color === GLASS ? 0.3 : 1);
  for (let i = 0; i < n; i++) c.toArray(a, i * 4);
  geo.setAttribute('color', new THREE.BufferAttribute(a, 4));
  geo.deleteAttribute('uv');
  return geo;
}
const plate = (r) => turned([[r * 0.6, 0, CHINA], [r, 0.012, CHINA], [r * 0.97, 0.014, CHINA], [r * 0.62, 0.006, CHINA], [0, 0.006, CHINA]], 18);

function things() {
  const list = [];
  const cup = turned([[0.022, 0.012, CHINA], [0.036, 0.034, CHINA], [0.041, 0.064, CHINA], [0.038, 0.064, CHINA], [0.036, 0.055, '#4b2c19'], [0, 0.055, CHINA]], 16);
  cup.push(painted(new THREE.TorusGeometry(0.015, 0.0038, 5, 9, Math.PI * 1.2).rotateZ(-Math.PI * 0.6).translate(0.039, 0.04, 0), CHINA));
  list[COFFEE] = [...plate(0.07), ...cup]; list[SAUCER] = plate(0.066); list[CUP] = cup.map((g) => g.clone());
  list[TALL] = turned([[0.025, 0.012, '#6d4426'], [0.029, 0.045, '#a87850'], [0.034, 0.1, '#efe3d0'], [0.036, 0.125, GLASS], [0.037, 0.135, GLASS], [0.034, 0.128, '#f3eadb'], [0, 0.13, CHINA]], 14);
  list[LATTE] = [...plate(0.062), ...list[TALL].map((g) => g.clone())];
  list[BEER] = turned([[0.028, 0, GLASS], [0.029, 0.01, '#c98a1f'], [0.039, 0.125, '#f4ecd8'], [0.04, 0.147, GLASS], [0.0405, 0.155, GLASS], [0.037, 0.149, '#f7f1e2'], [0, 0.151, CHINA]], 16);
  list[WINE] = turned([[0.033, 0, GLASS], [0.032, 0.003, GLASS], [0.0045, 0.009, GLASS], [0.0045, 0.085, '#4c0f1a'], [0.03, 0.105, '#4c0f1a'], [0.036, 0.13, GLASS], [0.032, 0.175, GLASS], [0.03, 0.175, GLASS], [0.034, 0.132, '#5a1420'], [0, 0.132, CHINA]], 16);
  const bun = turned([[0.044, 0.006, '#a5662f'], [0.049, 0.02, '#b87636'], [0.04, 0.038, '#8d5226'], [0.027, 0.043, '#c48a4a'], [0.015, 0.047, '#8d5226'], [0, 0.047, CHINA]], 14); // cinnamon bun, darker in the coils
  list[BUN] = [...plate(0.085), ...bun];
  const slice = new THREE.CylinderGeometry(0.1, 0.1, 0.022, 5, 1, false, -0.3, 0.6).translate(0, 0, -0.06);
  const side = (h) => { // the two cut faces of a slice
    const g = new THREE.BufferGeometry(), p = [];
    for (const s of [-1, 1]) {
      const x = Math.sin(0.3 * s) * 0.1, z = Math.cos(0.3) * 0.1 - 0.06, q = [[0, -h, -0.06], [x, -h, z], [x, h, z], [0, h, -0.06]];
      for (const k of s > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) p.push(...q[k]);
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setIndex([...Array(12).keys()]); g.computeVertexNormals();
    return g;
  };
  list[CAKE] = [...plate(0.085)];
  for (const [y, color] of [[0.017, '#d9b277'], [0.039, '#f4ead8'], [0.061, '#5a3420']]) list[CAKE].push(painted(slice.clone().translate(0, y, 0), color), painted(side(0.011).translate(0, y, 0), color));
  return list;
}

export const DRINK_TALL = [0.064, 0.135, 0.155, 0.175]; // m, by kind

/** seconds: { value }, the clock of people.js. */
export function createTableware(ctx, seconds) {
  const solid = (g) => g.attributes.color.array[3] === 1; // drawn first, so it shows through the glass
  const parts = things().flatMap((list, kind) => list.sort((a, b) => solid(b) - solid(a)).map((g) => {
    g.setAttribute('aThing', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(kind), 1));
    return g;
  }));
  const geo = mergeGeometries(parts), shows = new THREE.InstancedBufferAttribute(new Float32Array(MOST), 1).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aShows', shows);
  const mat = ctx.quality === 'cinematic' ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28 }) : new THREE.MeshLambertMaterial({ vertexColors: true });
  mat.name = 'tableware'; mat.side = THREE.DoubleSide; mat.transparent = true; mat.forceSinglePass = true;
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aThing, aShows;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nif (abs(aThing - aShows) > 0.5) transformed = vec3(0.0);');
  };
  mat.customProgramCacheKey = () => 'tableware';
  const mesh = new THREE.InstancedMesh(geo, mat, MOST);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.name = 'tableware'; mesh.count = 0; mesh.frustumCulled = false; mesh.receiveShadow = true;

  let n = 0;
  const m = mesh.instanceMatrix.array;
  function put(kind, x, y, z, turn, size) {
    if (n === MOST) return;
    const o = n * 16, s = Math.sin(turn) * size, c = Math.cos(turn) * size;
    m[o] = c; m[o + 1] = 0; m[o + 2] = -s; m[o + 3] = 0; m[o + 4] = 0; m[o + 5] = size; m[o + 6] = 0; m[o + 7] = 0;
    m[o + 8] = s; m[o + 9] = 0; m[o + 10] = c; m[o + 11] = 0; m[o + 12] = x; m[o + 13] = y; m[o + 14] = z; m[o + 15] = 1;
    shows.array[n++] = kind;
  }
  /** What someone ordered. Bars and restaurants (open late) serve beer and wine from the afternoon on. */
  function order(p, table) {
    const r = (k) => (p.seed * k) % 1, late = (table.group === 2 || table.group === 3) && (ctx.sky?.time ?? 16) > 14;
    const drink = late ? (r(3.71) < 0.5 ? BEER : r(3.71) < 0.85 ? WINE : COFFEE) : r(3.71) < 0.6 ? COFFEE : LATTE;
    return { drink, food: late || r(5.13) < 0.45 ? -1 : r(5.13) < 0.8 ? BUN : CAKE, turn: r(7.9) * 6.28, hand: r(2.3) < 0.85 ? 1 : -1, near: 0.19 + 0.04 * r(9.7) };
  }
  return {
    mesh,
    begin() { n = 0; },
    /** p sits at (x, z) at the table of group g, d metres from the camera. */
    add(g, p, x, z, d) {
      if (d > REACH) return;
      const { table } = g, meal = (p.meal ??= order(p, table)), sx = Math.sin(g.h), sz = Math.cos(g.h), dx = x - g.x, dz = z - g.z;
      // At a long table everybody has the middle line in front of them, at the others the middle.
      const across = dx * sx + dz * sz, mx = table.long ? x - sx * across : g.x, mz = table.long ? z - sz * across : g.z, l = Math.hypot(x - mx, z - mz) || 1, ox = (x - mx) / l, oz = (z - mz) / l;
      const y = g.deck + (table.top ?? (table.seats ? 0.741 : 0.731)), size = Math.min(1, g.shown * 1.5) * (1 - p.gone), sin = Math.sin(g.h), cos = Math.cos(g.h);
      const free = (px, pz, r) => !table.seats || table.top || Math.hypot(cos * px - sin * pz - 0.17, sin * px + cos * pz + 0.1) > r; // clear of the menu stand (shops/terrace.js)
      let hand = g.members.length > 1 ? meal.hand : -1; // who is alone has a phone in the right hand
      // (ox, oz) points from the middle to the guest; their right hand is at (oz, -ox) from there.
      const at = (side, near) => [ox * near + oz * side, oz * near - ox * side];
      if (!free(...at(0.1 * hand, meal.near), 0.09)) hand = -hand;
      const [ax, az] = at(0.1 * hand, meal.near), [bx, bz] = at(-0.07 * hand, 0.21);
      const glass = (p.glass ??= { x: 0, y: 0, z: 0, hand: 1, far: 0, up: null, when: 0 }); // for the hands, in scanned.js
      glass.x = mx + ax; glass.y = y; glass.z = mz + az; glass.hand = hand; glass.far = l;
      if (glass.up && seconds.value - glass.when < 0.25) { // scanned.js has it at somebody's lips
        const [ux, uy, uz] = glass.up, cup = meal.drink === COFFEE ? CUP : meal.drink === LATTE ? TALL : meal.drink;
        put(cup, ux, uy, uz, meal.turn, size);
        if (cup !== meal.drink) put(SAUCER, glass.x, y, glass.z, 0, size);
      } else put(meal.drink, glass.x, y, glass.z, meal.turn, size);
      if (meal.food >= 0 && free(bx, bz, 0.13)) put(meal.food, mx + bx, y, mz + bz, meal.turn, size);
    },
    end() {
      mesh.count = n;
      for (const a of [mesh.instanceMatrix, shows]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = n > 0; }
    },
  };
}
