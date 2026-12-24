// What stands in villa gardens, as plain geometry with vertex colours, multiplied with the colour of the instance. Origin on the ground.
import { model, box, cyl } from '../features/street-models.js';
import { grain, BARE, PAINTED, COVERED, SLAB } from '../core/board-look.js';

const DEEP = 0.05; // m into the ground; more shows through lawns, which are drawn without depth
/** As model, with the grain of the wood in it: `what` gives BARE, PAINTED, COVERED or 0 for a colour. */
export const wooden = (T, parts, what) => grain(T, model(T, parts), parts, what);

/** A slab without the side it lies on. */
const slab = (T, w, d, x, z) => { const g = box(T, w, 0.05, d, x, 0, z), i = [...g.index.array]; i.splice(18, 6); return g.setIndex(i); };

/** A piece of path 80 cm long: two rows of three slabs with open joints. */
export function slabs(T) {
  const parts = [];
  for (const [x, z, k] of [[-0.36, -0.2, '#ffffff'], [0, -0.2, '#e8e6e0'], [0.36, -0.2, '#f4f2ee'], [-0.36, 0.2, '#efede8'], [0, 0.2, '#f8f6f2'], [0.36, 0.2, '#e9e7e2']]) parts.push([slab(T, 0.35, 0.387, x, z), k]);
  return wooden(T, parts, () => SLAB);
}

/** A metre of drive: two tracks of slabs for the wheels, lawn between them. */
export function tracks(T) {
  const parts = [];
  for (const x of [-0.72, 0.72]) for (const [z, k] of [[-0.25, '#ffffff'], [0.25, '#ebe8e1']]) parts.push([slab(T, 0.5, 0.485, x, z), k]);
  return wooden(T, parts, () => SLAB);
}

/** A picket gate 1.1 m wide between two posts, front towards +z; ajar: swung inwards. */
export function gate(T, ajar) {
  const parts = [], leaf = [];
  for (const s of [-1, 1]) parts.push([box(T, 0.1, 1.12, 0.1, s * 0.62, 0.52, 0), '#ececE8']);
  for (let i = 0; i < 10; i++) leaf.push([box(T, 0.062, 0.8 + 0.1 * Math.sin((i + 0.5) * 0.314), 0.02, -0.5 + i / 9, 0.52, 0), i % 2 ? '#f4f4f0' : '#ffffff']);
  for (const y of [0.27, 0.72]) leaf.push([box(T, 1.08, 0.07, 0.03, 0, y, -0.028), '#d8d8d4']);
  leaf.push([new T.BoxGeometry(1.14, 0.06, 0.028).rotateZ(0.4).translate(0, 0.5, -0.03), '#d8d8d4']);
  for (const [g, colour] of leaf) parts.push([ajar ? g.translate(0.56, 0, 0).rotateY(1.05).translate(-0.56, 0, 0) : g, colour]);
  return wooden(T, parts, () => PAINTED);
}

/** A sheet box with a slanted lid on a post; the flap towards the street, +z. */
export function letterbox(T) {
  const lid = new T.BoxGeometry(0.4, 0.02, 0.2).rotateX(0.35).translate(0, 1.2, 0.02);
  return model(T, [[cyl(T, 0.025, 0.025, 0.95 + DEEP, 6, 0, (0.95 - DEEP) / 2, 0), '#8f9496'], [box(T, 0.37, 0.3, 0.15, 0, 1.03, 0.02), '#ffffff'], [lid, '#c4c4c4'], [box(T, 0.28, 0.035, 0.012, 0, 1.1, 0.1), '#50555a']]);
}

/** A table of planks with four chairs, each turned a little its own way. */
export function table(T) {
  const parts = [], WOOD = ['#ffffff', '#ece6dc', '#f6f1e8'];
  for (let i = 0; i < 6; i++) parts.push([box(T, 1.4, 0.03, 0.125, 0, 0.72, -0.34 + i * 0.136), WOOD[i % 3]]);
  for (const x of [-0.58, 0.58]) for (const z of [-0.3, 0.3]) parts.push([box(T, 0.06, 0.7 + DEEP, 0.06, x, (0.7 - DEEP) / 2, z), WOOD[1]]);
  [[-0.35, 0.78, 3.0], [0.4, 0.85, 3.35], [-0.38, -0.8, 0.12], [0.45, -0.95, -0.35]].forEach(([x, z, turn]) => {
    const chair = [box(T, 0.46, 0.03, 0.44, 0, 0.44, 0), box(T, 0.46, 0.09, 0.025, 0, 0.62, -0.23), box(T, 0.46, 0.09, 0.025, 0, 0.78, -0.24)];
    for (const a of [-0.2, 0.2]) chair.push(box(T, 0.035, 0.85 + DEEP, 0.035, a, (0.85 - DEEP) / 2, -0.22), box(T, 0.035, 0.44 + DEEP, 0.035, a, (0.44 - DEEP) / 2, 0.2));
    chair.forEach((g, i) => parts.push([g.rotateY(turn).translate(x, 0, z), WOOD[i % 3]]));
  });
  return wooden(T, parts, () => BARE);
}

/** A round trampoline without a net: black cloth, a padded rim, legs of steel tube. */
export function trampoline(T) {
  const rim = new T.RingGeometry(1.52, 1.84, 24, 1).rotateX(-Math.PI / 2).translate(0, 0.83, 0);
  const parts = [[new T.CircleGeometry(1.54, 24).rotateX(-Math.PI / 2).translate(0, 0.79, 0), '#15161a'], [rim, '#ffffff'], [new T.CylinderGeometry(1.84, 1.84, 0.06, 24, 1, true).translate(0, 0.8, 0), '#e0e0e0'], [new T.CircleGeometry(1.8, 24).rotateX(Math.PI / 2).translate(0, 0.77, 0), '#101114']];
  for (let i = 0; i < 6; i++) { const a = i * 1.0472; parts.push([cyl(T, 0.022, 0.022, 0.8 + DEEP, 6, 1.7 * Math.cos(a), (0.8 - DEEP) / 2, 1.7 * Math.sin(a)), '#9ba0a3']); }
  return model(T, parts);
}

/** A white pole of eight metres with a gilt ball and a long blue and yellow pennant hanging beside it. */
export function flagpole(T) {
  const parts = [[cyl(T, 0.032, 0.055, 8, 10, 0, 4, 0), '#f2f2ee'], [new T.SphereGeometry(0.075, 10, 7).translate(0, 8.05, 0), '#c79a3a'], [cyl(T, 0.09, 0.11, 0.3, 8, 0, 0.12, 0), '#8f9496'], [cyl(T, 0.004, 0.004, 6.9, 3, 0.05, 4.4, 0), '#d8d8d4']];
  const strip = (x0, x1, colour) => { // the pennant falls in a fold and narrows to its tip
    const g = new T.PlaneGeometry(1, 2.6, 1, 8), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = 0.5 - p.getY(i) / 2.6, w = 1 - 0.85 * t, u = p.getX(i) + 0.5; p.setXYZ(i, 0.06 + (x0 + (x1 - x0) * u) * w, 7.7 - 2.6 * t, 0.05 * Math.sin(5 * t + 3 * (x0 + (x1 - x0) * u)) * (0.4 + t)); }
    g.computeVertexNormals();
    const back = g.clone(); back.index.array.reverse(); back.computeVertexNormals();
    parts.push([g, colour], [back, colour]);
  };
  strip(0, 0.13, '#1d5a9a'); strip(0.13, 0.26, '#e3b820');
  return model(T, parts);
}

/** Leaves that stand out all round from (x, y, z), r long; rise: 0 flat, 1 upright. Lit from above on both sides, as leaves let light through; single: one face each, for leafMaterial() of crop-models.js. */
export function tuft(T, parts, x, y, z, r, many, rise, luck, colours, single = false) {
  for (let i = 0; i < many; i++) {
    const h = Math.abs(Math.sin((i + 1) * 12.9 + luck * 78.2) * 437.5) % 1, a = 6.283 * (i / many) + h, up = Math.min(1.5, (rise + 0.45 * (h - 0.4)) * 1.5), l = r * (0.7 + 0.5 * h), w = 0.27 * l;
    const c = Math.cos(a), s = Math.sin(a), flat = Math.cos(up), tall = Math.sin(up), at = (m, side) => [x + c * m * flat - s * side, y + m * tall - 0.25 * m * m / r, z + s * m * flat + c * side];
    const A = at(0, 0), B = at(0.5 * l, w), C = at(l, 0), D = at(0.5 * l, -w), g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute((single ? [A, B, C, A, C, D] : [A, B, C, A, C, D, A, C, B, A, D, C]).flat(), 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(Array(single ? 6 : 12).fill([0.45 * c, 0.85, 0.45 * s]).flat(), 3));
    parts.push([g, colours[i % colours.length]]);
  }
}

/** A tool shed of upright boards under a pitched felt roof, 2.4 x 1.8 m; white door and corners. Its walls take the colour of the instance. */
export function toolShed(T) {
  const parts = [], w = 2.4, d = 1.8, eaves = 1.95, ridge = 2.6;
  const wall = (k) => new T.Color(k, k, k); // light or dark board
  const side = (len, at) => { const many = Math.round(len / 0.3); for (let i = 0; i < many; i++) parts.push([at((i + 0.5) * len / many - len / 2, len / many - 0.014), wall(0.8 + 0.2 * Math.abs(Math.sin(i * 7.3 + len)))]); };
  parts.push([box(T, w + 0.04, 0.2, d + 0.04, 0, 0.02, 0), wall(0.45)]);
  for (const s of [-1, 1]) {
    side(w, (u, b) => { // cut along the roof
      const g = new T.BoxGeometry(b, 1, 0.03).translate(u, 0.5, s * d / 2), { position: at, normal, uv } = g.attributes;
      for (let k = 0; k < at.count; k++) {
        at.setY(k, at.getY(k) < 0.5 ? 0.1 : ridge - Math.abs(at.getX(k)) * (ridge - eaves) / (w / 2) - 0.03);
        if (!normal.getY(k)) uv.setY(k, at.getY(k)); // the grain runs straight up, also where the top is slanted
      }
      return g;
    });
    side(d, (u, b) => box(T, 0.03, eaves - 0.1, b, s * w / 2, (eaves + 0.1) / 2, u));
  }
  const inside = [box(T, w - 0.03, eaves, d - 0.03, 0, eaves / 2, 0), wall(0.35)];
  parts.push(inside); // last: the boards hide all of it but what shows through the joints
  return wooden(T, parts, (colour) => (colour === inside[1] ? 0 : PAINTED));
}

/** What the paint of the tool shed does not touch: its roof, the white door, corners, a small window. */
export function shedTrim(T) {
  const parts = [], w = 2.4, d = 1.8, eaves = 1.95, ridge = 2.6, W = '#e6e5df';
  for (const x of [-1, 1]) for (const z of [-1, 1]) parts.push([box(T, 0.1, 1.86, 0.1, x * (w / 2 - 0.025), 1.02, z * (d / 2 - 0.025)), W]);
  for (const s of [-1, 1]) { // the roof: dark felt, the same on every shed
    const long = Math.hypot(w / 2 + 0.18, (ridge - eaves) * (1 + 0.36 / w)), tilt = Math.atan2(ridge - eaves, w / 2);
    parts.push([new T.BoxGeometry(long, 0.05, d + 0.36).rotateZ(-s * tilt).translate(s * (w / 4 + 0.08), (ridge + eaves) / 2 - 0.02, 0), '#33353a']);
  }
  parts.push([box(T, 0.94, 1.86, 0.05, -0.35, 1.02, d / 2), W], [box(T, 0.8, 1.76, 0.03, -0.35, 1.0, d / 2 + 0.025), '#cfcdc4'], [box(T, 0.03, 0.12, 0.05, -0.03, 1.05, d / 2 + 0.05), '#3a3d3f']);
  parts.push([box(T, 0.52, 0.52, 0.05, 0.62, 1.4, d / 2), W], [box(T, 0.42, 0.42, 0.03, 0.62, 1.4, d / 2 + 0.02), '#2b3338'], [box(T, 0.03, 0.42, 0.035, 0.62, 1.4, d / 2 + 0.02), W]);
  return wooden(T, parts, (colour) => (colour === W || colour === '#cfcdc4' ? COVERED : 0));
}

const HOUSE = { w: 1.9, d: 2.5, eaves: 1.45, ridge: 2.15 }; // m, of the greenhouse

/** A small greenhouse: a frame of aluminium on a low sill, beds with tomatoes on both sides of the path. */
export function greenhouse(T) {
  const { w, d, eaves, ridge } = HOUSE, parts = [], ALU = '#c9cdcd', bar = 0.032;
  const line = (a, b) => { const A = new T.Vector3(...a), v = new T.Vector3(...b).sub(A), l = v.length(); parts.push([new T.BoxGeometry(bar, l, bar).translate(0, l / 2, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.divideScalar(l))).translate(...a), ALU]); };
  for (const s of [-1, 1]) {
    parts.push([box(T, 0.08, 0.2, d + 0.08, s * w / 2, 0.04, 0), '#7f7c75'], [box(T, w, 0.2, 0.08, 0, 0.04, s * d / 2), '#7f7c75']);
    line([s * w / 2, eaves, -d / 2], [s * w / 2, eaves, d / 2]);
    for (let i = 0; i <= 4; i++) { const z = (i / 4 - 0.5) * d; line([s * w / 2, 0.1, z], [s * w / 2, eaves, z]); line([s * w / 2, eaves, z], [0, ridge, z]); }
    for (const x of [-0.36, 0.36]) line([x, 0.1, s * d / 2], [x, ridge - 0.36 * (ridge - eaves) / (w / 2), s * d / 2]);
    line([-w / 2, eaves, s * d / 2], [w / 2, eaves, s * d / 2]);
    parts.push([box(T, 0.52, 0.22, d - 0.2, s * 0.6, 0.07, 0), '#4a3626']);
    for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) { // tomato plants: a few loose tufts up a stick
      const z = (i / 5 - 0.4) * (d - 0.3);
      if (!k) parts.push([cyl(T, 0.008, 0.008, 1.05, 4, s * 0.6, 0.7, z), '#8d7a58']);
      tuft(T, parts, s * 0.6, 0.3 + k * 0.27, z, 0.3 - 0.04 * k, 8, 0.25, i + 5 * k, ['#3d5a26', '#4a6a2c', '#557636']);
      if (k && i % 2) parts.push([new T.IcosahedronGeometry(0.035, 0).translate(s * 0.44, 0.3 + k * 0.26, z), '#b3301c']);
    }
  }
  line([0, ridge, -d / 2], [0, ridge, d / 2]);
  return model(T, parts);
}

/** Its panes, for a material one can see through. */
export function panes(T) {
  const { w, d, eaves, ridge } = HOUSE, parts = [], slope = Math.hypot(w / 2, ridge - eaves), tilt = Math.atan2(ridge - eaves, w / 2);
  for (const s of [-1, 1]) {
    parts.push([new T.PlaneGeometry(d, eaves - 0.1).rotateY(s * Math.PI / 2).translate(s * w / 2, (eaves + 0.1) / 2, 0), '#ffffff']);
    parts.push([new T.PlaneGeometry(slope, d).rotateX(-Math.PI / 2).rotateZ(-s * tilt).translate(s * w / 4, (ridge + eaves) / 2, 0), '#ffffff']);
    const gable = new T.Shape([[-w / 2, 0.1], [w / 2, 0.1], [w / 2, eaves], [0, ridge], [-w / 2, eaves]].map(([x, y]) => new T.Vector2(x, y)));
    parts.push([new T.ShapeGeometry(gable).rotateY(s > 0 ? 0 : Math.PI).translate(0, 0, s * d / 2), '#ffffff']);
  }
  return model(T, parts);
}

/** Three frames of the kind that pallets have, filled with earth: lettuce and kale in rows, one with bean poles. */
export function collars(T) {
  const parts = [], WOOD = ['#a58a63', '#94805f', '#b09670'];
  [[-1.15, 0, 2], [0, 0.06, 1], [1.15, -0.04, 2]].forEach(([x, z, high], n) => {
    for (let k = 0; k < high; k++) {
      const y = 0.095 + 0.195 * k;
      for (const s of [-1, 1]) parts.push([box(T, 0.8, 0.188, 0.022, x, y, z + s * 0.6), WOOD[(n + k) % 3]], [box(T, 0.022, 0.188, 1.2, x + s * 0.4, y, z), WOOD[(n + k + 1) % 3]]);
      for (const a of [-1, 1]) for (const b of [-1, 1]) parts.push([box(T, 0.012, 0.13, 0.09, x + a * 0.416, y, z + b * 0.55), '#6f7577']);
    }
    const top = 0.195 * high - 0.05;
    parts.push([box(T, 0.77, top, 1.17, x, top / 2, z), '#3d2c1f']);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) {
      const luck = Math.abs(Math.sin(i * 12.9 + j * 78.2 + n * 37.7) * 437.5) % 1;
      if (luck < 0.12) continue;
      const kinds = [['#6f9a35', '#7ba63c', '#5f8a30'], i === 1 ? ['#6b3540', '#7a3f48', '#5d3a3a'] : ['#4f7a34', '#5a8a3a', '#58843a'], ['#3f6340', '#4b7148', '#466a3e']][n];
      tuft(T, parts, x + (i - 1) * 0.25, top, z + (j - 2) * 0.225, [0.15, 0.13, 0.24][n] * (0.75 + 0.5 * luck), 8, [0.35, 0.5, 0.75][n], i * 5 + j + n * 17, kinds);
    }
  });
  for (const s of [-1, 1]) for (const z of [-0.4, 0, 0.4]) parts.push([new T.CylinderGeometry(0.008, 0.01, 1.6, 4).rotateZ(s * 0.2).translate(1.15 + s * 0.17, 1.1, z), '#8d7a58']);
  return wooden(T, parts, (colour) => (WOOD.includes(colour) ? BARE : 0));
}

/** A rotary clothes dryer, open: a post, four arms, lines in squares, and some of the washing on them. */
export function dryer(T) {
  const parts = [[cyl(T, 0.022, 0.025, 1.9 + DEEP, 8, 0, (1.9 - DEEP) / 2, 0), '#a9aeb0']], R = 1.35, y = (r) => 1.45 + 0.4 * r / R;
  const line = (a, b, r, colour, n = 4) => { const A = new T.Vector3(...a), v = new T.Vector3(...b).sub(A), l = v.length(); parts.push([new T.CylinderGeometry(r, r, l, n, 1, true).translate(0, l / 2, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.divideScalar(l))).translate(...a), colour]); };
  const end = (i, r) => [r * Math.cos(i * Math.PI / 2), y(r), r * Math.sin(i * Math.PI / 2)];
  for (let i = 0; i < 4; i++) {
    line([0, 1.45, 0], end(i, R), 0.013, '#b9bebf', 6);
    for (const r of [0.55, 0.8, 1.05, 1.3]) line(end(i, r), end(i + 1, r), 0.003, '#dfe3e3', 3);
  }
  // [side, line, from 0..1, wide 0..1, long in m, colour]
  for (const [i, r, from, wide, long, colour] of [[0, 1.3, 0.12, 0.42, 0.95, '#f1f0ec'], [0, 1.05, 0.1, 0.22, 0.55, '#8fa7bd'], [0, 1.3, 0.6, 0.24, 0.62, '#c25a4a'], [1, 1.3, 0.2, 0.2, 0.6, '#3f536b'], [1, 1.3, 0.46, 0.2, 0.58, '#e6dfcf'], [2, 1.05, 0.15, 0.6, 0.9, '#d9c36a']]) {
    const a = new T.Vector3(...end(i, r)), b = new T.Vector3(...end(i + 1, r)), p = a.clone().lerp(b, from), q = a.clone().lerp(b, from + wide), way = q.clone().sub(p), g = new T.PlaneGeometry(1, 1, 8, 3), at = g.attributes.position, out = new T.Vector3(way.z, 0, -way.x).normalize();
    for (let k = 0; k < at.count; k++) {
      const u = at.getX(k) + 0.5, v = 0.5 - at.getY(k), sway = 0.03 * (0.25 + v) * Math.sin(u * 15 + r * 5) + 0.05 * v * v * Math.sin(from * 30 + u * 3);
      at.setXYZ(k, p.x + way.x * u + out.x * sway, p.y - v * long * (1 + 0.025 * (u - 0.5)) - 0.012 * Math.sin(u * 9.42) ** 2, p.z + way.z * u + out.z * sway);
    }
    g.computeVertexNormals();
    const back = g.clone(); back.index.array.reverse(); back.computeVertexNormals();
    parts.push([g, colour], [back, colour]);
  }
  return model(T, parts);
}
