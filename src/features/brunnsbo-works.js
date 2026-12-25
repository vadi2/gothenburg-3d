// The concrete walls of the recycling works in Brunnsbo with the piles of scrap, wood and chips between them, and the scrap at the crane firm and the timber
// yard (T72). Where they are: yards/brunnsbo-works.js. The containers and stacks round them are drawn by terrain-yards.js.
import { BoxGeometry, Color, Float32BufferAttribute, BufferGeometry, Mesh, MeshLambertMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PILES, WALLS } from '../yards/brunnsbo-works.js';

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
const linear = new Map();
const rgb = (hex) => linear.get(hex) ?? linear.set(hex, new Color(hex).toArray()).get(hex);

export default {
  name: 'brunnsbo-works',
  order: 21, // before the goods, which keep clear of what is solid
  init(ctx) {
    const parts = [];
    const add = (geo, colours) => { // one colour for each triangle, by turns
      const g = geo.index ? geo.toNonIndexed() : geo;
      g.deleteAttribute('uv');
      g.computeVertexNormals();
      const c = new Float32Array(g.attributes.position.count * 3);
      for (let i = 0; i < c.length; i += 9) { const k = colours(i / 9); for (let j = 0; j < 9; j++) c[i + j] = k[j % 3]; }
      parts.push(g.setAttribute('color', new Float32BufferAttribute(c, 3)));
    };

    for (const [high, ...line] of WALLS) for (let i = 0; i + 1 < line.length; i++) {
      const [ax, az] = line[i], [bx, bz] = line[i + 1], long = Math.hypot(bx - ax, bz - az), n = Math.ceil(long / PIECE), rot = -Math.atan2(bz - az, bx - ax), nx = (az - bz) / long * THICK / 2, nz = (bx - ax) / long * THICK / 2;
      for (let k = 0; k < n; k++) {
        const x = ax + (bx - ax) * (k + 0.5) / n, z = az + (bz - az) * (k + 0.5) / n, y = ctx.heightAt(x, z), tone = rgb(CONCRETE[Math.floor(hash(x, z, 1) * 3)]);
        add(new BoxGeometry(long / n - 0.03, high + 1, THICK).translate(0, high / 2 - 0.5, 0).rotateY(rot).translate(x, y, z), () => tone);
      }
      ctx.addCollider(Float64Array.of(ax + nx, az + nz, bx + nx, bz + nz, bx - nx, bz - nz, ax - nx, az - nz), 'landmark');
    }

    for (const [cx, cz, a, b, high, turn, stuff] of PILES) {
      const [colours, loose] = STUFF[stuff], cos = Math.cos(turn), sin = Math.sin(turn), rough = loose > 0.1 ? 0.2 : 0.03, r = Math.sqrt(a * b);
      const around = Math.round(14 + 6 * r), rings = Math.round(4 + 1.8 * r), pick = (q) => rgb(colours[Math.floor(hash(cx, cz + q, 5) * colours.length)]);
      const even = [0, 1, 2].map((i) => colours.reduce((sum, c) => sum + rgb(c)[i], 0) / colours.length);
      const tone = (q) => { const c = pick(q), light = 0.75 + 0.4 * hash(cz, cx + q, 13); return even.map((v, i) => (0.6 * v + 0.4 * c[i]) * light); }; // small things, seen as one mass
      const at = (i, j) => { // ring i from the top, corner j
        const w = j % around, e = i / rings, phi = (w + (i % 2) / 2) / around * 2 * Math.PI, wide = 1 + 0.12 * Math.sin(2 * phi + cx) + 0.07 * Math.sin(5 * phi + cz), h = i ? hash(cx + i, cz + w, 2) - 0.5 : 0;
        const u = a * e * wide * Math.cos(phi), v = b * e * wide * Math.sin(phi), x = cx + u * cos - v * sin, z = cz + u * sin + v * cos;
        const top = high * ((1 - e) ** 0.85 * (1 + 0.18 * Math.sin(3 * phi + 6 * e + cx)) + rough * h * (1 - e * 0.6));
        return [x, ctx.heightAt(x, z) + (i === rings ? -0.25 : Math.max(0.05, top)), z];
      };
      const pos = [];
      for (let i = 0; i < rings; i++) for (let j = 0; j < around; j++) {
        const p = at(i, j), q = at(i, j + 1), s = at(i + 1, j), t = at(i + 1, j + 1);
        if (i % 2) pos.push(...p, ...q, ...t, ...p, ...t, ...s); else pos.push(...q, ...t, ...s);
        if (!(i % 2) && i) pos.push(...p, ...q, ...s);
      }
      add(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(pos, 3)), tone);
      for (let n = Math.min(260, Math.round(loose * 1.6 * Math.PI * a * b)), k = 0; k < n; k++) {
        const e = Math.sqrt(hash(cx, k, 6)) * 0.97, phi = hash(cz, k, 7) * 2 * Math.PI, u = a * e * Math.cos(phi), v = b * e * Math.sin(phi), x = cx + u * cos - v * sin, z = cz + u * sin + v * cos;
        const long = 0.4 + 2 * hash(k, cx, 8) ** 3, piece = new BoxGeometry(long, 0.06 + 0.5 * hash(k, cz, 9) ** 2, 0.15 + 0.9 * hash(k, cx, 10) ** 2), c = pick(k * 0.37 + 0.1);
        add(piece.rotateZ((hash(k, cx, 11) - 0.5) * 1.6).rotateY(hash(k, cz, 12) * 6.3).translate(x, ctx.heightAt(x, z) + high * (1 - e) ** 0.85 + 0.05, z), () => c);
      }
      ctx.addCollider(Float64Array.from({ length: 20 }, (_, i) => { const p = (i >> 1) * Math.PI / 5, u = 0.8 * a * Math.cos(p), v = 0.8 * b * Math.sin(p); return i % 2 ? cz + u * sin + v * cos : cx + u * cos - v * sin; }), 'landmark');
    }

    const mesh = new Mesh(mergeGeometries(parts), new MeshLambertMaterial({ vertexColors: true }));
    mesh.name = 'brunnsbo-works';
    mesh.castShadow = mesh.receiveShadow = true;
    ctx.scene.add(mesh);
  },
};
