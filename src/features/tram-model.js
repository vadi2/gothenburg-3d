// Tram models for trams.js (not a feature of its own). Plain geometry with vertex colours, one mesh per module:
//   body      shell with real window and door openings; from afar, opaque mirrored panes fill them
//   detail    small parts of the body, only for trams within DETAIL metres
//   glass     see-through panes, only for the trams near the camera
//   interior  floor, lining, ceiling lights, seats, poles, the driver's desk and the round wheels, near trams only
// The passengers are the bodies of people-body.js; boardPassengers() decides who is where.
// Two types on the same plan: a modern one, and an older one with an upright rounded front, a number box on the roof, small
// windows with round corners, a grey roof and paler paint. Local +z is forward, y = 0 is the rail. Generic, no operator marks.
import { HAIR, TOP, LEGS_IN, F_PACK, F_HAT } from './people-body.js';
import { mergeGeometries, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rng } from '../core/geo.js';

const NEW_PAINT = { WHITE: '#eae5d8', BLUE: '#4aa3de', ROOF: '#8b8e8d' }, OLD_PAINT = { WHITE: '#ddd8c6', BLUE: '#66abd8', ROOF: '#858b8b' };
const GLASS = '#1b242c', GREY = '#8d959b', DARK = '#26282b', STEEL = '#70777d';
const INSIDE = '#d8cfb4', WINDSCREEN = '#1b242d', LAMP = '#fffbe6', TAIL = '#d42a20', YELLOW = '#e3b32c', AMBER = '#c8691a', TAIL_GLASS = '#8e1f1a', STRIPE = '#c62a22';
const LINING = '#cfd0c8', FLOOR = '#5b6066', FABRIC = '#2c4564', FABRIC2 = '#38577d', SHELL = '#b9bdbf', LIGHT = '#fff6df', BULKHEAD = '#4b5157', RUBBER = '#1d1f21', PANEL = '#212429', FOLD = '#6a6d6c', FOLD2 = '#4a4d4d', NEW_FOLD = '#949b9e', NEW_FOLD2 = '#5f6669', BUTTON = '#a3211b', INSULATOR = '#6b3a24', COVER = '#6b757f', COVER2 = '#59626b', ORANGE = '#c4602c', TYRE = '#4a4643', WEB = '#332c29', SPRING = '#4c5054';
const BAND = '#2b2623', PANE = '#1c252d'; // newer type: the strip of dark glass between the windows, and panes that never open the view
const FLOOR_Y = 0.75, CEILING_Y = 2.72, SILL_Y = 1.5, HEAD_Y = 2.455;
const PLUG = 0.05; // a door leaf that does not fold comes out this far before it slides along the side
export const LOW_GLASS = 0.7; // `glow` of the panes of the older type's low section
const LOW = { floor: 0.39, sill: 1.15, edge: 1, doors: [0], wall: 1.303, step: 3.87 }; // older type: the low section put in between the two halves: heights of its floor, the windows' lower edge and the blue; its door; x of the middle of its sides, whose outside at 1.333 lies just beyond the 1.33 up to which the shader draws joints, flaps and hatches
const CAB_DOORS = [-2.6, 1.4], MID_DOORS = [-2.4, 2.4];
const CAB_Z = 3.5; // the driver's cab begins here
const NOSE_CURVE = 0.3, ROUND = 8; // how far the corners of the nose lie back (m), and the strips that make the curve
const NOSE_JOINT = 4.21; // newer type: where the nose begins, before `taper`
const NOSE_LEAN = -0.2; // the lamps tip up with the front they sit in
const EDGE_Y = 1.42; // where the blue ends on the older type
const FOLD_X = 0.75, FOLD_BACK = 0.3, OLD_FACE = 4.83; // older type: a flat middle this far out, corners slanting back to the sides, and z of the front
const LEAF = 0.3575, LEAF_PANES = [[1.2, 1.9], [1.97, 2.67]]; // older type: a door has four leaves this wide, each with two panes (from, to)
/** Older type: the leaves stand this far out (m) and turn this much (rad) when the door is open. */
export const LEAF_X = 1.345, LEAF_TURN = 1.4;
/** For the signs, numbers and halos in trams.js, all after `taper`: `lamps` in front, `tails` behind, `corner(x)` = how far the slanted corner lies back. */
export const OLD_SIGN = { y: 2.84, z: 4.713 }, OLD_LAMPS = { x: 0.21, y: 0.98, z: 4.9 }, OLD_TAILS = { x: 0.47, y: 0.92, z: 4.9 };
export const oldFace = (x) => OLD_FACE + 0.006 - FOLD_BACK * Math.max(0, Math.abs(x) - 0.876 * FOLD_X) / (0.876 * (1.32 - FOLD_X));
/** The signs in the side windows, sunk in the opening just in front of the pane (behind it the opaque panes would hide them); newer type: `z` on the side without doors and on the side with them; older: `old`, on both. */
export const SIDE_SIGN = { x: 1.3, y: 2.27, w: 0.86, z: [2.68, 0.005], old: 2.845 };
/** Older type: size and height of the adverts, and z of the middle of each in its module: front, rear. */
export const ADVERT = { w: 1.66, h: 0.58, y: 1.07, z: [-0.6, 0.6] };
const SEAT_UP = 0.44, SEAT_X = [0.99, 0.52], ROW = 0.82;

/** All geometry of one type, as { body, detail, glass, interior: [front, middle, rear], spots: [[{x, z, yaw, stand}]], floors, doors }, all per module. The older type has only its middle inside: its ends look like the modern ones there. */
export function tramModel(THREE, old = false) {
  const { paint, box, slab } = tools(THREE), { WHITE, BLUE, ROOF } = old ? OLD_PAINT : NEW_PAINT;
  /** Marks parts too small to see from afar: they go into the `detail` meshes. */
  const fine = (parts) => { for (const g of parts) g.userData.fine = true; return parts; };
  /** Moves the vertices across the tram: x becomes f(x, y, z). */
  const shape = (g, f) => {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setX(i, f(p.getX(i), p.getY(i), p.getZ(i)));
    g.computeVertexNormals();
    return g;
  };
  /** The nose narrows and curves back at the corners; parts behind it stay as they are. */
  const taper = (g) => {
    g.computeBoundingBox();
    if (g.boundingBox.max.z <= CAB_Z + 0.01) return g;
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      p.setX(i, x * (1 - 0.13 * Math.max(0, z - CAB_Z) / 1.4));
      p.setZ(i, z - (old ? FOLD_BACK * Math.max(0, Math.abs(x) - FOLD_X) / (1.32 - FOLD_X) : NOSE_CURVE * (x / 1.3) ** 2) * Math.max(0, Math.min(1, (z - 3.9) / 0.9)));
    }
    if (p.count > 36) return toCreasedNormals(g, 0.45); // round parts; boxes stay flat
    g.computeVertexNormals();
    return g;
  };
  const tube = (a, b, radius) => {
    const from = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(from);
    const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    return paint(new THREE.CylinderGeometry(radius, radius, d.length(), 6, 1, true).applyQuaternion(turn).translate(...from.addScaledVector(d, 0.5)), DARK);
  };

  /** Thin side walls from y0 to y1 with the doorways left out. */
  const walls = (z0, z1, y0, y1, doors, doorSide, color, x = 1.29, t = 0.06) => {
    const out = [box(t, y1 - y0, z1 - z0, -doorSide * x, (y0 + y1) / 2, (z0 + z1) / 2, color)];
    let from = z0;
    for (const z of [...doors, Infinity]) {
      const to = Math.min(z1, z - 0.75);
      if (to > from) out.push(box(t, y1 - y0, to - from, doorSide * x, (y0 + y1) / 2, (from + to) / 2, color));
      from = z + 0.75;
    }
    return out;
  };
  /** Older type: the four leaves of the door at z, two folding inwards to each side. `make(c)` gives the parts of a leaf with its middle at c. */
  const leaves = (z, doorSide, make) => [-1, 1].flatMap((o) => [0.5, 1.5].flatMap((n) => {
    const jamb = z + o * 2 * LEAF, spin = (n < 1 ? -1 : 1) * o * doorSide;
    return make(jamb - o * n * LEAF).map((g) => {
      const p = g.attributes.position, slide = g.attributes.slide;
      for (let i = 0; i < p.count; i++) {
        const d = o * (jamb - p.getZ(i)); // from the hinge on the frame
        slide.setXYZ(i, o * d, -doorSide * (n < 1 ? d : 2 * LEAF - d), spin);
      }
      return g;
    });
  }));
  /** Side windows and door panes; `far` makes the opaque ones that belong to the body. */
  const panes = (z0, z1, doors, doorSide) => {
    const out = [...walls(z0, z1, SILL_Y - 0.02, HEAD_Y + 0.02, doors, doorSide, GLASS, 1.28, 0.02)];
    for (const z of doors) {
      if (old) out.push(...leaves(z, doorSide, (c) => LEAF_PANES.map(([a, b]) => box(0.014, b - a, 0.25, doorSide * LEAF_X, (a + b) / 2, c, GLASS))));
      else for (const o of [-1, 1]) out.push(box(0.02, 1.95, 0.56, doorSide * 1.36, 1.62, z + o * 0.375, GLASS, o * 0.66));
    }
    return out;
  };
  /** A sheet round each window, with a hole that has round corners, and the rubber the pane sits in. */
  const holed = (l, h, cut, r, color, t, x, z) => {
    const w = l / 2 - cut, v = h / 2 - 0.075, path = (P, a, b, c) => {
      const s = new P();
      s.moveTo(-a + c, -b); s.lineTo(a - c, -b); s.quadraticCurveTo(a, -b, a, -b + c); s.lineTo(a, b - c); s.quadraticCurveTo(a, b, a - c, b);
      s.lineTo(-a + c, b); s.quadraticCurveTo(-a, b, -a, b - c); s.lineTo(-a, -b + c); s.quadraticCurveTo(-a, -b, -a + c, -b);
      return s;
    };
    const s = color === RUBBER ? path(THREE.Shape, w + 0.012, v + 0.012, r) : new THREE.Shape([[-l / 2, -h / 2], [l / 2, -h / 2], [l / 2, h / 2], [-l / 2, h / 2]].map((q) => new THREE.Vector2(...q)));
    s.holes.push(color === RUBBER ? path(THREE.Path, w - 0.022, v - 0.022, r - 0.02) : path(THREE.Path, w, v, r));
    return paint(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 3 }).translate(0, 0, -t / 2).rotateY(-Math.PI / 2).translate(x, (SILL_Y + HEAD_Y) / 2, z), color);
  };
  /** The row of windows: single ones in the white side of the older type, in the newer one a strip of dark glass with the panes let into it. */
  const windows = (z0, z1, doors, doorSide) => {
    const out = [], tall = HEAD_Y - SILL_Y, [color, cut, round] = old ? [WHITE, 0.075, 0.12] : [BAND, 0.13, 0.085];
    const row = (side, from, to, n, step) => {
      for (let i = 0; i < n; i++) {
        const a = from + i * step, b = i === n - 1 ? to : a + step, c = (a + b) / 2;
        out.push(holed(b - a, tall, cut, round, color, 0.06, side * 1.293, c), ...fine([holed(b - a, tall, cut, round, RUBBER, 0.07, side * 1.296, c)]));
        if (old || (i % 2 && i < n - 1)) out.push(...fine([box(0.03, 0.028, b - a - 2 * cut - 0.02, side * 1.296, 2.19, c, RUBBER)])); // the upper part slides open
      }
    };
    const whole = old ? Math.floor((z1 - z0) / 1.6) : Math.round((z1 - z0) / 1.6);
    row(-doorSide, z0, z1, whole, old ? 1.6 : (z1 - z0) / whole);
    let from = z0;
    for (const d of [...doors, Infinity]) {
      const to = Math.min(z1, d - 0.79), n = Math.max(1, Math.round((to - from) / 1.4));
      if (!old && z1 === CAB_Z && to === z1) out.push(...cabDoor(from, to, doorSide));
      else if (to - from > 0.3) row(doorSide, from, to, n, (to - from) / n);
      from = d + 0.79;
    }
    for (const d of doors) for (const o of [-0.7675, 0.7675]) { // door frames, floor to roof
      if (old) out.push(box(0.12, EDGE_Y - 0.42, 0.095, doorSide * 1.266, (EDGE_Y + 0.42) / 2, d + o, BLUE), box(0.12, 2.78 - EDGE_Y, 0.095, doorSide * 1.266, (2.78 + EDGE_Y) / 2, d + o, WHITE));
      else out.push(box(0.12, 2.36, 0.095, doorSide * 1.266, 1.6, d + o, PANEL));
    }
    return out;
  };
  /** A sheet in a side wall, drawn as an outline of [z, y] with holes, its middle at x. */
  const sheet = (outline, holes, t, x, color) => {
    const g = new THREE.Shape(outline.map((q) => new THREE.Vector2(...q)));
    g.holes = holes.map((h) => new THREE.Path(h.map((q) => new THREE.Vector2(...q))));
    return paint(new THREE.ExtrudeGeometry(g, { depth: t, bevelEnabled: false }).translate(0, 0, -t / 2).rotateY(-Math.PI / 2).translate(x, 0, 0), color);
  };
  const rounded = (z0, z1, y0, y1, r) => [[z1, y1, 0], [z0, y1, 1], [z0, y0, 2], [z1, y0, 3]].flatMap(([z, y, q]) => [0, 1, 2, 3].map((i) => {
    const a = (q + i / 3) * Math.PI / 2;
    return [z + (z === z1 ? -r : r) + r * Math.cos(a), y + (y === y1 ? -r : r) + r * Math.sin(a)];
  }));
  /** Newer type: the driver's door behind the cab window, one tall leaf of dark glass. It stays shut. */
  const cabDoor = (from, to, side) => {
    const z = (from + to) / 2, [a, b] = [z - 0.44, z + 0.44], hole = [z - 0.31, z + 0.31, SILL_Y + 0.075, HEAD_Y - 0.075, 0.06];
    return [
      holed(to - from, HEAD_Y - SILL_Y, (to - from) / 2 - 0.31, 0.06, BAND, 0.06, side * 1.293, z),
      sheet(rounded(a, b, 0.42, 2.63, 0.09), [rounded(...hole)], 0.03, side * 1.319, BAND),
      box(0.012, 0.8, 0.62, side * 1.332, 0.96, z, PANE),
      ...fine([
        sheet(rounded(a - 0.014, b + 0.014, 0.406, 2.644, 0.1), [rounded(a, b, 0.42, 2.63, 0.09)], 0.03, side * 1.313, RUBBER),
        box(0.04, 0.34, 0.03, side * 1.35, 1.62, a + 0.075, STEEL), ...button(side, a + 0.075, 1.36),
      ]),
    ];
  };
  /** The round button that opens a door. */
  const button = (side, z, y, x = 1.337) => [[0.045, 0.012, SHELL], [0.034, 0.02, '#1f6fb4']].map(([r, t, color]) => paint(new THREE.CylinderGeometry(r, r, t, 12).rotateZ(Math.PI / 2).translate(side * x, y, z), color));
  /** Newer type: covers over the bogie at z, in two parts that stand out from the side with slanted edges. */
  const covers = (z) => [-1, 1].flatMap((s) => [-1, 1].flatMap((o) => {
    const [n, f] = [0.006, 1.18], outer = [[n, 0.26], [f - 0.06, 0.26], [f, 0.34], [f, 0.71], [f - 0.03, 0.745], [n, 0.745]], inner = [[n, 0.3], [f - 0.14, 0.3], [f - 0.09, 0.38], [f - 0.09, 0.66], [f - 0.11, 0.69], [n, 0.69]];
    const v = [], at = ([d, y], x) => [s * x, y, z + o * d], put = (a, b, c) => v.push(...(s * o > 0 ? [a, b, c] : [a, c, b]).flat());
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6, [a, b, c, d] = [at(outer[i], 1.318), at(outer[j], 1.318), at(inner[i], 1.366), at(inner[j], 1.366)];
      put(a, c, b); put(b, c, d);
      if (i && i < 5) put(at(inner[0], 1.366), d, c);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(v), 3));
    g.computeVertexNormals();
    return [paint(g, BLUE), ...fine([0.3, 0.85].map((d) => box(0.02, 0.022, 0.07, s * 1.352, 0.735, z + o * d, STEEL)))]; // hinges
  }));
  /** Older type: a door leaf, a blue sheet with two panes in rubber, and the seal along its edges. */
  const oldLeaf = (x) => (c) => {
    const hole = (P, [a, b], w, r, n) => new P([[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([u, v], k) => Array.from({ length: n + 1 }, (_, i) => { // round corners in n steps
      const q = (k + i / n) * Math.PI / 2;
      return new THREE.Vector2(u * (w - r) + r * Math.cos(q), (a + b) / 2 + v * ((b - a) / 2 - r) + r * Math.sin(q));
    })));
    const cut = (s, t, color) => paint(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }).translate(0, 0, -t / 2).rotateY(-Math.PI / 2).translate(x, 0, c), color);
    const w = LEAF / 2 - 0.004, leaf = new THREE.Shape([[-w, 0.465], [w, 0.465], [w, 2.76], [-w, 2.76]].map((q) => new THREE.Vector2(...q)));
    leaf.holes = LEAF_PANES.map((p) => hole(THREE.Path, p, 0.122, 0.08, 2));
    return [cut(leaf, 0.03, BLUE), ...fine([
      ...LEAF_PANES.map((p) => { const ring = hole(THREE.Shape, [p[0] - 0.012, p[1] + 0.012], 0.134, 0.092, 4); ring.holes = [hole(THREE.Path, [p[0] + 0.012, p[1] - 0.012], 0.11, 0.068, 4)]; return cut(ring, 0.04, RUBBER); }),
      ...[-1, 1].map((o) => box(0.036, 2.295, 0.014, x, 1.6125, c + o * (LEAF / 2 - 0.007), RUBBER)),
    ])];
  };
  /** Older type: number k of the two adverts, in a frame. The body's shader puts a picture on what has a negative `glow`. */
  const advert = (k, side) => {
    const z = k === 1 ? -ADVERT.z[1] : ADVERT.z[k], board = box(0.012, ADVERT.h, ADVERT.w, side * 1.33, ADVERT.y, z, WHITE); // the rear cab is turned round later
    board.attributes.glow.array.fill(-1 - k);
    return fine([box(0.012, ADVERT.h + 0.04, ADVERT.w + 0.04, side * 1.326, ADVERT.y, z, STEEL), board]);
  };
  const shell = (z0, z1, doors, doorSide) => {
    if (old) return [
      ...walls(z0, z1, FLOOR_Y - 0.02, EDGE_Y, doors, doorSide, BLUE, 1.293), ...walls(z0, z1, EDGE_Y, SILL_Y, doors, doorSide, WHITE, 1.293),
      ...walls(z0, z1, HEAD_Y, CEILING_Y + 0.02, doors, doorSide, WHITE, 1.287), ...windows(z0, z1, doors, doorSide),
      ...doors.flatMap((z) => [
        box(0.05, CEILING_Y - FLOOR_Y, 1.5, doorSide * 1.2, (CEILING_Y + FLOOR_Y) / 2, z, INSIDE),
        box(0.05, 0.3, 1.42, doorSide * 1.307, 0.6, z, GREY), box(0.07, 0.03, 1.42, doorSide * 1.292, FLOOR_Y, z, YELLOW),
        box(0.09, 0.03, 1.44, doorSide * 1.32, 0.445, z, YELLOW), ...leaves(z, doorSide, oldLeaf(doorSide * LEAF_X)),
      ]),
    ];
    const out = [
      ...walls(z0, z1, FLOOR_Y - 0.02, SILL_Y, doors, doorSide, BLUE, 1.293),
      ...walls(z0, z1, HEAD_Y, CEILING_Y + 0.02, doors, doorSide, WHITE, 1.29), ...windows(z0, z1, doors, doorSide),
      ...fine([-1, 1].flatMap((s) => [z0 + 1.1, z0 + 4.1, z0 + 7.1].filter((z) => s !== doorSide || doors.every((d) => Math.abs(d - z) > 1.05)).flatMap((z) => [box(0.02, 0.05, 0.1, s * 1.322, 1.2, z, RUBBER), box(0.03, 0.034, 0.08, s * 1.323, 1.2, z, AMBER)]))), // side markers
    ];
    for (const z of doors) {
      out.push(box(0.05, CEILING_Y - FLOOR_Y, 1.5, doorSide * 1.2, (CEILING_Y + FLOOR_Y) / 2, z, INSIDE)); // the way in, seen from afar
      out.push(box(0.05, 0.3, 1.5, doorSide * 1.31, 0.6, z, GREY), box(0.07, 0.03, 1.5, doorSide * 1.31, FLOOR_Y, z, YELLOW)); // step
      for (const o of [-1, 1]) { // door leaves: frames around the panes
        const c = z + o * 0.375, s = o * 0.66, x = doorSide * 1.345;
        out.push(box(0.035, 2.35, 0.1, x, 1.6, c - 0.325, PANEL, s), box(0.035, 2.35, 0.1, x, 1.6, c + 0.325, PANEL, s));
        out.push(box(0.035, 0.24, 0.55, x, 0.545, c, PANEL, s), box(0.035, 0.2, 0.55, x, 2.68, c, PANEL, s));
        out.push(...fine([box(0.05, 2.35, 0.028, x, 1.6, z + o * 0.014, RUBBER, s), box(0.04, 0.07, 0.55, x, 1.5, c, PANEL, s)])); // rubber edge where the leaves meet, and a rail across the pane
      }
    }
    return out;
  };
  /** Lower edge of a body side from z0 to z1: skirts hide all but the feet of the wheels of the bogie at z. */
  const sill = (z0, z1, y, z) => [[z0, y], [z - 1.12, y], [z - 1.04, y + 0.13], [z + 1.04, y + 0.13], [z + 1.12, y], [z1, y]];
  const low = old ? 0.3 : 0.24; // the newer one hangs lower over the street
  const bogie = (z, top = 0.6) => [
    box(1.2, top - 0.3, 1.9, 0, (top + 0.3) / 2, z, DARK), box(0.08, 0.16, 1.7, 0.95, 0.42, z, DARK), box(0.08, 0.16, 1.7, -0.95, 0.42, z, DARK),
    ...[-0.58, 0.58].flatMap((o) => [-0.76, 0.76].map((x) => // plain discs from afar, inside the round wheels of the near trams
      paint(new THREE.CylinderGeometry(0.29, 0.29, 0.11, 8).rotateZ(Math.PI / 2).translate(x, 0.31, z + o), STEEL))),
  ];
  const wheels = (z) => {
    const round = (r0, r1, w, x, y, o, color, n) => paint(new THREE.CylinderGeometry(r0, r1, w, n).rotateZ(-Math.PI / 2).translate(x, y, z + o), color);
    return [-1, 1].flatMap((s) => [
      ...[-0.58, 0.58].flatMap((o) => [ // bright tyre, rusty web, axle box with its cover
        round(0.31, 0.31, 0.13, s * 0.76, 0.31, o, TYRE, 24), round(0.25, 0.25, 0.14, s * 0.76, 0.31, o, WEB, 20),
        box(0.16, 0.24, 0.26, s * 0.95, 0.33, z + o, DARK), round(0.085, 0.085, 0.24, s * 0.95, 0.31, o, SPRING, 14),
      ]),
      ...[-0.17, 0.17].flatMap((o) => [0.44, 0.5, 0.56, 0.62].map((y) => paint(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 10).translate(s * 1.03, y, z + o), SPRING))), // coil springs
      box(0.14, 0.07, 0.6, s * 1.0, 0.385, z, DARK), box(0.05, 0.1, 0.9, s * 0.76, 0.11, z, SPRING), // spring seat; track brake above the rail
    ]);
  };
  /** Round parts of the lamps, facing forwards: a flat disc, and a lens that bulges. */
  const disc = (radius, depth, x, y, z, color) => paint(new THREE.CylinderGeometry(radius, radius, depth, 14).rotateX(Math.PI / 2).translate(x, y, z), color);
  const lens = (radius, x, y, z, color) => paint(new THREE.SphereGeometry(radius, 14, 4, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.3, 1).rotateX(Math.PI / 2).translate(x, y, z), color);
  /** Older type: a profile drawn across the flat middle of the nose and its two slanted corners. */
  const facets = (p, w, color) => [slab(p, 2 * FOLD_X, color), ...[-1, 1].map((s) => slab(p, w / 2 - FOLD_X, color).translate(s * (w / 2 + FOLD_X) / 2, 0, 0))];
  /** Side window of the driver's cab: its outline [z, y] with round corners, `grow` metres larger all round. */
  const cabWindow = (grow = 0) => {
    const [z0, z1, z2, y0, y1] = old ? [3.68, 4.5, 4.36, 1.57, 2.4] : [3.6, 4.46, 4.19, 1.56, 2.4], r = (old ? 0.12 : 0.06) + grow;
    const p = [[z0 - grow, y0 - grow], [z1 + grow, y0 - grow], [z2 + grow, y1 + grow], [z0 - grow, y1 + grow]].map((q) => new THREE.Vector2(...q));
    return p.flatMap((q, i) => {
      const a = p[(i + 3) % 4].clone().sub(q).setLength(r).add(q), b = p[(i + 1) % 4].clone().sub(q).setLength(r).add(q);
      return [0, 1, 2, 3, 4].map((k) => { const t = k / 4; return a.clone().multiplyScalar((1 - t) ** 2).addScaledVector(q, 2 * t * (1 - t)).addScaledVector(b, t * t); });
    });
  };
  /** A side wall of the cab, `t` thick, with the window cut out; and what lies in or round the window. */
  const cabWall = (p, t, color, hole = cabWindow()) => {
    const shape = new THREE.Shape(p.map((q) => (q.isVector2 ? q : new THREE.Vector2(...q))));
    if (hole) shape.holes.push(new THREE.Path(hole));
    return paint(new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: false }).translate(0, 0, -t / 2).rotateY(-Math.PI / 2), color);
  };
  const screen = (color) => mergeGeometries([
    ...(old ? facets([[4.79, 1.5], [4.82, 1.5], [4.632, 2.46], [4.602, 2.46]], 2.4, color) : [slab([[4.72, 1.45], [4.81, 1.45], [4.2, 2.92], [4.08, 2.92]], 2.3, color, ROUND)]),
    ...[-1, 1].map((s) => cabWall(cabWindow(0.01), 0.014, color, null).translate(s * 1.285, 0, 0)),
  ]);

  /** Newer type: the roof's edges are one round moulding, sides and front, that stands up a little round the equipment. */
  const roundRoof = (z0, z1, front) => {
    const edge = [[1.32, 2.72, 0.12], [1.32, 2.92, 0.04], [1.308, 3.0, 0], [1.275, 3.08, -0.06], [1.215, 3.15, -0.15], [1.13, 3.2, -0.27], [1.04, 3.215, -0.38], [1.0, 3.19, -0.42]].map(([w, y, f]) => {
      const right = front ? [[w, z0], ...[0, 1, 2, 3, 4].map((k) => [w - 0.14 * (1 - Math.cos(k * Math.PI / 8)), z1 + f - 0.14 * (1 - Math.sin(k * Math.PI / 8))])] : [[w, z0], [w, z1]];
      if (!front) return [right, right.map(([x, z]) => [-x, z]).reverse()].map((side) => side.map(([x, z]) => [x, y, z]));
      const across = [0.75, 0.5, 0.25, 0, -0.25, -0.5, -0.75].map((k) => [k * (w - 0.14), z1 + f]);
      return [[...right, ...across, ...right.map(([x, z]) => [-x, z]).reverse()].map(([x, z]) => [x, y, z])];
    });
    const v = [];
    for (let j = 1; j < edge.length; j++) edge[j].forEach((up, k) => {
      const down = edge[j - 1][k];
      for (let i = 1; i < up.length; i++) v.push(...down[i - 1], ...up[i - 1], ...down[i], ...down[i], ...up[i - 1], ...up[i]);
    });
    const g = new THREE.BufferGeometry(), end = front ? z1 - 0.42 : z1;
    g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(v), 3));
    g.computeVertexNormals();
    return [
      toCreasedNormals(paint(g, WHITE), 0.5), slab([[z0, 3.1], [end, 3.1], [end, 3.192], [z0, 3.192]], 2.02, ROOF),
      slab([[z0, 2.72], [end, 2.72], [end, 3.12], [z0, 3.12]], 2.44, WHITE), slab([[z0, 2.72], [end, 2.72], [end, 3.0], [z0, 3.0]], 2.6, WHITE), // close the ends
    ];
  };
  /** The roof; older type: sloping shoulders over the side profile's z range; `front` leans back as well. */
  const roof = (z0, z1, front = 0) => !old ? roundRoof(z0, z1, front) : [
    slab([[z0, CEILING_Y], [z1 + front * 0.12, CEILING_Y], [z1, 3.0], [z0, 3.0]], 2.6, WHITE, front * ROUND),
    shape(slab([[z0, 3.0], [z1, 3.0], [z1 - front * 0.18, 3.14], [z0, 3.14]], 2.6, ROOF, front * ROUND), (x, y) => (y > 3.05 ? x * 0.945 : x)),
    shape(slab([[z0, 3.14], [z1 - front * 0.18, 3.14], [z1 - front * 0.5, 3.25], [z0, 3.25]], 2.457, ROOF, front * ROUND), (x, y) => (y > 3.2 ? x * 0.82 : x)),
  ];
  /** Equipment on the roof: a dark bevelled cover with joints, louvres along its sides, clamps and, on the coolers, `fans` on top. */
  const equipment = (len, z, h, fans = true) => {
    const w = fans ? 1.8 : 1.66, n = Math.max(1, Math.round(len / 1.3)), step = len / n, top = 3.2 + h, out = [
      slab([[z - len / 2, 3.18], [z + len / 2, 3.18], [z + len / 2 - 0.08, top - 0.04], [z + len / 2 - 0.13, top], [z - len / 2 + 0.13, top], [z - len / 2 + 0.08, top - 0.04]], w, fans ? COVER : COVER2),
    ];
    for (let i = 0; i < n; i++) {
      const c = z - len / 2 + (i + 0.5) * step;
      if (i) out.push(...fine([box(w + 0.015, h - 0.02, 0.018, 0, 3.2 + h / 2, c - step / 2, DARK)]));
      out.push(...fine([-1, 1].map((s) => box(0.04, 0.12, 0.05, s * (w / 2 + 0.01), 3.24, c + step * 0.36, STEEL))));
      if (fans) out.push(...fine([0.07, 0.12, 0.17].map((y) => box(w + 0.02, 0.026, step - 0.5, 0, 3.2 + y, c, DARK))), ...fine([paint(new THREE.CylinderGeometry(0.36, 0.38, 0.05, 14).translate(0, top + 0.02, c), COVER2), paint(new THREE.CylinderGeometry(0.31, 0.31, 0.02, 14).translate(0, top + 0.04, c), DARK)]));
    }
    return out;
  };
  /** Older type: low boxes with the resistors, open along the sides. */
  const resistors = (len, z) => [
    box(1.3, 0.05, len, 0, 3.5, z, GREY), box(1.2, 0.24, len - 0.1, 0, 3.36, z, DARK),
    ...fine(Array.from({ length: Math.round(len / 0.4) + 1 }, (_, i) => box(1.27, 0.26, 0.04, 0, 3.36, z - len / 2 + 0.02 + i * (len - 0.04) / Math.round(len / 0.4), GREY))),
  ];
  /** Older type: the cooler added above the driver, a plain painted box with vents. */
  const cooler = () => [
    slab([[1.7, 3.2], [3.3, 3.2], [3.3, 3.5], [3.24, 3.56], [1.76, 3.56], [1.7, 3.5]], 1.5, WHITE),
    ...fine([2.05, 2.5, 2.95].flatMap((z) => [3.32, 3.38, 3.44].map((y) => box(1.51, 0.025, 0.32, 0, y, z, DARK)))), ...fine([box(1.52, 0.02, 1.61, 0, 3.27, 2.5, GREY)]),
  ];
  /** Folding arm of thin tubes with two contact strips, their ends bent down. It touches the contact wire at 5.5 m (catenary.js). Older type: on the front section, its knee ahead. */
  const pantograph = () => {
    const parts = [
      box(1.1, 0.08, 1.4, 0, 3.31, 1.4, DARK),
      ...[-0.4, 0.4].flatMap((x) => [0.9, 1.9].flatMap((z) => [box(0.1, 0.14, 0.1, x, 3.4, z, INSULATOR), ...(old ? [] : [box(0.14, 0.1, 0.14, x, 3.23, z, STEEL)])])), // the newer roof is lower: on feet
      tube([0, 3.4, 1.95], [0, 4.3, 0.55], 0.045), tube([0.12, 3.5, 1.7], [0.05, 4.2, 0.6], 0.018),
      tube([-0.05, 4.3, 0.55], [-0.3, 5.12, 1.45], 0.025), tube([0.05, 4.3, 0.55], [0.3, 5.12, 1.45], 0.025), tube([-0.14, 4.3, 0.55], [0.14, 4.3, 0.55], 0.05),
      ...[1.3, 1.6].flatMap((z) => [box(1.1, 0.05, 0.05, 0, 5.225, z, DARK), ...[-1, 1].map((d) => tube([d * 0.54, 5.225, z], [d * 0.8, 5.06, z], 0.018))]), ...[-0.3, 0.3].map((x) => tube([x, 5.14, 1.28], [x, 5.14, 1.62], 0.022)),
    ];
    if (old) for (const g of parts) g.rotateY(Math.PI).translate(0, 0, 1.2);
    return parts;
  };
  const cab = (doorSide, lamp) => [
    slab([...sill(-4.8, CAB_Z, low, -0.6), [CAB_Z, FLOOR_Y], [-4.8, FLOOR_Y]], 2.64, BLUE), ...roof(-4.8, CAB_Z),
    ...shell(-4.7, 3.5, CAB_DOORS, doorSide), ...panes(-4.7, 3.5, CAB_DOORS, doorSide), ...bogie(-0.6),
    ...(old ? [...resistors(1.9, -2.6), ...cooler(), ...advert(lamp === LAMP ? 0 : 1, -doorSide), ...(lamp === LAMP ? pantograph() : [])] : [...equipment(2.6, -2.9, 0.27), ...equipment(1.5, -0.7, 0.2, false), ...equipment(2.6, 1.5, 0.27), ...covers(-0.6)]),
    ...bellows(-5), ...corner(-4.745), ...(old ? oldNose : nose)(lamp),
  ];
  // The newer type's front: its z at height y, before `taper` bends it round, and thin skins laid on it between two curves of y(x).
  const FRONT = [[0.3, 4.8], [0.75, 4.9], [0.93, 4.955], [1.0, 4.985], [1.07, 4.996], [1.185, 4.984], [1.268, 4.946], [1.335, 4.88], [1.455, 4.822]];
  const face = (y) => { const i = Math.max(1, FRONT.findIndex((q) => q[0] >= y)), [a, b] = [FRONT[i - 1], FRONT[i]]; return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]); };
  const skin = (x0, x1, low, high, out, color, nx, ny = 1) => {
    const g = new THREE.PlaneGeometry(1, 1, nx, ny), p = g.attributes.position, from = Math.min(x0, x1), width = Math.abs(x1 - x0);
    for (let i = 0; i < p.count; i++) {
      const x = from + width * (p.getX(i) + 0.5), y = low(x) + (high(x) - low(x)) * (p.getY(i) + 0.5);
      p.setXYZ(i, x, y, face(y) + out);
    }
    g.computeVertexNormals();
    return paint(g, color);
  };
  const rise = (a, b, x) => { const t = Math.max(0, Math.min(1, (Math.abs(x) - a) / (b - a))); return t * t * (3 - 2 * t); };
  const LINE = (x) => 1.039 + 0.225 * rise(0.6, 0.86, x) + 0.02 * rise(0.86, 1.2, x), UNDER = (x) => 1.005 + 0.145 * rise(0.66, 1.25, x);
  const nose = (lamp) => [
    slab([[CAB_Z, low], [4.79, low], [4.8, 0.3], [4.9, FLOOR_Y], [CAB_Z, FLOOR_Y]], 2.64, BLUE, ROUND), ...roof(CAB_Z, 4.1, 1),
    slab([[NOSE_JOINT, FLOOR_Y], [4.9, FLOOR_Y], [4.955, 0.93], [4.98, 1.07], [4.968, 1.18], [4.93, 1.26], [4.87, 1.32], [NOSE_JOINT, 1.32]], 2.64, BLUE, ROUND),
    slab([[4.3, 1.32], [4.87, 1.32], [4.81, 1.45], [4.3, 1.45]], 2.34, PANEL, ROUND),
    // Cab sides, from the first door pillar to the windscreen. No white behind the blue and the dark band: its edges would shine through as dashes.
    ...[-1, 1].flatMap((s) => [
      cabWall([[4.576, SILL_Y], [4.733, SILL_Y], [4.2, 2.76], [3.46, 2.76], [3.46, HEAD_Y - 0.004], [4.216, HEAD_Y - 0.004]], 0.15, WHITE, null).translate(s * 1.225, 0, 0),
      slab([[3.5, FLOOR_Y], [NOSE_JOINT, FLOOR_Y], [NOSE_JOINT, 1.32], [4.872, 1.32], [4.753, 1.45], [4.733, SILL_Y], [3.5, SILL_Y]], 0.15, BLUE).translate(s * 1.248, 0, 0), // level with the wall behind it
      ...fine([box(0.01, SILL_Y - 0.31, 0.011, s * 1.324, (SILL_Y + 0.31) / 2, NOSE_JOINT, RUBBER)]), // where the nose is bolted on
      cabWall([[3.24, 1.3], [4.7, 1.3], [4.68, 1.46], [4.13, 2.74], [3.24, 2.74]], 0.02, DARK).translate(s * 1.135, 0, 0), // lining, seen through the windscreen
      cabWall([[3.5, SILL_Y], [4.58, SILL_Y], [4.22, HEAD_Y], [3.5, HEAD_Y]], 0.15, BAND).translate(s * 1.232, 0, 0), // band round the cab's side window
    ]),
    // Indicators on the sides, small lamps in a dark rim.
    ...fine([-1, 1].flatMap((s) => [box(0.02, 0.075, 0.15, s * 1.319, 1.12, 3.7, RUBBER), box(0.03, 0.045, 0.115, s * 1.322, 1.12, 3.7, AMBER)])),
    // Cameras in white housings above the cab windows; strips of small lamps in the edge of the roof.
    ...fine([-1, 1].flatMap((s) => [
      box(0.1, 0.09, 0.16, s * 1.35, 2.62, 3.66, WHITE), paint(new THREE.SphereGeometry(0.058, 10, 6).scale(1, 1, 1.2).translate(s * 1.38, 2.6, 3.77), SHELL),
      slab([[4.0, 2.965], [4.128, 2.965], [4.106, 3.005], [4.0, 3.005]], 0.4, GREY).translate(s * 0.6, 0, 0), slab([[4.0, 2.975], [4.134, 2.975], [4.119, 2.995], [4.0, 2.995]], 0.36, SHELL).translate(s * 0.6, 0, 0),
    ])),
    screen(WINDSCREEN),
    slab([[4.3, 2.5], [4.364, 2.5], [4.198, 2.9], [4.13, 2.9]], 2.28, PANEL, ROUND), // dark band behind the line number
    ...fine([disc(0.1, 0.05, 0, 2.86, 4.13, STEEL), lens(0.08, 0, 2.86, 4.155, lamp)]), // the round lamp under the roof
    // Front: a black panel below the windscreen. A silver line runs over the headlights and dips down between them; under it, a unit
    // of dark glass with two lamps and an indicator on each side.
    slab([[4.85, 1.005], [4.986, 1.005], [4.996, 1.07], [4.99, 1.13], [4.85, 1.13]], 1.46, PANEL, 5),
    slab([[4.85, 1.13], [4.99, 1.13], [4.984, 1.185], [4.946, 1.268], [4.88, 1.335], [4.822, 1.455], [4.76, 1.455], [4.8, 1.3]], 2.4, PANEL, ROUND),
    skin(-0.62, 0.62, () => 1.028, () => 1.05, 0.016, SHELL, 6),
    ...[-1, 1].flatMap((s) => [
      skin(s * 0.62, s * 1.2, (x) => LINE(x) - 0.011, (x) => LINE(x) + 0.011, 0.016, SHELL, 10),
      skin(s * 0.62, s * 1.2, UNDER, (x) => Math.max(UNDER(x), LINE(x) - 0.011), 0.012, DARK, 9, 4),
      ...[[0.86, 1.15, 0.058], [1.0, 1.185, 0.044]].flatMap(([x, y, r]) => [
        lens(r, 0, 0, 0.022, lamp).rotateX(NOSE_LEAN).translate(s * x, y, face(y)), ...fine([disc(r * 1.3, 0.03, 0, 0, 0, STEEL).rotateX(NOSE_LEAN).translate(s * x, y, face(y))]),
      ]),
      ...fine([
        lens(0.03, 0, 0, 0.018, AMBER).rotateX(NOSE_LEAN).translate(s * 1.11, 1.222, face(1.222)),
        // Round markers in the upper corners of the windscreen.
        disc(0.05, 0.03, 0, 0, 0, SHELL).rotateX(-0.393).translate(s * 0.96, 2.7, 4.292), disc(0.032, 0.036, 0, 0, 0, TAIL_GLASS).rotateX(-0.393).translate(s * 0.96, 2.7, 4.292),
        // Bumper: a joint down from the panel, and a reflector.
        skin(s * 0.7 - 0.005, s * 0.7 + 0.005, () => 0.61, () => 0.99, 0.004, DARK, 1, 4), skin(s * 0.86, s * 0.98, () => 0.5, () => 0.545, 0.006, lamp === LAMP ? SHELL : TAIL_GLASS, 1),
      ]),
    ]),
    ...fine([slab([[4.8, 0.6], [4.876, 0.6], [4.879, 0.612], [4.8, 0.612]], 2.5, DARK, ROUND)]), // joint of the flap over the coupler
    ...(lamp === LAMP ? fine([
      paint(new THREE.BoxGeometry(0.02, 0.85, 0.02).rotateZ(0.5).rotateX(-0.39).translate(0.1, 1.86, 4.68), RUBBER), box(0.06, 0.06, 0.06, 0.32, 1.48, 4.82, RUBBER),
      paint(new THREE.BoxGeometry(0.014, 0.8, 0.014).rotateZ(0.5).rotateX(-0.39).translate(0.18, 1.8, 4.712), RUBBER),
    ]) : []),
  ].map(taper);
  /** Older type: an upright nose of three flat faces with a pane in each, a deep bumper, and a box for the sign above. */
  const oldNose = (lamp) => {
    const front = lamp === LAMP, pane = (y) => 4.82 - 0.2 * (y - 1.52);
    const plate = (x0, x1, y0, y1, z, color) => box(x1 - x0, y1 - y0, 0.02, (x0 + x1) / 2, (y0 + y1) / 2, z - 0.01, color);
    const post = (x, w, color = WHITE) => slab([[pane(1.5) - 0.05, 1.5], [pane(1.5) + 0.006, 1.5], [pane(2.48) + 0.006, 2.48], [pane(2.48) - 0.05, 2.48]], w, color, 2).translate(x, 0, 0);
    /** Rubber round a pane with round corners, also in those corners. */
    const rim = (x0, x1, y0, y1, r, t) => {
      const path = (inset, sharp) => [[x1, y1, 0], [x0, y1, 1], [x0, y0, 2], [x1, y0, 3]].flatMap(([x, y, q]) => Array.from({ length: 6 }, (_, i) => {
        if (sharp) return [x, y];
        const a = (q + i / 5) * Math.PI / 2, sx = x === x1 ? -1 : 1, sy = y === y1 ? -1 : 1;
        return [x + sx * r + Math.cos(a) * (r - inset), y + sy * r + Math.sin(a) * (r - inset)];
      }));
      const ribbon = (outer, inner, out, color) => {
        const v = [], put = ([x, y]) => v.push(x, y, pane(y) + out);
        for (let i = 0; i < outer.length; i++) { const j = (i + 1) % outer.length; put(outer[i]); put(outer[j]); put(inner[i]); put(outer[j]); put(inner[j]); put(inner[i]); }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(v), 3));
        g.computeVertexNormals();
        return paint(g, color);
      };
      return [ribbon(path(0), path(t), 0.014, RUBBER), ribbon(path(0, true), path(t / 2), 0.01, RUBBER)];
    };
    return [
      ...facets([[CAB_Z, 0.7], [OLD_FACE + 0.01, 0.7], [OLD_FACE, 0.8], [OLD_FACE, EDGE_Y], [CAB_Z, EDGE_Y]], 2.64, BLUE),
      ...facets([[4.4, EDGE_Y], [OLD_FACE, EDGE_Y], [4.82, 1.52], [4.4, 1.52]], 2.64, WHITE),
      // Above the panes the whole front comes forward again as a box for the sign.
      ...facets([[CAB_Z, 2.44], [pane(2.44) + 0.006, 2.44], [pane(2.56), 2.56], [4.7, 2.6], [4.7, 3.06], [4.64, 3.14], [3.9, 3.1], [CAB_Z, 3.0]], 2.6, WHITE),
      // The bumper bulges out and is split beside the middle.
      ...facets([[CAB_Z, 0.28], [4.85, 0.28], [4.92, 0.35], [4.945, 0.46], [4.93, 0.62], [4.9, 0.71], [CAB_Z, 0.71]], 2.69, BLUE),
      ...fine([...facets([[CAB_Z, 0.71], [4.87, 0.71], [4.87, 0.722], [CAB_Z, 0.722]], 2.67, DARK), plate(-FOLD_X - 0.006, -FOLD_X + 0.006, 0.34, 0.7, 4.95, DARK),
        slab([[4.7, 0.765], [4.865, 0.765], [4.85, 0.785], [4.7, 0.785]], 1.4, BLUE)]),
      post(0.75, 0.1, RUBBER), post(-0.75, 0.1, RUBBER), // the three panes sit in one black frame
      post(1.24, 0.14), post(-1.24, 0.14),
      ...rim(-0.72, 0.72, 1.49, 2.46, 0.1, 0.03), ...rim(0.78, 1.21, 1.49, 2.46, 0.09, 0.03), ...rim(-1.21, -0.78, 1.49, 2.46, 0.09, 0.03),
      screen(WINDSCREEN),
      ...[-1, 1].flatMap((s) => [
        slab([[3.46, FLOOR_Y], [4.5, FLOOR_Y], [4.5, EDGE_Y], [3.46, EDGE_Y]], 0.15, BLUE).translate(s * 1.2475, 0, 0),
        cabWall([[3.46, EDGE_Y], [4.82, EDGE_Y], [4.82, 1.52], [4.57, 2.76], [3.46, 2.76]], 0.15, WHITE).translate(s * 1.2475, 0, 0),
        cabWall([[3.24, 1.3], [4.7, 1.3], [4.68, 1.52], [4.5, 2.74], [3.24, 2.74]], 0.02, DARK).translate(s * 1.135, 0, 0),
        ...fine([cabWall(cabWindow(0.012), 0.16, RUBBER, cabWindow(-0.022)).translate(s * 1.2475, 0, 0)]),
        ...fine([box(0.03, 0.05, 0.12, s * 1.322, 1.16, 3.72, AMBER)]),
        // In front two lamps close together under a ledge; behind, upright red plates with a white and a red lamp each.
        ...(front ? [
          ...fine([disc(0.125, 0.06, s * 0.24, OLD_LAMPS.y, OLD_FACE, RUBBER), disc(0.108, 0.07, s * 0.24, OLD_LAMPS.y, OLD_FACE, SHELL)]), lens(0.095, s * 0.24, OLD_LAMPS.y, OLD_FACE + 0.035, lamp),
          ...fine([paint(new THREE.BoxGeometry(0.018, 0.62, 0.02).rotateZ(0.45).rotateX(-0.2).translate(s * 0.34, 1.8, 4.8), RUBBER)]),
        ] : [
          ...fine([box(0.07, 0.1, 0.05, s * 1.2, 2.76, 4.71, AMBER)]), plate(s * 0.54 - 0.1, s * 0.54 + 0.1, 0.79, 1.21, OLD_FACE + 0.012, TAIL_GLASS),
          ...[1.1, OLD_TAILS.y - 0.02].map((y, i) => lens(0.07, s * 0.54, y, OLD_FACE + 0.015, i ? lamp : SHELL)), ...fine([1.1, 0.9].map((y) => disc(0.082, 0.04, s * 0.54, y, OLD_FACE, STEEL))),
        ]),
      ]),
      ...(front ? [
        slab([[4.7, 1.12], [4.86, 1.12], [4.84, 1.16], [4.7, 1.16]], 1.1, BLUE), slab([[4.6, 2.55], [4.86, 2.54], [4.86, 2.555], [4.6, 2.59]], 1.5, WHITE), // ledge over the lamps, sun visor
        plate(-0.71, 0.71, 2.66, 3.02, 4.708, PANEL),
        // The driver's mirror on the door side, hung from an arm above the window.
        box(0.21, 0.42, 0.1, -1.52, 2.2, 4.8, RUBBER), box(0.17, 0.36, 0.012, -1.52, 2.2, 4.746, STEEL),
        ...fine([tube([-1.25, 2.62, 4.62], [-1.52, 2.66, 4.8], 0.022), tube([-1.52, 2.67, 4.8], [-1.52, 2.4, 4.8], 0.022)]),
      ] : [plate(-0.29, 0.29, 2.67, 2.985, 4.708, PANEL), ...facets([[4.6, 2.99], [4.704, 2.99], [4.704, 3.062], [4.6, 3.062]], 2.606, STRIPE)]),
      ...fine(facets([[4.7, EDGE_Y - 0.008], [OLD_FACE + 0.004, EDGE_Y - 0.008], [OLD_FACE + 0.004, EDGE_Y + 0.008], [4.7, EDGE_Y + 0.008]], 2.645, RUBBER)),
    ].map(taper);
  };
  const bellows = (z) => Array.from({ length: 11 }, (_, i) => box(i % 2 ? 2.34 : 2.46, i % 2 ? 2.68 : i % 10 ? 2.8 : 2.58, 0.05, 0, 1.76, z - 0.25 + i * 0.05, i % 2 ? (old ? FOLD2 : NEW_FOLD2) : old ? FOLD : NEW_FOLD));
  /** Closes the body side between the last window and the joint at z. */
  const corner = (z) => [-1, 1].flatMap((s) => [
    box(0.09, SILL_Y - 0.73, 0.11, s * 1.278, (SILL_Y + 0.73) / 2, z, BLUE), box(0.09, HEAD_Y - SILL_Y, 0.11, s * 1.255, (HEAD_Y + SILL_Y) / 2, z, old ? WHITE : BAND), box(0.09, 2.76 - HEAD_Y, 0.11, s * 1.255, (2.76 + HEAD_Y) / 2, z, WHITE),
  ]);
  /** Outline [[z, y], ...] with its corners cut round, `r` from each. */
  const eased = (outline, r) => outline.flatMap((p, i) => {
    const [a, b] = [outline.at(i - 1), outline[(i + 1) % outline.length]].map((q) => { const k = r / Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; });
    return [0, 1 / 3, 2 / 3, 1].map((t) => [0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * p[k] + t * t * b[k]));
  });
  /** Older type: the sides of the low section. The cream reaches down round tall windows and slants up at the ends, as do the outermost windows. */
  const lowSides = () => {
    const out = [], end = 4.8, top = CEILING_Y + 0.02, slant = 0.38;
    const side = (s, from, to, n) => { // n windows from one z to the other; an end of the section slants
      const at = [from === -end, to === end], x = s * LOW.wall, [a, b] = [from + (at[0] ? 0.18 : 0.04), to - (at[1] ? 0.18 : 0.04)], step = (b - a) / n;
      const lower = (z0, z1, y, yy, cut0, cut1) => [...(cut1 ? [[z1, yy], [z1 - slant, y]] : [[z1, y]]), ...(cut0 ? [[z0 + slant, y], [z0, yy]] : [[z0, y]])];
      const hole = (i, g) => eased([[a + i * step + 0.06 - g, HEAD_Y - 0.06 + g], [a + (i + 1) * step - 0.06 + g, HEAD_Y - 0.06 + g], ...lower(a + i * step + 0.06 - g, a + (i + 1) * step - 0.06 + g, LOW.sill - g, LOW.sill + 0.42 - g / 2, at[0] && !i, at[1] && i === n - 1)], 0.075 + g);
      const all = Array.from({ length: n }, (_, i) => i), edge = lower(from, to, LOW.edge, EDGE_Y, ...at);
      out.push(
        sheet([[from, top], [to, top], ...edge], all.map((i) => hole(i, 0)), 0.06, x, WHITE), sheet([...edge.toReversed(), [to, 0.46], [from, 0.46]], [], 0.06, x, BLUE),
        box(0.08, 0.22, to - from, s * (LOW.wall + 0.004), 0.36, (from + to) / 2, BLUE), // the skirt stands out a little
        ...fine(all.flatMap((i) => [sheet(hole(i, 0.012), [hole(i, -0.022)], 0.07, x + s * 0.003, RUBBER), box(0.035, 0.03, step - 0.14, x + s * 0.003, 2.13, a + (i + 0.5) * step, STEEL)])), // the upper part opens
      );
    };
    side(1, -end, end, 9); side(-1, -end, -0.75, 4); side(-1, 0.75, end, 4);
    return out;
  };
  /** Its panes, as `panes` has them for the others. Their `glow` tells the shader that people sit lower behind them. */
  const lowPanes = () => [
    ...walls(-4.7, 4.7, LOW.sill - 0.03, HEAD_Y, LOW.doors, -1, GLASS, 1.29, 0.02), ...[-1, 1].map((o) => box(0.014, 1.46, 0.54, -1.337, 1.59, o * 0.365, GLASS, o * 0.66)),
  ].map((g) => { g.attributes.glow.array.fill(LOW_GLASS); return g; });
  /** Its door: two leaves with one long pane each, that slide outside the walls. */
  const lowDoor = () => [
    box(0.05, CEILING_Y - LOW.floor, 1.5, -1.2, (CEILING_Y + LOW.floor) / 2, 0, INSIDE),
    box(0.08, 0.09, 1.5, -1.293, 2.695, 0, BLUE), ...[-0.7675, 0.7675].map((z) => box(0.05, 2.35, 0.095, -1.285, 1.565, z, BLUE)), box(0.06, 0.13, 1.5, -1.303, 0.315, 0, GREY), box(0.07, 0.03, 1.5, -1.303, LOW.floor, 0, YELLOW),
    ...[-1, 1].flatMap((o) => {
      const c = o * 0.365, slid = (g) => { const v = g.attributes.slide; for (let i = 0; i < v.count; i++) v.setXYZ(i, o * 0.66, -PLUG, 0); return g; };
      const hole = (g) => eased([[c - 0.25 - g, 2.3 + g], [c + 0.25 + g, 2.3 + g], [c + 0.25 + g, 0.88 - g], [c - 0.25 - g, 0.88 - g]], 0.07 + g);
      return [
        slid(sheet([[c - 0.365, 2.65], [c + 0.365, 2.65], [c + 0.365, 0.41], [c - 0.365, 0.41]], [hole(0)], 0.035, -1.337, BLUE)), box(0.039, 0.12, 0.7, -1.337, 2.54, c, ORANGE, o * 0.66),
        ...fine([slid(sheet(hole(0.012), [hole(-0.02)], 0.043, -1.337, RUBBER)), box(0.043, 2.24, 0.026, -1.337, 1.53, o * 0.013, RUBBER, o * 0.66)]),
      ];
    }),
  ];
  const middle = old ? [
    ...lowSides(), ...lowPanes(), ...lowDoor(), ...roof(-4.8, 4.8),
    box(2.54, 0.1, 9.6, 0, LOW.floor - 0.07, 0, DARK), ...[-4.78, 4.78].map((z) => box(2.5, 0.5, 0.04, 0, 0.5, z, DARK)),
    ...bogie(-4.9, 0.5), ...bogie(4.9, 0.5), // under the joints, below the steps inside
  ] : [
    slab([...sill(-4.8, 4.8, low, 0), [4.8, FLOOR_Y], [-4.8, FLOOR_Y]], 2.64, BLUE),
    ...roof(-4.8, 4.8),
    ...shell(-4.7, 4.7, MID_DOORS, -1), ...panes(-4.7, 4.7, MID_DOORS, -1), ...bogie(0), ...corner(-4.745), ...corner(4.745),
    ...equipment(1.3, -3.9, 0.2, false), ...equipment(2.6, -1.75, 0.27), ...equipment(1.5, 3.5, 0.2, false), ...pantograph(), ...covers(0),
  ];

  // ---- Inside. The older type has only its low section here, the rest looks the same as in the newer one.
  const ground = old ? LOW.floor : FLOOR_Y, sillY = old ? LOW.edge : SILL_Y, railY = ground + RAIL_Y;
  /** A copy of g somewhere else. It shares what taper() leaves alone. */
  const moved = (g, x, z) => {
    const copy = new THREE.BufferGeometry(), { position, normal, ...rest } = g.attributes, p = position.array.slice();
    for (let i = 0; i < p.length; i += 3) { p[i] += x; p[i + 2] += z; }
    copy.setAttribute('position', new THREE.BufferAttribute(p, 3));
    copy.setAttribute('normal', new THREE.BufferAttribute(normal.array.slice(), 3));
    for (const name in rest) copy.setAttribute(name, rest[name]);
    return copy;
  };
  let soft = null; // the parts of a seat with curves, made once
  const seat = (x, z) => {
    const y = ground + SEAT_UP;
    soft ??= [
      // Cushions with rounded edges in a pale shell, and a handle on the corner by the aisle.
      paint(cushion([[-0.15, y - 0.08], [0.19, y - 0.075], [0.23, y - 0.045], [0.225, y - 0.01], [0.19, y + 0.005], [-0.14, y - 0.015]], 0.43).translate(0, 0, 0), FABRIC),
      paint(cushion([[-0.19, y - 0.03], [-0.135, y - 0.02], [-0.225, y + 0.52], [-0.25, y + 0.56], [-0.29, y + 0.56]], 0.42).translate(0, 0, 0), FABRIC),
      paint(cushion([[-0.29, y + 0.575], [-0.235, y + 0.575], [-0.25, y + 0.73], [-0.275, y + 0.76], [-0.31, y + 0.75]], 0.34).translate(0, 0, 0), FABRIC2),
      paint(profile([[-0.2, y - 0.12], [0.2, y - 0.1], [0.2, y - 0.078], [-0.19, y - 0.09], [-0.295, y + 0.6], [-0.325, y + 0.6]], 0.44).translate(0, 0, 0), SHELL),
    ];
    return [
      ...soft.map((g) => moved(g, x, z)),
      ...(Math.abs(x) < 0.6 && x ? [box(0.025, 0.16, 0.03, x - Math.sign(x) * 0.215, y + 0.66, z - 0.31, YELLOW), box(0.09, 0.025, 0.03, x - Math.sign(x) * 0.18, y + 0.735, z - 0.31, YELLOW)] : []),
      box(0.05, SEAT_UP - 0.08, 0.3, x, ground + (SEAT_UP - 0.08) / 2, z, SHELL),
    ];
  };
  const profile = (p, w) => new THREE.ExtrudeGeometry(new THREE.Shape(p.map(([z, y]) => new THREE.Vector2(z, y))), { depth: w, bevelEnabled: false })
    .translate(0, 0, -w / 2).rotateY(-Math.PI / 2);
  const cushion = (p, w, r = 0.018) => new THREE.ExtrudeGeometry(new THREE.Shape(p.map(([z, y]) => new THREE.Vector2(z, y))),
    { depth: w - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelOffset: -r, bevelSegments: 1 }).translate(0, 0, r - w / 2).rotateY(-Math.PI / 2);
  const pole = (x, z) => paint(new THREE.CylinderGeometry(0.018, 0.018, CEILING_Y - ground, 8, 1, true).translate(x, (CEILING_Y + ground) / 2, z), YELLOW);
  const places = (z0, z1, doors, doorSide) => {
    const out = [];
    for (const side of [-1, 1]) for (let z = z0; z <= z1; z += ROW) {
      const door = side === doorSide && doors.some((d) => Math.abs(d - z) < 1.1);
      if (!door) for (const x of SEAT_X) out.push({ x: side * x, z, yaw: 0, stand: false });
    }
    for (const d of doors) for (const [x, o] of [[0.12, -0.45], [-0.1, 0.5], [0.75, 0.15]]) out.push({ x: doorSide * x, z: d + o, yaw: (x > 0.5 ? 1 : 2) * doorSide * 0.9 + o, stand: true });
    return out;
  };
  const inside = (z0, z1, doors, doorSide, spots) => {
    const len = z1 - z0, mid = (z0 + z1) / 2, rail = old ? 2 * LOW.step : len;
    const out = [
      box(2.5, 0.02, len, 0, ground + 0.012, mid, FLOOR), box(2.44, 0.03, len, 0, CEILING_Y - 0.02, mid, LINING),
      ...walls(z0, z1, ground, sillY, doors, doorSide, LINING, 1.235, 0.03), ...walls(z0, z1, HEAD_Y, CEILING_Y - 0.03, doors, doorSide, LINING, 1.225, 0.03),
      box(0.16, 0.03, len, 0.5, CEILING_Y - 0.045, mid, LIGHT), box(0.16, 0.03, len, -0.5, CEILING_Y - 0.045, mid, LIGHT),
      box(0.03, 0.03, rail, 0.42, railY, mid, YELLOW), box(0.03, 0.03, rail, -0.42, railY, mid, YELLOW),
      ...(old ? [-3.8, -1.9, 0, 1.9, 3.8].flatMap((z) => [-0.42, 0.42].map((x) => box(0.02, CEILING_Y - railY, 0.02, x, (CEILING_Y + railY) / 2, z, YELLOW))) : []), // they hang from the ceiling
    ];
    for (const s of spots) if (!s.stand) out.push(...seat(s.x, s.z));
    for (const d of doors) for (const o of [-0.85, 0.85]) {
      out.push(pole(doorSide * 0.95, d + o), box(0.045, 0.1, 0.055, doorSide * 0.95, ground + 1.2, d + o, YELLOW), box(0.05, 0.035, 0.035, doorSide * 0.95, ground + 1.2, d + o, BUTTON)); // stop button
      out.push(box(0.5, 0.75, 0.03, doorSide * 0.98, ground + 0.4, d + o, SHELL)); // wind screens beside the doors
    }
    return out;
  };
  /** Two steps up to the gangway at each end of the low section. */
  const steps = () => [-1, 1].flatMap((o) => [[LOW.step, 0.57], [4.12, FLOOR_Y]].flatMap(([z, y]) => [box(2.5, y - ground, 4.7 - z, 0, (y + ground) / 2, o * (4.7 + z) / 2, FLOOR), box(2.5, 0.02, 0.05, 0, y, o * (z + 0.02), YELLOW)]));
  const cabSpots = (side) => places(-4.2, 2.6, CAB_DOORS, side), midSpots = old ? places(-3.5, 3.5, LOW.doors, -1) : places(-4.1, 4.2, MID_DOORS, -1);
  const driver = { x: 0, z: 3.72, yaw: 0, stand: false, driver: true };
  const cabInside = (side, front) => [
    ...inside(-4.7, 3.2, CAB_DOORS, side, cabSpots(side)),
    box(2.4, CEILING_Y - FLOOR_Y, 0.04, 0, (CEILING_Y + FLOOR_Y) / 2, 3.22, BULKHEAD), box(2.3, 0.02, 1.2, 0, FLOOR_Y + 0.012, 3.85, FLOOR),
    ...(front ? seat(0, 3.72) : []),
    paint(profile([[4.15, 1.3], [4.7, 1.46], [4.7, 0.8], [4.35, 0.8]], 2.2), DARK), // desk
  ].map(taper);

  const turn = (parts) => { // the rear module is a cab turned round, so its door leaves go the other way
    const g = mergeGeometries(parts).rotateY(Math.PI), slide = g.attributes.slide.array;
    for (let i = 0; i < slide.length; i++) if (i % 3 < 2) slide[i] = -slide[i];
    return g;
  };
  const front = cab(-1, LAMP), rear = cab(1, TAIL), small = (g) => g.userData.fine === true, coarse = (g) => !small(g);
  const back = (spots) => spots.map((s) => ({ ...s, x: -s.x, z: -s.z, yaw: s.yaw + Math.PI }));
  const parts = {
    body: [mergeGeometries(front.filter(coarse)), mergeGeometries(middle.filter(coarse)), turn(rear.filter(coarse))],
    detail: [mergeGeometries(front.filter(small)), mergeGeometries(middle.filter(small)), turn(rear.filter(small))],
    glass: [
      mergeGeometries([...panes(-4.7, 3.5, CAB_DOORS, -1), taper(screen(WINDSCREEN))]), mergeGeometries(old ? lowPanes() : panes(-4.7, 4.7, MID_DOORS, -1)),
      turn([...panes(-4.7, 3.5, CAB_DOORS, 1), taper(screen(WINDSCREEN))]),
    ],
  };
  // The shader takes what lies below 0.7 m for wheels, unless it has a `glow`.
  const lowInside = () => { const g = mergeGeometries([...inside(-4.7, 4.7, LOW.doors, -1, midSpots), ...steps()]), v = g.attributes.glow.array; for (let i = 0; i < v.length; i++) v[i] ||= 0.01; return mergeGeometries([g, ...wheels(-4.9), ...wheels(4.9)]); };
  return {
    ...parts,
    interior: old ? [null, lowInside(), null]
      : [mergeGeometries([...cabInside(-1, true), ...wheels(-0.6)]), mergeGeometries([...inside(-4.7, 4.7, MID_DOORS, -1, midSpots), ...wheels(0)]), turn([...cabInside(1, false), ...wheels(-0.6)])],
    spots: [[driver, ...cabSpots(-1)], midSpots, back(cabSpots(1))],
    floors: [FLOOR_Y, ground, FLOOR_Y],
    doors: [CAB_DOORS, old ? LOW.doors : MID_DOORS, CAB_DOORS.map((z) => -z)], // z of the doorways per module, all on the side of -x
  };
}

/**
 * Vertex attributes besides colour: `slide` = how a door leaf moves (along the side, inwards, and which way it turns; no turn: out of the side, then along it), `far` = 1 for parts that only distant trams show,
 * `glow` = light at night: up to 1 warm light from inside, 2 a lamp shining in its own colour; 0 < glow < 0.9 is glass (inside: 0.01 = low section),
 * below 0 an advert.
 */
function tools(THREE) {
  const paint = (g, color, slide = 0) => {
    g = g.index ? g.toNonIndexed() : g;
    const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(3 * n);
    for (let i = 0; i < n; i++) { a[3 * i] = c.r; a[3 * i + 1] = c.g; a[3 * i + 2] = c.b; }
    const fill = (name, v) => g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(n).fill(v), 1));
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    const way = new Float32Array(3 * n);
    if (slide) for (let i = 0; i < n; i++) { way[3 * i] = slide; way[3 * i + 1] = Math.sign(g.attributes.position.getX(i)) * PLUG; }
    g.setAttribute('slide', new THREE.BufferAttribute(way, 3));
    fill('glow', color === GLASS ? 0.6 : color === INSIDE ? 1 : color === WINDSCREEN || color === BAND || color === PANE ? 0.01 : color === LAMP || color === TAIL || color === LIGHT ? 2 : 0);
    fill('far', color === GLASS || color === WINDSCREEN || color === INSIDE ? 1 : 0);
    g.deleteAttribute('uv');
    return g;
  };
  // There are over a thousand boxes: their corners are written straight away, in the order that BoxGeometry has.
  const { position: { array: corners }, normal: { array: normals } } = new THREE.BoxGeometry(2, 2, 2).toNonIndexed().attributes; // corners: 1 and -1
  const box = (w, h, l, x, y, z, color, slide) => {
    const g = new THREE.BufferGeometry(), a = new Float32Array(corners.length), half = Float32Array.of(w / 2, h / 2, l / 2), at = [x, y, z];
    for (let i = 0; i < a.length; i++) a[i] = corners[i] * half[i % 3] + at[i % 3];
    g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(normals.slice(), 3));
    return paint(g, color, slide);
  };
  /** Side profile [[z, y], ...] extruded across the width, in `steps` strips. */
  const slab = (p, w, color, steps) => paint(new THREE.ExtrudeGeometry(
    new THREE.Shape(p.map(([z, y]) => new THREE.Vector2(z, y))), { depth: w, bevelEnabled: false, steps: steps || 1 },
  ).translate(0, 0, -w / 2).rotateY(-Math.PI / 2), color);
  return { paint, box, slab };
}

const TOPS = ['#1f2226', '#26324a', '#4a4f57', '#7d8288', '#b9a888', '#3d5240', '#8c4a2f', '#c79a3a', '#6b2733', '#dcd8cd', '#33506e'];
const LEGS = ['#1c1d21', '#2b3a55', '#3f5678', '#54575c', '#8d7f66'];
const SKINS = ['#f0c9ae', '#e6b795', '#d3a07a', '#a8744f', '#7a4f35', '#573726'];
const HAIRS = ['#d9b777', '#a57c48', '#6d4a2f', '#4a3323', '#2a1f1a', '#191615', '#a9a6a0', '#9c4f2a'];

const POSE = { PHONE: 1, DRIVING: 5, SEATED: 6 }; // as in people-body.js
const RAIL_X = 0.42, RAIL_Y = 2.5 - FLOOR_Y;     // the yellow rails under the ceiling
const SHOULDER = 1.41, UPPER = 0.26, LOWER = 0.37, HAND_X = 0.22; // of the body in people-body.js, up to the closed hand

/** How somebody of this size sits or stands at a spot of the model: { x, z, yaw, pose }. */
export function takeSpot(s, size, rand) {
  let { x, yaw } = s, pose = s.driver ? POSE.DRIVING : POSE.SEATED;
  const back = s.stand ? 0 : 0.07; // against the backrest, clear of the seat in front
  if (!s.stand) yaw += (rand() - 0.5) * (s.driver ? 0 : 0.2);
  else if (rand() < 0.3) pose = POSE.PHONE;
  else {
    // One hand on the nearest rail: how far the upper arm has to go up, and where that puts the body.
    const up = Math.acos(Math.max(-1, Math.min(1, -(RAIL_Y / size - SHOULDER - LOWER) / UPPER)));
    const reach = Math.hypot(HAND_X, UPPER * Math.sin(up)) * size, rail = Math.sign(x) * RAIL_X, side = Math.abs(x) > RAIL_X ? -Math.sign(x) : Math.sign(x);
    const turn = rand() - 0.5;
    yaw = Math.atan2(UPPER * Math.sin(up), HAND_X) + (side < 0 ? Math.PI : 0) + turn;
    x = rail - side * Math.cos(turn) * reach;
    pose = -1 - up / 4;
  }
  return { x: x - back * Math.sin(s.yaw), z: s.z - back * Math.cos(s.yaw), yaw, pose };
}

/**
 * Who is where in one tram: [{ module, x, z, yaw, size, anim, look, col, body }].
 * The last four are the instance attributes of a body in people-body.js.
 */
export function boardPassengers(THREE, model, seed) {
  const rand = rng(7919 * (seed + 1)), full = 0.25 + 0.35 * rand(), out = [], c = new THREE.Color();
  const pick = (a) => a[Math.floor(rand() * a.length)], between = (a, b) => a + (b - a) * rand();
  const dye = (hex, by) => c.set(hex).multiplyScalar(1 + (rand() - 0.5) * by).getHex();
  model.spots.forEach((spots, module) => {
    for (const s of spots) {
      if (rand() > (s.driver ? 1 : s.stand ? full * 0.6 : full)) continue;
      const woman = rand() < 0.5, size = woman ? between(0.9, 0.99) : between(0.96, 1.06);
      const at = takeSpot(s, size, rand), { pose } = at;
      const top = s.driver ? TOP.SWEATER : pick(s.stand ? [TOP.OPEN, TOP.SWEATER, TOP.HOODIE, TOP.COAT] : [TOP.OPEN, TOP.SWEATER, TOP.HOODIE, TOP.TEE]);
      const hair = woman ? pick([HAIR.LONG, HAIR.LONG, HAIR.TAIL, HAIR.BOB, HAIR.BUN, HAIR.SHORT]) : pick([HAIR.SHORT, HAIR.SHORT, HAIR.SWEPT, HAIR.CROPPED]);
      const tone = Math.floor(rand() * SKINS.length), flags = (s.stand && pose !== POSE.PHONE && rand() < 0.25 ? F_PACK : 0) + (!s.driver && rand() < 0.1 ? F_HAT : 0);
      out.push({
        module, spot: s, x: at.x, z: at.z, yaw: at.yaw, size,
        anim: [0, 0, pose, rand() * 100], look: [flags, between(0.98, 1.03), 1e3, 1e3],
        col: [dye(s.driver ? '#26324a' : pick(TOPS), 0.2), dye(pick(LEGS), 0.2), dye(SKINS[tone], 0.08), dye(tone > 2 ? pick(HAIRS.slice(3, 6)) : pick(HAIRS), 0.2)],
        body: [woman ? between(0.75, 1) : between(0, 0.25), rand() ** 3, hair, top + 8 * (rand() < 0.6 ? LEGS_IN.JEANS : LEGS_IN.TROUSERS)],
      });
    }
  });
  return out;
}
