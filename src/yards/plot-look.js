// How garden walls and picket fences look close up (T26): every stone of a wall shows its own piece of photographed granite, with worn edges, lichen
// on top and earth thrown up at the foot; fences show brush strokes, and here and there paint that has come off. Plain walls are photographed concrete,
// cast in lengths of 2.4 m, with streaks below the cap and green at the foot.
// Until the photos are there, only the worn edges and the dirt. The shapes say where on a stone or board a point lies: pieces() below.
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const PHOTOS = ['granite-blocks', 'paint-peeling', 'concrete', 'brick-red'];
/** `what` in pieces() for a plain wall. */
export const PLAIN = 0.25;
/** The same for one of brick. */
export const BRICK = 0.4;

/** The middles of the five longest stones in the photo, in metres: a stone of up to 0.6 x 0.4 m cut from there has no joint across it. */
const CUTS = [[1.03, 1.53], [1.73, 1.08], [1.15, 0.64], [0.76, 0.22], [0.67, 1.98]];

/** The box without the sides that nobody sees: '+y' its top, '-y' its underside, 'z' both ends. */
export function without(box, hidden) {
  const order = ['+x', '-x', '+y', '-y', '+z', '-z'], keep = [];
  order.forEach((side, i) => { if (!hidden.includes(side) && !hidden.includes(side[1])) for (let k = 0; k < 6; k++) keep.push(box.index.getX(6 * i + k)); });
  box.setIndex(keep);
  return box;
}

export const CLEAN = 50;

/** parts: [geometry, colour][] as for model(), boxes only. Adds to `geometry`, made of them, for each corner: its place on its own box, half the size
 * of that box, and `what`: 1 and more a stone (from CLEAN on one without earth at its foot), below 0 a board, PLAIN a plain wall, BRICK one of brick, 0 the mortar inside a wall. */
export function pieces(THREE, geometry, parts, what) {
  const at = [], half = [], box = new THREE.Box3(), mid = new THREE.Vector3(), size = new THREE.Vector3();
  parts.forEach(([g], i) => {
    const p = (g.index ? g.toNonIndexed() : g).attributes.position;
    box.setFromBufferAttribute(p); box.getCenter(mid); box.getSize(size);
    for (let k = 0; k < p.count; k++) { at.push(p.getX(k) - mid.x, p.getY(k) - mid.y, p.getZ(k) - mid.z); half.push(size.x / 2, size.y / 2, size.z / 2, what(i)); }
  });
  geometry.setAttribute('pieceAt', new THREE.Float32BufferAttribute(at, 3));
  geometry.setAttribute('pieceHalf', new THREE.Float32BufferAttribute(half, 4));
  return mergeVertices(geometry); // four corners to a side instead of six
}

export function plotLook(ctx, material) {
  const photo = ctx.materials.use(PHOTOS);
  material.name = 'plot-edges';
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, photo.uniforms);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec3 pieceAt; attribute vec4 pieceHalf;
        varying vec4 vPieceAt; varying vec4 vPieceHalf; varying vec3 vPieceFace; varying vec4 vPieceCut;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        {
          #ifdef USE_INSTANCING
            mat4 plot = instanceMatrix;
          #else
            mat4 plot = mat4(1.0);
          #endif
          float longer = length(plot[2].xyz), deeper = length(plot[0].xyz);
          vPieceAt = vec4(pieceAt.x * deeper, pieceAt.y, pieceAt.z * longer, position.y + (pieceHalf.w >= ${CLEAN}.0 ? 1.0 : 0.0));
          vPieceHalf = vec4(pieceHalf.x * deeper, pieceHalf.y, pieceHalf.z * longer, pieceHalf.w);
          if (pieceHalf.w > 0.1 && pieceHalf.w < 0.5) { // a plain wall runs on from piece to piece: its place is that along the whole wall
            float taller = length(plot[1].xyz);
            vec2 along = normalize(plot[2].xz);
            if (dot(along, vec2(0.83, 0.56)) < 0.0) along = -along; // half the pieces stand the other way round
            vPieceAt.yw *= taller; vPieceHalf.y *= taller;
            vPieceAt.z = dot((plot * vec4(position, 1.0)).xz, along);
          }
          vPieceFace = normal;
          vec2 key = fract(plot[3].xz * vec2(0.1731, 0.2377)) + pieceHalf.w * vec2(0.377, 0.619);
          vec2 luck = fract(sin(vec2(dot(key, vec2(12.99, 78.23)), dot(key, vec2(39.35, 11.14)))) * 437.585);
          vec2 cuts[5] = vec2[5](${CUTS.map((c) => `vec2(${c.map((v) => v.toFixed(2))})`).join(', ')});
          vPieceCut = vec4(pieceHalf.w > 0.0 ? cuts[int(min(luck.x * 5.0, 4.0))] : luck * 1.1, luck);
        }`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        ${photo.glsl}
        varying vec4 vPieceAt; varying vec4 vPieceHalf; varying vec3 vPieceFace; varying vec4 vPieceCut;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        Photo piece = PHOTO_NONE;
        vec2 worn = vec2(0.0), piecePx, piecePy;
        {
          vec3 way = abs(vPieceFace);
          vec2 f = vPieceAt.zy, h = vPieceHalf.zy;
          if (way.y > max(way.x, way.z)) { f = vPieceAt.zx; h = vPieceHalf.zx; }
          else if (way.z > way.x) { f = vPieceAt.xy; h = vPieceHalf.xy; }
          vec2 px = piecePx = dFdx(f), py = piecePy = dFdy(f);
          float top = smoothstep(0.6, 0.9, vPieceFace.y), foot = vPieceAt.w; // foot: metres above the ground
          if (vPieceHalf.w > 0.5) {
            if (photoOn > 0.0) piece = photoFixed(0, vPieceCut.xy + f, px, py);
            vec2 in_ = h - abs(f) + 0.006 * sin(f.yx * 47.0 + vPieceCut.zw * 40.0); // not quite straight
            worn = smoothstep(0.045, 0.0, in_) * sign(f);
            float grain = dot(piece.tint, vec3(0.333));
            vec3 stone = diffuseColor.rgb * mix(vec3(1.0), piece.tint * mix(1.0, grain, 0.15), photoOn);
            stone *= (0.86 + 0.28 * vPieceCut.w) * mix(vec3(1.0), vec3(1.07, 0.98, 0.93), vPieceCut.z); // grey ones and pinkish ones
            stone *= 1.0 - 0.4 * max(abs(worn.x), abs(worn.y)) * (1.0 - 0.7 * top);
            vec2 spot = f * 11.0 + vPieceCut.zw * 40.0;
            float patch_ = 0.5 + 0.5 * sin(spot.x + 1.9 * sin(spot.y));
            float lichen = smoothstep(0.66, 0.95, patch_ + 0.3 * (1.0 - grain)) * (0.2 + 0.4 * top) * photoOn;
            stone = mix(stone, diffuse * vec3(0.2, 0.2, 0.12) * grain, lichen);
            float earth = smoothstep(0.2, 0.0, foot + 0.1 * (patch_ - 0.5)) * (1.0 - top);
            diffuseColor.rgb = mix(stone, diffuse * vec3(0.075, 0.07, 0.045), 0.65 * earth);
          } else if (vPieceHalf.w < -0.5) {
            bool lying = h.x > h.y; // the grain runs along the board
            vec2 a = lying ? f : f.yx, ax = lying ? px : px.yx, ay = lying ? py : py.yx;
            if (photoOn > 0.0 && (vPieceCut.w > 0.45 || foot < 0.3)) { piece = photoFixed(1, vPieceCut.xy + a, ax, ay); if (!lying) piece.tilt = piece.tilt.yx; }
            float line = dot(piece.tint, vec3(0.333)), off = smoothstep(0.15, 0.6, piece.tint.r - piece.tint.b);
            float old = smoothstep(0.62, 1.1, vPieceCut.w + 0.45 * smoothstep(0.3, 0.0, foot)) * photoOn;
            vec3 board = diffuseColor.rgb * mix(1.0, 0.93 + 0.07 * line, photoOn) * (0.93 + 0.1 * vPieceCut.z);
            board = mix(board, diffuse * vec3(0.2, 0.165, 0.13) * (0.5 + 0.5 * line), off * old);
            piece.tilt *= 0.25 + 0.75 * old;
            float algae = smoothstep(0.32, 0.0, foot + 0.2 * (vPieceCut.z - 0.5) - 0.04 * line);
            diffuseColor.rgb = mix(board, board * vec3(0.52, 0.56, 0.4), 0.75 * algae);
          } else if (vPieceHalf.w > 0.1) {
            float poured = vPieceHalf.w < 0.33 ? 1.0 : 0.0; // brick has no joints between lengths
            if (photoOn > 0.0) piece = photoFixed(poured > 0.5 ? 2 : 3, f, px, py);
            float below = h.y - f.y, along = f.x, wide = abs(px.x) + abs(py.x);
            float cast_ = abs(fract(along / 2.4 + 0.5) - 0.5) * 2.4, seam = (1.0 - smoothstep(0.006, 0.014 + wide, cast_)) * (1.0 - top) * 0.014 / (0.014 + wide);
            float run = (0.5 + 0.5 * sin(along * 3.1 + 2.0 * sin(along * 1.3))) * (0.6 + 0.4 * sin(along * 23.0 + 3.0 * sin(along * 7.0)));
            float streak = run * smoothstep(1.1, 0.05, below) * (1.0 - top), green = smoothstep(0.4, 0.0, foot + 0.14 * (run - 0.5)) * (1.0 - top);
            vec3 wall = diffuseColor.rgb * mix(vec3(1.0), piece.tint, photoOn) * (1.0 - 0.3 * streak) * (1.0 - 0.45 * poured * seam) * (1.0 - 0.18 * top) * (0.93 + 0.14 * poured * fract(sin(floor(along / 2.4) * 12.99) * 437.585));
            diffuseColor.rgb = mix(wall, wall * vec3(0.5, 0.55, 0.4), 0.7 * green);
          }
        }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = photoBend(normal, -vViewPosition, piecePx, piecePy, piece.tilt * photoOn + worn * 0.8);`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= mix(1.0, piece.occlusion, photoOn);');
  };
  return material;
}
