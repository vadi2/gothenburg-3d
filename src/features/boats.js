// Boats: ferries on the real Stenpiren lines, open sightseeing boats looping Vallgraven, the river and
// Stora Hamnkanalen, and boats moored along the quays. Generic liveries, no operator branding.
//
// Where boats may float is worked out offline by pipeline/build_boats.py, then ferry_lines.py, against the water polygons, and all
// moving boats follow one timetable, so there is no per-frame collision work: position = f(time).
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
// Bundled rather than fetched: a separate 17 KB request queues behind the city layers and delayed the boot by 0.4-1 s.
import data from './boats.data.json';
import { CLEAR } from '../core/tall-fog.js';
import { SLABS } from '../bridges/moat.js';
import { CANAL_BOATS } from '../landmarks/rosenlund-canal.js';
import { onNewEdge } from '../landmarks/flood-wall.js';
import { atTourBoats } from '../landmarks/moat-boat.js';
import { byPassengerBoats } from '../landmarks/passenger-boats.js';
import { byBooms } from '../bridges/dock-booms.js';
import { BERTHS as BY_HOUSEBOATS, byHouseboats } from '../landmarks/ringon-houseboats.js';
import { byPlanks } from '../bridges/plank-shore.js';
import { KERB, pillarQuay } from '../bridges/pillar-quays.js';
import { noBerth } from '../bridges/slipway.js';
import { byShips } from '../landmarks/eriksberg-ships.js';
import { byGullbergShips } from '../landmarks/gullberg-ships.js';
import { wildShore } from '../bridges/frihamnen-shore.js';
import { hull as ferry, glass, gangway, gate } from '../ferries/model.js';
import { placeGates } from '../ferries/gates.js';

const TOUR_LEN = 15, FERRY_LEN = 30; // keep in sync with build_boats.py
const QUAY = 0.35; // m, the granite edge of a quay above the street, as COPING in bridges.js
const SEE = { tour: 1400, ferry: 1800 }; // m, beyond this a boat is a few pixels in the fog
const FURTHER = CLEAR / 1600; // all distances here are for the haze of Standard
const COVERS = ['#1f3354', '#1b2638', '#7c8082', '#d5d5d0', '#28426b', '#53585b', '#1f3354']; // boat covers
const HULL_TINTS = ['#f4f2ec', '#f4f2ec', '#e9e4d6', '#28435e', '#8f2f2a', '#2f5a4a', '#d8b24a', '#5b7f96'];
const OLD_TINTS = ['#6f3f22', '#f1eee4', '#f1eee4', '#2c4a63', '#3c5a48', '#7a4a2a', '#e9e4d6']; // varnished oak, white, blue, green
/** What lies at the quays, in the order of MOORED in build_boats.py: model, length, beam and freeboard, how much it rocks, how far it is seen. */
const KINDS = [
  { build: rowingBoat, size: [4.2, 1.6, 0.45], rock: 1.6, see: 500 },
  { build: motorBoat, size: [7, 2.5, 0.85], rock: 1.3, see: 900 },
  { build: yacht, size: [10, 3.2, 1], rock: 1, see: 1300 },
  { build: tug, size: [18, 5.4, 1.35], rock: 0.4, see: 1500 },
  { build: fishingBoat, size: [12, 3.9, 1.25], rock: 0.6, see: 1300, tints: OLD_TINTS },
  { build: ketch, size: [15.5, 4.3, 1.35], rock: 0.5, see: 1500, tints: ['#f1eee4', '#f1eee4', '#2b3036', '#6f3f22'] },
];
/** Kind of a berth in the data: 0-3, plus 4 with the quay to starboard, plus 8 for the kinds from 4 on. */
const kindOf = (type) => (type & 3) + ((type >> 3) << 2);

export default {
  name: 'boats',
  order: 60,
  async init(ctx) {
    const { THREE, scene } = ctx;
    const level = waterLevel(ctx);
    const time = { value: 0 }, night = ctx.sky?.uniforms.night ?? { value: 0 };
    const group = new THREE.Group();
    group.name = 'boats';
    scene.add(group);
    const dummy = new THREE.Object3D();

    // ---------- moored: static instances, rocked by the vertex shader
    const m = data.moored, colour = new THREE.Color(), WHITE = new THREE.Color('#ffffff'), ropes = [], posts = [];
    const moatSide = ctx.bridges?.moatSide ?? (() => undefined);
    const moored = KINDS.map(({ build, size: [len, beam, top], rock, see, tints = HULL_TINTS }, k) => {
      const at = [];
      for (let i = 0; i < m.length; i += 4) if (kindOf(m[i]) === k && !atTourBoats(m[i + 1] / 10, -m[i + 2] / 10) && moatSide(m[i + 1] / 10, -m[i + 2] / 10) !== 'bank' && !byBooms(m[i + 1] / 10, -m[i + 2] / 10) && !byHouseboats(m[i + 1] / 10, -m[i + 2] / 10) && !byPassengerBoats(m[i + 1] / 10, -m[i + 2] / 10) && !byPlanks(m[i + 1] / 10, -m[i + 2] / 10, 9) && !noBerth(m[i + 1] / 10, -m[i + 2] / 10) && !byShips(m[i + 1] / 10, -m[i + 2] / 10) && !byGullbergShips(m[i + 1] / 10, -m[i + 2] / 10) && !wildShore(m[i + 1] / 10, -m[i + 2] / 10)) at.push(i); // nobody moors where the parks slope down to the moat
      const mesh = instances(build(THREE), boatMaterial(THREE, time, night, rock), at.length); // no shadows: barely visible, and they double the cost
      const boats = at.map((i) => {
        dummy.position.set(m[i + 1] / 10, level, -m[i + 2] / 10);
        dummy.rotation.y = Math.PI - m[i + 3] / 100;
        dummy.updateMatrix();
        const boat = { matrix: dummy.matrix.clone(), x: dummy.position.x, z: dummy.position.z, tint: new THREE.Color(tints[(i * 7 + k * 3 + (i >> 4)) % tints.length]) };
        // Lines ashore: modelled towards +x (port, as the bow is +z), turned round when the quay is to starboard. They leave the
        // gunwale, from inside the hull as the bow is narrow (x 0, y 0 in the model), and end (x 1, y 0) at a bollard 0.35 m in from the edge, which lies 0.6 m from the hull.
        if (m[i] & 4) dummy.rotation.y += Math.PI;
        dummy.updateMatrix();
        const a = dummy.matrix.elements, from = beam * 0.2, to = beam / 2 + 0.95;
        const px = boat.x + to * a[0], pz = boat.z + to * a[2], pier = ctx.bridges?.pierAt?.(px, pz) ?? null; // a pier has no granite edge
        const shore = pier ?? Math.max(level + 0.2, ctx.heightAt(px + 0.3 * a[0], pz + 0.3 * a[2]) + (moatSide(px, pz) === 'wall' ? SLABS : onNewEdge(px - 0.35 * a[0], pz - 0.35 * a[2]) ? 0.01 : pillarQuay(px - 0.35 * a[0], pz - 0.35 * a[2], 1.5) ? KERB : QUAY)); // Packhuskajen's edge lies flush, that by Lindholmen's dock is low
        for (const end of [-1, 1]) {
          const ox = end * len * 0.51 * a[8], oz = end * len * 0.51 * a[10];
          posts.push({ matrix: new THREE.Matrix4().makeTranslation(px + ox, shore, pz + oz), x: px, z: pz, tint: WHITE });
        }
        const rope = new THREE.Matrix4().makeBasis(
          new THREE.Vector3((to - from) * a[0], shore + 0.26 - level - top, (to - from) * a[2]), new THREE.Vector3(0, 1, 0), new THREE.Vector3(a[8] * len / 2, 0, a[10] * len / 2));
        ropes.push({ matrix: rope.setPosition(boat.x + from * a[0], level + top, boat.z + from * a[2]), x: boat.x, z: boat.z, tint: WHITE });
        return boat;
      });
      return { mesh, boats, see };
    });
    // The motor boats between the booms of Sannegårdshamnen (../bridges/pontoons.js), bow to the pontoon, those by Feskekörka and two between the houseboats on Ringön.
    const berths = [...(ctx.bridges?.berths ?? []), ...CANAL_BOATS, ...BY_HOUSEBOATS];
    [coveredBoat, windscreenBoat, cabinBoat].forEach((build, k) => {
      const here = berths.filter((b) => b.kind === k);
      if (!here.length) return;
      const boats = here.map((b) => {
        dummy.position.set(b.x, level, b.z);
        dummy.rotation.y = b.heading;
        dummy.updateMatrix();
        return { matrix: dummy.matrix.clone(), x: b.x, z: b.z, tint: new THREE.Color(COVERS[Math.floor(b.tone * COVERS.length)]) };
      });
      moored.push({ mesh: instances(build(THREE), boatMaterial(THREE, time, night, 0.8, { lit: 0.08 }), boats.length), boats, see: 700 });
    });
    moored.push({ mesh: instances(mooringLines(THREE), boatMaterial(THREE, time, night, 0), ropes.length), boats: ropes, see: 120 });
    moored.push({ mesh: instances(bollard(THREE), boatMaterial(THREE, time, night, 0), posts.length), boats: posts, see: 120 });
    /** Submit only the moored boats in view. */
    function pickMoored() {
      for (const { mesh, boats, see } of moored) {
        let n = 0;
        for (const b of boats) if (inView(b, see)) { mesh.setMatrixAt(n, b.matrix); mesh.setColorAt(n++, b.tint); }
        mesh.count = n;
        mesh.visible = n > 0;
        if (n) mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
      }
    }
    const frustum = new THREE.Frustum(), viewProj = new THREE.Matrix4(), ball = new THREE.Sphere();
    function aim() {
      const { camera } = ctx;
      camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(viewProj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    }
    function inView(b, see) {
      const p = ctx.camera.position, r = Math.min(see * FURTHER, scene.fog?.far ?? Infinity); // their light on the water has no fog of its own
      if ((b.x - p.x) ** 2 + (b.z - p.z) ** 2 + p.y ** 2 > r * r) return false;
      ball.center.set(b.x, level + 3, b.z);
      ball.radius = 30; // boat plus wake, and some slack as the camera may still move this frame
      return frustum.intersectsSphere(ball);
    }
    function instances(geo, mat, n) {
      const mesh = new THREE.InstancedMesh(geo, mat, n);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.setColorAt(0, colour.set('#ffffff'));
      mesh.frustumCulled = false; // picked per boat in inView
      group.add(mesh);
      return mesh;
    }

    // ---------- moving
    const loop = polyline(data.loop.p, true), lap = data.period * data.lapPeriods;
    const nTours = data.loop.boats, nFerries = data.ferries.length;
    const ferries = data.ferries.map((f) => ({ ...f, line: polyline(f.p, false) }));
    const hide = new THREE.InstancedBufferAttribute(new Float32Array(nTours * 4), 4).setUsage(THREE.DynamicDrawUsage);
    const tourGeo = tourBoat(THREE).setAttribute('aHide', hide);
    const tours = instances(tourGeo, boatMaterial(THREE, time, night, 0.5, { cut: true, lit: 1 }), nTours);
    const ferryMesh = instances(ferry(kit(THREE)), boatMaterial(THREE, time, night, 0.15, { lit: 1 }), nFerries);
    const panes = instances(glass(kit(THREE)), Object.assign(boatMaterial(THREE, time, night, 0.15, { lit: 1 }), { transparent: true, opacity: 0.24, depthWrite: false }), nFerries);
    panes.instanceMatrix = ferryMesh.instanceMatrix; // the same places
    const ramps = instances(gangway(kit(THREE)), boatMaterial(THREE, time, night, 0), nFerries * 2), leaves = instances(gate(kit(THREE)), boatMaterial(THREE, time, night, 0), nFerries * 4);
    const wakes = instances(wakeGeometry(THREE), new THREE.MeshBasicMaterial({
      vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    }), nTours + nFerries);
    // After dark: lamplight spilling onto the water around the moving boats.
    const glow = instances(glowGeometry(THREE), new THREE.MeshBasicMaterial({
      vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
    }), nTours + nFerries);
    ferryMesh.castShadow = ferryMesh.receiveShadow = true; // tours lie flat on the water, and their shadow would show on the bridges hiding them
    const tourTints = ['#f4f2ec', '#b5432f', '#2f5a7a'].map((c) => new THREE.Color(c));
    for (let i = 0; i < nFerries; i++) ferryMesh.setColorAt(i, colour.set('#1f5f8f'));
    for (let i = 1; i < nTours + nFerries; i++) wakes.setColorAt(i, colour.set('#ffffff'));

    /** Live positions for other features: {kind, x, z, heading, speed}. */
    const list = [];
    for (let i = 0; i < nTours; i++) list.push({ kind: 'tour', x: 0, z: 0, heading: 0, speed: loop.length / lap });
    for (let i = 0; i < nFerries; i++) list.push({ kind: 'ferry', x: 0, z: 0, heading: 0, speed: 0, at: null, to: 0, left: 0, since: 0 });
    // For who goes aboard (ferry-ride.js). at: 0 or 1, the end of its line where a ferry lies, or null under way; to: the end it sails to, under way; left: s until it leaves, or arrives; since: s it has been lying there.
    ctx.boats = { moving: list, level, ferries: list.slice(nTours), berths: [], period: data.period, dwells: ferries.map((f) => f.dwell), stages: ferries.map((f) => f.stages), time, update,
      /** Where ferry i lies at that end of its line. */
      berthed(i, end) { const { line } = ferries[i], b = { x: 0, z: 0, heading: 0 }, m = FERRY_LEN * 0.35; pose(line, end ? line.length - m : m, FERRY_LEN, b); return b; } };

    function place(mesh, i, b, wakeIndex, len, beam) {
      dummy.scale.set(1, 1, 1);
      dummy.position.set(b.x, level, b.z);
      dummy.rotation.y = b.heading;
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      // Wake: starts at the stern, longer the faster we go. Ferries run both ways, so it follows the speed's sign.
      const dir = b.speed < 0 ? -1 : 1, v = Math.abs(b.speed);
      dummy.position.set(b.x - dir * Math.sin(b.heading) * len * 0.3, level + 0.03, b.z - dir * Math.cos(b.heading) * len * 0.3);
      dummy.rotation.y = b.heading + (dir < 0 ? Math.PI : 0);
      dummy.scale.set(beam * (1 + v * 0.12), 1, Math.max(0.01, v * 5.5));
      dummy.updateMatrix();
      wakes.setMatrixAt(wakeIndex, dummy.matrix);
      if (night.value > 0) {
        dummy.position.set(b.x, level + 0.04, b.z);
        dummy.scale.set(beam * 1.7, 1, len * 0.85);
        dummy.updateMatrix();
        glow.setMatrixAt(wakeIndex, dummy.matrix);
      }
    }

    const under = data.loop.under, a = [0, 0], c = [0, 0];
    function pose(line, s, len, b) { // bow and stern both ride on the path
      line.at(s - len * 0.35, a); line.at(s + len * 0.35, c);
      b.x = (a[0] + c[0]) / 2; b.z = (a[1] + c[1]) / 2;
      b.heading = Math.atan2(c[0] - a[0], c[1] - a[1]);
    }

    function update(dt) {
      const t = (time.value += dt);
      aim();
      pickMoored();
      let shownTours = 0, shownFerries = 0, w = 0;
      for (let i = 0; i < nTours; i++) {
        const s = ((t / lap + i / nTours + data.loop.phase) % 1) * loop.length;
        pose(loop, s, TOUR_LEN, list[i]);
        if (!inView(list[i], SEE.tour)) continue;
        const n = shownTours++;
        tours.setColorAt(n, tourTints[i % 3]);
        place(tours, n, list[i], w++, TOUR_LEN, 3.6);
        // City bridges lie almost at water level, so cut away whatever part of the boat is beneath one.
        let k = 0;
        for (let u = 0; u < under.length && k < 2; u++) {
          const from = under[u][0] - s, to = under[u][1] - s;
          if (to > -TOUR_LEN / 2 && from < TOUR_LEN / 2) { hide.array[4 * n + 2 * k] = from; hide.array[4 * n + 2 * k++ + 1] = to; }
        }
        for (; k < 2; k++) hide.array[4 * n + 2 * k] = hide.array[4 * n + 2 * k + 1] = 1e3;
      }
      ferries.forEach((f, i) => {
        const b = list[nTours + i], half = data.period / 2, u = (t + f.offset) % data.period;
        const back = u >= half, run = half - f.dwell, e = 0.12, v = 1 / (1 - e);
        const k = Math.min(Math.max(((u % half) - f.dwell / 2) / run, 0), 1);
        const d = k < e ? (v * k * k) / (2 * e) : k > 1 - e ? 1 - (v * (1 - k) ** 2) / (2 * e) : v * (k - e / 2);
        const margin = FERRY_LEN * 0.35, dist = f.line.length - 2 * margin;
        pose(f.line, margin + dist * (back ? 1 - d : d), FERRY_LEN, b);
        const into = u % half, wait = f.dwell / 2; // half of the time at the pontoon lies before the turn of its clock, half after it
        b.to = back ? 0 : 1;
        if (into < wait) { b.at = +back; b.left = wait - into; }
        else if (into > half - wait) { b.at = +!back; b.left = half - into + wait; }
        else { b.at = null; b.left = half - wait - into; }
        b.since = f.dwell - b.left;
        b.speed = ((back ? -1 : 1) * dist / run) * v * Math.min(1, k / e, (1 - k) / e);
        if (!inView(b, SEE.ferry)) return;
        placeGates(dummy, ramps, leaves, shownFerries, b, level, ctx.boats.berths, i);
        place(ferryMesh, shownFerries++, b, w++, FERRY_LEN, 8);
      });
      tours.count = shownTours; ferryMesh.count = shownFerries; wakes.count = w;
      panes.count = shownFerries; ramps.count = shownFerries * 2; leaves.count = shownFerries * 4;
      for (const m of [panes, ramps, leaves]) { m.visible = shownFerries > 0; m.instanceMatrix.needsUpdate = true; }
      tours.visible = shownTours > 0; ferryMesh.visible = shownFerries > 0; wakes.visible = w > 0;
      glow.count = w; glow.visible = w > 0 && night.value > 0; glow.material.opacity = 0.4 * night.value;
      if (glow.visible) glow.instanceMatrix.needsUpdate = true;
      tours.instanceColor.needsUpdate = tours.instanceMatrix.needsUpdate = ferryMesh.instanceMatrix.needsUpdate = wakes.instanceMatrix.needsUpdate = hide.needsUpdate = true;
    }
    update(0);
    ctx.onUpdate(update);
    ctx.stats.boats = { moored: m.length / 4, tours: nTours, ferries: nFerries };
  },
};

/** Height of the river surface, wherever the water/terrain features put it. */
function waterLevel(ctx) {
  const p = ctx.water?.mesh?.geometry?.attributes.position;
  const ys = [];
  if (p) for (let i = 0; i < p.count; i += 3) if (Math.abs(p.getX(i)) < 1000 && Math.abs(p.getZ(i)) < 800) ys.push(p.getY(i));
  return ys.length ? ys.sort((q, r) => q - r)[ys.length >> 1] + (ctx.water.mesh.position.y || 0) : 0.05;
}

/** Decimetre [x, north, ...] to an arc-length sampler in world metres. */
function polyline(flat, closed) {
  const n = flat.length / 2, count = closed ? n + 1 : n;
  const x = new Float64Array(count), z = new Float64Array(count), s = new Float64Array(count);
  for (let i = 0; i < count; i++) {
    x[i] = flat[2 * (i % n)] / 10; z[i] = -flat[2 * (i % n) + 1] / 10;
    if (i) s[i] = s[i - 1] + Math.hypot(x[i] - x[i - 1], z[i] - z[i - 1]);
  }
  const length = s[count - 1];
  return {
    length,
    at(d, out) {
      d = closed ? ((d % length) + length) % length : Math.min(Math.max(d, 0), length);
      let lo = 0, hi = count - 1;
      while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (s[mid] <= d) lo = mid; else hi = mid; }
      const k = (d - s[lo]) / (s[hi] - s[lo]);
      out[0] = x[lo] + (x[hi] - x[lo]) * k; out[1] = z[lo] + (z[hi] - z[lo]) * k;
    },
  };
}

/**
 * Lambert with vertex colours, and the hull rocks gently. aTint says what a vertex is: 0 plain, 1 painted in the
 * instance colour, 2 window (lit warm at night), 3 lamp (shines in its own colour at night), 4 indoors, under such lamps (a little, and by day
 * the ceiling gets light from the floor), 5 a lamp that is also on by day.
 * `lit` is the share of boats with somebody aboard after dark.
 */
export function boatMaterial(THREE, time, night, rock, { cut = false, lit = 0.3 } = {}) {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = time;
    sh.uniforms.uRock = { value: rock };
    sh.uniforms.uCut = { value: cut };
    sh.uniforms.uNight = night;
    sh.uniforms.uLit = { value: lit };
    sh.vertexShader = `uniform float uTime, uRock, uNight, uLit; attribute float aTint; varying vec3 vGlow;
      attribute vec4 aHide; varying vec4 vHide; varying float vAlong;
      ${sh.vertexShader}`
      .replace('#include <color_vertex>', `#include <color_vertex>
      vColor.rgb = color.rgb * mix(vec3(1.0), instanceColor.rgb, aTint < 1.5 ? aTint : 0.0);
      float aboard = step(fract(dot(instanceMatrix[3].xz, vec2(0.137, 0.291))), uLit);
      vGlow = aTint < 1.5 ? vec3(0.0) : uNight * aboard * (aTint < 2.5 ? vec3(1.0, 0.62, 0.26) : color.rgb * (aTint < 3.5 || aTint > 4.5 ? vec3(1.3) : vec3(0.4, 0.33, 0.24)));
      if (aTint > 3.5) vGlow += (1.0 - uNight) * color.rgb * (aTint > 4.5 ? 0.7 : 0.32 * max(0.0, -normal.y));`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vHide = aHide; vAlong = position.z;
      float phase = instanceMatrix[3].x * 0.31 + instanceMatrix[3].z * 0.23;
      float roll = sin(uTime * 1.1 + phase) * 0.025 * uRock;
      transformed.xy += vec2(-position.y, position.x) * roll;
      transformed.y += sin(uTime * 0.8 + phase * 1.7) * 0.04 * uRock;`);
    sh.fragmentShader = `uniform bool uCut; varying vec3 vGlow; varying vec4 vHide; varying float vAlong;\n${sh.fragmentShader}`
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      if (uCut && ((vAlong > vHide.x && vAlong < vHide.y) || (vAlong > vHide.z && vAlong < vHide.w))) discard;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vGlow;');
  };
  mat.customProgramCacheKey = () => 'boat';
  return mat;
}

/** Foam behind a boat: 1 wide at the stern, spreading over unit length, fading out. */
function wakeGeometry(THREE) {
  const g = new THREE.BufferGeometry(), pos = [], col = [];
  const rows = [[0, 0.5, 0.55], [0.25, 0.75, 0.35], [0.6, 1.05, 0.14], [1, 1.35, 0]];
  const V = ([z, w, al], side) => { pos.push(side * w, 0, -z); col.push(0.86, 0.93, 0.96, side ? 0 : al); };
  for (let i = 0; i < rows.length - 1; i++) {
    const p = rows[i], q = rows[i + 1];
    V(p, -1); V(p, 0); V(q, -1); V(q, -1); V(p, 0); V(q, 0);
    V(p, 0); V(p, 1); V(q, 0); V(q, 0); V(p, 1); V(q, 1);
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  return g;
}

/** Flat disc of warm light, unit radius, fading to nothing at the rim. */
function glowGeometry(THREE) {
  const g = new THREE.RingGeometry(0, 1, 20, 5).rotateX(-Math.PI / 2), p = g.attributes.position;
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const k = Math.max(0, 1 - Math.hypot(p.getX(i), p.getZ(i))) ** 2; // black adds no light
    col.set([k, 0.5 * k, 0.16 * k], 3 * i);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

// ---------- low-poly models. Bow towards +z, waterline at y = 0, metres.

export function kit(THREE) {
  const parts = [], c = new THREE.Color();
  function add(g, hex, tint = 0) {
    g = g.index ? g.toNonIndexed() : g;
    g.deleteAttribute('uv');
    if (!g.attributes.normal) g.computeVertexNormals();
    const n = g.attributes.position.count, col = new Float32Array(n * 3);
    c.set(hex);
    for (let i = 0; i < n; i++) c.toArray(col, 3 * i);
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('aTint', new THREE.BufferAttribute(new Float32Array(n).fill(tint), 1));
    parts.push(g);
  }
  return {
    box: (w, h, d, x, y, z, hex, tint) => add(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), hex, tint),
    pole: (r, a, b, hex) => { // cylinder from a to b
      const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p);
      const g = new THREE.CylinderGeometry(r, r, d.length(), 5, 1, true);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
      add(g.translate(...p.add(q).multiplyScalar(0.5).toArray()), hex);
    },
    /** A flat piece with these corners, one after the other, counterclockwise from the side one sees. */
    quad: (a, b, c4, d, hex, tint) => add(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c4, ...a, ...c4, ...d], 3)), hex, tint),
    person: (x, y, z, hex, skin, hair) => {
      add(new THREE.BoxGeometry(0.4, 0.52, 0.26).translate(x, y + 0.26, z), hex);
      add(new THREE.IcosahedronGeometry(0.13, 0).translate(x, y + 0.66, z), skin);
      add(new THREE.BoxGeometry(0.2, 0.08, 0.2).translate(x, y + 0.77, z - 0.02), hair);
    },
    /** Hull from stations [z, halfWidth, topY]: flared sides, bottom paint up to `bottom` [y, colour], coloured band at the gunwale, deck at `deck` (y or null = top). */
    hull: (st, { below = 0.4, flare = 0.78, band = '#ffffff', deck = null, deckHex = '#b08a5a', tint = 1, bottom = null }) => {
      const side = [], rim = [], floor = [], paint = [];
      const quad = (o, a, b, p, q) => o.push(...a, ...b, ...p, ...p, ...b, ...q);
      for (let i = 0; i < st.length - 1; i++) for (const s of [-1, 1]) {
        const [z0, w0, y0] = st[i], [z1, w1, y1] = st[i + 1];
        const lo = (z, w) => [s * w * flare, -below, z], mid = (z, w, y) => [s * w * 0.97, y * 0.72, z], hi = (z, w, y) => [s * w, y, z];
        const Q = (o, a, b, p, q) => (s > 0 ? quad(o, b, a, q, p) : quad(o, a, b, p, q)); // keep normals outward
        const line = (z, w, y) => { // where the bottom paint ends, on the same plank
          const p = lo(z, w), q = mid(z, w, y), u = (bottom[0] - p[1]) / (q[1] - p[1]);
          return p.map((v, n) => v + (q[n] - v) * u);
        };
        if (bottom) Q(paint, lo(z0, w0), lo(z1, w1), line(z0, w0, y0), line(z1, w1, y1));
        const from = bottom ? [line(z0, w0, y0), line(z1, w1, y1)] : [lo(z0, w0), lo(z1, w1)];
        Q(side, ...from, mid(z0, w0, y0), mid(z1, w1, y1));
        Q(rim, mid(z0, w0, y0), mid(z1, w1, y1), hi(z0, w0, y0), hi(z1, w1, y1));
        const d0 = deck ?? y0 - 0.02, d1 = deck ?? y1 - 0.02;
        const inside = (w, y, d) => s * Math.max(0, w * (flare + (0.97 - flare) * Math.min(1, (d + below) / (0.72 * y + below))) - 0.03);
        Q(floor, [inside(w0, y0, d0), d0, z0], [inside(w1, y1, d1), d1, z1], [0, d0, z0], [0, d1, z1]);
      }
      for (const [z, w, y] of [st[0], st[st.length - 1]]) if (w > 0.05) // transom(s)
        for (const s of z < 0 ? [1] : [-1]) quad(side, [-s * w * flare, -below, z], [-s * w, y, z], [s * w * flare, -below, z], [s * w, y, z]);
      for (const [o, hex, t] of [[side, '#ffffff', tint], [rim, band, 0], [floor, deckHex, 0], [paint, bottom?.[1], 0]]) {
        if (!o.length) continue;
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(o, 3));
        g.computeVertexNormals();
        add(g, hex, t);
      }
    },
    /** A cover of cloth over hoops: stations [z, halfWidth, y at its edge, height]. */
    cover: (st, hex, tint = 0) => {
      const o = [], N = 8, P = ([z, w, y, h], i) => { const a = (Math.PI * i) / N, c = Math.cos(a), t = Math.sin(a); return [w * Math.sign(c) * Math.abs(c) ** 0.45, y + h * t ** 0.6, z]; };
      const quad = (a, b, p, q) => o.push(...a, ...b, ...p, ...p, ...b, ...q);
      for (let j = 0; j < st.length - 1; j++) for (let i = 0; i < N; i++) quad(P(st[j], i), P(st[j], i + 1), P(st[j + 1], i), P(st[j + 1], i + 1));
      for (const [e, turn] of [[st[0], 1], [st[st.length - 1], 0]]) for (let i = 0; i < N; i++) { const a = P(e, i), b = P(e, i + 1), m = [0, e[2], e[0]]; o.push(...m, ...(turn ? b : a), ...(turn ? a : b)); }
      const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(o, 3));
      g.computeVertexNormals();
      add(g, hex, tint);
    },
    done: () => mergeGeometries(parts),
  };
}

function tourBoat(THREE) {
  const k = kit(THREE);
  // Long, flat and open: nobody sits higher than the canal bridges allow.
  k.hull([[-7.5, 1.45, 0.62], [-5, 1.75, 0.58], [2, 1.8, 0.58], [5, 1.5, 0.66], [6.7, 0.8, 0.78], [7.5, 0.05, 0.85]], { deck: 0.08, band: '#e8e2d2', deckHex: '#8a6a45' });
  k.box(2.0, 0.5, 1.2, 0, 0.1, 5.2, '#e8e2d2'); // foredeck locker
  const coats = ['#c0392b', '#2e5e8c', '#e0b43c', '#4d7a52', '#8c5a86', '#d9d4c7', '#37424d', '#d9763a'];
  const skins = ['#e8bd9b', '#c98f68', '#8a5a3c', '#f0cdb0'], hairs = ['#3a2a1e', '#a9814d', '#1d1a18', '#8c8a86'];
  let n = 3;
  for (let r = 0; r < 9; r++) {
    const z = 3.7 - r * 1.1;
    k.box(2.9, 0.08, 0.42, 0, 0.36, z, '#a8794a');
    k.box(2.9, 0.34, 0.06, 0, 0.44, z - 0.24, '#a8794a');
    for (const x of [-1.05, -0.38, 0.38, 1.05]) {
      n = (n * 73 + 41) % 1009;
      if (n % 5) k.person(x, 0.42, z, coats[n % 8], skins[(n >> 3) % 4], hairs[(n >> 5) % 4]);
    }
  }
  k.box(0.8, 0.55, 0.5, 0.5, 0.1, -6.35, '#37424d'); // helm
  k.person(0.4, 0.45, -6.9, '#1f3a55', skins[0], '#f4f2ec');
  k.pole(0.02, [0, 0.6, -7.4], [0, 1.25, -7.6], '#d9d4c7');
  k.box(0.13, 0.13, 0.13, 0, 1.22, -7.6, '#fff4dc', 3); // stern light; red to port (+x), green to starboard
  k.box(0.12, 0.12, 0.2, 0.75, 0.72, 6.3, '#ff2a1c', 3); k.box(0.12, 0.12, 0.2, -0.75, 0.72, 6.3, '#17d04a', 3);
  for (const s of [-1, 1]) for (let z = -5; z < 4; z += 1.1) k.box(0.07, 0.07, 0.14, s * 1.62, 0.55, z, '#ffd38a', 3); // lamps along the gunwale
  return k.done();
}

/** Bow and stern line from the gunwale (x 0) to the bollards (x 1), bent over the edge of the quay, for a boat of unit half-length. */
function mooringLines(THREE) {
  const k = kit(THREE);
  for (const e of [-1, 1]) {
    const mid = [0.66, 0.1, e * 0.92]; // over the edge of the quay
    k.pole(0.018, [0, 0, e * 0.72], mid, '#d8cba6'); k.pole(0.018, mid, [1, 0, e * 1.02], '#d8cba6');
  }
  return k.done();
}

/** Cast-iron bollard with a turn of rope round it. */
function bollard(THREE) {
  const k = kit(THREE);
  k.pole(0.09, [0, -QUAY - 0.1, 0], [0, 0.36, 0], '#2b2f33');
  k.box(0.24, 0.07, 0.24, 0, 0.34, 0, '#2b2f33');
  k.pole(0.115, [0, 0.21, 0], [0, 0.31, 0], '#d8cba6');
  return k.done();
}

function rowingBoat(THREE) {
  const k = kit(THREE);
  k.hull([[-2.1, 0.5, 0.5], [-1, 0.75, 0.42], [0.6, 0.78, 0.42], [1.6, 0.4, 0.52], [2.1, 0.04, 0.6]], { below: 0.2, deck: 0.05, band: '#8a5f36', deckHex: '#a8794a' });
  for (const z of [-1.4, -0.2, 0.9]) k.box(1.2, 0.05, 0.28, 0, 0.27, z, '#c79a64');
  for (const s of [-1, 1]) k.pole(0.03, [s * 0.35, 0.36, -1.6], [s * 0.3, 0.4, 1.0], '#d9b98a');
  return k.done();
}

function motorBoat(THREE) {
  const k = kit(THREE);
  k.hull([[-3.4, 1.1, 0.8], [-1, 1.24, 0.82], [1.2, 1.15, 0.92], [2.6, 0.7, 1.05], [3.5, 0.05, 1.15]], { band: '#f4f2ec', deckHex: '#ddd6c6' });
  k.box(1.7, 0.4, 2.0, 0, 0.82, 1.0, '#f4f2ec');
  k.box(1.75, 0.5, 0.08, 0, 1.2, 0.05, '#3a5160');
  for (const s of [-1, 1]) k.box(0.06, 0.4, 0.9, s * 0.86, 1.18, -0.4, '#3a5160');
  k.box(1.7, 0.35, 0.5, 0, 0.8, -2.5, '#8d3b34');
  for (const s of [-1, 1]) k.box(0.5, 0.55, 0.5, s * 0.45, 0.8, -0.7, '#8d3b34');
  k.box(0.4, 0.75, 0.5, 0, 0.45, -3.5, '#23282c'); // outboard
  return k.done();
}

/** Hull of the small motor boats: 6.2 m, white, a dark stripe, bathing platform, ladder and outboard. */
function smallHull(k, stripe) {
  k.hull([[-2.75, 1.02, 0.78], [-1, 1.14, 0.82], [0.8, 1.08, 0.92], [2, 0.78, 1.04], [2.75, 0.36, 1.13], [3.1, 0.04, 1.18]], { band: '#f3f2ee', deckHex: '#e2dfd6', tint: 0 });
  for (const s of [-1, 1]) k.box(0.03, 0.1, 2.6, s * 1.09, 0.42, -1.2, stripe);
  k.box(1.7, 0.07, 0.5, 0, 0.26, -2.95, '#e6e4dd');
  k.box(0.36, 0.5, 0.42, 0, 0.62, -3.02, '#1d2125'); k.box(0.2, 0.7, 0.24, 0, -0.1, -3.02, '#2a2f34');
  for (const x of [0.5, 0.72]) k.pole(0.015, [x, 0.75, -3.1], [x, -0.1, -3.2], '#c9ced0');
  // Pulpit round the bow.
  for (const s of [-1, 1]) { k.pole(0.018, [s * 0.82, 1.42, 1.7], [s * 0.1, 1.55, 3.02], '#c9ced0'); k.pole(0.018, [s * 0.82, 1.0, 1.75], [s * 0.82, 1.42, 1.7], '#c9ced0'); k.pole(0.018, [s * 0.38, 1.1, 2.6], [s * 0.38, 1.5, 2.5], '#c9ced0'); }
  k.pole(0.018, [-0.1, 1.55, 3.02], [0.1, 1.55, 3.02], '#c9ced0');
}

function coveredBoat(THREE) {
  const k = kit(THREE);
  smallHull(k, '#27364a');
  k.cover([[-2.7, 0.98, 0.78, 0.55], [-2.3, 1.06, 0.8, 1.0], [-0.9, 1.1, 0.82, 1.12], [0.2, 1.06, 0.88, 0.95], [0.95, 0.96, 0.94, 0.12]], '#ffffff', 1);
  return k.done();
}

function windscreenBoat(THREE) {
  const k = kit(THREE);
  smallHull(k, '#7c2c2a');
  k.cover([[-2.6, 0.95, 0.76, 0.24], [-1.4, 1.06, 0.8, 0.42], [-0.1, 1.06, 0.84, 0.48], [0.25, 1.02, 0.88, 0.4]], '#ffffff', 1);
  k.cover([[0.25, 0.98, 0.9, 0.52], [0.95, 0.8, 0.96, 0.08]], '#33444d');
  k.cover([[0.9, 0.85, 0.94, 0.14], [2.2, 0.45, 1.04, 0.08]], '#f3f2ee');
  return k.done();
}

function cabinBoat(THREE) {
  const k = kit(THREE);
  smallHull(k, '#23457f');
  k.cover([[0.6, 0.9, 0.9, 0.38], [2.1, 0.5, 1.02, 0.18]], '#f3f2ee');
  k.box(1.86, 0.46, 1.9, 0, 0.8, -0.3, '#f3f2ee');
  k.box(1.78, 0.56, 1.82, 0, 1.26, -0.3, '#2a3b47', 2);
  for (const s of [-1, 1]) for (const z of [-1.22, -0.35, 0.62]) k.box(0.06, 0.56, 0.08, s * 0.88, 1.26, z, '#f3f2ee');
  k.box(2, 0.09, 2.3, 0, 1.82, -0.4, '#f6f5f1');
  k.pole(0.02, [0, 1.9, -1], [0, 2.7, -1.15], '#c9ced0');
  k.cover([[-2.65, 0.92, 0.76, 0.3], [-1.3, 1.0, 0.8, 0.9]], '#ffffff', 1);
  return k.done();
}

function yacht(THREE) {
  const k = kit(THREE);
  k.hull([[-5, 1.05, 1.0], [-2.5, 1.5, 0.95], [0.5, 1.6, 1.0], [3, 1.0, 1.15], [5, 0.04, 1.35]], { band: '#f4f2ec', deckHex: '#c2a071' });
  k.box(1.7, 0.45, 4, 0, 0.95, 0.4, '#f4f2ec');
  k.box(1.74, 0.16, 3, 0, 1.12, 0.4, '#2a3b47', 2);
  k.box(1.5, 0.1, 2, 0, 0.97, -3, '#6b4f35');
  k.pole(0.07, [0, 1, 0.9], [0, 13, 0.9], '#cfd4d6');
  k.pole(0.05, [0, 2.1, 0.9], [0, 2.0, -3.6], '#cfd4d6');
  k.pole(0.17, [0, 2.27, 0.7], [0, 2.15, -3.4], '#34506b'); // furled mainsail
  k.pole(0.09, [0, 1.5, 4.7], [0, 12.2, 1.0], '#e9e6dd');   // furled jib
  k.pole(0.015, [0, 12.9, 0.9], [0, 1, -4.9], '#8f979b');
  for (const s of [-1, 1]) { k.pole(0.015, [0, 12.5, 0.9], [s * 1.5, 1, 0.6], '#8f979b'); k.box(1.0, 0.05, 0.06, s * 0.5, 7, 0.9, '#cfd4d6'); }
  return k.done();
}

function tug(THREE) {
  const k = kit(THREE);
  k.hull([[-8.8, 1.9, 1.3], [-6, 2.5, 1.2], [1, 2.7, 1.35], [5.5, 2.0, 1.9], [8, 0.8, 2.4], [9, 0.05, 2.6]], { below: 0.8, band: '#23282c', deckHex: '#6b5545' });
  k.box(3.2, 2.1, 6, 0, 1.3, 0.5, '#efe9da');
  k.box(3.24, 0.6, 5, 0, 2.3, 0.5, '#2a3b47', 2);
  k.box(3.6, 0.15, 6.6, 0, 3.4, 0.5, '#8a5f36');
  k.box(2.6, 1.0, 2.4, 0, 3.55, 1.9, '#efe9da');
  k.box(2.64, 0.7, 2.44, 0, 4.4, 1.9, '#2a3b47');
  k.box(3.0, 0.15, 2.9, 0, 5.1, 1.9, '#efe9da');
  k.pole(0.45, [0, 3.5, -1.2], [0, 5.6, -1.35], '#b5432f');
  k.pole(0.46, [0, 5.2, -1.33], [0, 5.65, -1.36], '#23282c');
  k.pole(0.07, [0, 5.2, 1.4], [0, 8, 1.3], '#cfd4d6');
  k.box(0.9, 0.8, 0.9, 0, 1.25, -4.6, '#5a6066'); // winch
  for (const s of [-1, 1]) for (const z of [-5, -2.5, 0, 2.5]) k.box(0.25, 0.75, 0.75, s * 2.62, 0.35, z, '#1d2022');
  return k.done();
}

/** Old wooden fishing boat: high bow, round stern, the wheelhouse aft and two short masts of oiled wood. */
function fishingBoat(THREE) {
  const k = kit(THREE), WOOD = '#9a6233', WHITE = '#efebdf', ROPE = '#4a4a46';
  const st = [[-6, 0.5, 1.5], [-5.5, 1.15, 1.42], [-4.2, 1.7, 1.28], [-1.5, 1.95, 1.18], [1.5, 1.9, 1.28], [3.8, 1.4, 1.6], [5.2, 0.7, 1.95], [6, 0.06, 2.2]];
  k.hull(st, { below: 0.7, flare: 0.74, band: '#5b3a22', deck: 0.78, deckHex: '#8d7a62', bottom: [0.2, '#7c3324'] });
  for (const s of [-1, 1]) for (let i = 0; i < st.length - 1; i++) k.pole(0.055, [s * st[i][1], st[i][2], st[i][0]], [s * st[i + 1][1], st[i + 1][2], st[i + 1][0]], WOOD); // gunwale
  k.box(0.16, 0.9, 0.2, 0, 1.6, 5.95, WOOD); // stem post
  // Wheelhouse: boards up to the sill, five panes round the front, a door on each side, and the engine casing behind.
  k.box(1.9, 1.25, 2.1, 0, 0.78, -2.6, WHITE);
  k.box(1.84, 0.62, 2.04, 0, 2.03, -2.6, '#26343d', 2);
  for (const s of [-1, 1]) {
    for (const z of [-3.62, -2.95, -2.25, -1.58]) k.box(0.1, 0.62, 0.1, s * 0.91, 2.03, z, WHITE);
    k.box(0.03, 1.55, 0.6, s * 0.95, 0.95, -2.6, '#a4552a');
    k.box(0.04, 0.4, 0.36, s * 0.96, 1.98, -2.6, '#26343d');
  }
  for (const x of [-0.31, 0.31]) for (const z of [-1.57, -3.63]) k.box(0.09, 0.62, 0.06, x, 2.03, z, WHITE);
  k.box(2.2, 0.1, 2.5, 0, 2.65, -2.5, WOOD);
  k.box(1.5, 0.7, 1.3, 0, 0.78, -4.3, WHITE);
  k.box(1.6, 0.06, 1.4, 0, 1.48, -4.3, '#5d6b63');
  k.pole(0.11, [0.45, 1.5, -4.0], [0.45, 3.1, -4.05], '#3a3431');
  // Hatch, winch and a skylight in front of it.
  k.box(1.4, 0.38, 1.7, 0, 0.78, 0.4, WOOD);
  k.box(1.5, 0.07, 1.8, 0, 1.16, 0.4, '#56655c');
  k.pole(0.2, [-0.55, 1.12, 2.6], [0.55, 1.12, 2.6], '#4d5358');
  for (const s of [-1, 1]) k.box(0.1, 0.55, 0.45, s * 0.6, 0.78, 2.6, '#6d3a2c');
  k.box(0.9, 0.3, 0.8, 0, 0.78, 3.9, '#8c5a30');
  k.box(0.7, 0.32, 0.45, -0.8, 0.78, -0.95, '#3f6f8d'); // fish boxes
  k.box(0.7, 0.3, 0.45, -0.8, 1.1, -0.93, '#b9b3a2');
  // Rig.
  k.pole(0.09, [0, 0.8, 1.9], [0, 7.4, 1.75], WOOD);
  k.pole(0.07, [0, 1.4, -5.1], [0, 5.6, -5.25], WOOD);
  k.pole(0.06, [0, 2.95, 1.75], [0, 3.6, -1.9], WOOD);
  k.pole(0.12, [0, 3.1, 1.5], [0, 3.62, -1.4], '#7a3b2b'); // tanned sail on the boom
  k.pole(0.014, [0, 7.2, 1.75], [0, 2.4, 5.9], ROPE);
  k.pole(0.014, [0, 7.2, 1.75], [0, 5.4, -5.25], ROPE);
  for (const s of [-1, 1]) for (const z of [1.1, 2.1]) k.pole(0.014, [0, 6.6, 1.77], [s * 1.88, 1.3, z], ROPE);
  k.box(0.2, 0.2, 0.2, 0, 5.3, 1.95, '#fff4dc', 3);
  k.box(0.08, 0.5, 0.5, 0.98, 1.0, -3.35, '#d5552c'); // lifebuoy
  for (const s of [-1, 1]) for (const z of [-3.6, -0.9, 1.9]) k.box(0.2, 0.55, 0.55, s * 1.95, 0.45, z, '#1f2224'); // tyres
  return k.done();
}

/** Old two-master rebuilt to live aboard: bowsprit, long deckhouse, sails furled on their booms. */
function ketch(THREE) {
  const k = kit(THREE), WHITE = '#efece2', SPAR = '#d9cfb8', ROPE = '#50514e';
  const st = [[-7.2, 1.0, 1.6], [-6, 1.6, 1.45], [-3.5, 2.05, 1.3], [0, 2.15, 1.27], [3, 1.85, 1.42], [5.4, 1.05, 1.75], [7.2, 0.06, 2.15]];
  k.hull(st, { below: 0.8, flare: 0.76, band: '#33383b', deck: 1.0, deckHex: '#a58a64', bottom: [0.22, '#6f2f24'] });
  for (const s of [-1, 1]) for (let i = 0; i < st.length - 1; i++) {
    const [z0, w0, y0] = st[i], [z1, w1, y1] = st[i + 1];
    k.pole(0.06, [s * w0, y0, z0], [s * w1, y1, z1], WHITE);
    k.pole(0.018, [s * w0 * 0.97, y0 + 0.62, z0], [s * w1 * 0.97, y1 + 0.62, z1], '#c9cdcd'); // guard rail
    k.pole(0.022, [s * w0 * 0.97, y0, z0], [s * w0 * 0.97, y0 + 0.62, z0], '#c9cdcd');
  }
  k.pole(0.11, [0, 2.05, 5.8], [0, 2.75, 9.6], SPAR); // bowsprit
  k.box(2.3, 0.75, 4.4, 0, 1.0, -0.6, WHITE);
  for (const s of [-1, 1]) for (const z of [-2.2, -1.1, 0, 1.0]) k.box(0.05, 0.3, 0.62, s * 1.14, 1.28, z, '#26343d', 2);
  k.box(2.5, 0.08, 4.6, 0, 1.75, -0.6, '#8a6036');
  k.box(1.8, 1.35, 1.7, 0, 1.0, -4.0, WHITE); // wheelhouse
  k.box(1.84, 0.5, 1.74, 0, 1.75, -4.0, '#26343d', 2);
  for (const x of [-0.9, -0.3, 0.3, 0.9]) for (const z of [-4.86, -3.14]) k.box(0.09, 0.5, 0.07, x, 1.75, z, WHITE);
  k.box(2.1, 0.1, 2.0, 0, 2.35, -4.0, '#8a6036');
  k.box(0.9, 0.35, 0.9, 0, 1.0, 3.8, '#8a6036'); // fore hatch
  for (const [z, top, boom, foot] of [[2.3, 13.6, 4.6, 2.5], [-5.3, 10.6, 3.0, 2.9]]) {
    k.pole(0.12, [0, 1, z], [0, top, z - 0.25], SPAR);
    k.pole(0.07, [0, foot, z - 0.1], [0, foot + 0.25, z - boom], SPAR);
    k.pole(0.17, [0, foot + 0.22, z - 0.25], [0, foot + 0.42, z - boom + 0.3], '#e4dcc8');
    k.pole(0.013, [0, top - 0.2, z - 0.2], [0, foot + 0.25, z - boom], ROPE);
    for (const s of [-1, 1]) {
      const w = z > 0 ? 1.95 : 1.75;
      for (const d of [-0.7, 0.1]) k.pole(0.015, [0, top * 0.86, z - 0.2], [s * w, 1.45, z + d], ROPE);
      k.box(0.85, 0.05, 0.06, s * 0.42, top * 0.62, z - 0.12, SPAR);
    }
  }
  k.pole(0.015, [0, 13.4, 2.05], [0, 2.75, 9.5], ROPE);
  k.pole(0.015, [0, 11, 2.1], [0, 2.1, 7.1], ROPE);
  k.pole(0.013, [0, 13.4, 2.05], [0, 10.4, -5.5], ROPE);
  k.pole(0.1, [0, 2.95, 9.0], [0, 2.4, 6.0], '#e4dcc8'); // jib tied down on the bowsprit
  k.box(0.2, 0.2, 0.2, 0, 7.2, 2.3, '#fff4dc', 3);
  for (const s of [-1, 1]) for (const z of [-3.2, 0, 2.6]) k.box(0.22, 0.7, 0.24, s * 2.12, 0.4, z, '#e6e4dc'); // fenders
  return k.done();
}
