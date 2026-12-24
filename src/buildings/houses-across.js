import * as THREE from 'three';

/**
 * The street fronts that window panes mirror: three photographed houses side by side, see pipeline/build_houses_across.py.
 * Their walls are 0.4 of white on average; alpha 1 = house, 0.5 = sky. Until the photo is in, plain walls 13 m high.
 */
export function housesAcross(later) {
  const n = 16, data = new Uint8Array(n * 4), wall = [170, 160, 142];
  for (let i = 0; i < n; i++) data.set([...wall, i < 13 ? 255 : 128], i * 4); // as sRGB
  const plain = new THREE.DataTexture(data, 1, n), across = { value: plain };
  plain.colorSpace = THREE.SRGBColorSpace; plain.magFilter = plain.minFilter = THREE.LinearFilter; plain.needsUpdate = true;
  later?.('houses in the panes', async ({ texture }) => {
    across.value = await texture('sky/houses.webp', { srgb: true, anisotropy: 1 });
    plain.dispose();
  }, { standard: true, first: true });
  return across;
}
