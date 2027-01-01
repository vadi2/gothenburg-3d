// Spray paint for Röda Sten: one sheet of made-up graffiti, drawn when the rider comes near. No real names or signatures:
// the "letters" are random strokes. Surfaces ask for a part of the sheet with sculptor.art(points, uvs).
import { onCardOnly } from '../core/let-go.js';

const W = 2048, H = 1280;
/** Parts of the sheet: [x, y, width, height]. The first three cover a wall, the last three are see-through around the paint. */
export const SHEET = { tags: [0, 0, 1024, 512], mural: [1024, 0, 1024, 512], more: [0, 512, 1024, 512], outline: [1024, 512, 1024, 256], piece: [1024, 768, 1024, 256], second: [1024, 1024, 1024, 256] };
/** Texture coordinates of the spot (x, y), both 0 to 1 from the lower left, in a part. */
export const uv = (part, x, y) => { const [a, b, w, h] = SHEET[part]; return [(a + 2 + x * (w - 4)) / W, 1 - (b + 2 + (1 - y) * (h - 4)) / H]; };

const LOUD = ['#d8262f', '#e8542c', '#f08cc0', '#e23c9b', '#2f7fc4', '#38b0d0', '#57b85a', '#8fd06a', '#7a55b8', '#f0c637', '#f3f1ea', '#1b1a1e', '#1b1a1e'];

function paint() {
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext('2d');
  let seed = 11;
  const r = (a = 1, b = 0) => { seed = (seed * 16807) % 2147483647; return b + (a - b) * (seed / 2147483647); };
  const pick = (list) => list[Math.floor(r() * list.length)];
  g.lineCap = g.lineJoin = 'round';
  const inside = (part, draw) => { const [x, y, w, h] = SHEET[part]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y); draw(w, h); g.restore(); };
  /** A soft cloud from a can held far away. */
  const cloud = (x, y, s, colour, alpha) => {
    const f = g.createRadialGradient(x, y, 0, x, y, s);
    f.addColorStop(0, colour); f.addColorStop(0.55, colour + 'a0'); f.addColorStop(1, colour + '00');
    g.globalAlpha = alpha; g.fillStyle = f; g.fillRect(x - s, y - s, 2 * s, 2 * s); g.globalAlpha = 1;
  };
  /** Paint that ran down from (x, y). */
  const drip = (x, y, l, w, colour) => { g.strokeStyle = colour; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r(2, -2), y + l); g.stroke(); };
  /** A signature nobody can read: one hand's zigzags and loops, leaning one way. */
  const tag = (x, y, size, colour, width) => {
    const n = 3 + Math.floor(r(5)), lean = r(0.35, -0.1);
    g.save(); g.translate(x, y); g.rotate(r(0.22, -0.28)); g.transform(1, 0, -lean, 1, 0, 0);
    g.strokeStyle = colour; g.lineWidth = width; g.shadowColor = colour; g.shadowBlur = width * 0.7;
    g.beginPath(); g.moveTo(0, r(size * 0.3));
    let px = 0;
    for (let i = 0; i < n; i++) {
      const w = size * r(0.75, 0.35), top = -size * r(1.05, 0.65), low = size * r(0.25, -0.05);
      if (r() < 0.6) g.bezierCurveTo(px + w * 0.1, top * 1.2, px + w * 1.3, top, px + w * 0.7, low * 0.4 - size * 0.3);
      else { g.lineTo(px + w * r(0.4, 0.05), top); g.lineTo(px + w * r(0.75, 0.4), low); }
      if (r() < 0.4) g.quadraticCurveTo(px + w * 0.4, -size * 0.7, px + w * r(1.1, 0.8), -size * r(0.7, 0.3));
      px += w;
    }
    if (r() < 0.5) g.bezierCurveTo(px + size * 0.4, size * 0.5, px - size * 1.4, size * 0.55, -size * 0.2, size * r(0.5, 0.3));
    g.stroke(); g.shadowBlur = 0; g.restore();
    if (r() < 0.35) for (let i = 0; i < 3; i++) drip(x + r(px), y + r(size * 0.1, -size * 0.3), size * r(0.9, 0.2), width * 0.35, colour);
  };
  /** Fat letters like balloons; each is a blob round a bent spine. */
  const balloons = (x, y, w, h, n, fills, line, ground) => {
    const spines = Array.from({ length: n }, (_, i) => { // six shapes that are no letters
      const u = x + ((i + 0.5) * w) / n, d = (w / n) * 0.3, kind = (i * 5 + Math.floor(r(2)) * 2 + n) % 6, a = y - h * r(0.92, 0.78), b = y - h * r(0.2, 0.08), m = y - h * 0.5, j = () => r(d * 0.4, -d * 0.4);
      return [
        [[u - d, b], [u - d + j(), a], [u + d, a + h * 0.1], [u - d * 0.2, m], [u + d * 1.1, b]],
        [[u + d, a + h * 0.1], [u - d, a + j()], [u - d, m], [u + d, m + h * 0.05], [u + d * 0.5, b]],
        [[u - d, a + h * 0.1], [u + j(), b], [u + d, a], [u + d, b - h * 0.05]],
        [[u + d, b], [u + d * 0.7, a + j()], [u - d, a + h * 0.2], [u - d * 0.8, b], [u + d * 0.2, m]],
        [[u - d, m], [u + j(), a], [u + d, m + h * 0.1], [u - d * 0.6, b], [u + d * 1.1, b]],
        [[u - d, a], [u - d * 0.5, m + h * 0.2], [u + d, a + h * 0.1], [u + j(), b], [u - d, b - h * 0.1]],
      ][kind];
    });
    const trace = (p) => { g.beginPath(); g.moveTo(...p[0]); for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(...p[i], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); g.lineTo(...p.at(-1)); g.stroke(); };
    const fat = (w / n) * 0.36;
    if (ground) { g.strokeStyle = ground; g.lineWidth = fat + 46; spines.forEach(trace); }
    for (const p of spines) {
      g.strokeStyle = line; g.lineWidth = fat + 16; g.shadowColor = line; g.shadowBlur = 3; trace(p); g.shadowBlur = 0;
      if (fills) { const f = g.createLinearGradient(0, y - h, 0, y); fills.forEach((c, i) => f.addColorStop(i / Math.max(1, fills.length - 1), c)); g.strokeStyle = f; g.lineWidth = fat; trace(p);
        g.strokeStyle = '#ffffffb0'; g.lineWidth = 5; g.beginPath(); g.moveTo(p[1][0] - fat * 0.25, p[1][1] + fat * 0.2); g.lineTo(p[1][0] - fat * 0.3, p[1][1] + fat * 0.75); g.stroke(); }
      else { g.save(); g.globalCompositeOperation = 'destination-out'; g.strokeStyle = '#000'; g.lineWidth = fat; trace(p); g.restore(); }
    }
  };
  /** Many years of paint, one layer over the other. */
  const years = (w, h, base, n) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) cloud(r(w), r(h), r(190, 50), pick([base, base, '#ffffff', ...LOUD]), r(0.6, 0.2));
    for (let i = 0; i < n; i++) { const f = i / n, s = r(84, 22) * (1 - f * 0.25); tag(r(w * 0.94, -20), r(h, 40), s, pick(LOUD), s * r(0.2, 0.09)); }
    // Dirt splashed up from the ground.
    const f = g.createLinearGradient(0, h, 0, h - 70); f.addColorStop(0, '#5b5046b0'); f.addColorStop(1, '#5b504600'); g.fillStyle = f; g.fillRect(0, h - 70, w, 70);
  };
  inside('tags', (w, h) => { years(w, h, '#a9cdb9', 70); balloons(40, 175, 420, 130, 5, ['#e8542c', '#d8262f'], '#8d1820', null); for (let i = 0; i < 12; i++) tag(r(w), r(h, 220), r(70, 30), pick(LOUD), r(9, 4)); });
  inside('mural', (w, h) => {
    years(w, h, '#b9b3cf', 34);
    // A whale across most of the wall, with an eye, a white belly and a spout.
    const shape = (fill, line, draw) => { g.beginPath(); draw(); g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = 12; g.strokeStyle = line; g.stroke(); };
    const sea = g.createLinearGradient(0, 110, 0, 430); sea.addColorStop(0, '#3fc0c8'); sea.addColorStop(1, '#2a4f9a');
    shape(sea, '#1b1a1e', () => { g.moveTo(170, 330); g.bezierCurveTo(170, 120, 470, 90, 640, 210); g.bezierCurveTo(710, 260, 760, 250, 790, 190); g.bezierCurveTo(730, 180, 710, 130, 720, 90); g.bezierCurveTo(780, 90, 820, 120, 830, 160); g.bezierCurveTo(850, 120, 900, 100, 940, 115); g.bezierCurveTo(940, 170, 900, 210, 850, 215); g.bezierCurveTo(830, 400, 640, 470, 430, 460); g.bezierCurveTo(270, 455, 170, 420, 170, 330); });
    shape('#f3f1ea', '#1b1a1e', () => { g.moveTo(180, 350); g.bezierCurveTo(300, 380, 450, 370, 600, 410); g.bezierCurveTo(480, 480, 200, 470, 180, 350); });
    g.lineWidth = 5; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(240 + i * 48, 378); g.quadraticCurveTo(262 + i * 48, 410, 270 + i * 50, 440); g.stroke(); }
    shape('#2f7fc4', '#1b1a1e', () => { g.moveTo(480, 340); g.bezierCurveTo(560, 350, 600, 420, 590, 480); g.bezierCurveTo(520, 470, 470, 420, 480, 340); });
    g.fillStyle = '#f3f1ea'; g.beginPath(); g.ellipse(285, 290, 26, 30, 0, 0, 7); g.fill(); g.fillStyle = '#1b1a1e'; g.beginPath(); g.ellipse(280, 295, 13, 17, 0, 0, 7); g.fill();
    g.strokeStyle = '#38b0d0'; g.lineWidth = 16; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(380, 120); g.bezierCurveTo(380, 40, 380 + d * 40, 20, 380 + d * 80, 60); g.stroke(); }
    g.strokeStyle = '#ffffffa0'; g.lineWidth = 9; g.beginPath(); g.moveTo(250, 190); g.quadraticCurveTo(380, 130, 520, 175); g.stroke();
    for (let i = 0; i < 26; i++) tag(r() < 0.5 ? r(190, -10) : r(w, 850), r(h, 50), r(80, 26), pick(LOUD), r(10, 4));
    for (let i = 0; i < 9; i++) tag(r(w * 0.8, 60), r(h, h - 60), r(60, 30), pick(LOUD), r(8, 4));
  });
  inside('more', (w, h) => { years(w, h, '#d6cfbf', 46); balloons(60, 400, 880, 300, 6, ['#f0c637', '#57b85a', '#38b0d0'], '#1b1a1e', '#7a55b8'); for (let i = 0; i < 22; i++) tag(r(w), r() < 0.5 ? r(130, 40) : r(h, 430), r(56, 24), pick(LOUD), r(8, 3)); });
  inside('outline', (w, h) => balloons(30, h - 20, w - 60, h - 40, 7, null, '#dedbd2'));
  inside('piece', (w, h) => balloons(40, h - 24, w - 80, h - 48, 6, ['#f3f1ea', '#f0a9c4', '#d9d4c8'], '#4a3038', '#e8d9d2'));
  inside('second', (w, h) => balloons(40, h - 24, w - 80, h - 48, 5, ['#8fd06a', '#38b0d0', '#2f7fc4'], '#1b1a1e', '#f3f1ea'));
  return canvas;
}

let sheet = null; // painted once, for whoever comes near first
/** One mesh for all `art` of a sculptor, at height y. Empty until the camera is within 500 m. */
export function artMesh(ctx, art, y) {
  const { THREE } = ctx, geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(art.pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(art.uv, 2));
  geo.computeVertexNormals(); geo.computeBoundingSphere();
  const mat = new THREE.MeshLambertMaterial({ transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const mesh = new THREE.Mesh(geo, mat), { center } = geo.boundingSphere;
  mesh.name = 'Graffiti'; mesh.position.y = y; mesh.visible = false; mesh.receiveShadow = true;
  ctx.onUpdate(() => {
    if (mesh.visible || Math.hypot(ctx.camera.position.x - center.x, ctx.camera.position.z - center.z) > 500) return;
    if (!sheet) {
      sheet = onCardOnly(new THREE.CanvasTexture(paint()));
      sheet.colorSpace = THREE.SRGBColorSpace; sheet.anisotropy = 8;
    }
    mat.map = sheet; mat.needsUpdate = true; mesh.visible = true;
  });
  return mesh;
}
