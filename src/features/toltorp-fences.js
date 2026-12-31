// The board fences along Toltorpsgatan and the streets beside it, south of the city's border: over a kilometre of them, and what one sees of the street
// there. The lines are read off the city's aerial photos, but the southern one stands up to 2.5 m further out, clear of the cycle path as the game has it,
// and three northern ones up to half a metre back, clear of its street lamps; the look and the heights are off street photos: docs/reference/toltorp.md. Red
// and grey: upright boards, every second one in front of its neighbours, between posts of rough concrete on a foot of concrete. Green, white, pale and brown:
// wooden posts. All follow the slope bay by bay.
import { BLACK_ROW_BOARDS } from '../yards/black-rows.js';
import { ROW_BOARDS } from '../yards/harlanda-rows.js';
import { BARE, COVERED, PAINTED, boardLook } from '../core/board-look.js';
import { SCREEN_BOARDS } from '../yards/nursery-slope.js';
import { slim } from '../yards/slim.js';

// Kind, height in metres, and the line: x, z, x, z, ...
const FENCES = [
  ['red', 1.5, [274.3, 3349.6, 303.3, 3377.2, 330.0, 3401.6, 332.6, 3406.1, 363.1, 3435.1, 365.4, 3439.9, 379.4, 3454.2]],
  ['red', 1.5, [393.3, 3468.8, 402.8, 3477.7, 415.4, 3484.7, 432.5, 3500.1]],
  ['red', 1.5, [485.1, 3550.5, 533.7, 3596.5]],
  ['red', 1.5, [583.1, 3643.0, 601.8, 3661.1]],
  ['red', 1.5, [605.4, 3665.4, 625.2, 3684.6, 647.0, 3705.2]],
  ['red', 1.5, [662.2, 3719.6, 691.2, 3747.1]],
  ['red', 2, [316.5, 3366.4, 340.2, 3389.1, 350.7, 3389.2]],
  ['red', 2.4, [459.7, 3504.5, 497.6, 3540.2]],
  ['red', 2.4, [497.5, 3540.3, 519.2, 3561.0]],
  ['red', 2, [519.1, 3561.1, 533.6, 3574.9]],
  ['red', 2.4, [533.6, 3574.9, 548.0, 3588.7]],
  ['red', 2, [548.0, 3588.7, 562.5, 3602.5]],
  ['red', 2.4, [562.5, 3602.5, 577.0, 3616.4]],
  ['red', 2, [577.0, 3616.4, 614.3, 3652.6]],
  ['red', 2.4, [619.3, 3656.0, 638.8, 3674.7]],
  ['red', 2, [638.3, 3675.1, 660.1, 3695.8]],
  ['red', 2.4, [660.3, 3695.6, 684.2, 3718.3]],
  ['red', 2, [684.3, 3718.1, 703.9, 3736.7]],
  ['red', 2.4, [703.7, 3737.0, 718.2, 3750.9]],
  ['grey', 2, [788.8, 3840.7, 809.3, 3858.0]],
  ['grey', 2, [822.2, 3863.2, 828.6, 3863.7, 846.1, 3880.1, 885.0, 3916.1, 897.8, 3934.6]],
  ['grey', 2, [898.9, 3935.6, 901.5, 3932.9, 940.2, 3969.6, 957.6, 3987.6, 969.6, 4001.1]],
  ['green', 2, [972.2, 3974.1, 978.2, 3980.1]],
  ['green', 2, [984.0, 3985.8, 996.5, 3998.1]],
  ['white', 1, [924.5, 3935.4, 947.1, 3956.9]],
  // Överåsgatan: between the houses on its west side, off the aerial photo; height and boards after what the city museum's book writes (docs/reference/overas.md)
  ['pale', 1.9, [1825.8, 828, 1822.7, 832.3]],
  ['pale', 1.9, [1813.3, 846.2, 1808.9, 852.6]],
  ['pale', 1.9, [1802.3, 862.5, 1798.8, 868.2]],
  ...BLACK_ROW_BOARDS, // the same west of Grimmered
  ...ROW_BOARDS, // between the gardens of Härlanda's long rows
  ...SCREEN_BOARDS, // the curved screens behind the nurseries below Lindholmen's rock
];

const KINDS = { // boards: their colours; cap: the lath on top; post: its colour; wood: posts of wood, not concrete; half: m, half a post's width; foot: m, height of the concrete foot; proud: m the posts rise above the boards; bay: m between posts
  red: { boards: ['#80463c', '#783f37', '#894d42'], cap: '#2b2726', post: '#a29d93', half: 0.125, foot: 0.32, proud: 0.1, bay: 4, grain: PAINTED },
  grey: { boards: ['#8a857b', '#7f7a71', '#949086'], cap: '#77736a', post: '#9c988f', half: 0.1, foot: 0.2, proud: 0.06, bay: 3, grain: BARE },
  green: { boards: ['#9db08f', '#96a988', '#a4b697'], cap: '#5f7357', post: '#566a4f', wood: 1, half: 0.06, foot: 0.06, proud: 0.05, bay: 2.4, grain: PAINTED },
  white: { boards: ['#e6e5df', '#dfded8', '#ebeae5'], cap: null, post: '#e2e1db', wood: 1, half: 0.05, foot: 0, proud: 0.04, bay: 2, grain: COVERED, gap: 0.05 },
  pale: { boards: ['#dcdad2', '#d6d4cb', '#e1dfd8'], cap: '#e6e4dc', post: '#d9d7ce', wood: 1, half: 0.06, foot: 0.08, proud: 0, bay: 2.2, grain: COVERED },
  brown: { boards: ['#86684c', '#7b5e44', '#917256'], cap: '#6b523c', post: '#6b523c', wood: 1, half: 0.06, foot: 0.06, proud: 0, bay: 1.9, grain: BARE },
};
const BOARD = 0.17, THICK = 0.022, FOOT = '#97938a', DEEP = 0.5; // m; DEEP: how far foot and posts go into the ground
const PAVED = 2.1, SLABS = 0.1; // m from the edge of a street the pavement reaches, m it lies above the ground there: street-details.js
const PART = 130, SEEN = { standard: 450, cinematic: 900 }; // m of a mesh, m from which it is drawn
const luckOf = (i) => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };

/** The posts of a line: at both ends, at every corner, and evenly between. */
function postsOf(line, bay) {
  const out = [];
  for (let i = 0; i + 3 < line.length; i += 2) {
    const [ax, az, bx, bz] = line.slice(i, i + 4), n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / bay));
    for (let k = i ? 1 : 0; k <= n; k++) out.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
  }
  return out;
}

export default {
  name: 'toltorp-fences',
  order: 98.7, // the ground is level under the streets, and says where it lies lower
  async init(ctx) {
    const { THREE, scene, camera } = ctx, items = [], meshes = [];
    const kerbed = (s) => /^(secondary|tertiary|residential|unclassified)/.test(s.cls);
    const ground = (x, z) => {
      const street = ctx.nearestRoad(x, z, 14, kerbed);
      return ctx.heightAt(x, z) + (street && street.dist < street.seg.width / 2 + PAVED ? SLABS : -(ctx.sunkAt?.(x, z) ?? 0));
    };
    const material = boardLook(ctx, new THREE.MeshLambertMaterial({ vertexColors: true }));
    const parts = new Map(); // by square of PART metres
    let part, turn = 0;
    const colour = new THREE.Color();

    /** A box along a bay, without its underside: from s0 to s1 along it, h0 to h1 above its ground, o0 to o1 across. */
    function box(bay, s0, s1, h0, h1, o0, o1, hex, grain) {
      const { x, z, tx, tz, y0, rise } = bay, kind = grain ? grain + 0.98 * luckOf(turn++) : 0, mid = (s0 + s1) / 2;
      colour.set(hex);
      const face = (corners, nx, ny, nz) => {
        const n = part.position.length / 3;
        for (const [s, h, o] of corners) {
          part.position.push(x + tx * s - tz * o, y0 + rise * s + h, z + tz * s + tx * o);
          part.normal.push(nx, ny, nz); part.color.push(colour.r, colour.g, colour.b);
          part.grain.push(kind && s - mid, kind && h, kind);
        }
        part.index.push(n, n + 1, n + 2, n, n + 2, n + 3);
      };
      face([[s0, h0, o1], [s1, h0, o1], [s1, h1, o1], [s0, h1, o1]], -tz, 0, tx);
      face([[s1, h0, o0], [s0, h0, o0], [s0, h1, o0], [s1, h1, o0]], tz, 0, -tx);
      face([[s0, h1, o1], [s1, h1, o1], [s1, h1, o0], [s0, h1, o0]], 0, 1, 0);
      face([[s1, h0, o1], [s1, h0, o0], [s1, h1, o0], [s1, h1, o1]], tx, 0, tz);
      face([[s0, h0, o0], [s0, h0, o1], [s0, h1, o1], [s0, h1, o0]], -tx, 0, -tz);
    }

    for (const [name, high, line] of FENCES) {
      const k = KINDS[name], posts = postsOf(line, k.bay);
      posts.forEach(([x, z], i) => {
        const [ex, ez] = posts[i + 1] ?? posts[i - 1], last = i === posts.length - 1, sign = last ? -1 : 1, long = Math.hypot(ex - x, ez - z);
        const key = `${Math.floor(x / PART)},${Math.floor(z / PART)}`;
        if (!parts.has(key)) parts.set(key, { position: [], normal: [], color: [], grain: [], index: [] });
        part = parts.get(key);
        const bay = { x, z, tx: (sign * (ex - x)) / long, tz: (sign * (ez - z)) / long, y0: ground(x, z) };
        bay.rise = 0; // a post stands upright and is level on top
        box(bay, -k.half, k.half, -DEEP, high + k.proud, -k.half, k.half, k.post, k.wood ? k.grain : 0);
        if (last) return;
        bay.rise = (ground(ex, ez) - bay.y0) / long;
        items.push({ x: (x + ex) / 2, z: (z + ez) / 2, rot: Math.atan2(-bay.tz, bay.tx), half: long / 2 });
        const from = k.half, to = long - k.half, top = high - (k.cap ? 0.03 : 0);
        if (k.foot) box(bay, from, to, -DEEP, k.foot, -0.07, 0.07, FOOT, 0);
        else for (const h of [0.25, 0.72]) box(bay, from, to, h * high, h * high + 0.07, -0.05, -0.01, k.post, k.grain);
        const gap = k.gap ?? 0, many = Math.round((to - from) / (BOARD * (gap ? 0.6 : 1) + gap)), step = (to - from) / many;
        for (let b = 0; b < many; b++) {
          const o = b % 2 && !gap ? 0.012 : -0.01, s = from + b * step, luck = luckOf(b + 31 * items.length);
          box(bay, s + gap / 2, s + step - gap / 2, k.foot ? k.foot + 0.02 * luck : 0.08, top - (k.cap ? 0 : 0.02 * luck), o, o + THICK, k.boards[Math.floor(luck * 2.999)], k.grain);
        }
        if (k.cap) box(bay, from, to, top, high, -0.05, 0.06, k.cap, k.grain);
      });
    }

    for (const p of parts.values()) {
      const g = new THREE.BufferGeometry();
      for (const name of ['position', 'normal', 'color', 'grain']) g.setAttribute(name, new THREE.Float32BufferAttribute(p[name], 3));
      g.setIndex(p.index);
      g.computeBoundingSphere();
      const mesh = new THREE.Mesh(g, material);
      Object.assign(mesh, { name: 'toltorp-fence', castShadow: true, receiveShadow: true });
      mesh.userData.noTile = true;
      scene.add(slim(mesh));
      meshes.push(mesh);
    }
    parts.clear(); part = null; // or what is below would keep all these numbers
    const seen = SEEN[ctx.quality] ?? SEEN.standard;
    ctx.onUpdate(() => {
      for (const m of meshes) { const s = m.geometry.boundingSphere; m.visible = s.center.distanceTo(camera.position) < seen + s.radius; }
    });
    ctx.sky?.onChange?.((sky) => material.color.setScalar(sky.rain ? 0.72 : 1));
    ctx.posts?.push({ kind: 'fence', items, parts: ({ half }) => [[-half, 0, half, 0, 0.12]] });
    ctx.stats.toltorpFences = items.length;
  },
};
