// The screens on the information signs next to the camera: the name of the street and a map of the streets around it,
// drawn by the same map engine as the minimap. One canvas per sign on show, drawn a few at a time and only when it changes.
import * as THREE from 'three';
import { drawLabels } from '../ui/map/draw-labels.js';

const PX = Math.SQRT1_2;                 // CSS px per metre: one of the zoom steps the names are laid out for
const W = 192, MAP_H = 292, HEAD = 58, DENSITY = 2;
const H = MAP_H + HEAD;
const SETTLE = 1.5;                      // s; drawn once more after this, as names can come from the worker later than the streets

/** Both faces of the sign (towards ±x): the heading at the top, the map below. Sizes in metres. */
function faces() {
  const g = [], uv = [], idx = [];
  const quad = (s, y, h, w, v0, v1) => {
    const n = g.length / 3, x = s * 0.0585;
    for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { g.push(x, y + (b - 0.5) * h, -s * a * w / 2); uv.push((a + 1) / 2, v0 + (v1 - v0) * b); }
    idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
  };
  for (const s of [1, -1]) { quad(s, 1.02, 0.7, 0.46, 0, MAP_H / H); quad(s, 2.12, 0.155, 0.513, MAP_H / H, 1); }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(g, 3));
  out.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  out.setIndex(idx);
  return out;
}

/** count: how many signs can be on show. stations: where they stand; signs: their instanced posts. */
export function signMaps(ctx, { count, stations, signs }) {
  const geometry = faces(), engine = ctx.minimap?.engine;
  const slots = engine ? Array.from({ length: count }, () => {
    const canvas = Object.assign(document.createElement('canvas'), { width: W * DENSITY, height: H * DENSITY });
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 4;
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map: texture, color: '#dfe3e2', name: 'sign-map' }));
    mesh.name = 'bike-share-sign-map'; mesh.visible = false; mesh.matrixAutoUpdate = false;
    return { mesh, texture, g: canvas.getContext('2d'), station: -1, theme: '', left: 0 };
  }) : [];

  function draw(slot) {
    const s = stations[slot.station], { g } = slot;
    g.setTransform(DENSITY, 0, 0, DENSITY, 0, 0);
    g.fillStyle = engine.land; g.fillRect(0, HEAD, W, MAP_H);
    g.save();
    g.beginPath(); g.rect(0, HEAD, W, MAP_H); g.clip();
    g.translate(W / 2, HEAD + MAP_H / 2);
    const complete = engine.draw(g, s.x, s.z, PX, W / 2 / PX, MAP_H / 2 / PX, DENSITY);
    const names = engine.labels(PX, false, true), others = stations.filter((o) => o !== s && Math.abs(o.x - s.x) < W / PX && Math.abs(o.z - s.z) < MAP_H / PX);
    drawLabels(g, { x: s.x, z: s.z, px: PX, rot: 0 }, names, others, (x, y) => Math.abs(x) < W / 2 - 8 && Math.abs(y) < MAP_H / 2 - 8, engine.theme);
    g.beginPath(); g.arc(0, 0, 7, 0, Math.PI * 2); g.fillStyle = '#d8432e'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke(); // here
    g.restore();
    g.fillStyle = '#10211a'; g.fillRect(0, 0, W, HEAD);
    g.fillStyle = '#eef1ea'; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.font = '600 21px system-ui, sans-serif'; g.fillText(name(s), 10, 23, W - 20);
    g.font = '400 14px system-ui, sans-serif'; g.fillStyle = '#9fc9b1'; g.fillText('Lånecyklar', 10, 44);
    slot.texture.needsUpdate = true;
    return complete && names.length > 0;
  }
  /** The street the bikes stand on, or the closest one with a name. */
  const name = (s) => (ctx.nearestRoad(s.street.x, s.street.z, 60, (r) => !!r.name)?.seg.name ?? 'Göteborg').normalize('NFC');

  return {
    meshes: slots.map((s) => s.mesh),
    /** The signs of these stations are close by. */
    show(list) {
      for (const slot of slots) if (!list.includes(slot.station)) { slot.station = -1; slot.mesh.visible = false; }
      for (const i of list) {
        if (slots.some((s) => s.station === i)) continue;
        const slot = slots.find((s) => s.station < 0);
        if (!slot) return;
        slot.station = i; slot.theme = '';
        signs.getMatrixAt(i, slot.mesh.matrix); slot.mesh.updateMatrixWorld(true);
      }
    },
    /** Call now and then: draws at most one map. */
    update(dt) {
      for (const slot of slots) {
        if (slot.station < 0) continue;
        if (slot.theme !== engine.theme) { slot.theme = engine.theme; slot.left = Infinity; }
        else if (slot.left <= 0) continue; // finished
        else if (slot.left < Infinity && (slot.left -= dt) > 0) continue;
        if (draw(slot) && slot.left === Infinity) slot.left = SETTLE;
        slot.mesh.visible = true;
        return;
      }
    },
  };
}
