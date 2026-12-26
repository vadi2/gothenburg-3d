// The water play at the top of Avenyn (2016), between the two carriageways just below Götaplatsen: a deck of dark granite slabs, level enough to walk and ride
// over, with three rows of jets that rise out of it, lit in colours from below at night. The rows, their gaps and the notch at the upper end are read off the city's
// aerial photos of 2021 and 2025, the slabs and the kerb off a press photo of May 2016 (docs/reference/avenyn-water-play.md). In the game the island is a metre
// wider than it is, and the deck fills it. The rest of the island is paved with setts at the same height, as far as the game's kerbs run. Guesses: how high the jets rise, that they do so evenly, and the size of the slabs to a hand's breadth.
import { waterMesh, thrown, Drops, hash } from '../../landmarks/falling-water.js';

const DECK = { x: 722.6, z: 1066.4, turn: 0.9112, from: -11.2, to: 13.4 }; // turn: from east towards south along the street, u; v is to the right of it
const EAST = [[-11.2, -3.52], [3, -3.46], [13.4, -3.41]], WEST = [[-11.2, 2.98], [3, 3.25], [13.4, 3.24]]; // just outside the faces of the island's kerbs, v at u
const TOP = 0.27, EDGE = 0.34; // m above the ground, just over the kerbs that lie there; the width of the slabs along them
const SLAB = [0.78, 0.4], JOINT = 0.012, NOTCH = [11.8, 1.1]; // m; where the notch begins, and half its width at the end
// The setts at both ends of the deck and in its notch, m: `top` above the ground, `kerb` wide the stones round them. The game draws a kerb of its own on the western side from `open` on, on the eastern to `shut`
const ISLAND = { from: -20.28, to: 18.08, top: 0.255, kerb: 0.2, open: -18, shut: 17.5, step: 1 };
/** v, m between the jets, how many in a group, and where each group begins. */
const ROWS = [[-1.75, 0.75, 5, [-10.1, -5.1, -0.15, 4.85, 9.8]], [-0.12, 0.8, 6, [-7.95, -3.2, 1.8, 6.9]], [1.5, 0.75, 5, [-10.1, -5.1, -0.15, 4.85, 9.8]]];

const [C, S] = [Math.cos(DECK.turn), Math.sin(DECK.turn)], ALONG = `vec2(${C.toFixed(4)}, ${S.toFixed(4)})`; // for the shaders: u
const world = (u, v) => [DECK.x + u * C - v * S, DECK.z + u * S + v * C];
const MIDDLE = (EAST[1][1] + WEST[1][1]) / 2;
const edgeAt = (line, u) => { const i = u < line[1][0] ? 0 : 1, [[a, p], [b, q]] = line.slice(i, i + 2); return p + ((q - p) * (u - a)) / (b - a); };

const openAt = (u) => ((u - NOTCH[0]) / (DECK.to - NOTCH[0])) * NOTCH[1]; // half the width of the notch: the setts of the island reach in between the two ends
/** How far the deck and the setts lie above ctx.heightAt at x, z in m, for wheels and feet; 0 beside it. */
export function waterPlayFloor(x, z) {
  const dx = x - DECK.x, dz = z - DECK.z, u = dx * C + dz * S, v = dz * C - dx * S;
  if (u < ISLAND.from || u > ISLAND.to || v < edgeAt(EAST, u) || v > edgeAt(WEST, u)) return 0;
  return u > DECK.from && u < DECK.to && Math.abs(v - MIDDLE) >= openAt(u) ? TOP : ISLAND.top;
}

/** Every jet: [u, v, how high it rises]. The middle row stands tallest. */
export const waterPlayJets = () => ROWS.flatMap(([v, gap, n, starts], row) => starts.flatMap((u0, k) => Array.from({ length: n }, (_, i) => [u0 + i * gap, v, (row === 1 ? 1.75 : 1.25) - 0.12 * Math.abs(i - (n - 1) / 2) + 0.1 * hash(k, i)])));

/** The slabs of the deck: [u0, u1, v0 at u0 and u1, v1 at u0 and u1, tone, -1 or 1 along a kerb]. Courses along the street, their joints broken. */
export function waterPlaySlabs() {
  const list = [], courses = Math.round((WEST[1][1] - EAST[1][1] - 2 * EDGE) / SLAB[1]);
  for (let c = -1; c <= courses; c++) {
    const at = (u) => { const a = edgeAt(EAST, u) + EDGE, b = edgeAt(WEST, u) - EDGE, y = (k) => a + ((b - a) * k) / courses; return c < 0 ? [a - EDGE, a] : c === courses ? [b, b + EDGE] : [y(c), y(c + 1)]; };
    for (let u = DECK.from - (c & 1) * SLAB[0] * 0.5, i = 0; u < DECK.to - 0.05; u += SLAB[0], i++) {
      const u0 = Math.max(u, DECK.from), u1 = Math.min(u + SLAB[0], DECK.to), [a0, b0] = at(u0), [a1, b1] = at(u1);
      if (Math.abs((a0 + b0) / 2 - MIDDLE) < openAt(u1)) continue;
      list.push([u0, u1, a0, a1, b0, b1, hash(c + 3, i), c < 0 ? -1 : c === courses ? 1 : 0]);
    }
  }
  return list;
}

/** What lies `top` above the ground: flat pieces, and walls that face `n`. */
function sheets(THREE, heightAt, top) {
  const pos = [], col = [], nor = [];
  const at = (u, v, y = top) => { const [x, z] = world(u, v); return [x, heightAt(x, z) + y, z]; };
  const quad = (points, n, colour) => { for (const k of [0, 1, 2, 0, 2, 3]) { pos.push(...points[k]); nor.push(...n); col.push(colour.r, colour.g, colour.b); } };
  return {
    flat: (u0, u1, a0, a1, b0, b1, colour) => quad([at(u0, a0), at(u0, b0), at(u1, b1), at(u1, a1)], [0, 1, 0], colour),
    wall: (u0, v0, u1, v1, n, colour) => quad([at(u0, v0), at(u0, v0, -0.2), at(u1, v1, -0.2), at(u1, v1)], n, colour),
    geometry() {
      const g = new THREE.BufferGeometry();
      for (const [name, list] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
      return g;
    },
  };
}

export function deckGeometry(THREE, heightAt) {
  const { flat, wall, geometry } = sheets(THREE, heightAt, TOP);
  const dark = new THREE.Color('#27292a'), a = new THREE.Color('#454746'), b = new THREE.Color('#535553'), tone = new THREE.Color();
  for (const [u0, u1, a0, a1, b0, b1, t, kerb] of waterPlaySlabs()) {
    tone.lerpColors(a, b, t);
    flat(u0, u1 - JOINT, a0 + JOINT, a1 + JOINT, b0, b1, tone);
    flat(u0, u1, a0, a1, a0 + JOINT, a1 + JOINT, dark);
    flat(u1 - JOINT, u1, a1 + JOINT, a1 + JOINT, b1, b1, dark);
    if (kerb < 0) wall(u1, a1, u0, a0, [S, 0, -C], tone);
    if (kerb > 0) wall(u0, b0, u1, b1, [-S, 0, C], tone);
  }
  // Kerbstones where the game has none or half a one: at both ends of the island and round its corners
  const { from, to, open, shut, kerb } = ISLAND, stone = new THREE.Color('#a8a49a'), east = (u) => edgeAt(EAST, u), west = (u) => edgeAt(WEST, u);
  for (const u of [from, to - kerb]) flat(u, u + kerb, east(u), east(u + kerb), west(u), west(u + kerb), stone);
  wall(from, east(from), from, west(from), [-C, 0, -S], stone);
  wall(to, west(to), to, east(to), [C, 0, S], stone);
  flat(from + kerb, open, west(from + kerb) - kerb, west(open) - kerb, west(from + kerb), west(open), stone);
  wall(from, west(from), open, west(open), [-S, 0, C], stone);
  wall(to, east(to), shut, east(shut), [S, 0, -C], stone);
  return geometry();
}

/** The setts, in strips across the island: beyond the deck at both ends, and a little way under it and under the kerbstones, so that no edge shows. */
export function islandGeometry(THREE, heightAt) {
  const { flat, geometry } = sheets(THREE, heightAt, ISLAND.top), colour = new THREE.Color('#77766f');
  const across = (u) => [edgeAt(EAST, u) + ISLAND.kerb, edgeAt(WEST, u) - ISLAND.kerb];
  for (const [from, to] of [[ISLAND.from + ISLAND.kerb / 2, DECK.from + 0.1], [NOTCH[0], ISLAND.to - ISLAND.kerb / 2]]) for (let u = from; u < to - 0.01; u += ISLAND.step) {
    const u1 = Math.min(u + ISLAND.step, to), [a0, b0] = across(u), [a1, b1] = across(u1);
    flat(u, u1, a0, a1, b0, b1, colour);
  }
  return geometry();
}

// Yellow at both ends, then green, and blue in the middle, as on the aerial photo of 2021; along: u, m
const COLOURS = /* glsl */`vec3 lampColour(float along) {
  float d = abs(along - 1.2);
  return mix(vec3(0.12, 0.42, 1.0), mix(vec3(0.08, 0.9, 0.42), vec3(1.0, 0.66, 0.2), smoothstep(6.5, 10.0, d)), smoothstep(1.5, 5.0, d));
}`;

/** Round every jet the stone is wet, and after dark the lamp in its nozzle lights it. */
function pools(ctx, jets) {
  const { THREE, sky } = ctx, g = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  const m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({
    uniforms: { lamps: sky.uniforms.lamps }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: /* glsl */`varying vec2 vAt; varying float vAlong;
      void main() { vAt = position.xz; vec4 p = instanceMatrix * vec4(position, 1.0); vAlong = dot(p.xz - vec2(${DECK.x.toFixed(2)}, ${DECK.z.toFixed(2)}), ${ALONG}); gl_Position = projectionMatrix * modelViewMatrix * p; }`,
    fragmentShader: /* glsl */`uniform float lamps; varying vec2 vAt; varying float vAlong;
      ${COLOURS}
      void main() {
        float r = length(vAt), edge = smoothstep(1.0, 0.25, r + 0.09 * sin(atan(vAt.y, vAt.x) * 5.0 + vAlong * 7.0));
        float nozzle = smoothstep(0.1, 0.07, r), light = edge * edge * 0.3 + nozzle * 1.6;
        gl_FragColor = vec4(lampColour(vAlong) * light * lamps + nozzle * 0.16 * (1.0 - lamps), max(edge * 0.42, nozzle));
      }`,
  }), jets.length);
  const at = new THREE.Matrix4();
  jets.forEach(([u, v], i) => { const [x, z] = world(u, v); m.setMatrixAt(i, at.makeScale(0.75, 1, 0.75).setPosition(x, ctx.heightAt(x, z) + TOP + 0.006, z)); });
  m.raycast = () => {}; m.name = 'Avenyn water play, wet stone';
  return m;
}

/** `sites`: what createSites() returned. */
export function addWaterPlay(ctx, { group }) {
  const { THREE } = ctx, jets = waterPlayJets(), level = ctx.heightAt(DECK.x, DECK.z);
  const wet = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 40, specular: '#33373a', polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const deck = new THREE.Mesh(deckGeometry(THREE, ctx.heightAt), ctx.materials.cover(wet, 'plaster-rough', { relief: 0.4 }));
  deck.name = 'Avenyn water play'; deck.receiveShadow = true;
  const setts = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const island = new THREE.Mesh(islandGeometry(THREE, ctx.heightAt), ctx.materials.cover(setts, 'setts'));
  island.name = 'Avenyn water play, setts'; island.receiveShadow = true;
  const drops = new Drops();
  for (const [u, v, high] of jets) {
    const [x, z] = world(u, v), y = ctx.heightAt(x, z) + TOP - level, from = [x - DECK.x, y, z - DECK.z];
    const up = thrown(from, from, high);
    drops.jet(up, 110, 0.024, 0.01); drops.jet(up, 30, 0.012, 0.04); // a stream that holds together, and what comes loose from it
    drops.splash(from, 8, 0.3, 0.12);
  }
  const water = waterMesh(ctx, drops, { name: deck.name, position: new THREE.Vector3(DECK.x, level, DECK.z), rotation: new THREE.Euler() },
    { colours: COLOURS, colour: `mix(lampColour(dot(aFrom.xz, ${ALONG})) * 1.3, vec3(0.85, 1.0, 1.0), 0.55 * aLook.y * aLook.y)` });
  group.add(deck, island, pools(ctx, jets), water);
}
