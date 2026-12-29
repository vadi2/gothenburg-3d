// The concrete walls of the recycling works in Brunnsbo with the piles of scrap, wood and chips between them, and the scrap at the crane firm and the timber
// yard (T72). Where they are: yards/brunnsbo-works.js. The containers and stacks round them are drawn by terrain-yards.js.
import { BoxGeometry, Color, Float32BufferAttribute, BufferGeometry, Matrix4, Mesh, MeshLambertMaterial, Quaternion, Vector3 } from 'three';
import { PILES, WALLS } from '../yards/brunnsbo-works.js';
import { slim } from '../yards/slim.js';

const CONCRETE = ['#a29d92', '#98938a', '#aba699'], THICK = 0.4, PIECE = 5; // m
const RUST = '#6b4632', DARK = '#33322f', GREY = '#7d8186', PALE = '#b9bcbc', BLUE = '#47627f', BROWN = '#5d4a39', WOOD = '#a3855c';
// What a pile is made of, and how many loose pieces lie on it for each m²
const STUFF = {
  grey: [[GREY, PALE, RUST, GREY, DARK, BLUE, '#8f8a80'], 0.55],
  pale: [[PALE, GREY, '#cfd0cc', BROWN, '#a5a49c'], 0.5],
  white: [['#d5d6d3', '#c6c9c9', '#e0e0dc', '#aeb3b5'], 0.4],
  rust: [[RUST, '#7b5138', '#573a2c', GREY, DARK], 0.6],
  dark: [[DARK, '#454340', '#272725', RUST], 0.5],
  wood: [[WOOD, '#8d7350', '#b59a72', BROWN], 0.7],
  yellow: [['#b39a3c', GREY, BLUE, '#8b8579', RUST], 0.7],
  chips: [['#c2a672', '#b89a66', '#cbb283'], 0],
  sand: [['#b7a27f', '#ac9774'], 0],
  soil: [['#6d5a45', '#625140', '#786550'], 0.06],
};
const hash = (a, b, k) => { const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
const mix = (a, b, t) => a + (b - a) * t;
const rgb = (hex) => new Color(hex).toArray(); // linear

export default {
  name: 'brunnsbo-works',
  order: 21, // before terrain-yards.js, whose invented goods keep clear of what is solid
  init(ctx) {
    const pos = [], col = [], concrete = CONCRETE.map(rgb);
    const triangle = (p, q, s, c) => { pos.push(p[0], p[1], p[2], q[0], q[1], q[2], s[0], s[1], s[2]); col.push(c[0], c[1], c[2], c[0], c[1], c[2], c[0], c[1], c[2]); };
    const cube = new BoxGeometry(1, 1, 1).toNonIndexed().attributes.position.array, m = new Matrix4(), at3 = new Vector3(), turned = new Quaternion(), tipped = new Quaternion(), size = new Vector3();
    const Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1);
    const box = (x, y, z, w, h, l, rot, tip, c) => { // on its middle; first tipped, then turned
      m.compose(at3.set(x, y, z), turned.setFromAxisAngle(Y, rot).multiply(tipped.setFromAxisAngle(Z, tip)), size.set(w, h, l));
      for (let i = 0; i < cube.length; i += 3) { at3.fromArray(cube, i).applyMatrix4(m); pos.push(at3.x, at3.y, at3.z); col.push(c[0], c[1], c[2]); }
    };

    for (const [high, ...line] of WALLS) for (let i = 0; i + 1 < line.length; i++) {
      const [ax, az] = line[i], [bx, bz] = line[i + 1], long = Math.hypot(bx - ax, bz - az), n = Math.ceil(long / PIECE), rot = -Math.atan2(bz - az, bx - ax), nx = (az - bz) / long * THICK / 2, nz = (bx - ax) / long * THICK / 2;
      for (let k = 0; k < n; k++) {
        const x = ax + (bx - ax) * (k + 0.5) / n, z = az + (bz - az) * (k + 0.5) / n, y = ctx.heightAt(x, z), tone = concrete[Math.floor(hash(x, z, 1) * 3)];
        box(x, y + high / 2 - 0.5, z, long / n - 0.03, high + 1, THICK, rot, 0, tone);
      }
      ctx.addCollider(Float64Array.of(ax + nx, az + nz, bx + nx, bz + nz, bx - nx, bz - nz, ax - nx, az - nz), 'landmark');
    }

    for (const [cx, cz, a, b, high, turn, stuff] of PILES) {
      const [hexes, loose] = STUFF[stuff], colours = hexes.map(rgb), cos = Math.cos(turn), sin = Math.sin(turn), rough = loose > 0.1 ? 0.2 : 0.03, r = Math.sqrt(a * b);
      const around = Math.round(12 + 5 * r), rings = Math.round(4 + (loose > 0.1 ? 1.6 : 1) * r), pick = (q) => colours[Math.floor(hash(cx, cz + q, 5) * colours.length)];
      const put = (u, v) => [cx + u * cos - v * sin, cz + u * sin + v * cos]; // from the pile's own axes
      const even = [0, 1, 2].map((i) => colours.reduce((sum, c) => sum + c[i], 0) / colours.length);
      const tone = (q) => { const c = pick(q), light = (loose > 0.1 ? 0.45 : 0.8) + 0.35 * hash(cz, cx + q, 13); return even.map((v, i) => (0.7 * v + 0.3 * c[i]) * light); }; // small things, seen as one mass; the gaps in scrap are dark
      const at = (i, j) => { // ring i from the top, corner j
        const w = j % around, e = i / rings, phi = (w + (i % 2) / 2) / around * 2 * Math.PI, wide = 1 + 0.12 * Math.sin(2 * phi + cx) + 0.07 * Math.sin(5 * phi + cz), h = i ? hash(cx + i, cz + w, 2) - 0.5 : 0;
        const [x, z] = put(a * e * wide * Math.cos(phi), b * e * wide * Math.sin(phi));
        const top = high * ((1 - e) ** 0.85 * (1 + 0.18 * Math.min(1, 3 * e) * Math.sin(3 * phi + 6 * e + cx)) + rough * h * (1 - e * 0.6));
        return [x, ctx.heightAt(x, z) + (i === rings ? -0.25 : Math.max(0.05, top)), z];
      };
      const net = Array.from({ length: rings + 1 }, (_, i) => Array.from({ length: around + 1 }, (_, j) => at(i, j)));
      let q = 0;
      for (let i = 0; i < rings; i++) for (let j = 0; j < around; j++) {
        const [a0, a1] = [net[i][j], net[i][j + 1]], [b0, b1] = [net[i + 1][j], net[i + 1][j + 1]];
        if (i % 2) { triangle(a0, a1, b1, tone(q++)); triangle(a0, b1, b0, tone(q++)); } else { triangle(a1, b1, b0, tone(q++)); if (i) triangle(a0, a1, b0, tone(q++)); }
      }
      for (let n = Math.min(300, Math.round(loose * 2.2 * Math.PI * a * b)), k = 0; k < n; k++) {
        const u = Math.sqrt(hash(cx, k, 6)) * 0.97 * rings, v = hash(cz, k, 7) * around, i = Math.floor(u), j = Math.floor(v); // on the net between four corners
        const [x, y, z] = [0, 1, 2].map((d) => mix(mix(net[i][j][d], net[i][j + 1][d], v - j), mix(net[i + 1][j][d], net[i + 1][j + 1][d], v - j), u - i));
        const long = 0.35 + 1.8 * hash(k, cx, 8) ** 3;
        box(x, y + 0.05, z, long, 0.06 + 0.5 * hash(k, cz, 9) ** 2, 0.15 + 0.9 * hash(k, cx, 10) ** 2, hash(k, cz, 12) * 6.3, (hash(k, cx, 11) - 0.5) * 1.6, pick(k * 0.37 + 0.1));
      }
      const foot = Array.from({ length: 10 }, (_, i) => put(0.8 * a * Math.cos(i * Math.PI / 5), 0.8 * b * Math.sin(i * Math.PI / 5)));
      ctx.addCollider(Float64Array.from(foot.flat()), 'landmark');
    }

    const geo = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(pos, 3)).setAttribute('color', new Float32BufferAttribute(col, 3));
    geo.computeVertexNormals();
    const mesh = new Mesh(geo, new MeshLambertMaterial({ vertexColors: true }));
    mesh.name = 'brunnsbo-works';
    mesh.castShadow = mesh.receiveShadow = true;
    ctx.scene.add(slim(mesh));
  },
};
