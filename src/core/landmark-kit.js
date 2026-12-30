// Toolbox for hand-built landmarks: a palette whose colours carry a surface pattern, a small modelling kit, one shared
// material, and helpers that swap an extruded data footprint for a model standing on the terrain.
// Used by the landmarks-*.js features: `const { kit, mat, group, replace, site, circle, solid } = await createSites(ctx, name)`.
// The houses in features/landmarks/ are modelled in a worker with modelSite(): no document, no ctx there.
import * as THREE from 'three';
import { flatNormals, flatToXZArray, pointInRing } from './geo.js';
import { box, cylinder, loose } from './quick-shapes.js';
import { Grid } from './spatial.js';

/** Metres above the sea where the game's height is 0. */
export const SEA = 2;
export const C = {
  granite: '#a39d90', graniteDark: '#7d786e', slate: '#4a4744', gold: '#e0ad3a', dark: '#26282b', wood: '#5a3a26',
  rubble: '#a39d8f', rubbleDark: '#7d786d', // granite as rough blocks, for ramparts and footings; the two above are cut smooth
  yellow: '#b6a588', yellowDark: '#928367', roofing: '#6f726e',
  brick: '#75574c', brickDark: '#5f483f', tile: '#a8604a', copper: '#7fb8a2', ochre: '#d3c199', trim: '#f1e8d0',
  bronze: '#7fa592', bronzeDark: '#7d9184', glass: '#33424d', cabGlass: '#3d4a55', rim: '#eceeec', spoke: '#d2d6d9', step: '#948e81', water: '#3f6f7c', white: '#eef0ee', steel: '#d6dadd', red: '#c8473c',
};

// Surface pattern per palette colour, drawn in the fragment shader (0 = plain): brick courses, stone blocks,
// clay tiles, slate, seamed copper, plaster, planks, patinated bronze, roofing felt, slabs. From 9 up they only matter at night:
// lit windows, the wheel's running lights, lit water, gilding. 11 also moves: ripples. 13 is as plain as 0, and never
// taken for a rendered wall: metal, clock faces, skin (see coated()).
export const KIND = {
  rubble: 34, rubbleDark: 34, yellow: 1, yellowDark: 1, brick: 1, brickDark: 1, granite: 2, graniteDark: 2, step: 8, concrete: 40, tile: 3, slate: 4, copper: 5, ochre: 6, trim: 6, wood: 7, lap: 39, battens: 71, bronze: 16, bronzeDark: 16, glass: 9, cabGlass: 9, rim: 10, spoke: 10, water: 11, gold: 12,
  // concrete is for paint(): cast against boards, where `step` is cut stone and what else has no pattern
  // painted is for paint() too: joinery in the colour of the plaster around it, smooth, and in the same light at night
  // lap and battens are for paint() too: a painted wooden wall of level boards, or of upright ones with a strip over every joint
  roofing: 18, paving: 19, enamel: 20, handmade: 21, brickLit: 22, smooth: 13, painted: 38, steel: 13, pane: 14, paneLit: 15, paneRoom: 17, paneHall: 23, // for paint(): window panes that mirror the street; at night dark, lit, or lit with a furnished room behind, or with a hall two storeys high and more
};
const KIND_OF = new Map(Object.entries(KIND).map(([k, v]) => [C[k], v]));
/** Register a colour of your own with the pattern of a palette entry: `paint('#c9ab78', 'brick')`. Returns the colour to draw with: the pattern hangs on it,
 * so one that another house has with another pattern comes back a hair bluer or less blue. */
export const paint = (hex, like) => {
  const kind = typeof like === 'number' ? like : KIND[like];
  let own = hex;
  for (let k = 1; KIND_OF.has(own) && KIND_OF.get(own) !== kind; k++) own = `#${(parseInt(hex.slice(1), 16) ^ k).toString(16).padStart(6, '0')}`;
  KIND_OF.set(own, kind);
  return own;
};
export const kindOf = (hex) => KIND_OF.get(hex) ?? 0;

/**
 * The part that needs no scene, so that it can run in a worker (worker-landmarks.js): shapes one site on ground of the given heights.
 * `ring` = flat world [x,z,...] outline used to find the ground level: its mean, or `level(mean, max)`.
 * Returns { geometry, ground, colliders: rings around steps and terraces, footings: world corners [x,z] x 4 of what grass must not grow on }.
 */
export function modelSite(kit, heightAt, x, z, rot, ring, build, level = (mean) => mean) {
  const colliders = [], footings = [];
  let min = Infinity, max = -Infinity, sum = 0;
  for (let i = 0; i < ring.length; i += 2) { const h = heightAt(ring[i], ring[i + 1]); min = Math.min(min, h); max = Math.max(max, h); sum += h; }
  const ground = level(sum / (ring.length / 2), max);
  const parts = kit.parts(), cos = Math.cos(rot), sin = Math.sin(rot);
  const world = (lx, lz) => [x + lx * cos + lz * sin, z - lx * sin + lz * cos];
  parts.ground = (lx, lz) => heightAt(...world(lx, lz)) - ground; // height of the terrain at a local point
  /** Solid stone steps from a threshold at local (sx, sz), height `top`, down along (nx, nz) to the real ground. */
  parts.steps = (sx, sz, nx, nz, w, top, landing = 1.4) => {
    const RISE = 0.17, TREAD = 0.31, turn = Math.atan2(nx, nz);
    const low = (d) => Math.min(...[-w / 2, 0, w / 2].map((o) => heightAt(...world(sx + nx * d + nz * o, sz + nz * d - nx * o)))) - ground;
    let d = 0, y = top, run = landing;
    const above = [], below = []; // outline of the body under the treads: [distance, height]
    for (let i = 0; i < 45 && y > low(d + run) + 0.04; i++) {
      const foot = low(d + run) - 0.6, mid = d + run / 2;
      parts.add(new THREE.BoxGeometry(w + 0.05, RISE, run + 0.03), i % 2 ? TREAD_PALE : i || run < 0.9 ? C.step : PAVING, new THREE.Matrix4().makeRotationY(turn).setPosition(sx + nx * mid, y - RISE / 2, sz + nz * mid)); // stone tread with a nosing
      above.push(new THREE.Vector2(d, y - RISE), new THREE.Vector2(d + run, y - RISE)); below.unshift(new THREE.Vector2(d + run, Math.min(foot, y - RISE - 0.05)), new THREE.Vector2(d, Math.min(foot, y - RISE - 0.05)));
      d += run; run = TREAD; y -= RISE;
    }
    if (above.length) { // one solid body, so the courses of its side walls run through
      const turned = new THREE.Matrix4().makeBasis(new THREE.Vector3(nx, 0, nz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-nz, 0, nx));
      parts.add(new THREE.ExtrudeGeometry(new THREE.Shape([...above, ...below]), { depth: w, bevelEnabled: false }), C.granite, turned.setPosition(sx + nz * w / 2, 0, sz - nx * w / 2));
    }
    if (above.length) footings.push([[-0.2, -1], [d + 0.5, -1], [d + 0.5, 1], [-0.2, 1]].map(([q, o]) => { const u = o * (w / 2 + 0.35); return world(sx + nx * q + nz * u, sz + nz * q - nx * u); }));
    if (top - y < 0.3) return;
    for (const o of [-w / 2 + 0.12, w / 2 - 0.12]) { // handrails
      const at = (q, h) => [sx + nx * q + nz * o, h, sz + nz * q - nx * o], a = at(landing, top + 0.95), b = at(d, y + RISE + 0.95);
      parts.limb(a, b, 0.04, 0.04, C.dark, 5); parts.limb(at(0.1, top + 0.95), a, 0.04, 0.04, C.dark, 5);
      for (const [q, h] of [[landing, top], [(landing + d) / 2, (top + y + RISE) / 2], [d - 0.1, y + RISE]]) parts.limb(at(q, h - 0.1), at(q, h + 0.95), 0.03, 0.03, C.dark, 5);
    }
    colliders.push(Float64Array.from([[0, -1], [d, -1], [d, 1], [0, 1]].flatMap(([q, o]) => world(sx + nx * q + nz * o * w / 2, sz + nz * q - nx * o * w / 2))));
  };
  /** No grass on this paved ground: four local corners. */
  parts.bare = (...corners) => footings.push(corners.map(([a, b]) => world(a, b)));
  /** Where a path runs close by: a landing in front of the door with flights along the wall on the given sides (-1, 1). */
  parts.terrace = (sx, sz, nx, nz, half, depth, top, sides) => {
    const pt = (o, q) => [sx + nx * q + nz * o, sz + nz * q - nx * o];
    const corners = [pt(-half, 0), pt(half, 0), pt(half, depth), pt(-half, depth)].map(([a, b]) => world(a, b));
    const foot = Math.min(...corners.map(([a, b]) => heightAt(a, b))) - ground - 0.6, [mx, mz] = pt(0, depth / 2);
    parts.add(new THREE.BoxGeometry(half * 2, top - foot, depth), C.granite, new THREE.Matrix4().makeRotationY(Math.atan2(nx, nz)).setPosition(mx, (top + foot) / 2, mz));
    const rail = (a, b) => { const [ax, az] = pt(...a), [bx, bz] = pt(...b); parts.limb([ax, top + 0.95, az], [bx, top + 0.95, bz], 0.04, 0.04, C.dark, 5); };
    rail([-half, depth - 0.12], [half, depth - 0.12]);
    for (const e of [-1, 1]) {
      if (sides.includes(e)) parts.steps(...pt(e * half, depth / 2), nz * e, -nx * e, depth, top, 0.31);
      else rail([e * half, 0.1], [e * half, depth - 0.12]);
    }
    colliders.push(Float64Array.from(corners.flat()));
  };
  build(parts, ground - min + 0.8); // second arg: how far walls must reach below y = 0
  const geometry = parts.merge();
  return { geometry, ground, colliders, footings };
}

/** Everything a landmark feature needs; `closed` = the models have no open undersides,
 * `flood` = strength of the floodlights at night. Call it before `buildings` runs, so the footprints it replaces are not extruded. */
const indexes = new WeakMap();
/** The buildings by their first corner. Shared by all landmark features, which only ever take buildings away. */
function byCorner(buildings) {
  let grid = indexes.get(buildings);
  if (!grid) {
    indexes.set(buildings, (grid = new Grid(100)));
    for (const b of buildings) { const [x, y] = b.r[0]; grid.insert(b, x / 10, -y / 10, x / 10, -y / 10); }
  }
  return grid;
}

export async function createSites(ctx, featureName, { closed = false, flood = 1 } = {}) {
  const kit = createKit();
  const mat = surfaceMaterial(THREE, ctx.sky?.uniforms, ctx.scene.fog, ctx.quality === 'cinematic', ctx.materials.use(PHOTOS));
  // Models with open undersides need both sides to cast solid shadows, but that puts fine stripes on sunlit walls:
  // `closed` models cast from their far side, like the ordinary houses.
  if (closed) mat.shadowSide = THREE.BackSide;
  mat.userData.flood.value = flood;
  const group = new THREE.Group();
  group.name = featureName;
  ctx.scene.add(group);

  const { buildings } = await ctx.load('buildings');
  const taken = new Map(); // what replace() returned -> the data building
  /** Remove the data building under (x, z); its true outline stays as our collider unless it is not `solid`. `reach` = distance to its first corner.
   * With `keep` (its height, dm) it stays in the list, for passages, shops and collisions, and only is not extruded. */
  const replace = (x, z, { solid = true, reach = 80, keep = 0 } = {}) => {
    let i = Infinity; // the first in the list, should several overlap
    for (const b of byCorner(buildings).near(x, z, reach)) {
      const p = b.r[0];
      if (!(Math.abs(p[0] / 10 - x) < reach && Math.abs(-p[1] / 10 - z) < reach && pointInRing(x, z, flatToXZArray(p)))) continue;
      const at = buildings.indexOf(b);
      if (at >= 0) i = Math.min(i, at); // -1: replaced before
    }
    if (i === Infinity) { console.warn(`[${featureName}] no building at ${x},${z}`); return null; }
    const b = buildings[i], ring = flatToXZArray(b.r[0]);
    if (keep) { Object.assign(b, { modelled: 1, h: keep }); taken.set(ring, b); return ring; }
    const last = buildings.pop(); // houses take their colour from their place in the list, so keep the rest in order
    if (last !== b) buildings[i] = last;
    if (solid) { ctx.addCollider(ring, 'building', b); (ctx.modelled ??= []).push(b); } // modelled: walls that are no longer in the list, for the trees
    taken.set(ring, b);
    return ring;
  };

  const footings = [];
  /** Put a model from modelSite() into the scene. `parent` = the house these are details of. */
  const place = (name, x, z, rot, { geometry, ground, colliders, footings: bare }, parent = null) => {
    for (const c of colliders) ctx.addCollider(c, 'landmark');
    footings.push(...bare);
    const m = new THREE.Mesh(geometry, mat);
    m.name = name;
    if (!parent) { m.position.set(x, ground, z); m.rotation.y = rot; }
    m.castShadow = !parent; m.receiveShadow = true;
    m.userData.depthFirst = !parent;
    m.userData.farVersion = true; // far away: far-models.js
    (parent ?? group).add(m);
    return m;
  };
  /** Model and place one site, see modelSite(). */
  const site = (name, x, z, rot, ring, build, level) => place(name, x, z, rot, modelSite(kit, ctx.heightAt, x, z, rot, ring, build, level));
  /** Call after the last site: a sheet over all steps that only terrain-grass.js sees (layer 2), so no blades grow through them. */
  const noGrass = (heightAt = ctx.heightAt) => {
    const pos = footings.flatMap((c) => [0, 2, 1, 0, 3, 2].flatMap((i) => [c[i][0], heightAt(...c[i]) + 0.4, c[i][1]]));
    const sheet = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)), new THREE.MeshBasicMaterial({ color: '#77736c', side: THREE.DoubleSide }));
    sheet.name = 'landmark-steps';
    sheet.layers.set(2);
    sheet.userData.noTile = true;
    const last = new THREE.Group(); // over the parks
    last.renderOrder = 2.6;
    last.add(sheet);
    ctx.scene.add(last);
  };
  /** Convex collider around a world point. */
  const circle = (x, z, r, n = 12) => {
    const out = new Float64Array(n * 2);
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; out[2 * i] = x + Math.cos(a) * r; out[2 * i + 1] = z + Math.sin(a) * r; }
    return out;
  };
  const solid = (x, z, r, n) => { const c = circle(x, z, r, n); ctx.addCollider(c, 'landmark'); return c; };

  return { kit, mat, group, replace, taken, site, place, circle, solid, noGrass };
}

// Photographed surfaces (core/materials.js), laid over the drawn ones once they have arrived. photoOf() below gives the place in this list.
const PHOTOS = ['brick-yellow', 'brick-red', 'granite-blocks', 'plaster-smooth', 'concrete', 'roof-tiles', 'wood-panel'];

/** Procedural masonry and roofing. Patterns fade out before they get smaller than a pixel.
 * `physical` = metal, glass and polished stone with real reflections (Cinematic: about 15% more frame time); otherwise matte with a hint of sky in panes and sheet roofs. */
export function surfaceMaterial(THREE, sky, fog, physical, photo) {
  const haze = { value: fog?.color ?? new THREE.Color('#b7cbdc') }; // the live fog colour, so panes follow the time of day; the glow at sunset comes by direction, from airMirrored in tall-fog.js
  const zero = { value: 0 }, night = sky?.night ?? zero, time = sky?.time ?? zero, rain = sky?.rain ?? zero, horizon = sky?.horizon ?? { value: new THREE.Vector3(0.7, 0.8, 0.9) };
  const look = { vertexColors: true, shadowSide: THREE.DoubleSide };
  const mat = physical ? new THREE.MeshStandardMaterial({ ...look, roughness: 1, metalness: 0 }) : new THREE.MeshLambertMaterial(look);
  const flood = mat.userData.flood = { value: 1 };
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, photo.uniforms);
    s.uniforms.uFlood = flood; s.uniforms.uNight = night; s.uniforms.uClock = time; s.uniforms.uRain = rain; s.uniforms.uHorizon = horizon; s.uniforms.uHaze = haze;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aKind;\nvarying vec2 vSurf; varying vec3 vSpot; varying float vWall; varying vec3 vAlong; flat varying float vKind, vPane, vRoom;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        // u runs level along the face, v up its slope, both in metres
        vec3 sT = abs(normal.y) > 0.999 ? vec3(1.0, 0.0, 0.0) : normalize(vec3(normal.z, 0.0, -normal.x));
        vSurf = vec2(dot(position, sT), dot(position, cross(normal, sT))); vPane = floor(aKind / 32.0); vKind = aKind - 32.0 * vPane; if (aKind == 21.0) { vKind = 1.0; vPane = 4.25; } if (aKind == 22.0) { vKind = 1.0; vPane = 0.25; } // handmade brick is a sort of mixed brick, kind 129; brickLit is brick with lamps under its eaves
        vRoom = vKind == 17.0 ? 1.0 : vKind == 23.0 ? 2.0 : 0.0; if (vRoom > 0.5) vKind = 15.0;
        vAlong = normalMatrix * sT;
        vSpot = position; vWall = min(0.55 - 0.5 * normal.y, 0.7); // lit from below`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${photo.glsl}${SURFACE_PARS}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 alongX = dFdx(vSurf), alongY = dFdy(vSurf);
        int photoKind = photoOn > 0.0 ? photoOf(diffuseColor.rgb) : -1;
        if (vKind < 0.5 && length(fwidth(vAlong)) < 0.01 * length(fwidth(vSpot))) sCoat = coated(diffuseColor.rgb, abs(alongX) + abs(alongY)); // not on round faces
        if (photoKind >= 0) {
          bool lap = photoKind == 6 && abs(vPane - 1.0) < 0.5; // its boards stand in the photo
          mat2 lay = lap ? mat2(0.0, -BOARDS, BOARDS, 0.0) : mat2(photoKind == 6 && vPane > 1.5 ? 0.5 : 1.0);
          sPhoto = photoPick(photoKind, lay * vSurf, lay * alongX, lay * alongY); sPhoto.tilt *= photoOn;
          if (lap) sPhoto.tilt = vec2(-sPhoto.tilt.y, sPhoto.tilt.x);
        }
        else if (sCoat * photoOn > 0.0) {
          sPhoto = photoFixed(3, vSurf, alongX, alongY);
          sPhoto.tint = mix(vec3(1.0), sPhoto.tint, sCoat); sPhoto.occlusion = mix(1.0, sPhoto.occlusion, sCoat); sPhoto.tilt *= sCoat * photoOn;
        }
        diffuseColor.rgb = surface(diffuseColor.rgb);`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
        vec2 finish = surfaceFinish(diffuseColor.rgb); roughnessFactor = finish.x; metalnessFactor = finish.y;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        ${physical ? 'if (abs(vKind - 1.5) < 0.6 && !(vKind > 1.5 && vPane > 1.5)) { float gone = (vKind > 1.5 ? vPane < 0.5 : abs(vPane - 4.0) < 0.5) ? 0.0 : photoOn; if (gone < 1.0) normal = normalize(mix(masonry(normal), normal, gone)); }' : ''}
        if (sPhoto.tilt != vec2(0.0)) { vec3 east = normalize(vAlong); normal = photoBend(normal, east, cross(normal, east), sPhoto.tilt); }
        if (vKind > 13.5 && vKind < 15.5) { // no pane is quite upright or quite flat, so each mirrors its own piece of the street
          float bend = sNoise(vSurf * 0.8 + vPane * 5.0) - 0.5;
          normal = normalize(normal + mat3(viewMatrix) * vec3(sin(vPane * 2.4) + bend, sin(vPane * 4.1 + 1.0) + bend, cos(vPane * 2.4) - bend) * 0.016);
        }
        if (abs(vKind - 12.0) < 0.5 && vPane > 0.5) { // kind 44: sheets of steel, bent and polished by hand, so what they mirror breaks into streaks
          vec2 q = vSurf * vec2(1.7, 5.0); float close = 1.0 - smoothstep(0.02, 0.09, length(fwidth(vSurf)));
          normal = normalize(normal + mat3(viewMatrix) * vec3(sNoise(q) - 0.5, sNoise(q + 31.0) - 0.5, sNoise(q + 67.0) - 0.5) * mix(0.06, 0.2, close));
        }`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= mix(1.0, sPhoto.occlusion, photoOn);\nif (abs(vKind - 1.0) < 0.5 && abs(vPane - 3.0) < 0.5) reflectedLight.indirectDiffuse *= mix(0.5, 0.28, clamp((vSpot.y - 4.0) / 13.0, 0.0, 1.0)); // inside the loggia little of the sky is seen')
      .replace('#include <opaque_fragment>', `outgoingLight = wetLook(outgoingLight, normal, normalize(vViewPosition), (normal * mat3(viewMatrix)).y);
${physical ? COATED_PANES : PANES}
        #include <opaque_fragment>`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (uNight > 0.0) totalEmissiveRadiance += uNight * nightLight(diffuseColor.rgb, normalize(vViewPosition), normal);');
  };
  mat.customProgramCacheKey = () => 'landmark-surface';
  return mat;
}

// Window panes: a dark room behind a mirror of the street and the sky, stronger at grazing angles.
const PANES = /* glsl */ `
        if (vKind > 13.5 && vKind < 15.5) {
          vec3 V = normalize(vViewPosition), R = reflect(-V, normal);
          vec4 street = across(R, normal);
          vec3 mirror = airMirrored(R * mat3(viewMatrix), uHaze) * mix(vec3(1.0), vec3(0.5, 0.68, 0.9), smoothstep(0.05, 0.8, dot(R, viewMatrix[1].xyz)));
          float down = 1.0 - smoothstep(-0.03, 0.01, dot(R, viewMatrix[1].xyz)), dist = toGround(R), px = fwidth(dist);
          if (down > 0.0) mirror = mix(mirror, uHaze * below(R, normal, dist, px), down);
          outgoingLight = mix(outgoingLight * mix(0.42, 1.0, uNight), mix(mirror, uHaze * street.rgb, street.a), paneMirror(V, normal));
        }
        if (abs(vKind - 5.0) < 0.5 && vPane < 0.5) { // sheet roofs shine a little, as those of the houses in facade-shader.js; upright sheet less, with houses opposite
          vec3 V = normalize(vViewPosition), R = reflect(-V, normal), Y = viewMatrix[1].xyz;
          float sheen = (0.035 + 0.35 * pow(1.0 - clamp(dot(V, normal), 0.0, 1.0), 4.0)) * mix(0.35, 1.0, smoothstep(0.0, 0.4, dot(normal, Y))) * smoothstep(-0.3, 0.1, dot(R, Y));
          sheen *= (0.7 + 0.6 * sNoise(vec2(vSurf.x * 1.5, vSurf.y * 0.2) + 40.0)) * (1.0 - 0.5 * sLine(vSurf.x, 0.62, 0.06, fwidth(vSurf.x)));
          outgoingLight += airMirrored(R * mat3(viewMatrix), uHaze) * sheen;
        }
        if (abs(vKind - 12.0) < 0.5 && vPane > 0.5) { // steel: sky above, paving below, the houses across between them
          vec3 R = reflect(-normalize(vViewPosition), normal); float up = dot(R, viewMatrix[1].xyz);
          vec4 street = across(R, normal);
          float sky = smoothstep(-0.25, 0.3, up);
          vec3 mirror = mix(uHaze * vec3(0.5, 0.48, 0.45), airMirrored(R * mat3(viewMatrix), uHaze) * vec3(1.0, 1.02, 1.05), sky);
          outgoingLight = mix(outgoingLight * mix(0.7, 1.0, uNight), mix(mirror, uHaze * street.rgb, 0.35 * street.a), mix(0.6, 0.25, uNight));
        }`;
// Cinematic mirrors the real sky, and window glass greys its deep blue.
const COATED_PANES = /* glsl */ `
        if (vKind > 13.5 && vKind < 15.5 || abs(vKind - 9.0) < 0.5) {
          vec3 V = normalize(vViewPosition), day = outgoingLight - totalEmissiveRadiance;
          day = mix(day, vec3(dot(day, vec3(0.3, 0.59, 0.11))), 0.45) * (1.25 + 0.15 * sin(vPane * 7.0));
          day /= 1.0 + uNight * 5.0 * day.g; // the moon in a pane is a glint, not a lamp
          vec3 R = reflect(-V, normal);
          vec4 street = vKind < 13.5 ? vec4(0.0) : across(R, normal);
          float down = 1.0 - smoothstep(-0.03, 0.01, dot(R, viewMatrix[1].xyz)), dist = toGround(R), px = fwidth(dist);
          if (vKind > 13.5 && down > 0.0) day = mix(day, 1.4 * uHaze * below(R, normal, dist, px) * paneMirror(V, normal), down);
          outgoingLight = totalEmissiveRadiance + mix(day, uHaze * street.rgb * paneMirror(V, normal), street.a) + uHaze * 0.012 * (1.0 - uNight);
        }`;

const SURFACE_PARS = /* glsl */ `
uniform float uNight, uClock, uRain, uFlood; uniform vec3 uHorizon, uHaze;
varying vec2 vSurf; varying vec3 vSpot; varying float vWall; varying vec3 vAlong; flat varying float vKind, vPane, vRoom;
const float BOARDS = 5.0 / 7.0, BOARD = 2.4 / 21.0; // m, a board in the photo; level ones are laid larger: 16 cm
Photo sPhoto = PHOTO_NONE;
float sCoat = 0.0; // how much a plain colour looks like painted render
// Granite, drawn as blocks, marble and "step", cut stone, take their grain from the plaster: the photo of concrete has the seams and tie holes of its
// boards. Only "concrete" and "paving" get that one.
int photoOf(vec3 c) {
  int k = int(vKind + 0.5);
  return k == 1 ? (abs(vPane - 4.0) < 0.5 ? -1 : c.g > 0.62 * c.r ? 0 : 1) : k == 2 ? (abs(vPane - 1.0) < 0.5 ? 2 : 3) : k == 6 ? (vPane > 0.5 ? -1 : 3) : k == 8 ? (abs(vPane - 1.0) < 0.5 ? 4 : 3) : k == 19 ? 4 : k == 3 ? 5 : k == 7 ? 6 : -1;
}
float sHash(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float sNoise(vec2 p) {
  vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f);
  // sHash() of the four corners in one go, as in buildings/facade-shader.js.
  vec4 q = fract(vec4(i, i + 1.0) * vec4(0.1031, 0.1030, 0.1031, 0.1030)), x = q.xzxz, y = q.yyww, s = x + y, d = 2.0 * x * y + 33.33 * s;
  vec4 c = fract((s + 2.0 * d) * (x + d));
  vec2 row = mix(c.xz, c.yw, f.x);
  return mix(row.x, row.y, f.y);
}
// Line of width w every \`pitch\` metres; px = metres per pixel.
float sLine(float x, float pitch, float w, float px) {
  float d = abs(fract(x / pitch + 0.5) - 0.5) * pitch;
  return clamp(0.5 - (d - w * 0.5) / px, 0.0, 1.0) * (1.0 - smoothstep(0.2, 0.6, px / pitch));
}
vec3 sBlocks(vec3 c, vec2 p, vec2 size, float joint, float vary, vec3 mortar, vec2 px) {
  float row = floor(p.y / size.y), x = p.x + mod(row, 2.0) * size.x * 0.5;
  float fade = 1.0 - smoothstep(0.2, 0.6, px.y / size.y); // joints and tones vanish together, or upright joints alone make stripes
  float tone = (sHash(vec2(floor(x / size.x) + 57.0, row + 91.0)) - 0.5) * vary * fade;
  return mix(c * (1.0 + tone), mortar, 0.6 * max(sLine(x, size.x, joint, px.x) * fade, sLine(p.y, size.y, joint, px.y)));
}
// What a pane mirrors is an invented row of houses 17 m away, each with its own height, paint and windows. It shifts as you
// pass. rgb = their colour, a = 0 where the sky shows above them.
vec4 across(vec3 r, vec3 n) {
  vec3 Y = viewMatrix[1].xyz;
  vec2 hit = vSurf + vec2(dot(r, cross(Y, n)), dot(r, Y)) * 17.0 / max(dot(r, n), 0.06);
  hit += (vec2(sNoise(vSurf * 2.1 + vPane * 7.0), sNoise(vSurf * 1.7 + vPane * 3.0 + 30.0)) - 0.5) * 0.4; // old glass is never flat
  float px = max(fwidth(vSurf.x), fwidth(vSurf.y)) * 2.0 + 0.1, house = floor(hit.x / 19.0);
  float eaves = 7.0 + 7.0 * sHash(vec2(house, 53.0)), own = sHash(vec2(house, 71.0));
  vec2 q = abs(fract(hit / vec2(2.71, 3.3)) - 0.5) * vec2(2.71, 3.3) - vec2(0.55, 0.85);
  float far = clamp(2.0 - px, 0.0, 1.0), hole = clamp(0.5 - max(q.x, q.y) / px, 0.0, 1.0) * far;
  float frame = clamp(0.5 - (max(q.x, q.y) - 0.16) / px, 0.0, 1.0) * far, bar = clamp(0.5 - (min(abs(q.x + 0.55), abs(q.y + 0.35)) - 0.03) / px, 0.0, 1.0);
  float band = clamp(0.5 - (min(abs(hit.y - 3.6), abs(hit.y - eaves + 0.3)) - 0.16) / px, 0.0, 1.0); // cornices over the shops and under the eaves
  vec3 wall = (own < 0.3 ? vec3(0.5, 0.44, 0.33) : own < 0.55 ? vec3(0.42, 0.22, 0.15) : vec3(0.52, 0.47, 0.39));
  wall = mix(wall * (1.0 + 0.2 * max(frame, band)), wall * 0.3 + 0.05, hole * (1.0 - 0.8 * bar)) * (0.8 + 0.2 * smoothstep(0.0, 5.0, hit.y));
  return vec4(mix(wall, mix(vec3(0.33, 0.32, 0.3), vec3(0.17), smoothstep(-0.7, -1.0, hit.y)), clamp(0.5 - hit.y / px, 0.0, 1.0)), 1.0 - smoothstep(-0.3, 0.3, hit.y - eaves));
}
// What a pane high up mirrors when you look down at it: not the sky but the city at its foot, as patches of trees, roofs and streets that
// melt into haze far away.
// dist = metres to the ground along the mirrored ray, px = how much that changes from one pixel to the next.
float toGround(vec3 r) { return (max(vSurf.y, 0.0) + 2.0) / max(-dot(r, viewMatrix[1].xyz), 0.004); }
vec3 below(vec3 r, vec3 n, float dist, float px) {
  vec3 Y = viewMatrix[1].xyz;
  vec2 q = vec2(vSurf.x + dot(r, cross(Y, n)) * dist, dot(r, n) * dist) / 9.0;
  float near = 1.0 - smoothstep(2.7, 10.8, px), trees = smoothstep(0.4, 0.62, 0.65 * sNoise(q * 0.7) + 0.35 * sNoise(q * 2.3 + 9.0)), house = sHash(floor(q * vec2(0.6, 0.9)) + 5.0);
  vec3 city = mix(mix(vec3(0.27, 0.27, 0.26), vec3(0.3, 0.19, 0.14), smoothstep(0.55, 0.7, house)) * (0.7 + 0.6 * fract(house * 7.0)), vec3(0.11, 0.14, 0.08), 0.85 * trees);
  return mix(mix(vec3(0.2, 0.19, 0.15), city, 0.8 * near), vec3(0.62, 0.66, 0.7), 0.8 * smoothstep(300.0, 4000.0, dist));
}
// Handmade brick laid as in the Middle Ages, two long and one short, the short one over the joint of the two below. For a place on the wall:
// xy = how far it is from the middle of its brick, z = half as long as the brick with its joint, w = a number of the brick's own.
#define HANDMADE (vKind < 1.5 && abs(vPane - 4.25) < 0.1)
const float COURSE = 0.092;
vec4 handmade(vec2 p) {
  float row = floor(p.y / COURSE), x = p.x + mod(row, 2.0) * 0.3725, n = floor(x / 0.745), k;
  x -= n * 0.745; k = min(floor(x / 0.3), 2.0);
  return vec4(x - (k > 1.5 ? 0.6725 : 0.15 + 0.3 * k), p.y - (row + 0.5) * COURSE, k > 1.5 ? 0.0725 : 0.15, sHash(vec2(n * 3.0 + k + 13.0, row + 37.0)));
}
// Kind 129: "flamed" facing brick, pressed and smooth. Only the ends show, nearly twice as long as high. m with the joint.
#define MIXED (vKind < 1.5 && abs(vPane - 4.0) < 0.1)
const vec2 FACING = vec2(0.128, 0.076);
// The shade of one brick by its number 0..1: plum, wine red, plain, orange, grey-beige. Together they make about 1.
vec3 flamed(float h) { return h < 0.25 ? vec3(0.55, 0.5, 0.6) : h < 0.4 ? vec3(0.8, 0.66, 0.68) : h < 0.6 ? vec3(1.0) : h < 0.85 ? vec3(1.4, 1.36, 1.1) : vec3(1.27, 1.56, 1.69); }
// Bricks and blocks up close: worn edges round off into the joints, and no two faces are quite in line.
vec3 masonry(vec3 n) {
  vec2 size = HANDMADE ? vec2(0.3, COURSE) : MIXED ? FACING : vKind < 1.5 ? vec2(0.3, 0.1) : vec2(1.05, 0.48);
  float px = max(fwidth(vSurf.x), fwidth(vSurf.y)), near = 1.0 - smoothstep(0.05, 0.16, px / size.y);
  vec3 Y = viewMatrix[1].xyz;
  if (near <= 0.0 || abs(dot(n, Y)) > 0.9) return n;
  float row = floor(vSurf.y / size.y), x = vSurf.x + mod(row, 2.0) * size.x * 0.5, edge = 0.16 * size.y;
  vec2 cell = vec2(floor(x / size.x), row), q = (fract(vec2(x, vSurf.y) / size) - 0.5) * size, one = vec2(sHash(cell + 17.0), sHash(cell + 83.0)) - 0.5;
  if (HANDMADE) { vec4 brick = handmade(vSurf); size.x = 2.0 * brick.z; q = brick.xy; one = fract(brick.w * vec2(17.3, 83.7)) - 0.5; }
  vec2 tilt = sign(q) * smoothstep(size * 0.5 - edge, size * 0.5, abs(q)) * 0.55 + one * 0.1 + 0.22 * (vec2(sNoise(vSurf * 38.0), sNoise(vSurf * 38.0 + 50.0)) - 0.5);
  vec3 T = normalize(cross(Y, n));
  return normalize(n + near * (tilt.x * T + tilt.y * cross(n, T)));
}
float paneMirror(vec3 v, vec3 n) { return 0.26 + 0.05 * sin(vPane * 7.0) + 0.7 * pow(1.0 - abs(dot(v, n)), 4.0); }
vec3 drawn(vec3 c) {
  int k = int(vKind + 0.5);
  if (k == 0 || (k > 8 && k < 16)) return c;
  if (k == 20 && vPane > 0.5) { // kind 52: rows of stadium seats, 0.5 m apart; blue ones mixed with pale blue and green, a few orange in threes
    vec2 q = vSurf / vec2(0.5, 0.85), pq = fwidth(q);
    float near = 1.0 - smoothstep(0.25, 0.9, max(pq.x, pq.y)), h = sHash(floor(q) + 17.0), blue = step(c.g, c.b);
    vec3 one = mix(c * (0.8 + 0.4 * h), h < 0.36 ? vec3(0.15, 0.29, 0.35) : h < 0.68 ? c : vec3(0.05, 0.16, 0.15), blue);
    if (blue > 0.5 && sHash(floor(vec2(q.x / 3.0, q.y)) + 5.0) > 0.955) one = vec3(0.45, 0.1, 0.05);
    one *= 1.0 - 0.6 * max(sLine(q.y, 1.0, 0.3, pq.y), 0.5 * sLine(q.x, 1.0, 0.14, pq.x));
    return mix(mix(c * 0.8, vec3(0.075, 0.16, 0.2), blue) * (0.92 + 0.16 * sNoise(vSurf * 0.7)), one, near);
  }
  if (k == 20) return c * (0.92 + 0.14 * sNoise(vSurf * 2.5 + 40.0)) * (1.0 - 0.3 * smoothstep(-1.9, -2.45, vSpot.y) * (0.5 + sNoise(vSurf * 7.0 + 20.0))); // enamel: gloss paint, grubby at the bottom
  vec2 p = vSurf, px = max(fwidth(p), vec2(1e-4));
  if (HANDMADE) { // each brick its own shade from plum to salmon, in broad pale joints; from afar only the average
    vec4 b = handmade(p);
    float near = 1.0 - smoothstep(0.25, 0.9, max(px.y / COURSE, px.x / 0.25)), hue = fract(b.w * 57.3) - 0.5, batch = sNoise(p * vec2(1.3, 3.1) + 11.0) - 0.5; // batches still show when the bricks no longer do
    vec3 one = mix(vec3(0.6, 0.55, 0.62), vec3(1.4, 1.45, 1.38), b.w) * (1.0 + hue * vec3(-0.08, 0.24, 0.36)) * (1.0 + 0.3 * (sNoise(p * 34.0) - 0.5));
    vec2 d = (vec2(abs(b.x) - b.z, abs(b.y) - 0.5 * COURSE) + 0.011 + 0.005 * (sNoise(p * 41.0 + 7.0) - 0.5)) / max(px, vec2(0.004)); // into the joint; no edge is straight
    float joint = mix(0.3, clamp(0.5 + max(d.x, d.y), 0.0, 1.0), near);
    vec3 mortar = (c * 0.6 + vec3(0.13, 0.165, 0.14)) * (1.0 + 0.2 * near * (sNoise(p * 60.0) - 0.5)); // dirty where the wall is
    c *= mix(vec3(1.0) + batch * vec3(0.55, 0.62, 0.62) * (1.0 - smoothstep(0.1, 0.35, px.y)), one * (1.0 + 0.3 * batch), near);
    return mix(c, mortar, joint);
  }
  if (MIXED) { // each brick its own shade from plum and wine red to orange and grey-beige, in thin pale joints; from afar only the average
    float row = floor(p.y / FACING.y), x = p.x / FACING.x + mod(row, 2.0) * 0.5, two = floor(row * 0.5), size = max(px.y / FACING.y, px.x / FACING.x);
    float near = 1.0 - smoothstep(0.3, 1.0, size), batch = sNoise(p * vec2(1.3, 3.1) + 11.0) - 0.5; // batches still show when the bricks no longer do
    vec3 four = mix(vec3(1.0), flamed(sHash(vec2(floor(p.x / FACING.x * 0.5 + two * 0.37) + 71.0, two + 5.0))), 0.5 * (1.0 - smoothstep(0.8, 1.9, size))); // farther off, two by two: half the contrast
    vec3 one = flamed(sHash(vec2(floor(x) + 13.0, row + 37.0)));
    vec2 d = (abs(fract(vec2(x, p.y / FACING.y)) - 0.5) * FACING - 0.5 * FACING + 0.0045) / max(px, vec2(0.002)); // into the joint
    vec2 line = min(clamp(0.5 + d, 0.0, 1.0), 0.009 / max(px, vec2(0.002))); // never more than its share of the pixel
    float joint = mix(0.18, max(line.x, line.y), near);
    float pale = clamp(dot(c, vec3(0.3, 0.59, 0.11)) / 0.15, 0.0, 1.0);
    vec3 mortar = max(c, 0.0) * 0.6 + pale * vec3(0.21, 0.24, 0.22); // dark where the wall is dark or dirty
    c = max(c * vec3(1.05, 1.02, 1.01) - pale * vec3(0.045, 0.052, 0.047), 0.0); // so that the joints do not make the whole wall paler
    c *= mix(four * (1.0 + batch * vec3(0.34, 0.42, 0.42) * (1.0 - smoothstep(0.1, 0.35, px.y))), one * (1.0 + 0.3 * batch) * (1.0 + 0.24 * (sNoise(p * 34.0) - 0.5)), near);
    return mix(c, mortar, joint);
  }
  if (k == 1) { // hard-burnt bricks: some courses hold many, others hardly any; from afar only the average is left
    float row = floor(p.y / 0.1), burnt = sHash(vec2(floor(p.x / 0.3 + mod(row, 2.0) * 0.5) + 13.0, row + 37.0)), share = 0.62 * sNoise(p * vec2(0.4, 0.6) + 20.0) * (0.3 + sNoise(p * vec2(1.5, 3.2) + 5.0));
    float dark = mix(smoothstep(-0.12, 0.2, share - burnt), share * 1.25, smoothstep(0.12, 0.5, max(px.y / 0.1, px.x / 0.3)));
    c *= mix(vec3(1.04, 1.01, 0.98), vec3(0.76, 0.74, 0.78), dark);
    return sBlocks(c, p, vec2(0.3, 0.1), 0.016, 0.22, c * 0.8 + 0.09, px);
  }
  if (k == 2 && vPane > 2.5) return c * (0.9 + 0.2 * sNoise(p * vec2(2.3, 0.9) + 40.0)); // kind 98: one smooth piece of pale stone
  if (k == 2 && vPane > 1.5) { // sawn slabs of marble with thin joints: clouded, veined, no two alike
    float vein = sNoise(vec2(p.x * 0.7 + p.y * 0.5, p.y * 2.2 - p.x * 0.6) + 3.0 * sNoise(p * 0.8 + 5.0));
    return sBlocks(c * (0.86 + 0.2 * sNoise(p * 1.7 + 60.0) + 0.08 * vein) * mix(vec3(1.0), vec3(1.04, 0.99, 0.9), sNoise(p * 0.6 + 20.0)), p, vec2(1.7, 0.92), 0.012, 0.24, c * 0.6, px);
  }
  if (k == 2) return sBlocks(c * (0.94 + 0.12 * sNoise(p * 6.0)), p, vec2(1.05, 0.48), 0.035, 0.3, c * 0.5, px);
  if (k == 3) { // tiles from several firings, replaced here and there, and a breath of moss
    float close = 1.0 - smoothstep(0.2, 0.6, max(px.x / 0.24, px.y / 0.36)), one = sHash(floor(p / vec2(0.24, 0.36) + 0.5) + 71.0) - 0.5;
    c *= 1.0 + 0.34 * one * close + 0.3 * (sNoise(p * vec2(0.7, 0.35) + 13.0) - 0.5);
    c = mix(c, vec3(0.09, 0.095, 0.055), 0.12 * smoothstep(0.55, 0.85, sNoise(p * vec2(1.1, 0.5) + 51.0)));
  }
  if (k == 3) return c * (1.0 - 0.34 * sLine(p.y, 0.36, 0.08, px.y) - 0.2 * sLine(p.x, 0.24, 0.05, px.x));
  if (k == 4 && vPane > 0.5) { // sheets of metal laid on the diagonal, with folded seams that catch the light
    vec2 q = vec2(p.x + p.y, p.x - p.y) * 0.7071; float w = max(px.x, px.y);
    return c * mix(0.93 + 0.14 * sHash(floor(q / 0.65) + 17.0), 1.0, smoothstep(0.1, 0.4, w)) * (1.0 + 0.4 * max(sLine(q.x, 0.65, 0.045, w), sLine(q.y, 0.65, 0.045, w)));
  }
  if (k == 4) return sBlocks(c, p, vec2(0.36, 0.3), 0.03, 0.3, c * 0.5, px);
  if (k == 5 && vPane > 0.5) { // ribbed sheet, one rib each 0.3 m: bright crests, dark troughs; from afar only the average
    float u = abs(fract(p.x / 0.3) - 0.5) * 2.0, far = smoothstep(0.16, 0.5, px.x / 0.3);
    return c * mix(mix(1.1, 0.62, smoothstep(0.52, 0.76, u)), 0.93, far) * (0.98 + 0.04 * sNoise(vec2(p.x * 1.9, p.y * 0.16) + 9.0));
  }
  if (k == 5) return c * (1.0 - 0.3 * sLine(p.x, 0.62, 0.06, px.x)) * (0.97 + 0.06 * sNoise(vec2(p.x * 2.2, p.y * 0.3) + 9.0));
  if (k == 6) { // lime plaster: coats of slightly different age, chalky where the sun has bleached it, and a fine grain
    float coat = 0.6 * sNoise(p * vec2(0.3, 0.42) + 60.0) + 0.4 * sNoise(p * 1.4 + 5.0);
    c = mix(c, dot(c, vec3(0.34)) * vec3(1.06, 1.0, 0.9), 0.34 * smoothstep(0.4, 0.75, coat));
    return c * (1.0 + 0.1 * (sNoise(p * 16.0) - 0.5) * (1.0 - smoothstep(0.02, 0.07, max(px.x, px.y))));
  }
  if (k == 7) return c * (1.0 - 0.4 * sLine(p.x, 0.22, 0.03, px.x));
  if (k == 16) { // old bronze: brown where it is sheltered, pale green on what faces the sky and where the rain runs down
    float bend = 1.6 * sNoise(vec2(vSpot.x - vSpot.z, vSpot.y) * 2.3 + 60.0);
    float cloud = 0.6 * sNoise(vSpot.xy * 1.7 + vSpot.z + 60.0) + 0.4 * sNoise(vSpot.zy * 4.6 + vSpot.x + 60.0);
    float run = 0.6 * sNoise(vec2((vSpot.x + vSpot.z) * 13.0 + bend + 60.0, vSpot.y * 1.1 + 3.0)) + 0.4 * sNoise(vec2((vSpot.x - vSpot.z) * 29.0 + bend + 90.0, vSpot.y * 2.4));
    float green = clamp(0.25 + 0.75 * smoothstep(0.32, 0.62, 0.78 * cloud + 0.22 * run) + 0.4 * (1.0 - smoothstep(0.3, 0.6, vWall)), 0.0, 1.0);
    if (vPane > 0.5 && vPane < 1.5) { c *= mix(0.66, 1.0, uNight); green *= mix(0.55 + 0.45 * smoothstep(0.45, 0.6, cloud), 1.0, uNight); } // Poseidon by day: dark, green mostly where the rain runs
    return mix(c * vec3(0.72, 0.54, 0.54), mix(c, vec3(dot(c, vec3(0.4))), 0.3) * (1.0 + 0.16 * smoothstep(0.5, 0.75, run)), green);
  }
  if (k == 8) return c * (0.9 + 0.2 * sNoise(p * 3.0 + 7.0));
  if (k == 19) { // stone floors: slabs in rows of two widths, each its own shade, some long since replaced; plain on the edges
    c *= 0.93 + 0.14 * sNoise(p * 3.0 + 7.0);
    if (vWall > 0.1) return c;
    float pair = mod(p.y, 1.5), low = step(pair, 0.65), row = floor(p.y / 1.5) * 2.0 + low, x = p.x + 1.7 * sHash(vec2(row + 60.0, 3.0));
    float one = sHash(vec2(floor(x / 1.15) + 80.0, row + 60.0)), fade = 1.0 - smoothstep(0.15, 0.5, px.y);
    float across = min(min(pair, abs(pair - 0.65)), 1.5 - pair), seam = clamp(0.5 - (across - 0.012) / px.y, 0.0, 1.0) * fade;
    c *= 1.0 + fade * (0.26 * (one - 0.5) - 0.12 * step(0.9, one));
    return c * (1.0 - 0.5 * max(seam, sLine(x, 1.15, 0.024, px.x) * fade));
  }
  if (k == 18) { // roofing felt: rolls a metre wide with tarred laps, patched here and there, pale where puddles have dried
    float roll = floor(p.x), y = p.y + 8.0 * sHash(vec2(roll + 200.0, 5.0));
    float sheet = sHash(vec2(roll + 200.0, floor(y / 8.0) + 90.0)), pool = sNoise(p * 0.16 + 70.0) * 0.7 + 0.3 * sNoise(p * 0.9 + 30.0);
    c *= 1.0 + 0.2 * (sheet - 0.5) - 0.16 * step(0.94, sheet) + 0.34 * (smoothstep(0.5, 0.62, pool) - 0.6 * smoothstep(0.6, 0.72, pool));
    return c * (1.0 - 0.42 * max(sLine(p.x, 1.0, 0.09, px.x), sLine(y, 8.0, 0.09, px.y)));
  }
  return c;
}
// Kind 0 is one plain colour: render and concrete, but also iron, cloth and sheet metal. Only what is upright and flat can be render: on a round
// pole or globe vSurf is not in metres, and the pattern would be stretched. What is nearly black or of a vivid colour is smooth,
// blue and green are mostly painted sheet. Upright pale metal is taken for render too, unless its kind is 'smooth'.
float coated(vec3 c, vec2 px) {
  if (vWall < 0.45 || vWall > 0.65) return 0.0;
  float top = max(max(c.r, max(c.g, c.b)), 0.001);
  return 0.8 * smoothstep(0.02, 0.12, dot(c, vec3(0.3, 0.6, 0.1))) * (1.0 - smoothstep(0.75, 0.9, 1.0 - min(c.r, min(c.g, c.b)) / top))
    * (1.0 - 0.8 * smoothstep(0.1, 0.4, 1.0 - c.r / top)) * (1.0 - smoothstep(0.1, 0.4, max(px.x, px.y)));
}
// Painted boards: each took its paint in its own way, and the edge over the next one, or the strip over the joint, throws a thin shade.
vec3 boarded(vec3 c, vec2 p) {
  bool lap = vPane < 1.5;
  float x = lap ? p.y : p.x, wide = lap ? BOARD / BOARDS : 2.0 * BOARD, px = max(fwidth(x), 1e-4), near = 1.0 - smoothstep(0.15, 0.6, px / wide);
  float nth = floor(x / wide), q = (x / wide - nth) * wide, d = min(q, wide - q);
  c *= mix(vec3(1.0), sPhoto.tint, photoOn) * (1.0 + near * 0.1 * (sHash(vec2(nth + 300.0, floor((lap ? p.x : p.y) / 4.7 + 9.0 * sHash(vec2(nth + 300.0, 7.0))) + 60.0)) - 0.5));
  float shade = lap ? clamp((0.012 - (wide - q)) / px + 0.5, 0.0, 1.0) + 0.35 * near * (1.0 - smoothstep(0.0, 0.045, wide - q))
    : (clamp((d - 0.024) / px + 0.5, 0.0, 1.0)) * (clamp((0.032 - d) / px + 0.5, 0.0, 1.0) + 0.35 * near * (1.0 - smoothstep(0.03, 0.06, d)));
  return c * (1.0 - 0.55 * min(shade, 1.0) * near - (1.0 - near) * 0.08);
}
vec3 surface(vec3 c) {
  int k = int(vKind + 0.5);
  if (sCoat > 0.0) { // clouds, and a little of what the rain has left
    vec2 p = vSurf;
    float cloud = sNoise(p * 0.45 + 40.0);
    c *= 1.0 + 0.1 * sCoat * (cloud - 0.5);
    c *= 1.0 - 0.04 * sCoat * smoothstep(0.35, 0.8, 0.5 * cloud + 0.25 * sNoise(vec2(p.x * 4.3 + 3.0 * cloud, p.y * 0.5)) + 0.25 * sNoise(p * vec2(7.0, 5.0)));
    return c * mix(vec3(1.0), sPhoto.tint, photoOn);
  }
  if (k == 6 && vPane > 0.5) return c; // kind 38: painted wood
  if (k == 0 || (k > 8 && k < 16) || k == 20) return drawn(c);
  vec2 p = vSurf;
  c *= 0.91 + 0.18 * sNoise(p * 0.45 + 40.0); // weathering
  if (k != 3 && k != 4 && vWall > 0.45 && vWall < 0.65) { // upright walls: a trace of rain streaks, and of splashed dirt near the ground. These are the houses people know, and well kept
    float streak = sNoise(vec2(p.x * 2.6, p.y * 0.11)) * sNoise(vec2(p.x * 0.5 + 9.0, p.y * 0.2 + 3.0));
    float foot = exp(-max(vSpot.y - 0.6, 0.0) * 0.9) * (0.5 + sNoise(p * 1.7));
    c *= 1.0 - (k == 1 ? 1.0 : 0.6) * vec3(0.05, 0.055, 0.065) * smoothstep(0.2, 0.8, streak) * smoothstep(1.0, 4.0, vSpot.y) - vec3(0.05, 0.055, 0.065) * foot;
  }
  if (k == 1 && abs(vPane - 5.0) < 0.5) { // kind 161: red walls with two dark courses in every six
    float near = 1.0 - smoothstep(0.2, 0.6, fwidth(vSpot.y)), course = fract(vSpot.y / 0.62);
    c *= mix(vec3(1.0), vec3(0.5, 0.52, 0.58), mix(0.33, step(course, 0.33), near));
  }
  if (k == 7 && vPane > 0.5) return boarded(c, p);
  if (photoOf(vec3(1.0)) < 0 || photoOn <= 0.0) return drawn(c);
  if (k == 6 || k == 8 || k == 19 || (k == 2 && abs(vPane - 1.0) > 0.5)) return drawn(c) * mix(vec3(1.0), sPhoto.tint, photoOn); // the photo has the grain, not the joints
  vec3 real = c * sPhoto.tint;
  if (k == 1) real *= mix(vec3(1.05, 1.02, 0.99), vec3(0.8, 0.78, 0.81), 0.8 * sNoise(p * vec2(0.4, 0.6) + 20.0) * (0.3 + sNoise(p * vec2(1.5, 3.2) + 5.0))); // batches from different kilns
  if (k == 3) real = mix(real, vec3(0.09, 0.095, 0.055), 0.12 * smoothstep(0.55, 0.85, sNoise(p * vec2(1.1, 0.5) + 51.0))); // moss
  return photoOn < 1.0 ? mix(drawn(c), real, photoOn) : real;
}
// Roughness and metalness. Glass counts as a dim mirror: what shows in a pane by day is the sky, hardly the room.
vec2 surfaceFinish(inout vec3 c) {
  int k = int(vKind + 0.5);
  float wet = 1.0 - 0.45 * uRain;
  if (k == 9 || k == 14 || k == 15) { c = vec3(0.20, 0.23, 0.26); return vec2(0.07 + 0.08 * sNoise(vSurf * 0.7), 1.0); }
  if (k == 16) { // bare metal in the folds, dull patina where the rain runs
    float patina = smoothstep(0.02, 0.16, c.g - c.r);
    c *= mix(vec3(1.3, 1.0, 0.65), vec3(1.0), patina);
    return vec2((mix(0.5, 0.62, patina) - 0.14 * sNoise(vSurf * vec2(9.0, 1.5))) * wet, mix(0.6, 0.22, patina));
  }
  if (k == 12) return vPane > 0.5 ? vec2(0.42 + 0.1 * sNoise(vSurf * 3.0), 0.7) : vec2(0.28 + 0.12 * sNoise(vSurf * 3.0), 0.75);
  if (k == 5) return vec2((0.5 + 0.25 * sNoise(vSurf * vec2(2.0, 0.4))) * wet, 0.25);
  if (k == 11) return vec2(1.0, 0.0); // wetLook() does the mirroring
  if (k == 20) return vPane > 0.5 ? vec2(0.55, 0.0) : vec2(0.28 + 0.12 * sNoise(vSurf * 3.0 + 40.0), 0.0);
  if (k == 7 || k == 10) return vec2(0.55 * wet, 0.0);
  if (k == 3 || k == 4) return vec2(0.8 * wet, 0.0);
  if (k == 2 || k == 8 || k == 19) return vec2((k == 2 && vPane > 1.5 ? 0.6 : 0.88) * wet, 0.0);
  return vec2(k == 0 || k == 13 || (k == 6 && vPane > 0.5) ? 0.7 : 1.0, 0.0);
}
// Water mirrors the sky more the lower you look. In rain stone darkens, and level stone shines.
vec3 wetLook(vec3 c, vec3 n, vec3 v, float up) {
  int k = int(vKind + 0.5);
  float facing = clamp(dot(n, v), 0.0, 1.0), glance = pow(1.0 - facing, 4.0);
  if (k == 11) {
    // Rings spread from where Poseidon's jets land, six 4.9 m out and six 2.3 m out between them, and foam gathers there.
    vec2 q = vSpot.xz;
    float d = length(q), t = uClock, turn = atan(q.y, q.x) * 0.95493, calm = 1.0 / (1.0 + 30.0 * length(fwidth(q)));
    vec2 out1 = vec2((fract(turn + 0.5) - 0.5) * 1.0472 * d, d - 4.9), out2 = vec2((fract(turn) - 0.5) * 1.0472 * d, d - 2.3);
    vec2 from = dot(out1, out1) < dot(out2, out2) ? out1 : out2;
    float r = vPane > 0.5 && vPane < 1.5 ? length(from) : 9.0; // kind 75: a pool without lamps, and without the foam of Poseidon's
    // The slope of the surface: rings running outwards, and the chop they leave behind.
    vec2 radial = q / max(d, 0.01), away = (from.x * vec2(-radial.y, radial.x) + from.y * radial) / max(r, 0.01);
    vec2 slope = away * cos(r * 26.0 - t * 9.0) * exp(-r * 1.9) * 0.5
      + 0.34 * vec2(sNoise(q * 4.0 + t * 0.9) - 0.5, sNoise(q.yx * 4.0 - t * 0.8 + 31.0) - 0.5) + 0.3 * vec2(sNoise(q * 9.0 - t * 1.4 + 7.0) - 0.5, sNoise(q.yx * 9.0 + t * 1.2 + 57.0) - 0.5);
    vec3 m = normalize(n + mat3(viewMatrix) * vec3(slope.x, 0.0, slope.y) * (0.25 + 0.75 * calm)), back = reflect(-v, m) * mat3(viewMatrix);
    float foam = smoothstep(0.42, 0.08, r + 0.35 * (sNoise(q * 14.0 + t * 3.0) - 0.5));
    vec3 sky = pow(uHorizon, vec3(2.2)) * (1.0 - 0.8 * uNight), town = sky * vec3(0.3, 0.25, 0.18);
    vec3 mirror = mix(town, sky * mix(vec3(1.0), vec3(0.4, 0.58, 0.85), smoothstep(0.2, 0.9, back.y)), smoothstep(0.12, 0.3, back.y)); // houses low down, blue overhead
    float share = 0.02 + 0.98 * pow(1.0 - clamp(dot(m, v), 0.0, 1.0), 5.0);
    return mix(mix(c * (0.55 + 0.45 * uNight), mirror, share), sky * 0.8 + c * (0.2 + 1.4 * uNight), 0.5 * foam);
  }
  if (uRain <= 0.0 || k == 9 || (k > 10 && k < 16 && k != 13)) return c;
  float level = smoothstep(0.6, 0.95, up);
  float film = level > 0.0 ? smoothstep(0.42, 0.62, 0.7 * sNoise(vSurf * 0.55 + 23.0) + 0.3 * sNoise(vSurf * 2.3 + 4.0)) : 0.0; // puddles, with damp stone between
  return c * mix(1.0, mix(0.86, mix(0.62, 0.45, film), level), uRain) + uRain * level * pow(uHorizon, vec3(2.2)) * (0.03 + glance * mix(0.1, 0.42, film));
}
// How bright a lit hall is behind its pane, seen from the street: a wall 11 m in, pillars and beams before it, and rows of hanging lamps.
float hall(vec3 v, vec3 n) {
  vec3 Y = viewMatrix[1].xyz;
  float px = max(fwidth(vSurf.x), fwidth(vSurf.y)), near = (1.0 - smoothstep(0.1, 0.35, px)) * step(abs(dot(n, Y)), 0.3), glow = 0.42 + 0.6 * sNoise(vSurf * 0.45 + 11.0);
  if (near <= 0.0) return glow; // from afar, and in glass roofs
  vec2 into = -vec2(dot(v, cross(Y, n)), dot(v, Y)) / max(dot(v, n), 0.2), back = vSurf + into * 11.0;
  float up = fract(back.y / 5.0) * 5.0, light = (0.42 + 0.3 * sNoise(back * 0.3 + 5.0) + 0.07 * up) * mix(0.45, 1.0, smoothstep(1.0, 1.15, back.y + 0.5 * step(0.6, sHash(vec2(floor(back.x / 2.3), 7.0))))); // counters along the foot of it
  light = mix(0.42 + 0.2 * sNoise(back * vec2(0.3, 0.1) + 60.0), light, step(0.0, back.y)); // the floor
  for (int i = 1; i >= 0; i--) { // from the back to the front: what is nearer hides what is behind it
    float deep = 3.0 + 4.0 * float(i), soft = px * (1.0 + 0.12 * deep) + 0.02;
    vec2 at = vSurf + into * (deep + 1.5), hang = vec2((fract(at.x / 3.0) - 0.5) * 3.0, fract(at.y / 5.0) * 5.0 - 3.3), q = vSurf + into * deep;
    float d = length(hang * vec2(1.0, 1.3)) + 9.0 * step(at.y, 0.0), cord = smoothstep(soft, 0.0, abs(hang.x)) * step(0.0, hang.y) * step(hang.y, 1.0) * step(0.0, at.y);
    light *= 1.0 - 0.35 * cord * smoothstep(0.06, 0.02, px);
    light += (1.5 * (1.0 - smoothstep(0.17, 0.19 + soft, d)) + 0.3 * exp(-d * 1.5)) * (1.0 - 0.3 * float(i));
    float bar = min(abs(fract(q.x / 6.0) - 0.5) * 6.0 - 0.17, abs(fract(q.y / 5.0) - 0.88) * 5.0 - 0.13); // pillars and beams
    light = mix(0.16 + 0.1 * float(i), light, max(smoothstep(-soft, soft, bar), step(q.y, 0.0)));
  }
  return mix(glow, light, near);
}
// How bright a lit room is behind its pane: cupboards and shelves along a back wall 4 m in, and a row of lamps half way.
float room(vec3 v, vec3 n) {
  vec3 Y = viewMatrix[1].xyz;
  float px = max(fwidth(vSurf.x), fwidth(vSurf.y)), near = (1.0 - smoothstep(0.08, 0.3, px)) * step(abs(dot(n, Y)), 0.3) * vRoom; // not in glass roofs
  if (near <= 0.0) return 0.42 + 0.6 * sNoise(vSurf * 0.45 + 11.0);
  vec2 into = -vec2(dot(v, cross(Y, n)), dot(v, Y)) / max(dot(v, n), 0.2), back = vSurf + into * 4.0, mid = vSurf + into * 2.0;
  float y = fract(back.y / 3.5) * 3.5, storey = floor(back.y / 3.5), soft = px * 1.5 + 0.03;
  float light = 0.34 + 0.3 * sNoise(back * 0.45 + 11.0) + 0.1 * y;
  float x = back.x / 1.3 + 0.6 * sHash(vec2(storey, 3.0)), what = sHash(vec2(floor(x), storey + 29.0)), side = (0.5 - abs(fract(x) - 0.5)) * 1.3;
  float tall = what < 0.3 ? 0.0 : what < 0.65 ? 0.9 : 1.5 + what; // gaps, low cupboards, bookcases
  float body = smoothstep(0.0, soft, side - 0.03) * smoothstep(0.0, soft, tall - y);
  float shelf = tall > 1.0 ? 0.25 + 0.45 * sHash(vec2(floor(back.x * 14.0), floor(y / 0.38) + storey * 9.0)) * (1.0 - smoothstep(0.02, 0.06, px)) : 0.3;
  if (tall > 1.0) shelf *= 1.0 - 0.5 * sLine(y, 0.38, 0.05, px);
  light *= mix(1.0, 0.45 + shelf, near * body);
  vec2 lamp = vec2((fract(mid.x / 2.4) - 0.5) * 2.4, fract(mid.y / 3.5) * 3.5 - 2.75);
  float d = length(lamp * vec2(0.6, 1.0));
  return light + near * (0.9 * (1.0 - smoothstep(0.09, 0.11 + px, d)) + 0.3 * exp(-d * 1.5));
}
// After dark: floodlights at the foot of the walls, lit windows, and lights running round the wheel.
vec3 nightLight(vec3 c, vec3 v, vec3 n) {
  int k = int(vKind + 0.5);
  if (k == 0 || k == 13 || (k == 7 && vPane > 0.5)) return vec3(0.0);
  if (k == 1 && vPane > 6.5) return c * vec3(0.9, 0.6, 0.34) * (0.12 + 0.3 * exp(-max(vSpot.y - 4.0, 0.0) / 4.0)) * uFlood; // kind 225: the art museum's walls, with a little light at the foot
  if (k == 1 && vPane > 5.5) return c * vec3(2.6, 1.5, 0.35) * mix(1.1, 0.5, fract((vSpot.y - 23.3) / 1.067)); // kind 193: its attic, each step lit from its foot
  if (k == 1 && vPane > 0.1 && vPane < 0.5) return c * vec3(1.7, 0.95, 0.32) * (0.12 + 0.75 * smoothstep(3.5, 10.4, vSpot.y)) * (1.0 - 0.7 * smoothstep(10.6, 11.4, vSpot.y)) * (0.75 + 0.5 * sNoise(vSurf * vec2(0.4, 0.15) + 9.0)); // brickLit: the station's walls, lit from under eaves 10.5 m up
  if (k == 1 && vPane > 3.5) return uFlood * c * vec3(0.9, 0.66, 0.4) * 0.3 * (0.22 + 0.78 * exp(-max(vSpot.y, 0.0) / 11.0)) * vWall; // mixed brick: only the light of the street
  if (k == 1 && vPane > 2.5) return c * vec3(3.0, 1.2, 0.1) * mix(1.25, 0.55, clamp((vSpot.y - 4.0) / 14.0, 0.0, 1.0)); // the museum's loggia, lit from its floor
  if (k == 1 && vPane > 0.5) return vPane > 1.5 ? c * vec3(0.9, 0.6, 0.34) * 0.12 * uFlood : c * vec3(3.4, 1.75, 0.22) * (0.75 + 0.35 * sNoise(vSurf * 0.6 + 30.0)) * mix(1.35, 0.22, smoothstep(11.6, 12.8, vSpot.y)); // the museum's frieze, lit from the ledge below it
  if (k == 2 && vPane > 2.5) return uFlood * c * vec3(1.9, 1.6, 1.25) * vWall * mix(1.6, 0.25, clamp((vSpot.y - 5.0) / 4.8, 0.0, 1.0)); // kind 98: pillars on a balcony 5 m up, each with a lamp at its foot
  if (k == 20) return c * vec3(0.5, 0.32, 0.17) * vWall;
  if (k == 9) return vec3(0.95, 0.40, 0.10) * 0.8;
  if (k == 14) return vec3(0.0);
  if (k == 15) return vec3(1.0, 0.56, 0.22) * (vRoom > 1.5 ? hall(v, n) : room(v, n));
  if (k == 4 && vPane > 0.5) return c * vec3(-0.18, 0.6, 1.5) * (0.4 + 2.4 * pow(sNoise(vSurf * 0.22 + 3.0), 3.0)); // kind 36: a roof of sheets in blue light, brighter where a lamp stands
  if (k == 10 && vPane > 5.5) return c * vec3(0.95, 1.05, 0.1) * mix(0.28, 0.95, clamp(vSpot.y / 3.4, 0.0, 1.0)); // kind 202: a wall under yellow-green lamps 3 m up
  if (k == 10 && vPane > 3.5) return vPane > 4.5 ? vec3(-0.02, 0.07, 0.75) : vec3(0.6, 0.95, 1.5); // kinds 170 and 138: a glowing blue board, and the white letters on it
  if (k == 10 && vPane > 1.5) return vPane > 2.5 ? vec3(-0.25, 0.8, 0.25) : vec3(-0.15, 0.34, 0.07); // kinds 106 and 74: thin green tubes and broad green panels; the red below zero keeps the night grade from turning them olive
  if (k == 10 && vPane > 0.5) return vec3(1.0, 0.72, 0.4) * 1.7; // kind 42: small bulbs, white by day
  if (k == 10) {
    float a = atan(vSpot.y, vSpot.x) / 6.2832, q = a * 3.0 - length(vSpot.xy) * 0.02 - uClock * 0.08;
    float h = 0.5 + 0.5 * cos(6.2832 * q); // blue and white, brighter where the light runs
    float d = length(vSpot.xy), side = abs(d - 27.0); // the wheel's rim
    vec2 at = side < 0.35 ? vec2(a * 6.2832 * d, side) : vec2(d, 0.0); // along and across a rim, or out along a spoke
    float wide = fwidth(vSpot.x) + fwidth(vSpot.y), bulb = mix(smoothstep(0.13, 0.07, length(vec2((fract(at.x / 0.6) - 0.5) * 0.6, at.y))) * 2.2, 0.7, smoothstep(0.1, 0.35, wide));
    return (0.22 + bulb) * mix(vec3(0.03, 0.3, 1.0), vec3(0.45, 0.8, 1.0), h * h);
  }
  if (k == 12 && vPane > 0.5) { float glint = sNoise(vSurf * vec2(1.7, 5.0) + n.xy * 3.0); return c * vec3(1.0, 0.68, 0.26) * (0.45 + 0.9 * glint * glint) * uFlood; } // kind 44: steel under a yellow ceiling
  if (k == 11) return vPane > 1.5 ? vec3(0.0) : vPane > 0.5 ? vec3(0.01, 0.1, 0.075) : vec3(0.03, 0.22, 0.27);
  if (k == 16 && vPane > 0.5) return vPane > 1.5 ? c * 0.12 : c * vec3(0.03, 1.0, 0.4) * (0.12 + 1.5 * vWall * vWall) * mix(1.15, 0.6, clamp(vSpot.y / 9.0, 0.0, 1.0)) * uFlood; // Poseidon stands in green light
  float reach = 0.22 + 0.78 * exp(-max(vSpot.y, 0.0) / 11.0);
  return uFlood * c * (k == 12 ? vec3(0.9, 0.7, 0.45) : (k == 8 || k == 16 || k == 19 ? vec3(0.62, 0.58, 0.48) : vec3(0.9, 0.62, 0.34)) * reach * vWall);
}
`;

const TREAD_PALE = paint('#a09a8d', 'step'), PAVING = paint('#9b9588', 'paving');
const NICHE = paint('#a5906a', 'brick');
const PLANT = paint('#a9adab', 'smooth'); // sheet metal on the roofs
/** Tiny modelling kit: collects coloured primitives and merges them into one BufferGeometry. */
export function createKit() {
  const UP = new THREE.Vector3(0, 1, 0), color = new THREE.Color();
  const at = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);

  function parts() {
    const chunks = [];
    let size = 0;
    const push = (a, n, hex, flat) => {
      color.set(hex);
      const kind = KIND_OF.get(hex) ?? 0;
      // Panes also carry a number 0..7, so that each differs a little: one per triangle fan, or one for a whole shape.
      let ids = null;
      if (kind === KIND.pane || kind === KIND.paneLit || kind === KIND.paneRoom || kind === KIND.paneHall) {
        ids = new Uint8Array(a.length / 9);
        for (let i = 0; i < ids.length; i++) { const k = flat ? i * 9 : 0; ids[i] = Math.abs(Math.round(a[k] * 7.3 + a[k + 1] * 13.7 + a[k + 2] * 5.1)) % 8; }
      }
      chunks.push([size, a, n, color.r, color.g, color.b, kind, ids]);
      size += a.length;
    };
    const p = {
      add(geo, hex, matrix, flat = false) {
        if (geo.index) { p.put({ pos: geo.attributes.position.array, nor: geo.attributes.normal?.array, index: geo.index.array }, hex, matrix, flat); return; }
        if (matrix) geo.applyMatrix4(matrix);
        if (flat) geo.computeVertexNormals();
        push(geo.attributes.position.array, geo.attributes.normal.array, hex, flat);
      },
      /** The same for a shape from quick-shapes.js. */
      put({ pos, nor, index }, hex, matrix, flat = false) { push(...loose(pos, nor, index, matrix, flat), hex, flat); },
      tris(list, hex, matrix = null) {
        const a = new Float32Array(list), e = matrix?.elements;
        if (e) for (let i = 0; i < a.length; i += 3) {
          const x = a[i], y = a[i + 1], z = a[i + 2], w = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15]);
          a[i] = (e[0] * x + e[4] * y + e[8] * z + e[12]) * w; a[i + 1] = (e[1] * x + e[5] * y + e[9] * z + e[13]) * w; a[i + 2] = (e[2] * x + e[6] * y + e[10] * z + e[14]) * w;
        }
        color.set(hex);
        chunks.push([size, a, flatNormals(a), color.r, color.g, color.b, KIND_OF.get(hex) ?? 0]);
        size += a.length;
      },
      box(w, h, d, hex, x, y, z) { p.put(box(w, h, d), hex, at(x, y, z)); },
      block(x0, x1, y0, y1, z0, z1, hex) { p.box(x1 - x0, y1 - y0, z1 - z0, hex, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); },
      /** Centred at y; flat facets when it has few sides (stonework), smooth otherwise. */
      cyl(rTop, rBottom, h, sides, hex, x, y, z) { p.put(cylinder(rTop, rBottom, h, sides, Math.PI / sides), hex, at(x, y, z), sides <= 8); },
      ball(r, hex, x, y, z) { p.add(new THREE.SphereGeometry(r, 8, 5), hex, at(x, y, z)); },
      lathe(profile, sides, hex, x, y, z) {
        p.add(new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), sides), hex, at(x, y, z), true);
      },
      /** Tapered, round-ended rod from a to b. */
      limb(a, b, ra, rb, hex, sides = 8) {
        const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), len = d.length();
        const m = new THREE.Matrix4().compose(A.clone().addScaledVector(d, 0.5), new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()), new THREE.Vector3(1, 1, 1));
        p.put(cylinder(rb, ra, len, sides), hex, m);
      },
      /** Walls along a closed convex ring [[x,z],...]; topRing gives a batter. Normals face outward. */
      walls(ring, y0, y1, hex, topRing = ring) {
        const out = [], s = winding(ring);
        for (let i = 0; i < ring.length; i++) {
          const k = (i + 1) % ring.length;
          const a = ring[i], b = ring[k], c = topRing[k], d = topRing[i];
          const A = [a[0], y0, a[1]], B = [b[0], y0, b[1]], T = [c[0], y1, c[1]], D = [d[0], y1, d[1]];
          if (s < 0) out.push(...A, ...B, ...T, ...A, ...T, ...D); else out.push(...B, ...A, ...D, ...B, ...D, ...T);
          // Closed ends: overhangs need an underside, ledges a top.
          if (i > 0 && k > 0) { const O = [ring[0][0], y0, ring[0][1]], Q = [topRing[0][0], y1, topRing[0][1]]; if (s < 0) out.push(...O, ...B, ...A, ...Q, ...D, ...T); else out.push(...O, ...A, ...B, ...Q, ...T, ...D); }
        }
        p.tris(out, hex);
      },
      /** Upright walls, flat top and underside on any simple ring. */
      prism(ring, y0, y1, hex, topHex) {
        const w = [], t = [], s = winding(ring);
        ring.forEach((a, i) => {
          const b = ring[(i + 1) % ring.length], A = [a[0], y0, a[1]], B = [b[0], y0, b[1]], T = [b[0], y1, b[1]], D = [a[0], y1, a[1]];
          if (s < 0) w.push(...A, ...B, ...T, ...A, ...T, ...D); else w.push(...B, ...A, ...D, ...B, ...D, ...T);
        });
        for (const f of THREE.ShapeUtils.triangulateShape(ring.map((v) => new THREE.Vector2(...v)), [])) {
          const [a, b, c] = f.map((i) => ring[i]), up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0;
          for (const v of up ? [a, b, c] : [a, c, b]) t.push(v[0], y1, v[1]);
          for (const v of up ? [a, c, b] : [a, b, c]) w.push(v[0], y0, v[1]); // seen from below where it overhangs
        }
        p.tris(w, hex); p.tris(t, topHex);
      },
      /** Big flat-roofed brick hall: stone plinth down to y0, shallow brick strips, string course and coping. No strips where `bare(x, z)`; `taken` = [x0, x1, z0, z1] boxes that stand on the roof. */
      hall(ring, y0, top, bare = () => false, taken = [], wall = C.yellow) {
        p.prism(p.grow(ring, 0.15), y0, 0.7, C.rubbleDark, C.graniteDark);
        p.prism(ring, 0.7, top, wall, C.roofing);
        ring.forEach((a, i) => {
          const b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(l / 4.6);
          if (n < 2) return;
          const ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, turn = new THREE.Matrix4().makeRotationY(Math.atan2(-uz, ux));
          const put = (t, y, w, h, d, hex) => { const x = a[0] + ux * t, z = a[1] + uz * t; if (!bare(x, z)) p.add(new THREE.BoxGeometry(w, h, d), hex, turn.clone().setPosition(x, y, z)); };
          const bay = l / n, foot = 4, high = top - 3.4, w = bay - 2.1;
          for (let k = 1; k < n; k++) put(bay * k, (top - 0.9) / 2, 0.9, top - 2.3, 0.7, wall);
          for (let k = 0; k < n; k++) { // blind window in every bay: darker brick in a raised frame, on a stone sill
            const t = bay * (k + 0.5);
            put(t, (foot + high) / 2, w, high - foot, 0.06, NICHE); put(t, foot - 0.1, w + 0.7, 0.2, 0.6, C.granite);
            for (const s of [-1, 1]) { put(t + s * (w / 2 + 0.11), (foot + high) / 2, 0.22, high - foot, 0.36, wall); }
            put(t, high + 0.15, w + 0.44, 0.3, 0.4, wall);
          }
          for (let k = 0, m = Math.floor(l / 0.8); k < m; k++) put((l * (k + 0.5)) / m, top - 0.32, 0.36, 0.42, 0.62, wall); // toothed course under the coping
        });
        p.prism(p.grow(ring, 0.25), top - 1.6, top - 1.25, C.yellowDark, C.yellowDark);
        p.flatRoof(p.grow(ring, 0.3), top - 0.1, top + 0.45);
        // What stands on every big flat roof: domed roof lights, vent pipes and a few boxes of machinery, clear of the edge and of `taken`.
        const flat = ring.flat(), y = top + 0.1, free = (x, z, r) => !taken.some(([a, b, c, d]) => x > a - r && x < b + r && z > c - r && z < d + r)
          && [[-r, -r], [r, -r], [r, r], [-r, r], [0, r], [0, -r], [r, 0], [-r, 0]].every(([u, v]) => pointInRing(x + u, z + v, flat));
        const xs = ring.map((v) => v[0]), zs = ring.map((v) => v[1]);
        for (let x = Math.min(...xs) + 4, i = 0; x < Math.max(...xs); x += 6.5, i++) for (let z = Math.min(...zs) + 4, k = 0; z < Math.max(...zs); z += 6.5, k++) {
          const what = (i * 7 + k * 5) % 11;
          if (what % 3 === 0 && free(x, z, 2)) { p.box(1.5, 0.4, 1.5, PLANT, x, y + 0.2, z); p.cyl(0.5, 0.92, 0.24, 4, C.white, x, y + 0.52, z); }
          else if (what === 4 && free(x, z, 2.6)) { p.box(3, 1.5, 2, PLANT, x, y + 0.9, z); p.cyl(0.6, 0.6, 0.2, 12, C.dark, x - 0.6, y + 1.72, z); p.box(0.7, 0.6, 2.4, C.graniteDark, x + 0.9, y + 0.4, z + 1); }
          else if (what % 3 === 2 && free(x, z, 1)) { p.cyl(0.14, 0.14, 0.9, 8, C.dark, x, y + 0.45, z); p.cyl(0.05, 0.28, 0.16, 8, C.dark, x, y + 1, z); }
        }
      },
      /** Felt roof sunk behind a stone parapet that rises from y0 to y1. */
      flatRoof(ring, y0, y1) {
        const inner = p.grow(ring, -0.45), out = [], s = winding(ring), floor = y1 - 0.35;
        p.prism(ring, y0, floor, C.granite, C.roofing);
        const quad = (A, B, T, D) => (s < 0 ? out.push(...A, ...B, ...T, ...A, ...T, ...D) : out.push(...B, ...A, ...D, ...B, ...D, ...T));
        ring.forEach((a, i) => {
          const k = (i + 1) % ring.length, b = ring[k], c = inner[k], d = inner[i], at = (v, y) => [v[0], y, v[1]];
          quad(at(a, floor), at(b, floor), at(b, y1), at(a, y1)); quad(at(a, y1), at(b, y1), at(c, y1), at(d, y1)); quad(at(d, y1), at(c, y1), at(c, floor), at(d, floor));
        });
        p.tris(out, C.granite);
      },
      /** The ring moved outward by d metres, for plinths and cornices. */
      grow(ring, d) {
        const s = -winding(ring) * d, n = ring.length;
        const out = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(-(b[1] - a[1]) / l) * s, ((b[0] - a[0]) / l) * s]; };
        return ring.map((v, i) => {
          const a = out(ring[(i + n - 1) % n], v), b = out(v, ring[(i + 1) % n]), k = 1 / Math.max(0.4, 1 + (a[0] * b[0] + a[1] * b[1]) / (d * d));
          return [v[0] + (a[0] + b[0]) * k, v[1] + (a[1] + b[1]) * k];
        });
      },
      /** Hipped roof over a convex ring, shrinking to `top` (0..1) of its size. */
      roof(ring, y0, y1, hex, top = 0) {
        const cx = ring.reduce((n, v) => n + v[0], 0) / ring.length, cz = ring.reduce((n, v) => n + v[1], 0) / ring.length;
        const up = ring.map(([x, z]) => [cx + (x - cx) * top, cz + (z - cz) * top]);
        p.walls(ring, y0, y1, hex, up);
      },
      /** Rectangular hall with a pitched roof; ridge runs along 'x' or 'z'. */
      gable(x0, x1, z0, z1, y0, eave, ridge, along, wall, roofHex) {
        p.block(x0, x1, y0, eave, z0, z1, wall);
        const X = along === 'x', u0 = X ? x0 : z0, u1 = X ? x1 : z1, v0 = X ? z0 : x0, v1 = X ? z1 : x1, vm = (v0 + v1) / 2;
        const P = (u, y, v) => (X ? [u, y, v] : [v, y, u]);
        const tri = (a, b, c) => (X ? [...a, ...b, ...c] : [...a, ...c, ...b]);
        p.tris([...tri(P(u0, eave, v0), P(u0, eave, v1), P(u0, ridge, vm)), ...tri(P(u1, eave, v1), P(u1, eave, v0), P(u1, ridge, vm))], wall);
        const o = 0.4, drop = (o * (ridge - eave)) / (vm - v0), a = u0 - o, b = u1 + o, e = eave - drop + 0.12, t = ridge + 0.12; // small overhang
        const both = (i, j, k) => [...tri(i, j, k), ...tri(i, k, j)]; // seen from below too, at the overhang
        p.tris([
          ...both(P(a, e, v1 + o), P(b, e, v1 + o), P(b, t, vm)), ...both(P(a, e, v1 + o), P(b, t, vm), P(a, t, vm)),
          ...both(P(b, e, v0 - o), P(a, e, v0 - o), P(a, t, vm)), ...both(P(b, e, v0 - o), P(a, t, vm), P(b, t, vm)),
        ], roofHex);
      },
      /** Half-elliptical choir bulging towards +x from (x, z), with a half-cone roof. */
      apse(x, z, rz, rx, y0, eave, top, wall, roofHex, frame, glass = C.glass) {
        const n = 7, w = [], r = [], pt = (i, k) => { const a = -Math.PI / 2 + (i / n) * Math.PI; return [x + Math.cos(a) * rx * k, z + Math.sin(a) * rz * k]; };
        for (let i = 0; i < n; i++) {
          const a = pt(i, 1), b = pt(i + 1, 1), c = pt(i, 1.04), d = pt(i + 1, 1.04);
          w.push(b[0], y0, b[1], a[0], y0, a[1], a[0], eave, a[1], b[0], y0, b[1], a[0], eave, a[1], b[0], eave, b[1]);
          r.push(d[0], eave, d[1], c[0], eave, c[1], x, top, z, c[0], eave, c[1], d[0], eave, d[1], x, eave, z);
          const m = pt(i + 0.5, 0.985), l = Math.hypot(m[0] - x, m[1] - z);
          if (i % 2) p.window(m[0], m[1], (m[0] - x) / l, (m[1] - z) / l, eave * 0.32, 1.3, eave * 0.42, true, glass, 0.15, frame, 3);
        }
        p.tris(w, wall); p.tris(r, roofHex);
      },
      /** Opening panel standing `out` metres proud of a wall point, facing (nx, nz). y = sill. */
      window(x, z, nx, nz, y, w, h, arched, hex, out = 0.06, frame = null, bars = 0) {
        const s = new THREE.Shape(), hw = w / 2;
        s.moveTo(-hw, 0); s.lineTo(hw, 0);
        if (arched) { s.lineTo(hw, h - hw); s.absarc(0, h - hw, hw, 0, Math.PI, false); } else { s.lineTo(hw, h); s.lineTo(-hw, h); }
        s.closePath();
        p.add(new THREE.ShapeGeometry(s, 5), hex, at(x + nx * out, y, z + nz * out).multiply(new THREE.Matrix4().makeRotationY(Math.atan2(nx, nz))));
        if (!frame) return;
        // Raised surround (front, reveal, outer edge) and flat glazing bars.
        const put = at(x + nx * out, y, z + nz * out).multiply(new THREE.Matrix4().makeRotationY(Math.atan2(nx, nz)));
        const F = 0.24, D = 0.16, line = (e) => {
          const l = [[hw + e, -e]];
          if (arched) for (let i = 0; i <= 6; i++) { const q = (i / 6) * Math.PI; l.push([Math.cos(q) * (hw + e), h - hw + Math.sin(q) * (hw + e)]); } else l.push([hw + e, h + e], [-hw - e, h + e]);
          return [...l, [-hw - e, -e], l[0]];
        };
        const inn = line(0), ext = line(F), t = [], quad = (a, b, c, d) => t.push(...a, ...b, ...c, ...a, ...c, ...d);
        for (let i = 0; i + 1 < inn.length; i++) {
          const [a, b, c, d] = [inn[i], inn[i + 1], ext[i + 1], ext[i]];
          quad([...d, D], [...c, D], [...b, D], [...a, D]);
          quad([...a, D], [...b, D], [...b, 0], [...a, 0]);
          quad([...d, -0.5], [...c, -0.5], [...c, D], [...d, D]); // rooted in the wall, which may lean back
        }
        p.tris(t, frame, put);
        if (!bars) return;
        const g = [], bar = (x0, x1, y0, y1) => quad2(g, x0, x1, y0, y1, 0.04);
        bar(-0.05, 0.05, 0, h - 0.02);
        for (let i = 1; i <= bars; i++) { const v = ((h - (arched ? hw : 0)) * i) / (bars + (arched ? 0 : 1)); bar(-hw, hw, v - 0.05, v + 0.05); }
        p.tris(g, frame, put);
      },
      disc(r, hex, x, y, z, nx, nz, out) {
        p.add(new THREE.CircleGeometry(r, 20), hex, at(x + nx * out, y, z + nz * out).multiply(new THREE.Matrix4().makeRotationY(Math.atan2(nx, nz))));
      },
      /** Smooth organic tube through [x, y, z, ru, rv] sections; `ref` is the axis that rv points along. */
      loft(sections, hex, ref = 'z', sides = 10) {
        const V = (q) => new THREE.Vector3(...q), pts = sections.map(V), curve = new THREE.CatmullRomCurve3(pts), n = (pts.length - 1) * 3;
        const R = V(ref === 'z' ? [0, 0, 1] : ref === 'y' ? [0, 1, 0] : [1, 0, 0]), pos = [], idx = [], c = new THREE.Vector3();
        const cap = (q) => pos.push(q.x, q.y, q.z);
        for (let i = 0; i <= n; i++) {
          const t = i / n, f = t * (pts.length - 1), k = Math.min(Math.floor(f), pts.length - 2), w = f - k, e = w * w * (3 - 2 * w);
          const ru = sections[k][3] + (sections[k + 1][3] - sections[k][3]) * e, rv = sections[k][4] + (sections[k + 1][4] - sections[k][4]) * e;
          const T = curve.getTangent(t), U = T.clone().cross(R).normalize(), W = U.clone().cross(T);
          curve.getPoint(t, c);
          if (!i) cap(c.clone().addScaledVector(T, -Math.min(ru, rv) * 0.5));
          for (let j = 0; j < sides; j++) { const q = (j / sides) * Math.PI * 2; cap(c.clone().addScaledVector(U, Math.cos(q) * ru).addScaledVector(W, Math.sin(q) * rv)); }
          if (i === n) cap(c.clone().addScaledVector(T, Math.min(ru, rv) * 0.5));
        }
        const last = (n + 1) * sides + 1;
        for (let j = 0; j < sides; j++) {
          const j1 = (j + 1) % sides;
          idx.push(0, 1 + j, 1 + j1, last, last - sides + j1, last - sides + j);
          for (let i = 0; i < n; i++) { const a = 1 + i * sides + j, b = 1 + i * sides + j1; idx.push(a, a + sides, b, b, a + sides, b + sides); }
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
        p.add(g, hex);
      },
      /** Scaled body-space helper for statues: limbs get spherical joints, rods flat ends. */
      figure(k, x, y, z, hex) {
        const v = ([a, b, c]) => [x + a * k, y + b * k, z + c * k];
        const ball = (r, a, b, c) => p.ball(r * k, hex, ...v([a, b, c]));
        const rod = (a, b, ra, rb) => p.limb(v(a), v(b), ra * k, rb * k, hex, 8);
        return {
          ball, rod,
          loft: (list, ref) => p.loft(list.map(([a, b, c, ru, rv]) => [...v([a, b, c]), ru * k, rv * k]), hex, ref),
          fin(a, b, c, d) { const [A, B, D, E] = [a, b, c, d].map(v); p.tris([...A, ...B, ...D, ...A, ...D, ...E, ...A, ...D, ...B, ...A, ...E, ...D], hex); },
          bowl(profile, a, b, c) { p.add(new THREE.LatheGeometry(profile.map(([q, h]) => new THREE.Vector2(q * k, h * k)), 28), hex, at(...v([a, b, c]))); },
          limb(a, b, ra, rb) { rod(a, b, ra, rb); ball(ra * 0.98, ...a); ball(rb * 0.98, ...b); },
        };
      },
      merge() {
        const g = new THREE.BufferGeometry();
        const pos = new Float32Array(size), nor = new Float32Array(size), col = new Float32Array(size), kind = new Uint8Array(size / 3);
        for (const [o, a, n, cr, cg, cb, k, ids] of chunks) {
          if (k) kind.fill(k, o / 3, (o + a.length) / 3);
          if (ids) for (let i = 0; i < ids.length; i++) kind.fill(k + 32 * ids[i], o / 3 + i * 3, o / 3 + i * 3 + 3);
          pos.set(a, o); nor.set(n, o);
          for (let i = o; i < o + a.length; i += 3) { col[i] = cr; col[i + 1] = cg; col[i + 2] = cb; }
        }
        g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
        g.setAttribute('color', new THREE.BufferAttribute(col, 3));
        g.setAttribute('aKind', new THREE.BufferAttribute(kind, 1));
        g.computeBoundingSphere();
        return g;
      },
    };
    return p;
  }
  function quad2(out, x0, x1, y0, y1, z) { out.push(x0, y0, z, x1, y0, z, x1, y1, z, x0, y0, z, x1, y1, z, x0, y1, z); }
  /** Sign of the ring's area in (x, z); +1 means a -> b -> up faces inward. */
  function winding(ring) {
    let a = 0;
    ring.forEach((v, i) => { const w = ring[(i + 1) % ring.length]; a += v[0] * w[1] - w[0] * v[1]; });
    return a < 0 ? -1 : 1;
  }
  return { parts };
}
