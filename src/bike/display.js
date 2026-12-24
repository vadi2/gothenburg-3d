// The small screen on the bars: speed, charge and how much the motor helps. Drawn again only when a number changes.
import * as THREE from 'three';
import { DISPLAY } from './electric-bike.js';

const W = 96, H = 136, LEVEL = 3, LEVELS = 4; // px; the help it is set to, out of so many

export function createDisplay() {
  const canvas = document.createElement('canvas'), c = canvas.getContext('2d'), map = new THREE.CanvasTexture(canvas);
  canvas.width = W; canvas.height = H;
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const geometry = new THREE.PlaneGeometry(...DISPLAY.size).applyMatrix4(DISPLAY.place);
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ name: 'display', map, color: '#c9cdcb' }));
  let shown = null;
  return {
    mesh,
    /** speed in m/s */
    show(speed) {
      const kmh = Math.round(Math.abs(speed) * 3.6);
      if (kmh === shown) return;
      shown = kmh;
      c.fillStyle = '#0b0d0f'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#f2f5f4'; c.textAlign = 'center';
      c.font = '700 58px sans-serif'; c.fillText(kmh, W / 2, 76);
      c.font = '15px sans-serif'; c.fillText('km/h', W / 2, 96);
      c.fillRect(12, 10, 26, 12); c.fillRect(38, 13, 3, 6);                         // battery
      c.fillStyle = '#0b0d0f'; c.fillRect(32, 12, 4, 8);
      for (let i = 0; i < LEVELS; i++) { c.fillStyle = i < LEVEL ? '#49c274' : '#33383a'; c.fillRect(12 + i * 19, 110, 15, 12); }
      map.needsUpdate = true;
    },
  };
}
